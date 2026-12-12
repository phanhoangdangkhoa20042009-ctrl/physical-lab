import React, { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Plus, Minus, Trash2, Zap, Activity, Grid3x3, Atom, RefreshCw, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { useDockCollapse } from '@/src/core/hooks/useDockCollapse';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Charge {
    id: number;
    x: number;
    y: number;
    z: number;
    q: number;
    vx: number;
    vy: number;
    vz: number;
}

type LabMode = 'terrain' | 'nbody';
type ViewMode = '3d' | '2d';

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_SHADER_CHARGES = 12;
const COULOMB_K = 1.5;
const DAMPING = 0.98;
const PARTICLE_MASS = 1.0;

// Helper function to mix/interpolate colors
const mix = (start: number, end: number, amt: number) => {
    return (1 - amt) * start + amt * end;
};

// ─── Voltage Terrain (Shader) ─────────────────────────────────────────────────
const VoltageTerrain = ({ charges }: { charges: Charge[] }) => {
    const materialRef = useRef<THREE.ShaderMaterial>(null);

    const uniforms = useMemo(() => ({
        uTime: { value: 0 },
        uCharges: { value: Array.from({ length: MAX_SHADER_CHARGES }, () => new THREE.Vector3(0, 0, 0)) },
        uChargeCount: { value: 0 },
    }), []);

    useFrame((state) => {
        if (!materialRef.current) return;
        uniforms.uTime.value = state.clock.elapsedTime;

        for (let i = 0; i < MAX_SHADER_CHARGES; i++) {
            if (i < charges.length) {
                // Map charge position (x, y, q) where y is mapped to Z in 3D
                uniforms.uCharges.value[i].set(charges[i].x, charges[i].y, charges[i].q);
            } else {
                uniforms.uCharges.value[i].set(0, 0, 0);
            }
        }
        materialRef.current.uniforms.uCharges.value = uniforms.uCharges.value;
        materialRef.current.uniforms.uChargeCount.value = Math.min(charges.length, MAX_SHADER_CHARGES);
        materialRef.current.uniforms.uTime.value = uniforms.uTime.value;
    });

    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} raycast={() => null}>
            <planeGeometry args={[24, 24, 120, 120]} />
            <shaderMaterial
                ref={materialRef}
                wireframe
                transparent
                opacity={0.85}
                uniforms={uniforms}
                vertexShader={`
                    uniform float uTime;
                    uniform vec3 uCharges[12];
                    uniform int uChargeCount;
                    varying float vElevation;
                    varying vec2 vUv;

                    void main() {
                        vUv = uv;
                        vec4 modelPosition = modelMatrix * vec4(position, 1.0);
                        float elevation = 0.0;
                        
                        for(int i = 0; i < 12; i++) {
                            if (i >= uChargeCount) break;
                            vec2 chargeXY = uCharges[i].xy;
                            float chargeQ = uCharges[i].z;
                            float dist = distance(modelPosition.xz, chargeXY);
                            float voltage = chargeQ / (dist + 0.6);
                            elevation += voltage;
                        }
                        
                        modelPosition.y += clamp(elevation * 0.4, -3.0, 3.0);
                        vElevation = elevation;
                        
                        gl_Position = projectionMatrix * viewMatrix * modelPosition;
                    }
                `}
                fragmentShader={`
                    varying float vElevation;
                    varying vec2 vUv;
                    
                    void main() {
                        vec3 colorPos = vec3(1.0, 0.08, 0.5);   // Hot pink
                        vec3 colorNeg = vec3(0.05, 0.8, 1.0);   // Neon cyan
                        vec3 colorBase = vec3(0.05, 0.08, 0.18); // Dark blue grid

                        float e = clamp(vElevation, -3.0, 3.0);
                        vec3 color = colorBase;
                        float glow = 1.0;

                        if (e > 0.05) {
                            color = mix(colorBase, colorPos, e / 3.0);
                            glow = 1.0 + (e / 3.0) * 3.0;
                        } else if (e < -0.05) {
                            color = mix(colorBase, colorNeg, -e / 3.0);
                            glow = 1.0 + (-e / 3.0) * 3.0;
                        }
                        
                        gl_FragColor = vec4(color * glow, 0.9);
                    }
                `}
            />
        </mesh>
    );
};

// ─── Charge Sphere (static 3D mode) ───────────────────────────────────────────
const ChargeSphere = ({ charge }: { charge: Charge }) => {
    const color = charge.q > 0 ? '#ff0066' : '#00ddff';
    return (
        <Sphere args={[0.28, 16, 16]} position={[charge.x, 0, charge.y]} raycast={() => null}>
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={2.5}
                roughness={0.1}
                metalness={0.3}
                toneMapped={false}
            />
        </Sphere>
    );
};

// ─── N-Body Particle Sim ──────────────────────────────────────────────────────
const NBodyParticles = ({ particles }: { particles: Charge[] }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    useEffect(() => {
        if (!meshRef.current) return;
        particles.forEach((p, i) => {
            dummy.position.set(p.x, p.y, p.z);
            dummy.scale.setScalar(p.q > 0 ? 0.12 : 0.1);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
            meshRef.current!.setColorAt(i, new THREE.Color(p.q > 0 ? '#ff0066' : '#00ddff'));
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }, [particles, dummy]);

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, particles.length]} raycast={() => null}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial
                color="#ffffff"
                emissive="#ffffff"
                emissiveIntensity={2}
                toneMapped={false}
            />
        </instancedMesh>
    );
};

// ─── Scene 3D Container ────────────────────────────────────────────────────────
const ElectroScene3D = ({ charges, mode }: { charges: Charge[]; mode: LabMode }) => {
    return (
        <>
            <color attach="background" args={['#04080f']} />
            <fog attach="fog" args={['#04080f', 15, 40]} />
            <ambientLight intensity={0.2} />
            <pointLight position={[0, 10, 0]} intensity={1.5} color="#4488ff" />
            <pointLight position={[5, 5, 5]} intensity={0.8} color="#ff4488" />
            <React.Suspense fallback={null}>
                <Environment preset="city" background={false} />
            </React.Suspense>

            {mode === 'terrain' && (
                <>
                    <VoltageTerrain charges={charges} />
                    {charges.map(c => <ChargeSphere key={c.id} charge={c} />)}
                </>
            )}

            {mode === 'nbody' && charges.length > 0 && (
                <NBodyParticles particles={charges} />
            )}

            <OrbitControls
                makeDefault
                maxPolarAngle={Math.PI / 1.8}
                minDistance={3}
                maxDistance={25}
            />

            <EffectComposer enableNormalPass={false} multisampling={0}>
                <Bloom luminanceThreshold={0.3} mipmapBlur intensity={2.0} />
                <Vignette eskil={false} offset={0.15} darkness={1.2} />
            </EffectComposer>
        </>
    );
};

// ─── N-Body Physics Tick ──────────────────────────────────────────────────────
function tickNBody(particles: Charge[], dt: number): Charge[] {
    const next = particles.map(p => ({ ...p }));
    for (let i = 0; i < next.length; i++) {
        let fx = 0, fy = 0, fz = 0;
        for (let j = 0; j < next.length; j++) {
            if (i === j) continue;
            const dx = next[j].x - next[i].x;
            const dy = next[j].y - next[i].y;
            const dz = next[j].z - next[i].z;
            const r2 = dx * dx + dy * dy + dz * dz + 0.25; // softening
            const r = Math.sqrt(r2);
            const force = (COULOMB_K * next[i].q * next[j].q) / r2;
            
            fx -= (force * dx) / r;
            fy -= (force * dy) / r;
            fz -= (force * dz) / r;
        }
        // Central potential gravity
        fx -= next[i].x * 0.02;
        fy -= next[i].y * 0.02;
        fz -= next[i].z * 0.02;

        next[i].vx = (next[i].vx + (fx / PARTICLE_MASS) * dt) * DAMPING;
        next[i].vy = (next[i].vy + (fy / PARTICLE_MASS) * dt) * DAMPING;
        next[i].vz = (next[i].vz + (fz / PARTICLE_MASS) * dt) * DAMPING;
        next[i].x += next[i].vx * dt;
        next[i].y += next[i].vy * dt;
        next[i].z += next[i].vz * dt;

        // Boundary reflection
        const BOUND = 7;
        ['x', 'y', 'z'].forEach(axis => {
            const a = axis as 'x' | 'y' | 'z';
            const va = ('v' + a) as 'vx' | 'vy' | 'vz';
            if (next[i][a] > BOUND) { next[i][a] = BOUND; next[i][va] *= -0.5; }
            if (next[i][a] < -BOUND) { next[i][a] = -BOUND; next[i][va] *= -0.5; }
        });
    }
    return next;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export const Electro3D = () => {
    const [mode, setMode] = useState<LabMode>('terrain');
    const [viewMode, setViewMode] = useState<ViewMode>('3d');
    const [charges, setCharges] = useState<Charge[]>([
        { id: 1, x: -2.0, y: 0, z: 0, q: 1, vx: 0, vy: 0.3, vz: 0 },
        { id: 2, x: 2.0, y: 0, z: 0, q: -1, vx: 0, vy: -0.3, vz: 0 },
    ]);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dragChargeId = useRef<number | null>(null);

    const { isCollapsed, toggleCollapse, resetIdleTimer } = useDockCollapse();

    // Canvas Auto-Resize trigger
    useEffect(() => {
        const timer = setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 310);
        return () => clearTimeout(timer);
    }, [isCollapsed]);

    // N-Body animation tick
    useEffect(() => {
        if (mode !== 'nbody') return;
        const interval = setInterval(() => {
            setCharges(prev => tickNBody(prev, 0.05));
        }, 33);
        return () => clearInterval(interval);
    }, [mode]);

    // Spawn 40 random swirling particles for N-Body Mode
    const spawnNBody = useCallback(() => {
        const particles: Charge[] = Array.from({ length: 40 }, (_, i) => {
            const angle = (i / 40) * Math.PI * 2;
            const r = 3 + Math.random() * 3;
            return {
                id: i + 1,
                x: Math.cos(angle) * r,
                y: (Math.random() - 0.5) * 2,
                z: Math.sin(angle) * r,
                q: i % 2 === 0 ? 1 : -1,
                vx: -Math.sin(angle) * 0.8,
                vy: (Math.random() - 0.5) * 0.4,
                vz: Math.cos(angle) * 0.8,
            };
        });
        setCharges(particles);
    }, []);

    // 8 Pre-configured Educational Electrostatics Scenarios
    const PRESETS = useMemo(() => [
        { 
            name: "Lưỡng cực (Dipole)", 
            charges: [
                { id: 1, x: -2.0, y: 0, z: 0, q: 1.5, vx: 0, vy: 0, vz: 0 },
                { id: 2, x: 2.0, y: 0, z: 0, q: -1.5, vx: 0, vy: 0, vz: 0 }
            ], 
            mode: 'terrain' as LabMode 
        },
        { 
            name: "Tứ cực (Quadrupole)", 
            charges: [
                { id: 1, x: -1.8, y: -1.8, z: 0, q: 1.5, vx: 0, vy: 0, vz: 0 },
                { id: 2, x: 1.8, y: -1.8, z: 0, q: -1.5, vx: 0, vy: 0, vz: 0 },
                { id: 3, x: 1.8, y: 1.8, z: 0, q: 1.5, vx: 0, vy: 0, vz: 0 },
                { id: 4, x: -1.8, y: 1.8, z: 0, q: -1.5, vx: 0, vy: 0, vz: 0 }
            ], 
            mode: 'terrain' as LabMode 
        },
        { 
            name: "Hai điện tích cùng dấu", 
            charges: [
                { id: 1, x: -1.8, y: 0, z: 0, q: 1.5, vx: 0, vy: 0, vz: 0 },
                { id: 2, x: 1.8, y: 0, z: 0, q: 1.5, vx: 0, vy: 0, vz: 0 }
            ], 
            mode: 'terrain' as LabMode 
        },
        { 
            name: "Màn chắn tĩnh điện (Faraday Cage)", 
            charges: [
                { id: 1, x: 0, y: 0, z: 0, q: 3.0, vx: 0, vy: 0, vz: 0 },
                ...Array.from({ length: 8 }).map((_, i) => {
                    const angle = (i / 8) * Math.PI * 2;
                    return {
                        id: 10 + i,
                        x: Math.cos(angle) * 3.2,
                        y: Math.sin(angle) * 3.2,
                        z: 0,
                        q: -0.55,
                        vx: 0, vy: 0, vz: 0
                    };
                })
            ], 
            mode: 'terrain' as LabMode 
        },
        { 
            name: "Bản tụ song song", 
            charges: [
                ...Array.from({ length: 5 }).map((_, i) => ({
                    id: 20 + i,
                    x: -2.0,
                    y: -2.0 + i * 1.0,
                    z: 0,
                    q: 0.8,
                    vx: 0, vy: 0, vz: 0
                })),
                ...Array.from({ length: 5 }).map((_, i) => ({
                    id: 30 + i,
                    x: 2.0,
                    y: -2.0 + i * 1.0,
                    z: 0,
                    q: -0.8,
                    vx: 0, vy: 0, vz: 0
                }))
            ], 
            mode: 'terrain' as LabMode 
        },
        { 
            name: "Bản tụ song song lệch pha", 
            charges: [
                ...Array.from({ length: 4 }).map((_, i) => {
                    const t = (i / 3) * 3 - 1.5;
                    const angle = Math.PI / 6;
                    return {
                        id: 40 + i,
                        x: -2.0 + Math.sin(angle) * t,
                        y: Math.cos(angle) * t,
                        z: 0,
                        q: 1.0,
                        vx: 0, vy: 0, vz: 0
                    };
                }),
                ...Array.from({ length: 4 }).map((_, i) => {
                    const t = (i / 3) * 3 - 1.5;
                    const angle = -Math.PI / 6;
                    return {
                        id: 50 + i,
                        x: 2.0 + Math.sin(angle) * t,
                        y: Math.cos(angle) * t,
                        z: 0,
                        q: -1.0,
                        vx: 0, vy: 0, vz: 0
                    };
                })
            ], 
            mode: 'terrain' as LabMode 
        },
        { 
            name: "Hố đen Hạt (N-Body Sim)", 
            charges: [], 
            mode: 'nbody' as LabMode 
        }
    ], [spawnNBody]);

    const applyPreset = useCallback((idx: number) => {
        const p = PRESETS[idx];
        if (p.mode === 'nbody') {
            setMode('nbody');
            spawnNBody();
        } else {
            setMode('terrain');
            setCharges(p.charges);
        }
    }, [PRESETS, spawnNBody]);

    const addCharge = useCallback((q: number) => {
        if (charges.length >= MAX_SHADER_CHARGES) return;
        const angle = Math.random() * Math.PI * 2;
        const r = 1.5 + Math.random() * 2;
        setCharges(prev => [...prev, {
            id: Date.now() + Math.floor(Math.random() * 1000),
            x: Math.cos(angle) * r,
            y: Math.sin(angle) * r,
            z: 0,
            q,
            vx: 0,
            vy: 0,
            vz: 0
        }]);
    }, [charges.length]);

    const resetAll = useCallback(() => {
        setCharges([
            { id: 1, x: -2.0, y: 0, z: 0, q: 1, vx: 0, vy: 0.3, vz: 0 },
            { id: 2, x: 2.0, y: 0, z: 0, q: -1, vx: 0, vy: -0.3, vz: 0 },
        ]);
        setMode('terrain');
    }, []);

    // RK4 Field Line Tracer
    const traceFieldLine = useCallback((startX: number, startY: number, direction: number) => {
        const points: {x: number, y: number}[] = [{ x: startX, y: startY }];
        let cx = startX;
        let cy = startY;
        const stepSize = 0.12;
        const maxSteps = 150;
        
        for (let step = 0; step < maxSteps; step++) {
            // Evaluates electric field E(x,y)
            const getE = (px: number, py: number) => {
                let ex = 0;
                let ey = 0;
                for (let i = 0; i < charges.length; i++) {
                    const dx = px - charges[i].x;
                    const dy = py - charges[i].y;
                    const d2 = dx * dx + dy * dy;
                    const d = Math.sqrt(d2);
                    if (d < 0.28) {
                        return { x: 0, y: 0, hit: true };
                    }
                    const f = charges[i].q / (d2 * d + 0.05);
                    ex += f * dx;
                    ey += f * dy;
                }
                return { x: ex, y: ey, hit: false };
            };

            const f = (px: number, py: number) => {
                const E = getE(px, py);
                if (E.hit) return null;
                const E_len = Math.sqrt(E.x * E.x + E.y * E.y);
                if (E_len < 0.001) return null;
                return {
                    x: (E.x / E_len) * direction,
                    y: (E.y / E_len) * direction
                };
            };

            // Runge-Kutta 4th Order coefficients
            const k1 = f(cx, cy);
            if (!k1) break;

            const k2 = f(cx + 0.5 * stepSize * k1.x, cy + 0.5 * stepSize * k1.y);
            if (!k2) break;

            const k3 = f(cx + 0.5 * stepSize * k2.x, cy + 0.5 * stepSize * k2.y);
            if (!k3) break;

            const k4 = f(cx + stepSize * k3.x, cy + stepSize * k3.y);
            if (!k4) break;

            cx += (stepSize / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x);
            cy += (stepSize / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y);

            points.push({ x: cx, y: cy });

            // Stop if field line exits the active boundaries
            if (Math.abs(cx) > 5.5 || Math.abs(cy) > 5.5) break;
        }
        return points;
    }, [charges]);

    // Render 2D Canvas View
    useEffect(() => {
        if (viewMode !== '2d' || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;

        const render2D = () => {
            const w = canvas.width = canvas.clientWidth;
            const h = canvas.height = canvas.clientHeight;
            
            // 1. Render implicit equipotential contour colors on a 4x downscaled grid (16x speedup)
            const scale = 4;
            const gridW = Math.max(1, Math.floor(w / scale));
            const gridH = Math.max(1, Math.floor(h / scale));
            const imgData = ctx.createImageData(gridW, gridH);
            const data = imgData.data;

            for (let py = 0; py < gridH; py++) {
                const y = ((py / gridH) - 0.5) * 10;
                for (let px = 0; px < gridW; px++) {
                    const x = ((px / gridW) - 0.5) * 10;
                    
                    let V = 0;
                    for (let i = 0; i < charges.length; i++) {
                        const dx = x - charges[i].x;
                        const dy = y - charges[i].y;
                        const r = Math.sqrt(dx * dx + dy * dy + 0.08);
                        V += charges[i].q / r;
                    }

                    let r_col = 6;
                    let g_col = 11;
                    let b_col = 22;

                    if (V > 0.05) {
                        const factor = Math.min(0.85, V * 0.25);
                        r_col = Math.round(mix(6, 255, factor));
                        g_col = Math.round(mix(11, 20, factor));
                        b_col = Math.round(mix(22, 110, factor));
                    } else if (V < -0.05) {
                        const factor = Math.min(0.85, -V * 0.25);
                        r_col = Math.round(mix(6, 10, factor));
                        g_col = Math.round(mix(11, 180, factor));
                        b_col = Math.round(mix(22, 255, factor));
                    }

                    // Equipotential isolines styling
                    const absV = Math.abs(V);
                    const levelInterval = 0.5;
                    const distToLevel = absV % levelInterval;
                    if (distToLevel < 0.02 && absV > 0.1) {
                        r_col = Math.round(r_col + (255 - r_col) * 0.5);
                        g_col = Math.round(g_col + (255 - g_col) * 0.5);
                        b_col = Math.round(b_col + (255 - b_col) * 0.5);
                    }

                    // Faint coordinate grid lines overlay
                    const gridX = Math.abs(x % 1.0);
                    const gridY = Math.abs(y % 1.0);
                    if (gridX < 0.02 || gridY < 0.02) {
                        r_col = Math.round(r_col + (40 - r_col) * 0.2);
                        g_col = Math.round(g_col + (90 - g_col) * 0.2);
                        b_col = Math.round(b_col + (160 - b_col) * 0.2);
                    }

                    const idx = (py * gridW + px) * 4;
                    data[idx] = r_col;
                    data[idx + 1] = g_col;
                    data[idx + 2] = b_col;
                    data[idx + 3] = 255;
                }
            }

            // Draw low-res image scaled up using offscreen canvas to invoke bilinear filtering on GPU
            const offscreen = document.createElement('canvas');
            offscreen.width = gridW;
            offscreen.height = gridH;
            const offscreenCtx = offscreen.getContext('2d');
            if (offscreenCtx) {
                offscreenCtx.putImageData(imgData, 0, 0);
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(offscreen, 0, 0, w, h);
            }

            // 2. Draw Field Lines using RK4 paths
            charges.forEach(charge => {
                const numLines = 8;
                for (let j = 0; j < numLines; j++) {
                    const angle = (j / numLines) * Math.PI * 2;
                    const rStart = 0.35;
                    const startX = charge.x + Math.cos(angle) * rStart;
                    const startY = charge.y + Math.sin(angle) * rStart;

                    const hasPositives = charges.some(c => c.q > 0);
                    let traceDir = 1;
                    if (charge.q < 0) {
                        if (hasPositives) continue;
                        traceDir = -1;
                    }

                    const pts = traceFieldLine(startX, startY, traceDir);
                    if (pts.length > 1) {
                        ctx.beginPath();
                        ctx.moveTo((pts[0].x / 10 + 0.5) * w, (pts[0].y / 10 + 0.5) * h);
                        for (let k = 1; k < pts.length; k++) {
                            ctx.lineTo((pts[k].x / 10 + 0.5) * w, (pts[k].y / 10 + 0.5) * h);
                        }
                        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
                        ctx.lineWidth = 1.2;
                        ctx.stroke();

                        // Dynamic animated arrows flowing down the lines
                        const arrowIdx = Math.floor((performance.now() * 0.015) % (pts.length - 1));
                        if (arrowIdx < pts.length - 1) {
                            const p1 = pts[arrowIdx];
                            const p2 = pts[arrowIdx + 1];
                            const px1 = (p1.x / 10 + 0.5) * w;
                            const py1 = (p1.y / 10 + 0.5) * h;
                            const px2 = (p2.x / 10 + 0.5) * w;
                            const py2 = (p2.y / 10 + 0.5) * h;
                            
                            const angleLine = Math.atan2(py2 - py1, px2 - px1);
                            ctx.beginPath();
                            ctx.moveTo(px2, py2);
                            ctx.lineTo(px2 - 8 * Math.cos(angleLine - Math.PI / 6), py2 - 8 * Math.sin(angleLine - Math.PI / 6));
                            ctx.lineTo(px2 - 8 * Math.cos(angleLine + Math.PI / 6), py2 - 8 * Math.sin(angleLine + Math.PI / 6));
                            ctx.closePath();
                            ctx.fillStyle = traceDir > 0 ? '#ff0066' : '#00ddff';
                            ctx.fill();
                        }
                    }
                }
            });

            // 3. Draw charge points
            charges.forEach(charge => {
                const px = (charge.x / 10 + 0.5) * w;
                const py = (charge.y / 10 + 0.5) * h;
                const radius = 14;

                ctx.beginPath();
                ctx.arc(px, py, radius, 0, Math.PI * 2);
                ctx.fillStyle = charge.q > 0 ? '#ff0066' : '#00ddff';
                ctx.shadowColor = charge.q > 0 ? '#ff0066' : '#00ddff';
                ctx.shadowBlur = 15;
                ctx.fill();
                ctx.shadowBlur = 0;

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 15px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(charge.q > 0 ? '+' : '-', px, py);
            });

            animationId = requestAnimationFrame(render2D);
        };

        render2D();
        return () => cancelAnimationFrame(animationId);
    }, [viewMode, charges, traceFieldLine]);

    // Drag-and-drop in 2D View
    const handle2DMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const w = rect.width;
        const h = rect.height;

        const clickX = ((px / w) - 0.5) * 10;
        const clickY = ((py / h) - 0.5) * 10;

        const clickedCharge = charges.find(c => {
            const dx = c.x - clickX;
            const dy = c.y - clickY;
            return Math.sqrt(dx * dx + dy * dy) < 0.45;
        });

        if (clickedCharge) {
            dragChargeId.current = clickedCharge.id;
        }
    };

    const handle2DMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (dragChargeId.current === null || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const w = rect.width;
        const h = rect.height;

        const newX = Math.max(-4.8, Math.min(4.8, ((px / w) - 0.5) * 10));
        const newY = Math.max(-4.8, Math.min(4.8, ((py / h) - 0.5) * 10));

        setCharges(prev => prev.map(c => {
            if (c.id === dragChargeId.current) {
                return { ...c, x: newX, y: newY, z: newY };
            }
            return c;
        }));
    };

    const handle2DMouseUp = () => {
        dragChargeId.current = null;
    };

    const netCharge = charges.reduce((s, c) => s + c.q, 0);
    const peakField = charges.reduce((s, c) => s + Math.abs(c.q), 0) * 1.5;
    const posCount = charges.filter(c => c.q > 0).length;
    const negCount = charges.filter(c => c.q < 0).length;

    return (
        <div className="w-full h-full relative overflow-hidden bg-[#04080f] flex flex-row">

            {/* ── Left Sidebar: Controls (Stitch Glassmorphism) ── */}
            <div 
                className="transition-[width] duration-300 ease-in-out overflow-hidden flex flex-col h-full shrink-0 border-r border-white/10 z-20 shadow-[10px_0_40px_rgba(0,0,0,0.5)]"
                style={{ width: isCollapsed ? '0px' : '320px', background: 'rgba(10,15,25,0.85)', backdropFilter: 'blur(24px)' }}
                onMouseEnter={resetIdleTimer}
                onMouseMove={resetIdleTimer}
            >
                <div className={`w-[320px] shrink-0 p-6 flex flex-col h-full gap-6 transition-opacity duration-300 ${isCollapsed ? 'opacity-0' : 'opacity-100'} overflow-y-auto`}>
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h2 className="text-sm font-bold text-white font-display flex items-center gap-2">
                            <Atom className="text-pink-500 animate-spin-slow" size={20} />
                            Điện Tích & Điện Trường
                        </h2>
                        <button 
                            onClick={toggleCollapse}
                            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                        >
                            <ChevronLeft size={18} />
                        </button>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-[-16px]">
                        Khảo sát sự phân bố điện thế 3D và đường sức điện trường 2D.
                    </p>

                    {/* 2D / 3D Mode Selector */}
                    <div className="space-y-2">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Góc quan sát</span>
                        <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
                            <button
                                onClick={() => setViewMode('3d')}
                                className={`py-2 rounded-lg text-xs font-bold transition-all ${viewMode === '3d' ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30' : 'text-slate-400 hover:text-white'}`}
                            >
                                Chế độ 3D
                            </button>
                            <button
                                onClick={() => setViewMode('2d')}
                                className={`py-2 rounded-lg text-xs font-bold transition-all ${viewMode === '2d' ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30' : 'text-slate-400 hover:text-white'}`}
                            >
                                Chế độ 2D
                            </button>
                        </div>
                    </div>

                    {/* Simulation Mode Toggle (Terrain vs N-Body) */}
                    {viewMode === '3d' && (
                        <div className="space-y-2">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Loại mô phỏng</span>
                            <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
                                <button
                                    onClick={() => { setMode('terrain'); resetAll(); }}
                                    className={`py-2 rounded-lg text-xs font-bold transition-all ${mode === 'terrain' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:text-white'}`}
                                >
                                    Lưới thế năng
                                </button>
                                <button
                                    onClick={() => { setMode('nbody'); spawnNBody(); }}
                                    className={`py-2 rounded-lg text-xs font-bold transition-all ${mode === 'nbody' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:text-white'}`}
                                >
                                    Hố đen hạt
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Scenario Presets */}
                    <div className="space-y-2">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Hiện tượng / Presets</span>
                        <div className="relative">
                            <select 
                                onChange={(e) => applyPreset(Number(e.target.value))} 
                                aria-label="Chọn cấu hình tĩnh điện"
                                className="w-full bg-[#1e293b]/70 border border-white/10 text-white text-xs rounded-lg p-2.5 outline-none cursor-pointer focus:ring-1 focus:ring-pink-500"
                            >
                                {PRESETS.map((p, idx) => (
                                    <option key={idx} value={idx}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Manual Charge Controls */}
                    {mode === 'terrain' && (
                        <div className="space-y-3">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Thêm điện tích</span>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => addCharge(1.5)}
                                    disabled={charges.length >= MAX_SHADER_CHARGES}
                                    className="py-2.5 rounded-xl text-xs font-bold text-pink-300 border border-pink-500/30 bg-pink-500/10 hover:bg-pink-500/20 transition-all disabled:opacity-30 flex items-center justify-center gap-1.5"
                                >
                                    <Plus size={12} /> Dương (+)
                                </button>
                                <button
                                    onClick={() => addCharge(-1.5)}
                                    disabled={charges.length >= MAX_SHADER_CHARGES}
                                    className="py-2.5 rounded-xl text-xs font-bold text-cyan-300 border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 transition-all disabled:opacity-30 flex items-center justify-center gap-1.5"
                                >
                                    <Minus size={12} /> Âm (-)
                                </button>
                            </div>
                            <button
                                onClick={resetAll}
                                className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-400 border border-slate-600/30 bg-slate-800/30 hover:bg-slate-700/40 transition-all flex items-center justify-center gap-2"
                            >
                                <Trash2 size={12} /> Xóa sạch các hạt
                            </button>
                        </div>
                    )}

                    {/* Telemetry Display */}
                    <div className="mt-auto bg-black/40 p-4 rounded-xl border border-white/5 space-y-4">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block border-b border-white/5 pb-1">Đồng hồ đo</span>
                        
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] text-slate-400 font-bold">TỔNG ĐIỆN TÍCH</span>
                            <span 
                                className="font-mono text-xs font-bold"
                                style={{ color: netCharge > 0 ? '#ff0066' : netCharge < 0 ? '#00ddff' : '#94a3b8' }}
                            >
                                {netCharge.toFixed(1)} C
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] text-slate-400 font-bold">HẠT DƯƠNG (+)</span>
                            <span className="font-mono text-xs font-bold text-pink-400">{posCount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] text-slate-400 font-bold">HẠT ÂM (-)</span>
                            <span className="font-mono text-xs font-bold text-cyan-400">{negCount}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-white/5 pt-2">
                            <span className="text-[10px] text-slate-400 font-bold">E MAX ƯỚC TÍNH</span>
                            <span className="font-mono text-xs font-bold text-purple-400">{peakField.toFixed(1)} V/m</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Visual View Area ── */}
            <div className="flex-1 h-full relative cursor-crosshair shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-10"
                onMouseMove={resetIdleTimer}
                onMouseEnter={resetIdleTimer}
            >
                {/* FLOATING EXPAND BUTTON */}
                {isCollapsed && (
                    <button
                        onClick={toggleCollapse}
                        className="absolute left-4 top-4 z-30 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all hover:scale-105 flex items-center justify-center backdrop-blur-md"
                    >
                        <ChevronRight size={20} />
                    </button>
                )}

                {viewMode === '3d' ? (
                    <Canvas
                        camera={{ position: [0, 8, 10], fov: 50 }}
                        gl={{ antialias: true, alpha: false }}
                        dpr={[1, 1.5]}
                        shadows
                    >
                        <WebGLGarbageCollector />
                        <ElectroScene3D charges={charges} mode={mode} />
                    </Canvas>
                ) : (
                    <canvas
                        ref={canvasRef}
                        onMouseDown={handle2DMouseDown}
                        onMouseMove={handle2DMouseMove}
                        onMouseUp={handle2DMouseUp}
                        onMouseLeave={handle2DMouseUp}
                        className="w-full h-full block cursor-move bg-[#04080f]"
                    />
                )}

                {/* 2D Drag Instruction Overlay */}
                {viewMode === '2d' && (
                    <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-[#050508]/60 px-4 py-2 rounded-full text-[10px] text-slate-300 backdrop-blur pointer-events-none flex items-center gap-2 border border-white/10 z-10 font-bold uppercase tracking-wider">
                        Kéo thả các hạt điện tích để vẽ lại điện trường
                    </div>
                )}

                {/* Bottom Status Banner */}
                <div className="absolute bottom-4 left-6 z-20 flex items-center gap-3 px-4 py-2 rounded-full"
                    style={{ background: 'rgba(10,15,25,0.7)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <Zap size={12} className="text-pink-400" />
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                        {mode === 'terrain' ? 'Voltage Terrain Shader' : 'N-Body Particle Simulation'}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-[10px] font-mono text-slate-500">{charges.length} charges</span>
                    <Eye size={12} className="text-cyan-400 ml-1" />
                    <span className="text-[10px] font-mono text-slate-500 uppercase">{viewMode} mode</span>
                </div>
            </div>

        </div>
    );
};

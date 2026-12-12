import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Sparkles, Html } from '@react-three/drei';
import * as THREE from 'three';

interface Charge {
    id: string;
    x: number;
    y: number;
    q: number;
}

interface VoltageTerrain3DProps {
    charges: Charge[];
    width: number;
    height: number;
}

const TerrainMesh = ({ charges, width, height }: VoltageTerrain3DProps) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const geomRef = useRef<THREE.PlaneGeometry>(null);

    // Grid size for the plane
    const segmentsX = 80;
    const segmentsY = 80;

    // Scale down coordinates from 2D pixel space to 3D space
    // Let's map Canvas Width (e.g. 1000px) to 10 units in 3D
    const scale = 10 / (width || 1000);
    const w3d = (width || 1000) * scale;
    const h3d = (height || 800) * scale;

    const k = 0.5; // Visual scaling factor for potential V

    // Custom Shader Material for colorful heatmap on the terrain
    const customMaterial = useMemo(() => {
        return new THREE.ShaderMaterial({
            vertexShader: `
                varying float vElevation;
                varying vec2 vUv;
                
                void main() {
                    vUv = uv;
                    vElevation = position.z;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                varying float vElevation;
                varying vec2 vUv;
                
                void main() {
                    // Base color grid
                    vec3 color = vec3(0.05, 0.05, 0.1); 
                    
                    // Add glow based on elevation
                    // Positive (vElevation > 0) -> Red/Orange
                    // Negative (vElevation < 0) -> Blue/Cyan
                    if (vElevation > 0.0) {
                        float intensity = min(1.0, vElevation * 0.3);
                        color = mix(color, vec3(0.9, 0.1, 0.1), intensity);
                        // Add some yellow at peaks
                        color = mix(color, vec3(1.0, 0.8, 0.0), min(1.0, vElevation * 0.1));
                    } else if (vElevation < 0.0) {
                        float intensity = min(1.0, -vElevation * 0.3);
                        color = mix(color, vec3(0.1, 0.4, 0.9), intensity);
                        color = mix(color, vec3(0.1, 0.9, 1.0), min(1.0, -vElevation * 0.1));
                    }
                    
                    // Grid lines (procedural)
                    float grid1 = mod(vUv.x * ${segmentsX}.0, 1.0);
                    float grid2 = mod(vUv.y * ${segmentsY}.0, 1.0);
                    if (grid1 < 0.05 || grid2 < 0.05) {
                        color += vec3(0.2); // slight highlight on lines
                    }

                    gl_FragColor = vec4(color, 0.8);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide,
            wireframe: false
        });
    }, [segmentsX, segmentsY]);

    useFrame(() => {
        if (!geomRef.current) return;
        const positions = geomRef.current.attributes.position;
        const count = positions.count;

        for (let i = 0; i < count; i++) {
            const px = positions.getX(i);
            const py = positions.getY(i);
            
            // Convert 3D pos back to 2D canvas pos for formula
            // Center in 3D is (0,0), Center in 2D is (width/2, height/2)
            const cX = (px / scale) + (width || 1000) / 2;
            const cY = (py / scale) + (height || 800) / 2;

            let V = 0;
            for (let j = 0; j < charges.length; j++) {
                const c = charges[j];
                const dx = cX - c.x;
                const dy = cY - c.y;
                const r = Math.sqrt(dx * dx + dy * dy);
                if (r < 10) continue; // prevent infinity
                V += (c.q * 500) / r; // 500 is the visual strength factor
            }

            // z is the voltage
            const z = V * k;
            
            // Limit peak height to avoid glitchy super tall spikes
            const maxZ = 6.0;
            const clampedZ = Math.max(-maxZ, Math.min(maxZ, z));

            positions.setZ(i, clampedZ);
        }

        positions.needsUpdate = true;
    });

    return (
        <group rotation={[-Math.PI / 3, 0, 0]}>
            <mesh ref={meshRef} raycast={() => null}>
                <planeGeometry ref={geomRef} args={[w3d, h3d, segmentsX, segmentsY]} />
                <primitive object={customMaterial} attach="material" />
            </mesh>

            {/* Draw floating charge spheres in 3D space */}
            {charges.map(c => {
                const p3x = (c.x - (width || 1000) / 2) * scale;
                const p3y = (c.y - (height || 800) / 2) * scale;
                
                let V = 0;
                for (let j = 0; j < charges.length; j++) {
                    const c2 = charges[j];
                    if (c2.id === c.id) continue;
                    const dx = c.x - c2.x;
                    const dy = c.y - c2.y;
                    const r = Math.sqrt(dx * dx + dy * dy);
                    if (r < 10) continue;
                    V += (c2.q * 500) / r;
                }
                const selfZ = c.q > 0 ? 6.0 : -6.0;
                const z = V * k + selfZ;

                return (
                    <group key={c.id} position={[p3x, p3y, z]}>
                        <mesh raycast={() => null}>
                            <sphereGeometry args={[0.2, 16, 16]} />
                            <meshBasicMaterial color={c.q > 0 ? '#ef4444' : '#3b82f6'} />
                        </mesh>
                        <Sparkles count={20} scale={1} size={2} speed={0.5} opacity={1} color={c.q > 0 ? '#ef4444' : '#3b82f6'} />
                        <Html center position={[0, -0.4, 0]}>
                            <div className="text-white text-xs font-bold bg-black/50 px-1 rounded backdrop-blur border border-white/10 shadow-lg">
                                {c.q > 0 ? '+' : ''}{c.q}
                            </div>
                        </Html>
                    </group>
                );
            })}
        </group>
    );
};

export const VoltageTerrain3D = ({ charges, width, height }: VoltageTerrain3DProps) => {
    return (
        <div className="w-full h-full bg-[#020204]">
            <Canvas camera={{ position: [0, -6, 8], fov: 45 }}>
                <color attach="background" args={['#050508']} />
                <OrbitControls 
                    enableDamping 
                    maxPolarAngle={Math.PI / 2 - 0.1} // Prevent looking from below
                    minDistance={2} 
                    maxDistance={20}
                />
                
                <TerrainMesh charges={charges} width={width} height={height} />
                
                <Grid
                    infiniteGrid
                    fadeDistance={30}
                    sectionColor="#334155"
                    cellColor="#0f172a"
                    position={[0, 0, -6.1]}
                    rotation={[-Math.PI / 2, 0, 0]}
                />
            </Canvas>
            
            <div className="absolute top-4 left-4 pointer-events-none glass-panel px-4 py-2 rounded-xl text-xs text-slate-300 shadow-2xl">
                <span className="font-bold text-white mb-1 flex items-center gap-2">
                    ⛰️ ĐỊA HÌNH ĐIỆN THẾ 3D
                </span>
                Tương tác: Cuộn chuột để Zoom, Chuột trái để Xoay<br/>
                <span className="text-pink-400 mt-1 block">Đỉnh Đỏ = Điện thế cao (+)</span>
                <span className="text-blue-400">Vực Xanh = Điện thế thấp (-)</span>
            </div>
        </div>
    );
};

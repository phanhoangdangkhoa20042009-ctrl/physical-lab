import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stats, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { AlertTriangle, Activity, Thermometer } from 'lucide-react';

// Heavy Instanced Mesh Component
const HeavySwarm = ({ count = 3000 }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const lightRef = useRef<THREE.PointLight>(null);

    // Generate random data once
    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            const t = Math.random() * 100;
            const factor = 20 + Math.random() * 100;
            const speed = 0.01 + Math.random() / 200;
            const xFactor = -50 + Math.random() * 100;
            const yFactor = -50 + Math.random() * 100;
            const zFactor = -50 + Math.random() * 100;
            temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
        }
        return temp;
    }, [count]);

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state) => {
        if (!meshRef.current) return;

        particles.forEach((particle, i) => {
            let { factor, speed, xFactor, yFactor, zFactor } = particle;

            // Update time
            const t = particle.t += speed / 2;
            const a = Math.cos(t) + Math.sin(t * 1) / 10;
            const b = Math.sin(t) + Math.cos(t * 2) / 10;
            const s = Math.cos(t);

            // Update dummy object
            dummy.position.set(
                (particle.mx / 10) * a + xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 10,
                (particle.my / 10) * b + yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
                (particle.my / 10) * b + zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
            );
            dummy.scale.set(s, s, s);
            dummy.rotation.set(s * 5, s * 5, s * 5);
            dummy.updateMatrix();

            // Set matrix at index
            meshRef.current.setMatrixAt(i, dummy.matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;

        // Rotate light
        if (lightRef.current) {
            lightRef.current.position.x = Math.sin(state.clock.elapsedTime) * 50;
            lightRef.current.position.z = Math.cos(state.clock.elapsedTime) * 50;
        }
    });

    return (
        <>
            <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
                <dodecahedronGeometry args={[0.5, 0]} />
                <meshStandardMaterial color="#06b6d4" roughness={0.1} metalness={0.8} />
            </instancedMesh>
            <pointLight ref={lightRef} distance={100} intensity={5} color="orange" />
        </>
    );
};

const StressTestView: React.FC = () => {
    const [particleCount, setParticleCount] = useState(3000);
    const [isSimulating, setIsSimulating] = useState(true);

    return (
        <div className="w-full h-full relative bg-black overflow-hidden flex flex-col">
            {/* Header */}
            <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start pointer-events-none">
                <div className="glass-panel-heavy p-6 rounded-2xl pointer-events-auto">
                    <h1 className="text-3xl font-black text-red-500 uppercase flex items-center gap-3 tracking-tighter">
                        <AlertTriangle size={32} /> STRESS TEST UNIT
                    </h1>
                    <p className="text-slate-400 mt-2 text-sm max-w-md">
                        Hệ thống kiểm thử tải trọng đồ họa. Cảnh báo: Có thể gây lag hoặc treo trình duyệt trên thiết bị yếu.
                    </p>

                    <div className="mt-6 space-y-4">
                        <div className="flex items-center justify-between text-sm font-bold text-slate-300">
                            <span className="flex items-center gap-2"><Activity size={16} className="text-blue-400" /> Object Count</span>
                            <span className="text-blue-400">{particleCount}</span>
                        </div>
                        <input
                            type="range"
                            min="1000"
                            max="10000"
                            step="1000"
                            value={particleCount}
                            onChange={(e) => setParticleCount(Number(e.target.value))}
                            className="neon-slider"
                        />
                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsSimulating(!isSimulating)}
                                className={`flex-1 py-2 rounded-lg font-bold transition-all ${isSimulating ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-green-500/20 text-green-500 hover:bg-green-500/30'}`}
                            >
                                {isSimulating ? 'STOP SIMULATION' : 'RESUME'}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="glass-panel p-4 rounded-xl flex flex-col gap-2 pointer-events-auto">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Diagnostics</div>
                    <div className="flex items-center gap-2 text-green-400 font-mono text-sm">
                        <Thermometer size={14} /> GPU Temperature: N/A
                    </div>
                    {/* Stats is handled by R3F canvas, usually overlays top-left, we'll let it be */}
                </div>
            </div>

            {/* 3D Scene */}
            <div className="flex-1 w-full h-full bg-slate-900 relative">
                <Canvas camera={{ position: [0, 0, 50], fov: 60 }} dpr={[1, 2]}>
                    <WebGLGarbageCollector />
                    <Stats className="!absolute !top-auto !bottom-0 !left-0 !z-50" />
                    <color attach="background" args={['#050505']} />
                    <fog attach="fog" args={['#050505', 20, 100]} />

                    <ambientLight intensity={0.5} />
                    <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

                    {isSimulating && <HeavySwarm count={particleCount} />}

                    <OrbitControls autoRotate autoRotateSpeed={0.5} />
                </Canvas>
            </div>

            {/* Warning Overlay */}
            <div className="absolute bottom-6 right-6 z-10 glass-panel-subtle p-3 rounded-lg text-xs text-yellow-500/80 max-w-xs text-right hidden md:block">
                *FPS Should remain stable @ 60 for optimal experience.
            </div>
        </div>
    );
};

export default StressTestView;

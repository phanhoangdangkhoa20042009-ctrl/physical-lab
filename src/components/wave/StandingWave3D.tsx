import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { Plus, Minus, Activity, Sliders, ChevronRight, ChevronLeft, Info } from 'lucide-react';
import { useDockCollapse } from '@/src/core/hooks/useDockCollapse';

interface StringWaveProps {
    n: number;
    amplitude?: number;
    speed: number;
    workerRef: React.RefObject<Worker | null>;
    pointsBufferRef: React.RefObject<Float32Array | null>;
    fallbackPointsRef: React.RefObject<Float32Array | null>;
    useSAB: boolean;
}

const StringWave: React.FC<StringWaveProps> = ({ 
    n = 1, 
    amplitude = 1, 
    speed = 2,
    workerRef,
    pointsBufferRef,
    fallbackPointsRef,
    useSAB
}) => {
    const points = useMemo(() => {
        return new Array(100).fill(0).map((_, i) => new THREE.Vector3((i / 100) * 10 - 5, 0, 0));
    }, []);

    const ref = useRef<any>(null);

    useFrame((state, delta) => {
        const worker = workerRef.current;
        if (ref.current && worker) {
            // Send tick to worker
            worker.postMessage({
                type: 'TICK_STANDING_WAVE',
                payload: { n, amplitude, speed, numPoints: 100, dtReal: delta }
            });

            const positions = ref.current.geometry.attributes.position.array;
            
            if (useSAB && pointsBufferRef.current) {
                const pointsBuf = pointsBufferRef.current;
                for (let i = 0; i < 100; i++) {
                    positions[i * 3 + 1] = pointsBuf[i];
                }
            } else if (fallbackPointsRef.current) {
                const fallback = fallbackPointsRef.current;
                for (let i = 0; i < 100; i++) {
                    positions[i * 3 + 1] = fallback[i];
                }
            }
            
            ref.current.geometry.attributes.position.needsUpdate = true;
        }
    });

    return (
        <line ref={ref}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={points.length}
                    array={new Float32Array(points.length * 3).map((_, i) => i % 3 === 0 ? (Math.floor(i / 3) / 100) * 10 - 5 : 0)}
                    itemSize={3}
                />
            </bufferGeometry>
            <lineBasicMaterial color="#ef4444" linewidth={3} />
        </line>
    );
};

const StandingWave3D: React.FC = () => {
    const [harmonic, setHarmonic] = useState(1);
    const [speed, setSpeed] = useState(2);
    
    const { isCollapsed, toggleCollapse, resetIdleTimer } = useDockCollapse();

    // Component-scoped Web Worker refs
    const workerRef = useRef<Worker | null>(null);
    const pointsBufferRef = useRef<Float32Array | null>(null);
    const fallbackPointsRef = useRef<Float32Array | null>(null);
    const useSAB = typeof SharedArrayBuffer !== 'undefined';

    useEffect(() => {
        // Instantiate Worker safely
        let worker: Worker | null = null;
        try {
            worker = new Worker(new URL('../../workers/wave.worker.ts', import.meta.url));
            workerRef.current = worker;
        } catch (e) {
            console.error("Failed to initialize Standing Wave Web Worker:", e);
            return;
        }

        const sabState = useSAB ? new SharedArrayBuffer(1 * 4) : undefined;
        const sabPoints = useSAB ? new SharedArrayBuffer(100 * 4) : undefined;
        pointsBufferRef.current = sabPoints ? new Float32Array(sabPoints) : null;

        worker.postMessage({
            type: 'INIT',
            payload: { sabState, sabPoints }
        });

        if (!useSAB) {
            worker.onmessage = (e) => {
                if (e.data.type === 'STATE_UPDATE') {
                    fallbackPointsRef.current = e.data.points;
                }
            };
        }

        return () => {
            worker?.terminate();
        };
    }, [useSAB]);

    // Canvas Auto-Resize trigger
    useEffect(() => {
        const timer = setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 310); // Transition delay 310ms
        return () => clearTimeout(timer);
    }, [isCollapsed]);

    // Calculate node and antinode positions
    const nodePositions = useMemo(() => {
        const L = 10; // total length of the string
        const positions = [];
        for (let k = 0; k <= harmonic; k++) {
            positions.push(-5 + (k * L) / harmonic);
        }
        return positions;
    }, [harmonic]);

    const antinodePositions = useMemo(() => {
        const L = 10;
        const positions = [];
        for (let k = 0; k < harmonic; k++) {
            positions.push(-5 + ((k + 0.5) * L) / harmonic);
        }
        return positions;
    }, [harmonic]);

    return (
        <div className="flex flex-row h-full w-full bg-[#050508] relative font-sans overflow-hidden">
            {/* COLLAPSIBLE LEFT SIDEBAR */}
            <div 
                className="transition-[width] duration-300 ease-in-out overflow-hidden flex flex-col h-full shrink-0 border-r border-white/10 bg-[#0a0f18] z-20 shadow-[10px_0_40px_rgba(0,0,0,0.5)]"
                style={{ width: isCollapsed ? '0px' : '320px' }}
                onMouseEnter={resetIdleTimer}
                onMouseMove={resetIdleTimer}
            >
                <div className={`w-[320px] shrink-0 p-6 flex flex-col h-full gap-6 transition-opacity duration-300 ${isCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="font-bold text-white tracking-wider flex items-center gap-2">
                            <Activity size={18} className="text-cyan-400" /> SÓNG DỪNG
                        </h3>
                        <button 
                            onClick={toggleCollapse}
                            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                        >
                            <ChevronLeft size={18} />
                        </button>
                    </div>

                    {/* Harmonic Control */}
                    <div className="flex flex-col gap-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            Họa âm (n)
                        </span>
                        <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-2 mt-1">
                            <button 
                                onClick={() => setHarmonic(Math.max(1, harmonic - 1))} 
                                className="p-2 rounded-lg bg-cyan-900/30 border border-cyan-500/30 hover:bg-cyan-900/50 hover:border-cyan-500/50 text-cyan-400 transition-all"
                                title="Giảm số họa âm (giảm số bó sóng)"
                            >
                                <Minus size={16} />
                            </button>
                            <span className="text-2xl font-mono font-bold text-white w-12 text-center" title="Số bó sóng dừng trên dây">{harmonic}</span>
                            <button 
                                onClick={() => setHarmonic(Math.min(10, harmonic + 1))} 
                                className="p-2 rounded-lg bg-cyan-900/30 border border-cyan-500/30 hover:bg-cyan-900/50 hover:border-cyan-500/50 text-cyan-400 transition-all"
                                title="Tăng số họa âm (tăng số bó sóng)"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Speed Control */}
                    <div className="flex flex-col gap-2 mt-2">
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Sliders size={16} className="text-pink-400" /> Tốc độ
                            </span>
                            <span className="font-mono text-white text-sm font-bold">{speed.toFixed(1)}x</span>
                        </div>
                        <input 
                            type="range" 
                            min="0" 
                            max="10" 
                            step="0.1" 
                            value={speed} 
                            onChange={(e) => setSpeed(Number(e.target.value))} 
                            className="neon-slider mt-2 w-full" 
                            title="Điều chỉnh tốc độ lan truyền sóng cơ học"
                        />
                    </div>
                </div>
            </div>

            {/* Main Canvas Container */}
            <div 
                className="flex-1 relative cursor-crosshair shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-10"
                onMouseMove={resetIdleTimer}
                onMouseEnter={resetIdleTimer}
            >
                {/* Standing Wave Formula Info Card — INSIDE canvas container so absolute positioning works */}
                <div className="absolute top-4 right-4 z-30 bg-black/75 backdrop-blur-xl border border-cyan-500/20 rounded-2xl p-4 text-xs max-w-[240px] pointer-events-none shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                    <h4 className="text-cyan-400 font-bold mb-2 flex items-center gap-1.5">
                        <Info size={14} /> Công thức Sóng Dừng
                    </h4>
                    <div className="space-y-1.5">
                        <div className="font-mono text-white bg-white/5 p-2 rounded-lg text-center border border-cyan-500/10 text-sm">
                            λₙ = 2L/n = <span className="text-cyan-300 font-bold">{(10 / harmonic * 2).toFixed(2)} m</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                            Chiều dài dây L = 10 m, họa âm n = <span className="text-white font-bold">{harmonic}</span>
                        </p>
                        <div className="pt-2 border-t border-white/5 space-y-1.5 text-[10px]">
                            <div className="flex items-center gap-2 text-slate-300">
                                <span className="w-3 h-3 rounded-full bg-red-500 inline-block shrink-0 shadow-[0_0_8px_#ef4444]" />
                                <span><strong className="text-red-400">{harmonic + 1}</strong> Nút sóng (biên độ = 0)</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-300">
                                <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block shrink-0 shadow-[0_0_8px_#facc15]" />
                                <span><strong className="text-yellow-300">{harmonic}</strong> Bụng sóng (biên độ max)</span>
                            </div>
                            <div className="mt-1 pt-1.5 border-t border-white/5 text-slate-500">
                                Tần số: fₙ = n·v / 2L
                            </div>
                        </div>
                    </div>
                </div>
                {/* FLOATING EXPAND BUTTON */}
                {isCollapsed && (
                    <button
                        onClick={toggleCollapse}
                        className="absolute left-4 top-4 z-30 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all hover:scale-105 flex items-center justify-center backdrop-blur-md"
                    >
                        <ChevronRight size={20} />
                    </button>
                )}

                <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true }} camera={{ position: [0, 2, 12], fov: 45 }}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#050508']} />

                    <ambientLight intensity={0.5} />
                    <pointLight position={[5, 5, 5]} intensity={1} />
                    <OrbitControls makeDefault maxPolarAngle={Math.PI / 2} />

                    {/* String visualizer */}
                    <StringWave 
                        n={harmonic} 
                        speed={speed} 
                        workerRef={workerRef}
                        pointsBufferRef={pointsBufferRef}
                        fallbackPointsRef={fallbackPointsRef}
                        useSAB={useSAB}
                    />

                    {/* Reference Line */}
                    <Line points={[[-5, 0, 0], [5, 0, 0]]} color="gray" opacity={0.3} transparent lineWidth={1} />

                    {/* Red spheres at nodes */}
                    {nodePositions.map((x, i) => (
                        <mesh key={`node-${i}`} position={[x, 0, 0]}>
                            <sphereGeometry args={[0.15, 16, 16]} />
                            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
                        </mesh>
                    ))}

                    {/* Yellow spheres at antinodes */}
                    {antinodePositions.map((x, i) => (
                        <mesh key={`anti-${i}`} position={[x, 0, 0]}>
                            <sphereGeometry args={[0.1, 16, 16]} />
                            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.8} />
                        </mesh>
                    ))}

                    {/* Mounts */}
                    <group position={[-5, 0, 0]}>
                        <RoundedBox args={[0.2, 0.5, 0.5]} radius={0.05}>
                            <meshStandardMaterial color="#475569" />
                        </RoundedBox>
                    </group>
                    <group position={[5, 0, 0]}>
                        <RoundedBox args={[0.2, 0.5, 0.5]} radius={0.05}>
                            <meshStandardMaterial color="#475569" />
                        </RoundedBox>
                    </group>

                    <gridHelper args={[12, 12, 0x333333, 0x111111]} position={[0, -1, 0]} />
                </Canvas>
            </div>
        </div>
    );
};

export default StandingWave3D;


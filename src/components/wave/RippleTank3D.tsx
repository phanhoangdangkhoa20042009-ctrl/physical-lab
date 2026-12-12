import React, { useRef, useState, useMemo, useEffect, useCallback } from 'react';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { RippleMaterial } from './RippleShader';
import * as THREE from 'three';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { Vector2 } from 'three';
import { MousePointer2, Plus, Trash2, Sliders, Play, Pause, Waves, Eye, Target, ChevronLeft, ChevronRight, Box } from 'lucide-react';
import { useDockCollapse } from '@/src/core/hooks/useDockCollapse';

// ==========================================
// CONSTANTS (safe at module level — immutable)
// ==========================================
const USE_SAB = typeof SharedArrayBuffer !== 'undefined';

// Register Shader (safe at module level)
extend({ RippleMaterial });

interface Source {
    id: string;
    position: [number, number, number]; // World pos
    freq: number;
    amp: number;
    color: string;
}

const RippleTankContent: React.FC<{
    sources: Source[],
    setSources: React.Dispatch<React.SetStateAction<Source[]>>,
    simSpeed: number,
    isPaused: boolean,
    selectedId: string | null,
    setSelectedId: (id: string | null) => void,
    highContrast: boolean,
    viewMode: '3d' | '2d'
}> = ({ sources, setSources, simSpeed, isPaused, selectedId, setSelectedId, highContrast, viewMode }) => {
    const materialRef = useRef<THREE.ShaderMaterial & { uTime: number, uHighContrast: number, uSources: Vector2[], uSourceConfig: Vector2[], uSourceCount: number }>(null);
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const draggingIdRef = useRef<string | null>(null); // mutable ref for DOM event closure
    const { camera, gl } = useThree();
    const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
    const dragRaycaster = useMemo(() => new THREE.Raycaster(), []);
    const dragTarget = useMemo(() => new THREE.Vector3(), []);

    // ── Worker lifecycle (BUG-021 fix: tidak bocor ketika unmount) ──
    const workerRef = useRef<Worker | null>(null);
    const stateBufferRef = useRef<Float32Array | null>(null);
    const fallbackTimeRef = useRef<number>(0);

    useEffect(() => {
        // Khởi tạo Worker bên trong component safely
        const sabState = USE_SAB ? new SharedArrayBuffer(1 * 4) : undefined;
        let worker: Worker | null = null;
        try {
            worker = new Worker(
                new URL('../../workers/wave.worker.ts', import.meta.url)
            );
            workerRef.current = worker;
        } catch (e) {
            console.error("Failed to initialize Ripple Tank Web Worker:", e);
            return;
        }

        stateBufferRef.current = sabState ? new Float32Array(sabState) : null;
        fallbackTimeRef.current = 0;

        worker.postMessage({ type: 'INIT', payload: { sabState } });

        if (!USE_SAB) {
            worker.onmessage = (e) => {
                if (e.data.type === 'STATE_UPDATE') {
                    fallbackTimeRef.current = e.data.time;
                }
            };
        }

        // Cleanup: terminate worker khi component unmount
        return () => {
            worker?.terminate();
            workerRef.current = null;
        };
    }, []); // chỉ chạy 1 lần khi mount

    const posArray = useMemo(() => new Array(8).fill(0).map(() => new Vector2(0, 0)), []);
    const configArray = useMemo(() => new Array(8).fill(0).map(() => new Vector2(0, 0)), []);

    useFrame((state, delta) => {
        const worker = workerRef.current;
        if (!worker) return;
        if (materialRef.current && !isPaused) {
            // Send tick to worker
            worker.postMessage({
                type: 'TICK_RIPPLE',
                payload: { speed: simSpeed, dtReal: delta }
            });

            // Read state from SAB or fallback ref
            const globalTime = (USE_SAB && stateBufferRef.current)
                ? stateBufferRef.current[0]
                : fallbackTimeRef.current;
            
            materialRef.current.uTime = globalTime;
            materialRef.current.uHighContrast = highContrast ? 1.0 : 0.0;

            sources.forEach((s, i) => {
                if (i < 8) {
                    // Map world X,Z (-15..15) to UV (0..1)
                    // Shader expects 0..1 UV mapped to -15..15 world
                    const u = (s.position[0] / 30) + 0.5;
                    const v = (s.position[2] / 30) + 0.5;
                    posArray[i].set(u, v);
                    configArray[i].set(s.freq, s.amp);
                }
            });

            materialRef.current.uSources = posArray;
            materialRef.current.uSourceConfig = configArray;
            materialRef.current.uSourceCount = sources.length;
        } else if (materialRef.current) {
            // Still update contrast even when paused
            materialRef.current.uHighContrast = highContrast ? 1.0 : 0.0;
        }
    });

    // DOM-level drag handler — avoids ThreeEvent.point inaccuracy with rotated cameras
    useEffect(() => {
        const canvas = gl.domElement;
        const handleDomPointerMove = (e: PointerEvent) => {
            if (!draggingIdRef.current) return;
            const rect = canvas.getBoundingClientRect();
            const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            dragRaycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
            if (dragRaycaster.ray.intersectPlane(dragPlane, dragTarget)) {
                const x = Math.max(-14.5, Math.min(14.5, dragTarget.x));
                const z = Math.max(-14.5, Math.min(14.5, dragTarget.z));
                setSources(prev => prev.map(s =>
                    s.id === draggingIdRef.current ? { ...s, position: [x, 0, z] as [number, number, number] } : s
                ));
            }
        };
        const handleDomPointerUp = () => {
            draggingIdRef.current = null;
            setDraggingId(null);
        };
        canvas.addEventListener('pointermove', handleDomPointerMove);
        canvas.addEventListener('pointerup', handleDomPointerUp);
        return () => {
            canvas.removeEventListener('pointermove', handleDomPointerMove);
            canvas.removeEventListener('pointerup', handleDomPointerUp);
        };
    }, [camera, gl, dragPlane, dragRaycaster, dragTarget, setSources]);

    return (
        <group>
            <OrbitControls
                makeDefault
                enableRotate={viewMode === '3d'}
                maxPolarAngle={viewMode === '3d' ? Math.PI / 2 - 0.1 : 0}
                minDistance={10}
                maxDistance={60}
                target={[0, 0, 0]}
                enabled={!draggingId} // DISABLE CONTROLS WHEN DRAGGING
            />
            <ambientLight intensity={0.5} />
            <pointLight position={[0, 20, 0]} intensity={1.5} />

            {/* Invisible Raycast Plane — kept only to ensure proper hit detection for source handles */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                visible={false}
                scale={[100, 100, 1]}
            >
                <planeGeometry />
                <meshBasicMaterial />
            </mesh>

            {/* The Water Surface - 30x30 Area */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} >
                <planeGeometry args={[30, 30, 256, 256]} />
                <rippleMaterial ref={materialRef} transparent side={THREE.DoubleSide} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <planeGeometry args={[30, 30]} />
                <meshBasicMaterial color="red" wireframe />
            </mesh>

            {/* Source Handles */}
            {sources.map(s => (
                <mesh
                    key={s.id}
                    position={s.position}
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        draggingIdRef.current = s.id; // sync mutable ref immediately
                        setDraggingId(s.id);
                        setSelectedId(s.id);
                        // @ts-ignore
                        e.target.setPointerCapture?.(e.pointerId);
                    }}
                    onPointerUp={(e) => {
                        e.stopPropagation();
                        draggingIdRef.current = null;
                        setDraggingId(null);
                        // @ts-ignore
                        e.target.releasePointerCapture?.(e.pointerId);
                    }}
                    onPointerEnter={() => { (document.querySelector('canvas') as HTMLCanvasElement | null)?.style.setProperty('cursor', 'grab'); }}
                    onPointerLeave={() => { (document.querySelector('canvas') as HTMLCanvasElement | null)?.style.setProperty('cursor', 'auto'); }}
                >
                    <sphereGeometry args={[0.6, 32, 32]} />
                    <meshStandardMaterial
                        color={selectedId === s.id ? "#facc15" : "#22d3ee"}
                        emissive={selectedId === s.id ? "#facc15" : "#000000"}
                        emissiveIntensity={0.8}
                    />
                    {/* Halo for better visibility */}
                    {selectedId === s.id && (
                        <mesh scale={[1.5, 1.5, 1.5]}>
                            <sphereGeometry args={[0.5, 16, 16]} />
                            <meshBasicMaterial color="#facc15" transparent opacity={0.2} wireframe />
                        </mesh>
                    )}
                </mesh>
            ))}

            <gridHelper args={[30, 30, 0x444444, 0x111111]} position={[0, -0.5, 0]} />
        </group>
    );
};

const RippleTank3D: React.FC = () => {
    const [sources, setSources] = useState<Source[]>([
        { id: '1', position: [-5, 0, 0], freq: 3.0, amp: 1.0, color: '#22d3ee' },
        { id: '2', position: [5, 0, 0], freq: 3.0, amp: 1.0, color: '#22d3ee' }
    ]);
    const [simSpeed, setSimSpeed] = useState(1.0);
    const [isPaused, setIsPaused] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<1 | 2>(1);

    const [highContrast, setHighContrast] = useState(false);
    const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
    
    const { isCollapsed, toggleCollapse, resetIdleTimer } = useDockCollapse({ autoCollapseMs: 8000 });

    useEffect(() => {
        const timer = setTimeout(() => window.dispatchEvent(new Event('resize')), 310);
        return () => clearTimeout(timer);
    }, [isCollapsed]);

    const addSource = () => {
        if (sources.length >= 8) return;
        const newId = Math.random().toString();
        setSources([...sources, {
            id: newId,
            position: [(Math.random() - 0.5) * 10, 0, (Math.random() - 0.5) * 10],
            freq: 3.0,
            amp: 1.0,
            color: '#22d3ee'
        }]);
        setSelectedId(newId);
    };

    const removeSource = (id: string) => {
        setSources(sources.filter(s => s.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    const updateSelected = (updates: Partial<Source>) => {
        if (!selectedId) return;
        setSources(sources.map(s => s.id === selectedId ? { ...s, ...updates } : s));
    };

    const selectedSource = sources.find(s => s.id === selectedId);

    // Camera Config based on View Mode
    const cameraProps = viewMode === '3d'
        ? { position: [0, 20, 20] as const, fov: 45 }
        : { position: [0, 40, 0] as const, fov: 30 }; // Top down view

    return (
        <div className="flex flex-row h-full w-full bg-[#050508] relative font-sans overflow-hidden text-slate-200">
            {/* ── Left Sidebar: Controls ── */}
            <div 
                className="transition-[width] duration-300 ease-in-out overflow-hidden flex flex-col h-full shrink-0 border-r border-white/10 z-20 shadow-[10px_0_40px_rgba(0,0,0,0.5)] bg-[#0a0f18]"
                style={{ width: isCollapsed ? '0px' : '320px' }}
                onMouseEnter={resetIdleTimer}
                onMouseMove={resetIdleTimer}
            >
                <div className={`w-[320px] shrink-0 flex flex-col h-full transition-opacity duration-300 ${isCollapsed ? 'opacity-0' : 'opacity-100'} overflow-y-auto`}>
                    {/* Header */}
                    <div className="p-6 pb-0">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                            <h2 className="text-sm font-bold text-white font-display flex items-center gap-2">
                                <Waves className="text-cyan-400" size={20} />
                                Giao Thoa Sóng
                            </h2>
                            <button 
                                onClick={toggleCollapse}
                                className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                            >
                                <ChevronLeft size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex px-6 pt-4 gap-2">
                        <button 
                            onClick={() => setActiveTab(1)}
                            className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-md transition-all ${activeTab === 1 ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 border border-transparent'}`}
                        >
                            Nguồn
                        </button>
                        <button 
                            onClick={() => setActiveTab(2)}
                            className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-md transition-all ${activeTab === 2 ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30' : 'text-slate-400 hover:bg-white/5 border border-transparent'}`}
                        >
                            Cài Đặt
                        </button>
                    </div>

                    {/* Tab 1: Sources */}
                    <div className={`flex-1 p-6 flex-col gap-6 overflow-y-auto custom-scroll ${activeTab === 1 ? 'flex' : 'hidden'}`}>
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Target size={14}/> Các Nguồn ({sources.length}/8)</h3>
                            <button onClick={addSource} disabled={sources.length >= 8} className="text-[10px] px-3 py-1.5 bg-cyan-900/30 border border-cyan-500/30 text-cyan-400 rounded hover:bg-cyan-900/50 hover:border-cyan-500/50 disabled:opacity-50 transition-all font-bold flex items-center gap-1">
                                <Plus size={14} /> Thêm
                            </button>
                        </div>
                        
                        <div className="space-y-2 flex-1">
                            {sources.map((s, idx) => (
                                <div
                                    key={s.id}
                                    onClick={() => setSelectedId(s.id)}
                                    className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${selectedId === s.id ? 'bg-cyan-900/30 border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.15)]' : 'bg-black/40 border-white/5 hover:bg-white/5 hover:border-white/10'}`}
                                >
                                    <span className={`text-[10px] font-bold ${selectedId === s.id ? 'text-cyan-300' : 'text-slate-400'}`}>Nguồn {idx + 1}</span>
                                    <button onClick={(e) => { e.stopPropagation(); removeSource(s.id); }} className="text-slate-600 hover:text-red-400 transition-colors" aria-label={`Xóa nguồn ${idx + 1}`}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {selectedSource ? (
                            <div className="mt-4 pt-4 border-t border-white/10">
                                <h4 className="text-[10px] font-bold text-cyan-300 flex items-center gap-2 mb-4 uppercase tracking-widest">
                                    <Sliders size={14} /> Cấu hình Nguồn {sources.findIndex(s => s.id === selectedSource.id) + 1}
                                </h4>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <span>Tần số (f)</span><span className="text-white font-mono">{selectedSource.freq.toFixed(1)} Hz</span>
                                        </div>
                                        <input type="range" min="0.5" max="10" step="0.1" value={selectedSource.freq} onChange={(e) => updateSelected({ freq: Number(e.target.value) })} className="neon-slider w-full" aria-label="Tần số" />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <span>Biên độ (A)</span><span className="text-white font-mono">{selectedSource.amp.toFixed(1)}</span>
                                        </div>
                                        <input type="range" min="0" max="3" step="0.1" value={selectedSource.amp} onChange={(e) => updateSelected({ amp: Number(e.target.value) })} className="neon-slider w-full" aria-label="Biên độ" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="mt-4 flex flex-col items-center justify-center text-slate-500 opacity-50 space-y-2 text-center p-4">
                                <MousePointer2 size={24} className="text-slate-600" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Chọn nguồn để cấu hình</span>
                            </div>
                        )}
                    </div>

                    {/* Tab 2: Settings */}
                    <div className={`flex-1 p-6 flex-col gap-6 overflow-y-auto custom-scroll ${activeTab === 2 ? 'flex' : 'hidden'}`}>
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Chế độ xem</h3>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => setViewMode('3d')} className={`py-2 rounded-lg text-[10px] font-bold transition-all border ${viewMode === '3d' ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5'}`}>
                                    Góc nhìn 3D
                                </button>
                                <button onClick={() => setViewMode('2d')} className={`py-2 rounded-lg text-[10px] font-bold transition-all border ${viewMode === '2d' ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5'}`}>
                                    Từ trên (2D)
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mô phỏng</h3>
                            <div className="flex gap-2">
                                <button onClick={() => setIsPaused(!isPaused)} className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 transition-all ${isPaused ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}>
                                    {isPaused ? <><Play size={14} /> Tiếp tục</> : <><Pause size={14} /> Tạm dừng</>}
                                </button>
                                <button onClick={() => setHighContrast(!highContrast)} className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 transition-all ${highContrast ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}>
                                    <Eye size={14} /> {highContrast ? 'Tắt HD' : 'Tương phản'}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4 pt-2 border-t border-white/10">
                            <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                                <span>Tốc độ (Speed)</span><span className="text-cyan-400">{simSpeed.toFixed(1)}x</span>
                            </div>
                            <input type="range" min="0" max="3" step="0.1" value={simSpeed} onChange={(e) => setSimSpeed(Number(e.target.value))} className="neon-slider w-full" aria-label="Tốc độ" />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Main Canvas ── */}
            <div 
                className="flex-1 relative shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-10"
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

                <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true }} camera={cameraProps}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#050508']} />

                    {/* View Controller is now handled inside RippleTankContent */}
                    <RippleTankContent
                        sources={sources}
                        setSources={setSources}
                        simSpeed={simSpeed}
                        isPaused={isPaused}
                        selectedId={selectedId}
                        setSelectedId={setSelectedId}
                        highContrast={highContrast}
                        viewMode={viewMode}
                    />
                </Canvas>
                
                <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#050508]/50 px-4 py-2 rounded-full text-[10px] text-slate-300 backdrop-blur pointer-events-none flex items-center gap-2 border border-white/10 z-10 uppercase tracking-wider font-bold">
                    <MousePointer2 size={14} className="text-cyan-500" /> Kéo thả quả cầu phát sóng trên không gian 3D để đổi vị trí
                </div>

                {/* FLOATING CONTROLS */}
                <div className="absolute bottom-6 right-6 z-30 flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/10 p-2 rounded-xl shadow-lg">
                    <button
                        onClick={() => setIsPaused(!isPaused)}
                        className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
                            isPaused 
                            ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/30' 
                            : 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/30'
                        }`}
                        title={isPaused ? "Tiếp tục" : "Tạm dừng"}
                    >
                        {isPaused ? <Play size={16} /> : <Pause size={16} />}
                    </button>
                    <button
                        onClick={() => setHighContrast(!highContrast)}
                        className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
                            highContrast 
                            ? 'bg-red-500/20 border-red-500/30 text-red-400 hover:bg-red-500/30' 
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                        }`}
                        title="Đổi tương phản"
                    >
                        <Eye size={16} />
                    </button>
                    <button
                        onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                        className="p-2.5 rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center"
                        title={viewMode === '3d' ? "Góc nhìn 2D" : "Góc nhìn 3D"}
                    >
                        <Box size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RippleTank3D;

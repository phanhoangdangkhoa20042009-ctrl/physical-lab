import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Play, Pause, RefreshCw, Eye, Waves, Layers } from 'lucide-react';

interface WaterSlitLabProps {
    defaultMode?: 'single' | 'double';
}

const WaterMesh = ({
    slitCount,
    slitDist,
    slitWidth,
    wavelength,
    frequency,
    amplitude,
    isPaused,
    viewMode
}: {
    slitCount: 1 | 2;
    slitDist: number;
    slitWidth: number;
    wavelength: number;
    frequency: number;
    amplitude: number;
    isPaused: boolean;
    viewMode: '3d' | '2d';
}) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const geometryRef = useRef<THREE.PlaneGeometry>(null);
    const timeRef = useRef(0);

    const SEG_X = 140;
    const SEG_Y = 140;
    const SIZE_X = 14;
    const SIZE_Y = 14;

    // Color array for vertex colors
    const colors = useMemo(() => {
        return new Float32Array((SEG_X + 1) * (SEG_Y + 1) * 3);
    }, [SEG_X, SEG_Y]);

    useEffect(() => {
        if (geometryRef.current) {
            geometryRef.current.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        }
    }, [colors]);

    useFrame((_, delta) => {
        if (!isPaused) {
            timeRef.current += delta * frequency * 2 * Math.PI;
        }

        const geo = geometryRef.current;
        if (!geo) return;

        const pos = geo.attributes.position;
        const colorAttr = geo.attributes.color;
        const count = pos.count;
        const time = timeRef.current;
        const k = (2 * Math.PI) / wavelength;

        const s1_y = slitCount === 2 ? -slitDist / 2 : 0;
        const s2_y = slitCount === 2 ? slitDist / 2 : 0;

        for (let i = 0; i < count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);

            let z = 0;

            if (x < 0) {
                // Sóng phẳng tới từ nguồn bên trái (x < 0)
                const phase = k * (x + 7) - time;
                z = amplitude * 0.45 * Math.cos(phase);
            } else {
                // Sóng thứ cấp lan tỏa sau khe chắn (x >= 0)
                if (slitCount === 1) {
                    const r = Math.sqrt(x * x + y * y);
                    const atten = Math.max(0.12, 1.0 / Math.sqrt(r + 0.6));
                    z = amplitude * atten * Math.cos(k * r - time);
                } else {
                    const r1 = Math.sqrt(x * x + (y - s1_y) * (y - s1_y));
                    const r2 = Math.sqrt(x * x + (y - s2_y) * (y - s2_y));
                    const atten1 = Math.max(0.1, 0.75 / Math.sqrt(r1 + 0.6));
                    const atten2 = Math.max(0.1, 0.75 / Math.sqrt(r2 + 0.6));
                    z = amplitude * (atten1 * Math.cos(k * r1 - time) + atten2 * Math.cos(k * r2 - time));
                }
            }

            // In 3D: height displacement. In 2D: subtle height displacement for shading
            pos.setZ(i, viewMode === '3d' ? z : z * 0.2);

            // Dynamic Vertex Shading for 2D & 3D: Wave Crest (bright cyan/white), Trough (deep navy)
            if (colorAttr) {
                const normVal = Math.max(-1, Math.min(1, z / (amplitude || 0.4)));
                // normVal in [-1, 1]
                let r = 0.05 + 0.25 * (normVal + 1) * 0.5;
                let g = 0.35 + 0.60 * (normVal + 1) * 0.5;
                let b = 0.60 + 0.40 * (normVal + 1) * 0.5;

                // Extra bright highlights on crests
                if (normVal > 0.6) {
                    const boost = (normVal - 0.6) / 0.4;
                    r += boost * 0.6;
                    g += boost * 0.4;
                    b += boost * 0.2;
                }

                colorAttr.setXYZ(i, Math.min(1, r), Math.min(1, g), Math.min(1, b));
            }
        }

        pos.needsUpdate = true;
        if (colorAttr) colorAttr.needsUpdate = true;
        geo.computeVertexNormals();
    });

    return (
        <group rotation={[-Math.PI / 2, 0, 0]}>
            {/* Water Surface Mesh */}
            <mesh ref={meshRef} receiveShadow>
                <planeGeometry ref={geometryRef} args={[SIZE_X, SIZE_Y, SEG_X, SEG_Y]} />
                <meshStandardMaterial
                    vertexColors
                    roughness={0.2}
                    metalness={0.15}
                    wireframe={false}
                />
            </mesh>

            {/* Barrier Obstacle Wall at x = 0 */}
            <group position={[0, 0, 0.35]}>
                {slitCount === 1 ? (
                    <>
                        <mesh position={[0, (SIZE_Y / 2 + slitWidth / 2) / 2, 0]}>
                            <boxGeometry args={[0.3, SIZE_Y / 2 - slitWidth / 2, 0.7]} />
                            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
                        </mesh>
                        <mesh position={[0, -(SIZE_Y / 2 + slitWidth / 2) / 2, 0]}>
                            <boxGeometry args={[0.3, SIZE_Y / 2 - slitWidth / 2, 0.7]} />
                            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
                        </mesh>
                    </>
                ) : (
                    <>
                        <mesh position={[0, (SIZE_Y / 2 + (slitDist / 2 + slitWidth / 2)) / 2, 0]}>
                            <boxGeometry args={[0.3, SIZE_Y / 2 - (slitDist / 2 + slitWidth / 2), 0.7]} />
                            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
                        </mesh>
                        <mesh position={[0, 0, 0]}>
                            <boxGeometry args={[0.3, Math.max(0.1, slitDist - slitWidth), 0.7]} />
                            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
                        </mesh>
                        <mesh position={[0, -(SIZE_Y / 2 + (slitDist / 2 + slitWidth / 2)) / 2, 0]}>
                            <boxGeometry args={[0.3, SIZE_Y / 2 - (slitDist / 2 + slitWidth / 2), 0.7]} />
                            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
                        </mesh>
                    </>
                )}
            </group>

            {/* Slit Markers & Labels */}
            {slitCount === 2 && (
                <group position={[0, 0, 0.8]}>
                    <Text position={[-0.4, -slitDist / 2, 0]} fontSize={0.28} color="#38bdf8" anchorX="right">
                        Khe S₁
                    </Text>
                    <Text position={[-0.4, slitDist / 2, 0]} fontSize={0.28} color="#38bdf8" anchorX="right">
                        Khe S₂
                    </Text>
                </group>
            )}
        </group>
    );
};

export const WaterSlitLab3D: React.FC<WaterSlitLabProps> = () => {
    const [slitCount, setSlitCount] = useState<1 | 2>(2);
    const [slitDist, setSlitDist] = useState<number>(2.5); // Khoảng cách giữa 2 khe d (m)
    const [slitWidth, setSlitWidth] = useState<number>(0.6); // Bề rộng khe a (m)
    const [wavelength, setWavelength] = useState<number>(1.2); // Bước sóng lambda (m)
    const [frequency, setFrequency] = useState<number>(1.5); // Tần số f (Hz)
    const [amplitude, setAmplitude] = useState<number>(0.4);
    const [isPaused, setIsPaused] = useState<boolean>(true); // Mặc định dừng để người dùng tự điều khiển
    const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

    const fringeSpacing = useMemo(() => {
        if (slitCount === 1) return 0;
        return (wavelength * 5.0) / slitDist;
    }, [slitCount, wavelength, slitDist]);

    return (
        <div className="w-full h-full relative flex bg-[#030712] text-white overflow-hidden">
            {/* Control Sidebar */}
            <div className="w-[310px] shrink-0 h-full bg-[#080d18]/95 backdrop-blur-2xl border-r border-white/10 p-4 flex flex-col justify-between z-30 shadow-[10px_0_30px_rgba(0,0,0,0.6)] overflow-y-auto custom-scrollbar">
                <div className="space-y-4">
                    {/* Header */}
                    <div className="border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs tracking-wider uppercase mb-1">
                            <Waves size={16} /> GIAO THOA SÓNG NƯỚC QUA KHE
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            Mô phỏng 2D/3D hiện tượng sóng nước lan truyền qua khe hẹp sinh ra các sóng tròn đồng bộ giao thoa trên mặt nước.
                        </p>
                    </div>

                    {/* Play / Pause / Reset */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsPaused(!isPaused)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                                isPaused
                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                                    : 'bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30'
                            }`}
                        >
                            {isPaused ? <><Play size={14} /> BẮT ĐẦU</> : <><Pause size={14} /> TẠM DỪNG</>}
                        </button>
                        <button
                            onClick={() => {
                                setSlitCount(2);
                                setSlitDist(2.5);
                                setSlitWidth(0.6);
                                setWavelength(1.2);
                                setFrequency(1.5);
                                setIsPaused(true);
                            }}
                            className="px-3 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-300 transition-colors flex items-center gap-1"
                            title="Đặt lại thông số mặc định"
                        >
                            <RefreshCw size={14} />
                        </button>
                    </div>

                    {/* Mode Selector */}
                    <div>
                        <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-2">
                            LOẠI KHE CHẮN
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setSlitCount(1)}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                                    slitCount === 1
                                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                                        : 'bg-white/5 border-white/5 text-slate-400 hover:border-slate-500'
                                }`}
                            >
                                1 Khe (Nhiễu Xạ)
                            </button>
                            <button
                                onClick={() => setSlitCount(2)}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                                    slitCount === 2
                                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                                        : 'bg-white/5 border-white/5 text-slate-400 hover:border-slate-500'
                                }`}
                            >
                                2 Khe (Giao Thoa)
                            </button>
                        </div>
                    </div>

                    {/* Sliders */}
                    <div className="space-y-3 pt-1">
                        {slitCount === 2 && (
                            <div>
                                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                                    <span>Khoảng cách 2 khe (d):</span>
                                    <span className="text-cyan-400 font-mono font-bold">{slitDist.toFixed(1)} m</span>
                                </div>
                                <input
                                    type="range"
                                    min={1.0}
                                    max={5.0}
                                    step={0.1}
                                    value={slitDist}
                                    onChange={(e) => setSlitDist(parseFloat(e.target.value))}
                                    className="w-full accent-cyan-400"
                                />
                            </div>
                        )}

                        <div>
                            <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                                <span>Bề rộng khe (a):</span>
                                <span className="text-cyan-400 font-mono font-bold">{slitWidth.toFixed(1)} m</span>
                            </div>
                            <input
                                type="range"
                                min={0.3}
                                max={2.0}
                                step={0.1}
                                value={slitWidth}
                                onChange={(e) => setSlitWidth(parseFloat(e.target.value))}
                                className="w-full accent-cyan-400"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                                <span>Bước sóng (λ):</span>
                                <span className="text-cyan-400 font-mono font-bold">{wavelength.toFixed(1)} m</span>
                            </div>
                            <input
                                type="range"
                                min={0.5}
                                max={3.0}
                                step={0.1}
                                value={wavelength}
                                onChange={(e) => setWavelength(parseFloat(e.target.value))}
                                className="w-full accent-cyan-400"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                                <span>Tần số dao động (f):</span>
                                <span className="text-cyan-400 font-mono font-bold">{frequency.toFixed(1)} Hz</span>
                            </div>
                            <input
                                type="range"
                                min={0.5}
                                max={4.0}
                                step={0.1}
                                value={frequency}
                                onChange={(e) => setFrequency(parseFloat(e.target.value))}
                                className="w-full accent-cyan-400"
                            />
                        </div>
                    </div>

                    {/* Telemetry Card */}
                    {slitCount === 2 && (
                        <div className="bg-cyan-950/20 border border-cyan-500/30 rounded-xl p-3 space-y-1">
                            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                                KẾT QUẢ GIAO THOA (L = 5m)
                            </span>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Khoảng vân (i):</span>
                                <span className="text-yellow-400 font-mono font-bold">{fringeSpacing.toFixed(2)} m</span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-cyan-900/30">
                                Công thức: i = λ·L / d
                            </div>
                        </div>
                    )}
                </div>

                {/* View Mode Toggle */}
                <div className="pt-3 border-t border-white/10 flex gap-2">
                    <button
                        onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                        className="w-full py-2 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5"
                    >
                        <Eye size={14} className="text-cyan-400" />
                        {viewMode === '3d' ? 'Chuyển sang 2D Top-Down' : 'Chuyển sang 3D Mặt Nước'}
                    </button>
                </div>
            </div>

            {/* Simulation Canvas */}
            <div className="flex-1 h-full relative">
                <Canvas
                    camera={{
                        position: viewMode === '3d' ? [0, 9, 11] : [0, 16, 0.001],
                        fov: 45
                    }}
                    shadows
                >
                    <color attach="background" args={['#030712']} />
                    <ambientLight intensity={0.9} />
                    <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow />
                    <pointLight position={[-10, 10, -5]} intensity={1.2} color="#06b6d4" />

                    <OrbitControls
                        makeDefault
                        enableRotate={viewMode === '3d'}
                        minPolarAngle={0}
                        maxPolarAngle={Math.PI / 2 - 0.05}
                        target={[0, 0, 0]}
                    />

                    <WaterMesh
                        slitCount={slitCount}
                        slitDist={slitDist}
                        slitWidth={slitWidth}
                        wavelength={wavelength}
                        frequency={frequency}
                        amplitude={amplitude}
                        isPaused={isPaused}
                        viewMode={viewMode}
                    />
                </Canvas>
            </div>
        </div>
    );
};

export default WaterSlitLab3D;

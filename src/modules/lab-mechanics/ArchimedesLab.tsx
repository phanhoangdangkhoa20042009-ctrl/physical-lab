import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { OrbitControls, Box, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';

// ==========================================
// THÍ NGHIỆM LỰC ĐẨY ARCHIMEDES (SGK)
// ==========================================

const ArchimedesControls = ({ 
    densityLiquid, setDensityLiquid, 
    mass, setMass, 
    volume, setVolume, 
    immersion, setImmersion,
    forceScale, onReset
}: any) => {
    return (
        <div className="w-[380px] shrink-0 border-r border-white/10 bg-[#050508] p-6 text-slate-200 z-20 flex flex-col shadow-2xl overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white mb-1 uppercase text-teal-400">Lực Đẩy Ác-si-mét</h2>
                    <div className="text-xs text-slate-400 font-mono">Khoa học Tự nhiên 8 & Vật Lý 10</div>
                </div>
                <button onClick={onReset} title="Reset" className="p-2 bg-rose-500/20 text-rose-400 hover:bg-rose-500/40 rounded border border-rose-500/30 transition-all">
                    <RotateCcw size={16} />
                </button>
            </div>

            {/* KẾT QUẢ ĐO LỰC KẾ */}
            <div className="bg-[#0a0f18] border border-white/10 rounded-xl p-4 mb-6 shadow-inner">
                <div className="text-[10px] text-slate-500 font-bold mb-2 uppercase">Lực kế (Dynamometer)</div>
                <div className="flex flex-col items-center justify-center p-3 bg-black rounded border border-green-900/30">
                    <span className="text-3xl font-mono font-bold text-green-400">
                        {forceScale.toFixed(2)} <span className="text-sm">N</span>
                    </span>
                    <div className="text-xs text-slate-500 mt-2 font-mono">
                        P_thực = {(mass * 9.81).toFixed(2)} N <br/>
                        F_A = {(densityLiquid * volume * immersion * 9.81).toFixed(2)} N
                    </div>
                </div>
            </div>

            {/* ĐIỀU KHIỂN */}
            <div className="space-y-6">
                <div>
                    <div className="flex justify-between text-xs mb-2">
                        <span className="font-bold">Chất lỏng ($D$)</span>
                        <span className="text-teal-400 font-mono">{densityLiquid} kg/m³</span>
                    </div>
                    <select 
                        value={densityLiquid} 
                        onChange={e => setDensityLiquid(Number(e.target.value))}
                        className="w-full bg-[#1e293b] border border-white/10 rounded p-2 text-sm"
                    >
                        <option value={1000}>Nước tinh khiết (1000)</option>
                        <option value={1030}>Nước biển (1030)</option>
                        <option value={800}>Dầu hỏa (800)</option>
                        <option value={13600}>Thủy ngân (13600)</option>
                    </select>
                </div>

                <div>
                    <div className="flex justify-between text-xs mb-2">
                        <span className="font-bold">Khối lượng vật ($m$)</span>
                        <span className="text-teal-400 font-mono">{mass.toFixed(1)} kg</span>
                    </div>
                    <input type="range" min="0.1" max="5.0" step="0.1" value={mass} onChange={e => setMass(Number(e.target.value))} className="neon-slider w-full" />
                </div>

                <div>
                    <div className="flex justify-between text-xs mb-2">
                        <span className="font-bold">Thể tích vật ($V$)</span>
                        <span className="text-teal-400 font-mono">{volume.toFixed(4)} m³</span>
                    </div>
                    <input type="range" min="0.0001" max="0.005" step="0.0001" value={volume} onChange={e => setVolume(Number(e.target.value))} className="neon-slider w-full" />
                </div>

                <div>
                    <div className="flex justify-between text-xs mb-2">
                        <span className="font-bold">Độ chìm vào lỏng (%)</span>
                        <span className="text-teal-400 font-mono">{(immersion * 100).toFixed(0)}%</span>
                    </div>
                    <input type="range" min="0" max="1" step="0.01" value={immersion} onChange={e => setImmersion(Number(e.target.value))} className="neon-slider w-full" />
                </div>
            </div>
            
            <div className="mt-8 text-xs text-slate-500 italic p-3 bg-white/5 rounded border border-white/5">
                * Kéo thanh "Độ chìm" để nhúng dần vật vào chất lỏng. Lực kế sẽ giảm một lượng đúng bằng trọng lượng phần chất lỏng bị chiếm chỗ.
            </div>
        </div>
    );
};

const Archimedes3D = ({ densityLiquid, volume, immersion, forceScale }: any) => {
    const side = Math.pow(volume, 1/3) * 10; 
    const liquidLevel = 0; 
    
    const objY = liquidLevel + (side / 2) - (immersion * side);
    
    // Scale lò xo dựa trên forceScale (lực kế đo được)
    // Coi lò xo mặc định lúc 0N có độ dài 1. Thêm 1 đơn vị cho mỗi 5N.
    const springLength = forceScale > 0 ? 1 + (forceScale / 10) : 0.5; // Nếu = 0 (vật nổi), lò xo co rúm
    // Lò xo được treo từ một móc cố định bên trên.
    // Tạm giả định móc treo ở y = 5. Lò xo dãn từ y=5 xuống vật.
    // Thực tế trong code cũ: Lực kế nằm ở `objY + side/2 + 2`. Nó "di chuyển" theo vật, hơi sai vật lý.
    // Thôi giữ nguyên logic của component cũ để không hỏng layout. Scale chiều dọc của cylinder lò xo:
    
    return (
        <group position={[0, -1, 0]}>
            {/* Cốc Beaker */}
            <group position={[0, -1.5, 0]}>
                <Cylinder args={[2, 2, 3, 32]} material-transparent material-opacity={0.2} material-color="#a5f3fc" material-side={THREE.DoubleSide} />
                <Cylinder args={[1.98, 1.98, 2.5, 32]} position={[0, -0.25, 0]}>
                    <meshPhysicalMaterial 
                        color={densityLiquid === 13600 ? "#94a3b8" : densityLiquid === 800 ? "#fef08a" : "#38bdf8"} 
                        transmission={densityLiquid === 13600 ? 0 : 0.8}
                        opacity={densityLiquid === 13600 ? 1 : 0.8} 
                        transparent={densityLiquid !== 13600}
                        roughness={0.1}
                        metalness={densityLiquid === 13600 ? 1 : 0}
                    />
                </Cylinder>
            </group>

            {/* Object */}
            <Box args={[side, side, side]} position={[0, objY, 0]}>
                <meshStandardMaterial color="#f87171" metalness={0.5} roughness={0.5} />
            </Box>
            
            {/* Lực kế (Dynamometer) Visuals */}
            {/* Móc cố định ở trên */}
            <group position={[0, 4, 0]}>
                {/* Thân lực kế */}
                <Box args={[0.4, 2.5, 0.4]} position={[0, 0, 0]}>
                    <meshStandardMaterial color="#fbbf24" />
                </Box>
                {/* Lò xo của lực kế */}
                <Cylinder args={[0.05, 0.05, springLength, 8]} position={[0, -1.25 - springLength/2, 0]}>
                    <meshStandardMaterial color={forceScale === 0 ? "#ef4444" : "#cbd5e1"} wireframe />
                </Cylinder>
                {/* Móc treo dây nối xuống vật */}
                {forceScale > 0 && (() => {
                    // BUG-017 FIX: Clamp wireLength >= 0.01 tránh Cylinder âm → render artifact
                    const wireLength = Math.max(0.01, 4 - objY - side/2 - 1.25 - springLength);
                    if (wireLength <= 0.01) return null; // Ẩn wire khi vật nổi hoàn toàn
                    return (
                        <Cylinder args={[0.02, 0.02, wireLength, 8]} position={[0, -(1.25 + springLength + wireLength/2), 0]}>
                            <meshBasicMaterial color="#ffffff" />
                        </Cylinder>
                    );
                })()}
            </group>
        </group>
    );
};

export const ArchimedesLab = () => {
    const [densityLiquid, setDensityLiquid] = useState(1000);
    const [mass, setMass] = useState(1.0);
    const [volume, setVolume] = useState(0.001);
    const [immersion, setImmersion] = useState(0.0);
    
    const reset = () => {
        setDensityLiquid(1000);
        setMass(1.0);
        setVolume(0.001);
        setImmersion(0.0);
    };

    const P = mass * 9.81;
    const FA = densityLiquid * (volume * immersion) * 9.81;
    const forceScale = Math.max(0, P - FA);

    return (
        <div className="flex flex-row w-full h-full bg-[#050508] overflow-hidden">
            <ArchimedesControls 
                densityLiquid={densityLiquid} setDensityLiquid={setDensityLiquid}
                mass={mass} setMass={setMass}
                volume={volume} setVolume={setVolume}
                immersion={immersion} setImmersion={setImmersion}
                forceScale={forceScale} onReset={reset}
            />
            <div className="flex-1 relative h-full">
                <Canvas camera={{ position: [5, 2, 5], fov: 45 }}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#050508']} />
                    <ambientLight intensity={0.6} />
                    <directionalLight position={[10, 10, 5]} intensity={1} />
                    <Archimedes3D densityLiquid={densityLiquid} volume={volume} immersion={immersion} forceScale={forceScale} />
                    <OrbitControls makeDefault />
                </Canvas>
            </div>
        </div>
    );
};

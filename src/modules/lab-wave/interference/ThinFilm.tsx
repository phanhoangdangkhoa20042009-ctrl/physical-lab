import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard, Cylinder, Box } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Sparkles, Sliders, Activity } from 'lucide-react';
import { wavelengthToHexColor } from './YoungSlit3D';
import { OpticalBreadboard, IndustrialLaserSource } from '@/src/components/3d-optical/OpticalHardware';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

const ThinFilm3DScene: React.FC<{
    lambda_nm: number;
    e_nm: number;
    n_film: number;
    incidentAngle_deg: number;
    intensity: number;
}> = ({ lambda_nm, e_nm, n_film, incidentAngle_deg, intensity }) => {
    const laserColor = useMemo(() => wavelengthToHexColor(lambda_nm), [lambda_nm]);

    // Góc tới và góc khúc xạ theo định luật Snell: sin(i) = n * sin(r)
    const i_rad = (incidentAngle_deg * Math.PI) / 180;
    const sinR = Math.min(1, Math.sin(i_rad) / n_film);
    const r_rad = Math.asin(sinR);

    // Tọa độ 3D các điểm giao nhau của tia sáng
    const originY = 0.4; // Mặt trên bản màng
    const bottomY = -0.4; // Mặt dưới bản màng
    const filmDepth = 0.8;

    // Tia 1: Tia tới
    const incLength = 3.8;
    const incStartX = -incLength * Math.sin(i_rad);
    const incStartY = originY + incLength * Math.cos(i_rad);

    // Tia phản xạ 1 từ mặt trên (R1)
    const ref1EndX = incLength * Math.sin(i_rad);
    const ref1EndY = incStartY;

    // Tia khúc xạ bên trong màng
    const shiftX = filmDepth * Math.tan(r_rad);

    // Tia phản xạ 2 thoát ra mặt trên (R2)
    const exitX = shiftX * 2;
    const ref2EndX = exitX + incLength * Math.sin(i_rad);
    const ref2EndY = incStartY;

    return (
        <group position={[0, -0.4, 0]}>
            {/* 1. Bàn quang học hợp kim chuẩn phòng thí nghiệm */}
            <OpticalBreadboard width={13} depth={10} position={[0, -1.2, 0]} />

            {/* 2. Khung gá bản màng điện môi mỏng trên chân đế quang học */}
            <group position={[0, 0, 0]}>
                {/* Chân đế từ gắn bàn */}
                <mesh position={[0, -1.0, 0]} castShadow>
                    <cylinderGeometry args={[0.6, 0.65, 0.3, 24]} />
                    <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
                </mesh>
                <mesh position={[0, -0.65, 0]} castShadow>
                    <cylinderGeometry args={[0.12, 0.12, 0.5, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>

                {/* Bản màng mỏng quang học trong suốt */}
                <group position={[0, 0, 0]}>
                    <Box args={[7.5, filmDepth, 4.2]} castShadow receiveShadow>
                        <meshPhysicalMaterial
                            color="#38bdf8"
                            roughness={0.03}
                            metalness={0.05}
                            transmission={0.9}
                            thickness={1.0}
                            ior={n_film}
                            transparent
                            opacity={0.65}
                        />
                    </Box>
                    {/* Khung nhôm kẹp hai đầu bản màng */}
                    <Box args={[0.15, filmDepth + 0.1, 4.3]} position={[-3.75, 0, 0]}>
                        <meshStandardMaterial color="#1e293b" metalness={0.85} />
                    </Box>
                    <Box args={[0.15, filmDepth + 0.1, 4.3]} position={[3.75, 0, 0]}>
                        <meshStandardMaterial color="#1e293b" metalness={0.85} />
                    </Box>
                    {/* Ốc vi chỉnh đồng thau cố định góc */}
                    <mesh position={[-3.75, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.09, 0.09, 0.25, 16]} />
                        <meshStandardMaterial color="#d97706" metalness={0.9} />
                    </mesh>
                </group>
            </group>

            {/* 3. Nguồn Laser Công Nghiệp gắn trên cần quay vi chỉnh góc tới i */}
            <group position={[incStartX, incStartY, 0]} rotation={[0, 0, -i_rad]}>
                {/* Ống phát laser kim loại */}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.22, 0.28, 1.4, 32]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Khẩu độ đầu ra */}
                <mesh position={[0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.15, 0.22, 0.15, 24]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.95} />
                </mesh>
                <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <circleGeometry args={[0.08, 16]} />
                    <meshBasicMaterial color={laserColor} />
                </mesh>
                {/* Chân trượt cần quay */}
                <mesh position={[-0.5, -0.3, 0]}>
                    <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>
                <Billboard position={[0, 0.85, 0]}>
                    <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                        {`Nguồn Laser (i = ${incidentAngle_deg.toFixed(1)}°)`}
                    </Text>
                </Billboard>
            </group>

            {/* 4. CHÙM TIA TỚI (Incident Ray) */}
            <mesh
                position={[(incStartX + 0) / 2, (incStartY + originY) / 2, 0]}
                rotation={[0, 0, -i_rad]}
            >
                <cylinderGeometry args={[0.03, 0.03, incLength, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.95} />
            </mesh>

            {/* 5. CHÙM TIA PHẢN XẠ 1 (R1 - Phản xạ mặt trên) */}
            <mesh
                position={[ref1EndX / 2, (originY + ref1EndY) / 2, 0]}
                rotation={[0, 0, i_rad]}
            >
                <cylinderGeometry args={[0.025, 0.025, incLength, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.75} />
            </mesh>

            {/* 6. CHÙM TIA KHÚC XẠ BÊN TRONG MÀNG */}
            <mesh
                position={[shiftX / 2, (originY + bottomY) / 2, 0]}
                rotation={[0, 0, -r_rad]}
            >
                <cylinderGeometry args={[0.025, 0.025, Math.sqrt(shiftX * shiftX + filmDepth * filmDepth), 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.7} />
            </mesh>

            {/* 7. CHÙM TIA PHẢN XẠ TỪ ĐÁY LÊN MẶT TRÊN */}
            <mesh
                position={[shiftX + shiftX / 2, (originY + bottomY) / 2, 0]}
                rotation={[0, 0, r_rad]}
            >
                <cylinderGeometry args={[0.025, 0.025, Math.sqrt(shiftX * shiftX + filmDepth * filmDepth), 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.7} />
            </mesh>

            {/* 8. CHÙM TIA PHẢN XẠ 2 LÓ RA SONG SONG (R2) */}
            <mesh
                position={[(exitX + ref2EndX) / 2, (originY + ref2EndY) / 2, 0]}
                rotation={[0, 0, i_rad]}
            >
                <cylinderGeometry args={[0.025, 0.025, incLength, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.75} />
            </mesh>

            {/* 9. MÀN HỨNG CẢM BIẾN QUANG HỌC & ĐO CƯỜNG ĐỘ GIAO THOA */}
            <group position={[ref2EndX + 0.6, ref2EndY - 0.2, 0]} rotation={[0, 0, -i_rad + Math.PI / 2]}>
                {/* Khung màn cảm biến CCD */}
                <mesh castShadow>
                    <boxGeometry args={[1.8, 1.8, 0.12]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Bề mặt cảm biến quang học phát quang theo cường độ giao thoa */}
                <mesh position={[0, 0, 0.07]}>
                    <planeGeometry args={[1.6, 1.6]} />
                    <meshBasicMaterial color={laserColor} transparent opacity={Math.max(0.1, intensity)} />
                </mesh>
                {/* Trụ đỡ cảm biến */}
                <mesh position={[0, -1.1, 0]} rotation={[0, 0, i_rad - Math.PI / 2]}>
                    <cylinderGeometry args={[0.08, 0.08, 1.4, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>
            </group>

            {/* Nhãn chú thích thông số màng */}
            <Billboard position={[-3.8, -0.6, 0]}>
                <Text fontSize={0.22} color="#38bdf8" anchorX="right" anchorY="middle">
                    {`Bản màng điện môi (n = ${n_film.toFixed(2)}, d = ${e_nm} nm)`}
                </Text>
            </Billboard>

            <Billboard position={[ref2EndX + 0.8, ref2EndY + 0.6, 0]}>
                <Text fontSize={0.22} color="#facc15" anchorX="left" anchorY="middle">
                    {`Giao thoa 2 chùm R₁ & R₂ (${(intensity * 100).toFixed(1)}%)`}
                </Text>
            </Billboard>
        </group>
    );
};

export const ThinFilm: React.FC = () => {
    const [lambda_nm, setLambda] = useState(589);
    const [e_nm, setE] = useState(400); // Bề dày màng mỏng (nm)
    const [n_film, setN] = useState(1.5); // Chiết suất màng
    const [incidentAngle_deg, setAngle] = useState(30); // Góc tới i (độ)

    const lambda_m = lambda_nm * 1e-9;
    const e_m = e_nm * 1e-9;
    const i_rad = (incidentAngle_deg * Math.PI) / 180;
    const sinR = Math.min(1, Math.sin(i_rad) / n_film);
    const cosR = Math.cos(Math.asin(sinR));

    // Hiệu quang trình: delta = 2*n*e*cos(r) + lambda/2
    const delta = 2 * n_film * e_m * cosR + lambda_m / 2;
    const phase = (2 * Math.PI * delta) / lambda_m;
    const intensity = Math.cos(phase / 2) ** 2;

    return (
        <div className="w-full h-full flex bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* 3D Viewport */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [3.5, 4.5, 7.5], fov: 45 }}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#030712']} />
                    <ambientLight intensity={1.2} />
                    <directionalLight position={[8, 15, 8]} intensity={1.8} castShadow />
                    <pointLight position={[-8, 8, -5]} intensity={1.0} color="#06b6d4" />
                    <pointLight position={[8, 8, 5]} intensity={1.0} color="#f59e0b" />

                    <OrbitControls
                        makeDefault
                        enableDamping
                        dampingFactor={0.05}
                        minDistance={3.5}
                        maxDistance={20}
                        target={[0, 0, 0]}
                    />

                    <ThinFilm3DScene
                        lambda_nm={lambda_nm}
                        e_nm={e_nm}
                        n_film={n_film}
                        incidentAngle_deg={incidentAngle_deg}
                        intensity={intensity}
                    />
                </Canvas>

                {/* Physical Telemetry HUD Overlay */}
                <div className="absolute top-4 left-4 p-4 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 text-xs space-y-2 shadow-2xl pointer-events-none z-10 max-w-xs">
                    <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                        <Sparkles size={13} /> GIAO THOA MÀNG MỎNG 3D
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Cường độ phản xạ:</span>
                        <span className="text-yellow-400 font-mono font-bold">{(intensity * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Góc khúc xạ trong màng (r):</span>
                        <span className="text-emerald-400 font-mono font-bold">{(Math.asin(sinR) * 180 / Math.PI).toFixed(1)}°</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Hiệu quang trình (Δ):</span>
                        <span className="text-cyan-400 font-mono font-bold">{(delta * 1e9).toFixed(1)} nm</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono pt-1.5 border-t border-white/10">
                        Công thức: Δ = 2·n·e·cos(r) + λ/2
                    </div>
                </div>
            </div>

            {/* Control Sidebar */}
            <div className="w-84 shrink-0 h-full bg-[#080d1a]/95 backdrop-blur-2xl border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto custom-scrollbar z-20">
                <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                        <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                            <Sliders size={14} /> BẢNG ĐIỀU KHIỂN MÀNG MỎNG
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            Hiện tượng giao thoa giữa tia sáng phản xạ ở mặt trên và tia phản xạ ở mặt dưới của bản màng điện môi mỏng có bề dày cỡ bước sóng.
                        </p>
                    </div>

                    {/* Wavelength Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Bước sóng (λ):</span>
                            <span className="font-mono font-bold text-cyan-400">{lambda_nm} nm</span>
                        </div>
                        <input
                            type="range"
                            min={380}
                            max={780}
                            step={1}
                            value={lambda_nm}
                            onChange={(e) => setLambda(parseInt(e.target.value))}
                            className="w-full accent-cyan-400 cursor-pointer"
                        />
                    </div>

                    {/* Thickness e Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Bề dày màng (d):</span>
                            <span className="font-mono font-bold text-yellow-400">{e_nm} nm</span>
                        </div>
                        <input
                            type="range"
                            min={100}
                            max={1000}
                            step={10}
                            value={e_nm}
                            onChange={(e) => setE(parseInt(e.target.value))}
                            className="w-full accent-yellow-400 cursor-pointer"
                        />
                    </div>

                    {/* Refractive Index n Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Chiết suất màng (n):</span>
                            <span className="font-mono font-bold text-purple-400">{n_film.toFixed(2)}</span>
                        </div>
                        <input
                            type="range"
                            min={1.1}
                            max={2.5}
                            step={0.05}
                            value={n_film}
                            onChange={(e) => setN(parseFloat(e.target.value))}
                            className="w-full accent-purple-400 cursor-pointer"
                        />
                    </div>

                    {/* Incident Angle Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Góc tới (i):</span>
                            <span className="font-mono font-bold text-emerald-400">{incidentAngle_deg}°</span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={75}
                            step={1}
                            value={incidentAngle_deg}
                            onChange={(e) => setAngle(parseInt(e.target.value))}
                            className="w-full accent-emerald-400 cursor-pointer"
                        />
                    </div>

                    {/* Telemetry Card */}
                    <div className="bg-gradient-to-br from-cyan-950/30 to-indigo-950/30 rounded-xl border border-cyan-500/20 p-3.5 space-y-2">
                        <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Activity size={12} /> TRẠNG THÁI GIAO THOA
                        </div>
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Trạng thái cực trị:</span>
                                <span className={`font-mono font-bold ${intensity > 0.7 ? 'text-emerald-400' : intensity < 0.3 ? 'text-rose-400' : 'text-yellow-400'}`}>
                                    {intensity > 0.7 ? 'CỰC ĐẠI (SÁNG)' : intensity < 0.3 ? 'CỰC TIỂU (TỐI)' : 'TRUNG GIAN'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Góc lệch chùm tia:</span>
                                <span className="text-cyan-400 font-mono font-bold">{(incidentAngle_deg * 2).toFixed(1)}°</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => { setLambda(589); setE(400); setN(1.5); setAngle(30); }}
                    className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 mt-4"
                >
                    <RotateCcw size={14} /> Đặt lại mặc định
                </button>
            </div>
        </div>
    );
};

export default ThinFilm;

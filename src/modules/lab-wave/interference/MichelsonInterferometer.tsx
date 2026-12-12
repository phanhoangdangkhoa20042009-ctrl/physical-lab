import React, { useState, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard, Box, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Sparkles, Sliders, Activity, ZoomIn } from 'lucide-react';
import { wavelengthToHexColor } from './YoungSlit3D';
import { OpticalBreadboard, PrecisionMirrorMount, IndustrialLaserSource, OpticalDetectorScreen } from '@/src/components/3d-optical/OpticalHardware';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

function useMichelsonTexture(lambda_nm: number, mirrorPos_mm: number, contrast: number): THREE.CanvasTexture {
    const canvas = useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 1024;
        return c;
    }, []);

    const texture = useMemo(() => {
        const t = new THREE.CanvasTexture(canvas);
        return t;
    }, [canvas]);

    useEffect(() => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H / 2;

        ctx.fillStyle = '#010308';
        ctx.fillRect(0, 0, W, H);

        const lambda_m = lambda_nm * 1e-9;
        const d_m = (mirrorPos_mm + 0.05) * 1e-3;
        const maxR = W * 0.48;

        const imageData = ctx.createImageData(W, H);
        const data = imageData.data;

        // RGB base color from wavelength
        let r = 0, g = 0, b = 0;
        if (lambda_nm < 440) { r = -(lambda_nm - 440) / 60; b = 1; }
        else if (lambda_nm < 490) { g = (lambda_nm - 440) / 50; b = 1; }
        else if (lambda_nm < 510) { g = 1; b = -(lambda_nm - 510) / 20; }
        else if (lambda_nm < 580) { r = (lambda_nm - 510) / 70; g = 1; }
        else if (lambda_nm < 645) { r = 1; g = -(lambda_nm - 645) / 65; }
        else { r = 1; }
        const red = Math.round(r * 255);
        const green = Math.round(g * 255);
        const blue = Math.round(b * 255);

        for (let py = 0; py < H; py++) {
            for (let px = 0; px < W; px++) {
                const dx = px - cx;
                const dy = py - cy;
                const dist_px = Math.sqrt(dx * dx + dy * dy);

                if (dist_px > maxR) continue;

                const theta = (dist_px / maxR) * 0.12; // Góc nghiêng nhỏ
                const cosTheta = Math.cos(theta);
                const delta = 2 * d_m * cosTheta;
                const phase = (2 * Math.PI * delta) / lambda_m;
                const rawIntensity = Math.cos(phase / 2) ** 2;
                const intensity = Math.min(1.0, rawIntensity * contrast);

                const idx = (py * W + px) * 4;
                data[idx] = Math.round(red * intensity);
                data[idx + 1] = Math.round(green * intensity);
                data[idx + 2] = Math.round(blue * intensity);
                data[idx + 3] = 255;
            }
        }

        ctx.putImageData(imageData, 0, 0);

        // Vẽ vòng tròn chia độ trên màn hứng
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.33, 0, Math.PI * 2);
        ctx.arc(cx, cy, maxR * 0.66, 0, Math.PI * 2);
        ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
        ctx.stroke();

        // Trục tâm chữ thập
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy); ctx.lineTo(cx + 20, cy);
        ctx.moveTo(cx, cy - 20); ctx.lineTo(cx, cy + 20);
        ctx.stroke();

        texture.needsUpdate = true;
    }, [canvas, texture, lambda_nm, mirrorPos_mm, contrast]);

    return texture;
}

const Michelson3DScene: React.FC<{
    lambda_nm: number;
    mirrorPos_mm: number;
    beamIntensity: number;
}> = ({ lambda_nm, mirrorPos_mm, beamIntensity }) => {
    const patternTexture = useMichelsonTexture(lambda_nm, mirrorPos_mm, beamIntensity);
    const laserColor = useMemo(() => wavelengthToHexColor(lambda_nm), [lambda_nm]);

    // Vị trí gương di động M2 dọc theo trục Z
    const m2_z = 3.5 + (mirrorPos_mm / 5.0);

    return (
        <group position={[0, -0.5, 0]}>
            {/* 1. Bàn quang học hợp kim nhôm Anodized */}
            <OpticalBreadboard width={12} depth={11} position={[0, -1.0, 0]} />

            {/* 2. Đầu phát Laser công nghiệp đặt tại x = -4.5 */}
            <IndustrialLaserSource
                position={[-4.5, 0, 0]}
                wavelength_nm={lambda_nm}
                color={laserColor}
            />

            {/* Chùm tia Laser từ Nguồn đến Bản Bán Mạ G */}
            <mesh position={[-2.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 4.5, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.85 * beamIntensity} />
            </mesh>

            {/* 3. Bản Bán Mạ Phân Tách Chùm Tia (Beam Splitter 45 độ) */}
            <group position={[0, 0, 0]}>
                {/* Chân đế gắn bàn */}
                <mesh position={[0, -0.9, 0]} castShadow>
                    <cylinderGeometry args={[0.45, 0.5, 0.3, 24]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, -0.45, 0]}>
                    <cylinderGeometry args={[0.1, 0.1, 0.7, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
                </mesh>

                {/* Khung giữ khối lăng kính bán mạ */}
                <group rotation={[0, Math.PI / 4, 0]}>
                    <mesh castShadow>
                        <boxGeometry args={[0.15, 1.8, 1.8]} />
                        <meshPhysicalMaterial
                            color="#38bdf8"
                            roughness={0.05}
                            transmission={0.7}
                            thickness={0.25}
                            ior={1.52}
                            transparent
                            opacity={0.8}
                        />
                    </mesh>
                    {/* Viền giữ kim loại */}
                    <mesh position={[0, -0.85, 0]}>
                        <boxGeometry args={[0.2, 0.1, 1.85]} />
                        <meshStandardMaterial color="#0f172a" metalness={0.8} />
                    </mesh>
                </group>

                <Billboard position={[0, 1.3, 0]}>
                    <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                        Bản Bán Mạ G (45°)
                    </Text>
                </Billboard>
            </group>

            {/* 4. Gương Cố Định M1 tại x = 3.5 */}
            <PrecisionMirrorMount
                position={[3.5, 0, 0]}
                rotation={[0, -Math.PI / 2, 0]}
                label="Gương Cố Định M1"
                color="#e2e8f0"
                isMovable={false}
            />
            {/* Tia sáng phản xạ qua lại giữa G và M1 */}
            <mesh position={[1.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 3.5, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.75 * beamIntensity} />
            </mesh>

            {/* 5. Gương Di Động M2 tại z = m2_z */}
            <PrecisionMirrorMount
                position={[0, 0, m2_z]}
                rotation={[0, Math.PI, 0]}
                label="Gương Di Động M2"
                color="#f59e0b"
                isMovable={true}
                offsetValue={`Δd = ${mirrorPos_mm.toFixed(2)} mm`}
            />
            {/* Tia sáng phản xạ qua lại giữa G và M2 */}
            <mesh position={[0, 0, m2_z / 2]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.025, 0.025, m2_z, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.75 * beamIntensity} />
            </mesh>

            {/* 6. Màn Hứng Vân Giao Thoa tại z = -3.8 */}
            <OpticalDetectorScreen
                position={[0, 0, -3.8]}
                rotation={[0, 0, 0]}
                label="Màn Quan Sát Giao Thoa"
                texture={patternTexture}
                width={2.5}
                height={2.5}
            />
            {/* Chùm tia tổng hợp từ G truyền đến màn hứng */}
            <mesh position={[0, 0, -1.9]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 3.8, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.9 * beamIntensity} />
            </mesh>
        </group>
    );
};

export const MichelsonInterferometer: React.FC = () => {
    const [lambda_nm, setLambda] = useState(589);
    const [mirrorPos_mm, setMirrorPos] = useState(1.50); // mm
    const [beamIntensity, setBeamIntensity] = useState(1.0);

    const lambda_m = lambda_nm * 1e-9;
    const d_m = mirrorPos_mm * 1e-3;
    const deltaFringes = (2 * d_m) / lambda_m;

    return (
        <div className="w-full h-full flex bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* 3D Viewport */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [5.5, 6.5, 7.5], fov: 45 }}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#030712']} />
                    <ambientLight intensity={1.2} />
                    <directionalLight position={[10, 15, 10]} intensity={1.8} castShadow />
                    <pointLight position={[-8, 8, -5]} intensity={1.0} color="#06b6d4" />
                    <pointLight position={[8, 8, 5]} intensity={1.0} color="#f59e0b" />

                    <OrbitControls
                        makeDefault
                        enableDamping
                        dampingFactor={0.05}
                        minDistance={3.5}
                        maxDistance={25}
                        target={[0, 0, 0]}
                    />

                    <Michelson3DScene
                        lambda_nm={lambda_nm}
                        mirrorPos_mm={mirrorPos_mm}
                        beamIntensity={beamIntensity}
                    />
                </Canvas>

                {/* Physical Telemetry HUD Overlay */}
                <div className="absolute top-4 left-4 p-4 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 text-xs space-y-2 shadow-2xl pointer-events-none z-10 max-w-xs">
                    <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                        <Sparkles size={13} /> GIAO THOA KẾ MICHELSON 3D
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Độ dịch gương M2 (Δd):</span>
                        <span className="text-yellow-400 font-mono font-bold">{mirrorPos_mm.toFixed(2)} mm</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Số vân dịch chuyển (ΔN):</span>
                        <span className="text-emerald-400 font-mono font-bold">{deltaFringes.toFixed(0)} vân</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Hiệu quang trình (2Δd):</span>
                        <span className="text-cyan-400 font-mono font-bold">{(mirrorPos_mm * 2).toFixed(2)} mm</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono pt-1.5 border-t border-white/10">
                        Công thức: ΔN = (2·Δd) / λ
                    </div>
                </div>
            </div>

            {/* Control Sidebar */}
            <div className="w-84 shrink-0 h-full bg-[#080d1a]/95 backdrop-blur-2xl border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto custom-scrollbar z-20">
                <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                        <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                            <Sliders size={14} /> BẢNG ĐIỀU KHIỂN GIAO THOA KẾ
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            Mô phỏng chân thực hệ thống đo lường quang học Michelson dùng để xác định bước sóng laser và đo lường khoảng cách vi cấp.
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
                        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                            <span>380nm (Tím)</span>
                            <span>589nm (Vàng Na)</span>
                            <span>780nm (Đỏ)</span>
                        </div>
                    </div>

                    {/* Mirror Translation Slider (mm) */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Dịch chuyển gương M2 (Δd):</span>
                            <span className="font-mono font-bold text-yellow-400">{mirrorPos_mm.toFixed(2)} mm</span>
                        </div>
                        <input
                            type="range"
                            min={0.05}
                            max={5.0}
                            step={0.02}
                            value={mirrorPos_mm}
                            onChange={(e) => setMirrorPos(parseFloat(e.target.value))}
                            className="w-full accent-yellow-400 cursor-pointer"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                            <span>0.05 mm</span>
                            <span>2.50 mm</span>
                            <span>5.00 mm</span>
                        </div>
                    </div>

                    {/* Laser Beam Intensity */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Độ tương phản vân:</span>
                            <span className="font-mono font-bold text-emerald-400">{(beamIntensity * 100).toFixed(0)}%</span>
                        </div>
                        <input
                            type="range"
                            min={0.3}
                            max={1.5}
                            step={0.05}
                            value={beamIntensity}
                            onChange={(e) => setBeamIntensity(parseFloat(e.target.value))}
                            className="w-full accent-emerald-400 cursor-pointer"
                        />
                    </div>

                    {/* Calculation Report Box */}
                    <div className="bg-gradient-to-br from-cyan-950/30 to-indigo-950/30 rounded-xl border border-cyan-500/20 p-3.5 space-y-2">
                        <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Activity size={12} /> KẾT QUẢ ĐO ĐẠC THỰC NGHIỆM
                        </div>
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Hiệu quang trình:</span>
                                <span className="text-yellow-400 font-mono font-bold">{(mirrorPos_mm * 2).toFixed(2)} mm</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Số vân qua tâm:</span>
                                <span className="text-emerald-400 font-mono font-bold">{deltaFringes.toFixed(1)} vân</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Khoảng vân dịch chuyển:</span>
                                <span className="text-cyan-400 font-mono font-bold">{(lambda_nm / 2).toFixed(1)} nm / vân</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => { setLambda(589); setMirrorPos(1.50); setBeamIntensity(1.0); }}
                    className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 mt-4"
                >
                    <RotateCcw size={14} /> Đặt lại mặc định
                </button>
            </div>
        </div>
    );
};

export default MichelsonInterferometer;

import React, { useState, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard, Cylinder, Box } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Sparkles, Sliders, Activity } from 'lucide-react';
import { wavelengthToHexColor } from './YoungSlit3D';
import { OpticalBreadboard, PrecisionMirrorMount, IndustrialLaserSource, OpticalDetectorScreen } from '@/src/components/3d-optical/OpticalHardware';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

function useFresnelTexture(lambda_nm: number, i_mm: number): THREE.CanvasTexture {
    const canvas = useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 256;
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
        ctx.fillStyle = '#010308';
        ctx.fillRect(0, 0, W, H);

        const centerX = W / 2;
        const pxPerMm = Math.max(10, 100 / Math.max(0.2, i_mm));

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

        const imageData = ctx.createImageData(W, H);
        const data = imageData.data;

        for (let px = 0; px < W; px++) {
            const x_mm = (px - centerX) / pxPerMm;
            const phase = (2 * Math.PI * x_mm) / Math.max(0.01, i_mm);
            const intensity = Math.cos(phase / 2) ** 2;

            for (let py = 0; py < H; py++) {
                const idx = (py * W + px) * 4;
                data[idx] = Math.round(red * intensity);
                data[idx + 1] = Math.round(green * intensity);
                data[idx + 2] = Math.round(blue * intensity);
                data[idx + 3] = 255;
            }
        }

        ctx.putImageData(imageData, 0, 0);

        // Thước đo milimet
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let mm = -15; mm <= 15; mm++) {
            const x = centerX + mm * pxPerMm;
            if (x >= 0 && x <= W) {
                const len = mm % 5 === 0 ? 30 : 15;
                ctx.moveTo(x, H - len);
                ctx.lineTo(x, H);
            }
        }
        ctx.stroke();

        texture.needsUpdate = true;
    }, [canvas, texture, lambda_nm, i_mm]);

    return texture;
}

const Fresnel3DScene: React.FC<{
    lambda_nm: number;
    alpha_mrad: number;
    r_m: number;
    L_m: number;
    i_mm: number;
}> = ({
    lambda_nm,
    alpha_mrad,
    r_m,
    L_m,
    i_mm
}) => {
    const laserColor = useMemo(() => wavelengthToHexColor(lambda_nm), [lambda_nm]);
    const fringeTexture = useFresnelTexture(lambda_nm, i_mm);

    const alpha_rad = alpha_mrad * 1e-3;

    return (
        <group position={[0, -0.4, 0]}>
            {/* 1. Bàn quang học hợp kim mạ crom chuẩn phòng thí nghiệm */}
            <OpticalBreadboard width={14} depth={8} position={[0, -1.2, 0]} />

            {/* 2. Thanh ray quang học bằng thép không gỉ (Optical Rail) */}
            <group position={[0, -0.95, 0]}>
                <mesh position={[0, 0, 0]} castShadow>
                    <boxGeometry args={[11.5, 0.12, 0.6]} />
                    <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Rãnh trượt dẫn hướng (Guide slot) */}
                <mesh position={[0, 0.06, 0]}>
                    <boxGeometry args={[11.5, 0.02, 0.1]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.95} />
                </mesh>
            </group>

            {/* 3. Nguồn Laser công nghiệp trên thanh ray tại x = -4.5 */}
            <IndustrialLaserSource
                position={[-4.5, 0, 0]}
                wavelength_nm={lambda_nm}
                color={laserColor}
            />

            {/* Chùm tia từ nguồn S tới Gương Fresnel */}
            <mesh position={[-2.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 3.4, 12]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.85} />
            </mesh>

            {/* 4. Cặp Gương Phẳng Fresnel Bimirror trên giá vi chỉnh panme tại x = -1.1 */}
            <group position={[-1.1, 0, 0]}>
                {/* Chân đế trượt trên thanh ray (Rail Rider) */}
                <mesh position={[0, -0.85, 0]} castShadow>
                    <boxGeometry args={[0.8, 0.25, 0.7]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Trụ đứng inox */}
                <mesh position={[0, -0.4, 0]} castShadow>
                    <cylinderGeometry args={[0.12, 0.12, 0.8, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
                </mesh>

                {/* Khung giữ 2 gương */}
                <group position={[0, 0.3, 0]}>
                    {/* Gương trên M1 (Nghiêng +alpha) */}
                    <group position={[0, 0.8, 0]} rotation={[alpha_rad * 15, 0, 0]}>
                        <Box args={[0.1, 1.5, 1.3]} castShadow>
                            <meshStandardMaterial color="#1e293b" metalness={0.8} />
                        </Box>
                        {/* Mặt gương phẳng mạ crom phản xạ cao */}
                        <mesh position={[-0.06, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                            <planeGeometry args={[1.25, 1.45]} />
                            <meshStandardMaterial color="#f8fafc" metalness={0.99} roughness={0.01} envMapIntensity={2.0} />
                        </mesh>
                        {/* Ốc vi chỉnh panme phía sau gương M1 */}
                        <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                            <cylinderGeometry args={[0.08, 0.08, 0.35, 16]} />
                            <meshStandardMaterial color="#d97706" metalness={0.9} />
                        </mesh>
                    </group>

                    {/* Gương dưới M2 (Nghiêng -alpha) */}
                    <group position={[0, -0.8, 0]} rotation={[-alpha_rad * 15, 0, 0]}>
                        <Box args={[0.1, 1.5, 1.3]} castShadow>
                            <meshStandardMaterial color="#1e293b" metalness={0.8} />
                        </Box>
                        <mesh position={[-0.06, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                            <planeGeometry args={[1.25, 1.45]} />
                            <meshStandardMaterial color="#f8fafc" metalness={0.99} roughness={0.01} envMapIntensity={2.0} />
                        </mesh>
                    </group>
                </group>

                <Billboard position={[0, 2.1, 0]}>
                    <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                        {`Gương Fresnel (Góc α = ${alpha_mrad.toFixed(1)} mrad)`}
                    </Text>
                </Billboard>
            </group>

            {/* 5. Màn Hứng Giao Thoa trên thanh ray tại x = 3.8 */}
            <OpticalDetectorScreen
                position={[3.8, 0, 0]}
                rotation={[0, -Math.PI / 2, 0]}
                label="Màn Hứng Giao Thoa (Vân thẳng song song)"
                texture={fringeTexture}
                width={3.4}
                height={1.8}
            />

            {/* Chùm tia giao thoa phản xạ từ 2 gương tới màn hứng */}
            <group position={[1.3, 0, 0]}>
                <mesh position={[0, 0.4, 0]} rotation={[0, 0, -Math.PI / 2 + 0.08]}>
                    <cylinderGeometry args={[0.02, 0.02, 5.0, 8]} />
                    <meshBasicMaterial color={laserColor} transparent opacity={0.7} />
                </mesh>
                <mesh position={[0, -0.4, 0]} rotation={[0, 0, -Math.PI / 2 - 0.08]}>
                    <cylinderGeometry args={[0.02, 0.02, 5.0, 8]} />
                    <meshBasicMaterial color={laserColor} transparent opacity={0.7} />
                </mesh>
            </group>
        </group>
    );
};

export const FresnelMirror: React.FC = () => {
    const [lambda_nm, setLambda] = useState(589);
    const [alpha_mrad, setAlpha] = useState(5.0); // mrad
    const [r_m, setR] = useState(0.5); // Khoảng cách nguồn -> gương (m)
    const [L_m, setL] = useState(2.0); // Khoảng cách gương -> màn (m)

    const lambda_m = lambda_nm * 1e-9;
    const alpha_rad = alpha_mrad * 1e-3;
    const d_m = 2 * r_m * alpha_rad; // Khoảng cách 2 nguồn ảo
    const i_mm = d_m > 0 ? (lambda_m * (r_m + L_m) / d_m) * 1000 : 0;

    return (
        <div className="w-full h-full flex bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* 3D Viewport */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [5.5, 5.0, 6.5], fov: 45 }}>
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
                        minDistance={4}
                        maxDistance={22}
                        target={[0, 0, 0]}
                    />

                    <Fresnel3DScene
                        lambda_nm={lambda_nm}
                        alpha_mrad={alpha_mrad}
                        r_m={r_m}
                        L_m={L_m}
                        i_mm={i_mm}
                    />
                </Canvas>

                {/* Physical Telemetry HUD Overlay */}
                <div className="absolute top-4 left-4 p-4 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 text-xs space-y-2 shadow-2xl pointer-events-none z-10 max-w-xs">
                    <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                        <Sparkles size={13} /> GƯƠNG FRESNEL 3D
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Khoảng cách 2 nguồn ảo (d):</span>
                        <span className="text-yellow-400 font-mono font-bold">{(d_m * 1000).toFixed(3)} mm</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Khoảng vân giao thoa (i):</span>
                        <span className="text-emerald-400 font-mono font-bold">{i_mm.toFixed(3)} mm</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Góc nghiêng giữa 2 gương:</span>
                        <span className="text-cyan-400 font-mono font-bold">{alpha_mrad.toFixed(1)} mrad</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono pt-1.5 border-t border-white/10">
                        Công thức: i = λ·(r + L) / (2·r·α)
                    </div>
                </div>
            </div>

            {/* Control Sidebar */}
            <div className="w-84 shrink-0 h-full bg-[#080d1a]/95 backdrop-blur-2xl border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto custom-scrollbar z-20">
                <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                        <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                            <Sliders size={14} /> BẢNG ĐIỀU KHIỂN GƯƠNG FRESNEL
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            Hai gương phẳng đặt nghiêng một góc nhỏ α phản xạ ánh sáng từ nguồn S tạo ra 2 ảnh ảo kết hợp S1 và S2 cùng pha.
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

                    {/* Alpha Angle Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Góc nghiêng 2 gương (α):</span>
                            <span className="font-mono font-bold text-yellow-400">{alpha_mrad.toFixed(1)} mrad</span>
                        </div>
                        <input
                            type="range"
                            min={1.0}
                            max={12.0}
                            step={0.2}
                            value={alpha_mrad}
                            onChange={(e) => setAlpha(parseFloat(e.target.value))}
                            className="w-full accent-yellow-400 cursor-pointer"
                        />
                    </div>

                    {/* Distance r Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Khoảng cách nguồn - gương (r):</span>
                            <span className="font-mono font-bold text-purple-400">{r_m.toFixed(2)} m</span>
                        </div>
                        <input
                            type="range"
                            min={0.2}
                            max={1.5}
                            step={0.05}
                            value={r_m}
                            onChange={(e) => setR(parseFloat(e.target.value))}
                            className="w-full accent-purple-400 cursor-pointer"
                        />
                    </div>

                    {/* Distance L Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Khoảng cách gương - màn (L):</span>
                            <span className="font-mono font-bold text-emerald-400">{L_m.toFixed(2)} m</span>
                        </div>
                        <input
                            type="range"
                            min={0.5}
                            max={4.0}
                            step={0.1}
                            value={L_m}
                            onChange={(e) => setL(parseFloat(e.target.value))}
                            className="w-full accent-emerald-400 cursor-pointer"
                        />
                    </div>

                    {/* Telemetry Card */}
                    <div className="bg-gradient-to-br from-cyan-950/30 to-indigo-950/30 rounded-xl border border-cyan-500/20 p-3.5 space-y-2">
                        <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Activity size={12} /> KẾT QUẢ GIAO THOA
                        </div>
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Khoảng cách 2 ảnh ảo:</span>
                                <span className="text-yellow-400 font-mono font-bold">{(d_m * 1000).toFixed(3)} mm</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Khoảng vân giao thoa:</span>
                                <span className="text-emerald-400 font-mono font-bold">{i_mm.toFixed(3)} mm</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Bề rộng vùng giao thoa:</span>
                                <span className="text-cyan-400 font-mono font-bold">{(2 * L_m * alpha_rad * 1000).toFixed(1)} mm</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => { setLambda(589); setAlpha(5.0); setR(0.5); setL(2.0); }}
                    className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 mt-4"
                >
                    <RotateCcw size={14} /> Đặt lại mặc định
                </button>
            </div>
        </div>
    );
};

export default FresnelMirror;

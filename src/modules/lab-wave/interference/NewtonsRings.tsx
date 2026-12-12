import React, { useState, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard, Cylinder, Box } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Sparkles, Sliders, Activity } from 'lucide-react';
import { wavelengthToHexColor } from './YoungSlit3D';
import { OpticalBreadboard, TravellingMicroscope, BeamSplitter45Mount, ThreeScrewLensCell } from '@/src/components/3d-optical/OpticalHardware';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

function wavelengthToRGB(nm: number, alpha: number = 1): string {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm >= 490 && nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else if (nm >= 645 && nm <= 780) { r = 1; }
    return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${alpha})`;
}

// 3D Newton Rings Canvas Texture Generator
function useNewtonRingsTexture(lambda_nm: number, R_m: number): THREE.CanvasTexture {
    const canvas = useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 1024;
        return c;
    }, []);

    const texture = useMemo(() => {
        const t = new THREE.CanvasTexture(canvas);
        t.wrapS = THREE.ClampToEdgeWrapping;
        t.wrapT = THREE.ClampToEdgeWrapping;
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
        const maxRadius_px = W * 0.48;
        const r10_mm = Math.sqrt(10 * lambda_m * R_m) * 1000;
        const pxPerMm = r10_mm > 0 ? maxRadius_px / r10_mm : 1;

        const rgb = wavelengthToRGB(lambda_nm, 1);
        const imageData = ctx.createImageData(W, H);
        const data = imageData.data;

        // Parse RGB components
        const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        const red = match ? parseInt(match[1]) : 255;
        const green = match ? parseInt(match[2]) : 200;
        const blue = match ? parseInt(match[3]) : 0;

        for (let py = 0; py < H; py++) {
            for (let px = 0; px < W; px++) {
                const dx = px - cx;
                const dy = py - cy;
                const dist_px = Math.sqrt(dx * dx + dy * dy);

                if (dist_px > maxRadius_px) continue;

                const r_mm = dist_px / pxPerMm;
                const r_m = r_mm * 1e-3;

                // Air gap thickness: e(r) = r^2 / (2R)
                // Optical path difference: delta = 2e + lambda/2 = r^2/R + lambda/2 (reflection phase shift pi)
                const delta = (r_m * r_m) / R_m + lambda_m / 2;
                const phase = (2 * Math.PI * delta) / lambda_m;
                const intensity = Math.cos(phase / 2) ** 2; // I = I0 * cos^2(phase/2)

                const idx = (py * W + px) * 4;
                data[idx] = Math.round(red * intensity);
                data[idx + 1] = Math.round(green * intensity);
                data[idx + 2] = Math.round(blue * intensity);
                data[idx + 3] = 255;
            }
        }

        ctx.putImageData(imageData, 0, 0);

        // Vòng tròn lưới tọa độ hiển thị bán kính
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 1; k <= 5; k++) {
            const r_k = Math.sqrt(k * lambda_m * R_m) * 1000 * pxPerMm;
            ctx.arc(cx, cy, r_k, 0, Math.PI * 2);
        }
        ctx.stroke();

        texture.needsUpdate = true;
    }, [canvas, texture, lambda_nm, R_m]);

    return texture;
}

const NewtonsRings3DScene: React.FC<{ lambda_nm: number; R_m: number }> = ({ lambda_nm, R_m }) => {
    const ringTexture = useNewtonRingsTexture(lambda_nm, R_m);
    const laserColor = useMemo(() => wavelengthToHexColor(lambda_nm), [lambda_nm]);

    return (
        <group position={[0, -0.4, 0]}>
            {/* 1. Bàn quang học chân đế inox chuẩn phòng thí nghiệm */}
            <OpticalBreadboard width={11} depth={10} position={[0, -1.2, 0]} />

            {/* 2. Bản thủy tinh phẳng đáy (Flat Glass Plate) */}
            <group position={[0, -0.65, 0]}>
                <Box args={[5.2, 0.35, 5.2]} castShadow receiveShadow>
                    <meshPhysicalMaterial
                        color="#38bdf8"
                        roughness={0.03}
                        metalness={0.05}
                        transmission={0.92}
                        thickness={0.8}
                        ior={1.52}
                        transparent
                        opacity={0.85}
                    />
                </Box>
                {/* Viền giữ kim loại anodized */}
                <Box args={[5.4, 0.1, 5.4]} position={[0, -0.2, 0]}>
                    <meshStandardMaterial color="#1e293b" metalness={0.85} />
                </Box>
            </group>

            {/* 3. Thấu kính phẳng - lồi bên trên (Plano-Convex Lens) */}
            <group position={[0, -0.28, 0]}>
                <Cylinder args={[2.2, 2.15, 0.4, 64]} castShadow>
                    <meshPhysicalMaterial
                        color="#38bdf8"
                        roughness={0.03}
                        metalness={0.05}
                        transmission={0.9}
                        thickness={0.9}
                        ior={1.52}
                        transparent
                        opacity={0.7}
                    />
                </Cylinder>
            </group>

            {/* 4. Khung 3 ốc ép thấu kính đối xứng góc 120 độ bằng đồng thau */}
            <ThreeScrewLensCell radius={2.35} position={[0, -0.28, 0]} />

            {/* 5. Hình ảnh Vân tròn Newton chiếu tại mặt tiếp xúc */}
            <mesh position={[0, -0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4.2, 4.2]} />
                <meshBasicMaterial map={ringTexture} transparent opacity={0.98} />
            </mesh>

            {/* 6. Bản thủy tinh bán mạ nghiêng 45 độ đón chùm sáng */}
            <BeamSplitter45Mount position={[0, 0.85, 0]} size={[2.2, 1.8]} label="Bản bán mạ 45°" />

            {/* 7. Nguồn đèn chiếu sáng đơn sắc đặt ngang bên trái */}
            <group position={[-3.6, 0.85, 0]}>
                {/* Thân đèn và ống chuẩn trực */}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.3, 0.38, 1.8, 32]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Chân trụ đỡ đèn */}
                <mesh position={[-0.4, -0.9, 0]} castShadow>
                    <cylinderGeometry args={[0.08, 0.08, 1.2, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>
                <mesh position={[-0.4, -1.45, 0]} castShadow>
                    <cylinderGeometry args={[0.35, 0.4, 0.2, 24]} />
                    <meshStandardMaterial color="#334155" metalness={0.9} />
                </mesh>
                {/* Chùm sáng hội tụ chiếu ngang tới bản 45 độ */}
                <mesh position={[1.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.18, 0.18, 1.8, 16]} />
                    <meshBasicMaterial color={laserColor} transparent opacity={0.65} />
                </mesh>
                <Billboard position={[0, 0.75, 0]}>
                    <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                        {`Đèn Natri (${lambda_nm} nm)`}
                    </Text>
                </Billboard>
            </group>

            {/* 8. Tia sáng phản xạ 90 độ từ bản 45° chiếu vuông góc xuống thấu kính */}
            <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 1.3, 16]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.5} />
            </mesh>

            {/* 9. Kính hiển vi trắc vi quan sát thẳng đứng từ trên xuống */}
            <TravellingMicroscope
                position={[0, 2.2, 0]}
                label="Kính Hiển Vi Trắc Vi (Thị kính quan sát)"
                focusHeight={0}
            />

            {/* Nhãn chú thích với Billboard */}
            <Billboard position={[-3.0, -0.3, 0]}>
                <Text fontSize={0.22} color="#38bdf8" anchorX="right" anchorY="middle">
                    {`Thấu kính phẳng-lồi (R = ${R_m.toFixed(2)} m)`}
                </Text>
            </Billboard>
            <Billboard position={[-3.0, -0.65, 0]}>
                <Text fontSize={0.22} color="#94a3b8" anchorX="right" anchorY="middle">
                    Bản thủy tinh phẳng đáy
                </Text>
            </Billboard>
            <Billboard position={[0, -0.2, 2.6]}>
                <Text fontSize={0.22} color="#facc15" anchorX="center" anchorY="middle">
                    Vân tròn Newton (Vân tối trung tâm k = 0)
                </Text>
            </Billboard>
        </group>
    );
};

export const NewtonsRings: React.FC = () => {
    const [lambda_nm, setLambda] = useState(589); // Vàng Natri 589nm
    const [R_m, setR] = useState(1.50); // Bán kính cong R = 1.5m

    const lambda_m = lambda_nm * 1e-9;
    const darkRings = useMemo(() => {
        return [1, 2, 3, 4, 5].map(k => ({
            k,
            r_mm: Math.sqrt(k * lambda_m * R_m) * 1000
        }));
    }, [lambda_m, R_m]);

    return (
        <div className="w-full h-full flex bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* 3D Viewport */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [0, 5.0, 7.5], fov: 45 }}>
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
                        maxDistance={20}
                        target={[0, 0, 0]}
                    />

                    <NewtonsRings3DScene lambda_nm={lambda_nm} R_m={R_m} />
                </Canvas>

                {/* Physical Telemetry HUD Overlay */}
                <div className="absolute top-4 left-4 p-4 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 text-xs space-y-2 shadow-2xl pointer-events-none z-10 max-w-xs">
                    <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                        <Sparkles size={13} /> VÂN TRÒN NEWTON 3D
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Bán kính vân tối k=1:</span>
                        <span className="text-emerald-400 font-mono font-bold">{darkRings[0].r_mm.toFixed(3)} mm</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Bán kính vân tối k=5:</span>
                        <span className="text-cyan-400 font-mono font-bold">{darkRings[4].r_mm.toFixed(3)} mm</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Bán kính cong thấu kính:</span>
                        <span className="text-yellow-400 font-mono font-bold">R = {R_m.toFixed(2)} m</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono pt-1.5 border-t border-white/10">
                        Công thức: r_k = √(k·λ·R)
                    </div>
                </div>
            </div>

            {/* Control Sidebar */}
            <div className="w-84 shrink-0 h-full bg-[#080d1a]/95 backdrop-blur-2xl border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto custom-scrollbar z-20">
                <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                        <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                            <Sliders size={14} /> BẢNG ĐIỀU KHIỂN QUANG HỌC
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            Giao thoa giữa sóng phản xạ từ mặt cong thấu kính và mặt phẳng thủy tinh tạo thành hệ vân tròn đồng tâm cách đều theo căn bậc 2.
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

                    {/* Radius of Curvature Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Bán kính cong thấu kính (R):</span>
                            <span className="font-mono font-bold text-yellow-400">{R_m.toFixed(2)} m</span>
                        </div>
                        <input
                            type="range"
                            min={0.5}
                            max={4.0}
                            step={0.1}
                            value={R_m}
                            onChange={(e) => setR(parseFloat(e.target.value))}
                            className="w-full accent-yellow-400 cursor-pointer"
                        />
                    </div>

                    {/* Dark Rings Table */}
                    <div className="bg-white/5 rounded-xl border border-white/10 p-3.5 space-y-2">
                        <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Activity size={12} /> BẢNG BÁN KÍNH VÂN TỐI (r_k)
                        </div>
                        <table className="w-full text-xs text-left">
                            <thead>
                                <tr className="text-slate-400 border-b border-white/10">
                                    <th className="pb-1">Bậc k</th>
                                    <th className="pb-1 text-right">Bán kính r_k (mm)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-mono">
                                {darkRings.map(item => (
                                    <tr key={item.k}>
                                        <td className="py-1 text-slate-300">Vân tối k = {item.k}</td>
                                        <td className="py-1 text-right text-emerald-400 font-bold">{item.r_mm.toFixed(3)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <button
                    onClick={() => { setLambda(589); setR(1.50); }}
                    className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 mt-4"
                >
                    <RotateCcw size={14} /> Đặt lại mặc định
                </button>
            </div>
        </div>
    );
};

export default NewtonsRings;

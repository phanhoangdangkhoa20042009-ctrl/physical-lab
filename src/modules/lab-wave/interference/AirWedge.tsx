import React, { useState, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard, Cylinder, Box } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Sparkles, Sliders, Activity } from 'lucide-react';
import { wavelengthToHexColor } from './YoungSlit3D';
import { OpticalBreadboard, TravellingMicroscope, BeamSplitter45Mount, WedgeClampMount } from '@/src/components/3d-optical/OpticalHardware';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

function useWedgeTexture(lambda_nm: number, i_mm: number, refractiveIndex: number): THREE.CanvasTexture {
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
        ctx.fillStyle = '#010308';
        ctx.fillRect(0, 0, W, H);

        const lambda_m = lambda_nm * 1e-9;
        const pxPerMm = Math.max(15, 120 / Math.max(0.1, i_mm));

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
            const x_mm = px / pxPerMm;
            // Phase difference: 2*pi*x / i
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

        // Vạch chia thước milimet
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let mm = 0; mm <= 40; mm++) {
            const x = mm * pxPerMm;
            if (x <= W) {
                const len = mm % 5 === 0 ? 35 : 18;
                ctx.moveTo(x, H - len);
                ctx.lineTo(x, H);
            }
        }
        ctx.stroke();

        texture.needsUpdate = true;
    }, [canvas, texture, lambda_nm, i_mm, refractiveIndex]);

    return texture;
}

const AirWedge3DScene: React.FC<{
    lambda_nm: number;
    theta_mrad: number;
    i_mm: number;
    refractiveIndex: number;
}> = ({
    lambda_nm,
    theta_mrad,
    i_mm,
    refractiveIndex
}) => {
    const laserColor = useMemo(() => wavelengthToHexColor(lambda_nm), [lambda_nm]);
    const wedgeTexture = useWedgeTexture(lambda_nm, i_mm, refractiveIndex);

    const theta_rad = theta_mrad * 1e-3;

    return (
        <group position={[0, -0.4, 0]}>
            {/* 1. Bàn quang học chân đế inox chuẩn phòng thí nghiệm */}
            <OpticalBreadboard width={12} depth={10} position={[0, -1.2, 0]} />

            {/* 2. Bản thủy tinh phẳng đáy (Bottom Optical Flat) */}
            <group position={[0, -0.45, 0]}>
                <Box args={[6.2, 0.35, 4.5]} castShadow receiveShadow>
                    <meshPhysicalMaterial
                        color="#38bdf8"
                        roughness={0.03}
                        metalness={0.05}
                        transmission={0.92}
                        thickness={0.6}
                        ior={1.52}
                        transparent
                        opacity={0.85}
                    />
                </Box>
                {/* Viền giữ bằng hợp kim */}
                <Box args={[6.4, 0.08, 4.7]} position={[0, -0.2, 0]}>
                    <meshStandardMaterial color="#1e293b" metalness={0.85} />
                </Box>
            </group>

            {/* 3. Bản thủy tinh trên nghiêng góc theta tạo nêm không khí */}
            <group position={[-3.1, -0.27, 0]} rotation={[0, 0, theta_rad * 12]}>
                <Box args={[6.2, 0.35, 4.5]} position={[3.1, 0.18, 0]}>
                    <meshPhysicalMaterial
                        color="#38bdf8"
                        roughness={0.03}
                        metalness={0.05}
                        transmission={0.9}
                        thickness={0.5}
                        ior={1.52}
                        transparent
                        opacity={0.75}
                    />
                </Box>
            </group>

            {/* 4. Ngàm kẹp kim loại cố định cạnh nêm x = 0 */}
            <WedgeClampMount position={[-3.1, -0.25, 0]} width={4.7} />

            {/* 5. Sợi dây kim loại / Sợi tóc đệm tạo khe nêm (Wire Spacer) */}
            <Cylinder args={[0.08, 0.08, 4.5, 16]} position={[2.9, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.15} />
            </Cylinder>

            {/* 6. Lớp vân giao thoa mặt tiếp xúc nêm Fizeau */}
            <mesh position={[0, -0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[6.0, 4.3]} />
                <meshBasicMaterial map={wedgeTexture} transparent opacity={0.98} />
            </mesh>

            {/* 7. Bản thủy tinh bán mạ nghiêng 45 độ đón chùm sáng */}
            <BeamSplitter45Mount position={[0, 0.85, 0]} size={[2.4, 2.0]} label="Bản bán mạ 45°" />

            {/* 8. Nguồn đèn chiếu sáng hội tụ đặt ngang bên trái */}
            <group position={[-3.8, 0.85, 0]}>
                {/* Ống đèn rọi kim loại */}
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
                    <cylinderGeometry args={[0.22, 0.22, 1.8, 16]} />
                    <meshBasicMaterial color={laserColor} transparent opacity={0.6} />
                </mesh>
                <Billboard position={[0, 0.75, 0]}>
                    <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                        {`Đèn Chiếu (${lambda_nm} nm)`}
                    </Text>
                </Billboard>
            </group>

            {/* 9. Tia sáng phản xạ 90 độ từ bản 45° chiếu vuông góc xuống nêm */}
            <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.2, 0.2, 1.3, 16]} />
                <meshBasicMaterial color={laserColor} transparent opacity={0.5} />
            </mesh>

            {/* 10. Kính hiển vi đo khoảng vân đặt thẳng đứng bên trên */}
            <TravellingMicroscope
                position={[0, 2.3, 0]}
                label="Kính Hiển Vi Đo Khoảng Vân"
                focusHeight={0}
            />

            {/* Nhãn chú thích các vị trí (dùng Billboard chống ngược chữ) */}
            <Billboard position={[-3.4, 0.3, 0]}>
                <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                    Ngàm kẹp tiếp xúc (x = 0)
                </Text>
            </Billboard>

            <Billboard position={[3.3, 0.3, 0]}>
                <Text fontSize={0.22} color="#f59e0b" anchorX="center" anchorY="middle">
                    {`Sợi đệm tạo góc nêm (θ = ${theta_mrad.toFixed(2)} mrad)`}
                </Text>
            </Billboard>
        </group>
    );
};

export const AirWedge: React.FC = () => {
    const [lambda_nm, setLambda] = useState(589);
    const [theta_mrad, setTheta] = useState(1.50); // mrad
    const [refractiveIndex, setRefractiveIndex] = useState(1.0); // 1.0 = Không khí, 1.33 = Nước, 1.5 = Dầu

    const lambda_m = lambda_nm * 1e-9;
    const theta_rad = theta_mrad * 1e-3;
    const i_mm = theta_rad > 0 ? (lambda_m / (2 * refractiveIndex * theta_rad)) * 1000 : 0;

    return (
        <div className="w-full h-full flex bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* 3D Viewport */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [0, 5.0, 7.5], fov: 45 }}>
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

                    <AirWedge3DScene
                        lambda_nm={lambda_nm}
                        theta_mrad={theta_mrad}
                        i_mm={i_mm}
                        refractiveIndex={refractiveIndex}
                    />
                </Canvas>

                {/* Physical Telemetry HUD Overlay */}
                <div className="absolute top-4 left-4 p-4 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 text-xs space-y-2 shadow-2xl pointer-events-none z-10 max-w-xs">
                    <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                        <Sparkles size={13} /> NÊM KHÔNG KHÍ 3D
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Góc nêm (θ):</span>
                        <span className="text-yellow-400 font-mono font-bold">{theta_mrad.toFixed(2)} mrad</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Khoảng vân (i):</span>
                        <span className="text-emerald-400 font-mono font-bold">{i_mm.toFixed(3)} mm</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                        <span>Môi trường nêm:</span>
                        <span className="text-cyan-400 font-mono font-bold">n = {refractiveIndex.toFixed(2)}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono pt-1.5 border-t border-white/10">
                        Công thức: i = λ / (2·n·θ)
                    </div>
                </div>
            </div>

            {/* Control Sidebar */}
            <div className="w-84 shrink-0 h-full bg-[#080d1a]/95 backdrop-blur-2xl border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto custom-scrollbar z-20">
                <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                        <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                            <Sliders size={14} /> BẢNG ĐIỀU KHIỂN NÊM KHÔNG KHÍ
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            Hiện tượng giao thoa giữa 2 chùm tia phản xạ từ mặt dưới bản trên và mặt trên bản dưới của màng mỏng hình nêm.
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

                    {/* Wedge Angle Slider */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-300">Góc nêm (θ):</span>
                            <span className="font-mono font-bold text-yellow-400">{theta_mrad.toFixed(2)} mrad</span>
                        </div>
                        <input
                            type="range"
                            min={0.2}
                            max={4.0}
                            step={0.05}
                            value={theta_mrad}
                            onChange={(e) => setTheta(parseFloat(e.target.value))}
                            className="w-full accent-yellow-400 cursor-pointer"
                        />
                    </div>

                    {/* Medium Selector */}
                    <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="font-bold text-slate-300 text-xs block">Môi trường trong nêm:</span>
                        <div className="grid grid-cols-3 gap-1.5 pt-1">
                            {[
                                { name: 'Không khí', n: 1.0 },
                                { name: 'Nước', n: 1.33 },
                                { name: 'Dầu', n: 1.50 }
                            ].map((m) => (
                                <button
                                    key={m.name}
                                    onClick={() => setRefractiveIndex(m.n)}
                                    className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                                        refractiveIndex === m.n
                                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                                            : 'border-white/10 text-slate-400 hover:text-white'
                                    }`}
                                >
                                    {m.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Calculation Report Box */}
                    <div className="bg-gradient-to-br from-cyan-950/30 to-indigo-950/30 rounded-xl border border-cyan-500/20 p-3.5 space-y-2">
                        <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Activity size={12} /> KẾT QUẢ ĐO ĐẠC
                        </div>
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Khoảng vân (i):</span>
                                <span className="text-emerald-400 font-mono font-bold">{i_mm.toFixed(3)} mm</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Độ dày tại vân 10 (e₁₀):</span>
                                <span className="text-yellow-400 font-mono font-bold">{(10 * lambda_nm * 1e-6 / (2 * refractiveIndex)).toFixed(3)} µm</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Số vân trên 10mm:</span>
                                <span className="text-cyan-400 font-mono font-bold">{(10 / Math.max(0.01, i_mm)).toFixed(1)} vân</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => { setLambda(589); setTheta(1.50); setRefractiveIndex(1.0); }}
                    className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 mt-4"
                >
                    <RotateCcw size={14} /> Đặt lại mặc định
                </button>
            </div>
        </div>
    );
};

export default AirWedge;

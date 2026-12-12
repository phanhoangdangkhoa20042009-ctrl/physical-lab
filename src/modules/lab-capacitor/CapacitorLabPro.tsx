import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Text, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { Zap, Activity, RotateCcw, Radio, Sparkles, Lightbulb } from 'lucide-react';
import { OscilloscopeRingBuffer } from '@/src/core/lib/OscilloscopeDAQ';

const daq = new OscilloscopeRingBuffer(10000);

type CapacitorSubLab = 'plate' | 'rc' | 'rlc' | 'combo';

// --- Oscilloscope Screen Component ---
const OscilloscopeScreen: React.FC<{ daq: OscilloscopeRingBuffer; sourceMode: 'DC' | 'AC'; subLab: CapacitorSubLab }> = ({ daq, sourceMode, subLab }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let animId: number;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const render = () => {
            const W = canvas.width;
            const H = canvas.height;
            ctx.clearRect(0, 0, W, H);

            // Background Grid
            ctx.fillStyle = '#050c14';
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = '#0d2538';
            ctx.lineWidth = 1;
            for (let x = 0; x < W; x += 30) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
            }
            for (let y = 0; y < H; y += 20) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }

            // Center zero line
            ctx.strokeStyle = '#1e3a5f';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();

            const snapshot = daq.getSnapshot ? daq.getSnapshot(150) : null;
            if (snapshot && snapshot.length >= 8) {
                const numSamples = snapshot.length / 4;

                // 1. Draw Input Voltage V_in (Yellow)
                ctx.strokeStyle = '#eab308';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                for (let i = 0; i < numSamples; i++) {
                    const x = (i / (numSamples - 1)) * W;
                    const uIn = snapshot[i * 4 + 1];
                    const y = H / 2 - (uIn / 250) * (H * 0.4);
                    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                ctx.stroke();

                // 2. Draw Capacitor Voltage V_C (Cyan)
                ctx.strokeStyle = '#06b6d4';
                ctx.lineWidth = 2;
                ctx.beginPath();
                for (let i = 0; i < numSamples; i++) {
                    const x = (i / (numSamples - 1)) * W;
                    const uC = snapshot[i * 4 + 2];
                    const y = H / 2 - (uC / 250) * (H * 0.4);
                    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }

            animId = requestAnimationFrame(render);
        };

        animId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(animId);
    }, [daq, sourceMode, subLab]);

    return <canvas ref={canvasRef} width={270} height={120} className="w-full rounded-lg border border-white/10" />;
};

// --- Chùm Hạt Electron 3D Chuyển Động Trôi Dạt Giữa 2 Bản Tụ (Drifting Electrons Cloud) ---
const CapacitorDriftElectrons = ({
    d_mm,
    vc,
    particleCount = 64
}: {
    d_mm: number;
    vc: number;
    particleCount?: number;
}) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    // Khởi tạo vị trí ngẫu nhiên và thành phần dao động nhiệt của từng electron
    const particles = useMemo(() => {
        const spanX = d_mm * 0.75;
        return Array.from({ length: particleCount }, () => ({
            x: (Math.random() - 0.5) * spanX,
            y: (Math.random() - 0.5) * 3.2,
            z: (Math.random() - 0.5) * 3.2,
            thermalSpeedX: (Math.random() - 0.5) * 0.3,
            thermalSpeedY: (Math.random() - 0.5) * 0.3,
            thermalSpeedZ: (Math.random() - 0.5) * 0.3,
        }));
    }, [particleCount, d_mm]);

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        // Chiều trôi dạt: Electron tích điện âm bị bản cực âm (-) đẩy sang bản cực dương (+)
        const dir = vc >= 0 ? 1 : -1;
        const driftVelocity = dir * Math.min(6.0, (Math.abs(vc) / 20.0) + 0.2);
        const halfSpan = d_mm * 0.38;

        for (let i = 0; i < particleCount; i++) {
            const p = particles[i];

            // Khi có điện trường (vc !== 0), vận tốc trôi v_d kết hợp với dao động nhiệt
            p.x += (driftVelocity + p.thermalSpeedX) * delta;
            p.y += p.thermalSpeedY * delta;
            p.z += p.thermalSpeedZ * delta;

            // Ràng buộc không gian hình hộp giữa 2 bản tụ
            if (p.x > halfSpan) p.x = -halfSpan;
            if (p.x < -halfSpan) p.x = halfSpan;
            if (Math.abs(p.y) > 1.65) { p.y = Math.sign(p.y) * 1.65; p.thermalSpeedY *= -1; }
            if (Math.abs(p.z) > 1.65) { p.z = Math.sign(p.z) * 1.65; p.thermalSpeedZ *= -1; }

            dummy.position.set(p.x, p.y, p.z);
            const scale = Math.abs(vc) > 5 ? 0.08 : 0.045;
            dummy.scale.setScalar(scale);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial color="#38bdf8" />
        </instancedMesh>
    );
};

// --- Dòng Hạt Electron Di Chuyển Khép Kín Trong Dây Dẫn 3D ---
const FlowingWireLoop = ({
    pathPoints,
    current,
    particleCount = 60,
    color = '#38bdf8'
}: {
    pathPoints: THREE.Vector3[];
    current: number;
    particleCount?: number;
    color?: string;
}) => {
    const curve = useMemo(() => new THREE.CatmullRomCurve3(pathPoints, true), [pathPoints]);
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const offsets = useMemo(() => Array.from({ length: particleCount }, (_, i) => i / particleCount), [particleCount]);

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        const speed = current * 0.4;
        const count = particleCount;

        for (let i = 0; i < count; i++) {
            offsets[i] = (offsets[i] + speed * delta) % 1.0;
            if (offsets[i] < 0) offsets[i] += 1.0;
            const pt = curve.getPoint(offsets[i]);
            dummy.position.copy(pt);
            dummy.scale.setScalar(Math.abs(current) > 0.05 ? 0.1 : 0.035);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <group>
            {/* Dây đồng bọc vỏ cách điện màu Đỏ / Lam nổi bật */}
            <mesh castShadow>
                <tubeGeometry args={[curve, 120, 0.055, 10, true]} />
                <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.3} />
            </mesh>
            {/* Hạt electron phát sáng chuyển động trong dây */}
            <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
                <sphereGeometry args={[1, 10, 10]} />
                <meshBasicMaterial color={color} />
            </instancedMesh>
        </group>
    );
};

// --- 3D Scene Cho Toàn Bộ Phòng Thí Nghiệm Tụ Điện & Mạch Điện ---
const Capacitor3DScene = ({
    d_mm,
    dielectric,
    vc,
    sourceV,
    sourceMode,
    subLab,
    r_val,
    l_val,
    switchPos,
    current
}: {
    d_mm: number;
    dielectric: number;
    vc: number;
    sourceV: number;
    sourceMode: 'DC' | 'AC';
    subLab: CapacitorSubLab;
    r_val: number;
    l_val: number;
    switchPos: 'Nạp' | 'Ngắt' | 'Phóng';
    current: number;
}) => {
    const leftColor = vc >= 0 ? '#ef4444' : '#3b82f6';
    const rightColor = vc >= 0 ? '#3b82f6' : '#ef4444';

    // Tọa độ các điểm mốc mạch điện 3D khép kín trên bàn
    const circuitPoints = useMemo(() => {
        const d_half = d_mm * 0.4;
        return [
            new THREE.Vector3(-4.5, -1.2, 0),       // Nguồn phát
            new THREE.Vector3(-3.0, -1.2, 2.2),     // Khóa chuyển mạch
            new THREE.Vector3(-1.0, -1.2, 2.2),     // Qua Điện trở R
            new THREE.Vector3(1.2, -1.2, 2.2),      // Qua Cuộn cảm L
            new THREE.Vector3(3.8, -1.2, 2.2),      // Rẽ phải
            new THREE.Vector3(3.8, -1.2, 0),        // Qua Bóng đèn tải
            new THREE.Vector3(d_half + 0.1, 0, 0),  // Bản cực dương/phải
            new THREE.Vector3(d_half + 0.1, -1.2, -1.5),
            new THREE.Vector3(-d_half - 0.1, -1.2, -1.5),
            new THREE.Vector3(-d_half - 0.1, 0, 0), // Bản cực âm/trái
            new THREE.Vector3(-4.5, -1.2, -1.5),    // Vòng về nguồn
        ];
    }, [d_mm]);

    const bulbBrightness = Math.min(1.0, (current * current * 10) + Math.abs(vc / 180));

    return (
        <group position={[0, -0.2, 0]}>
            {/* 1. Mặt Bàn Thí Nghiệm Gốm Trắng Sáng Cao Cấp (White Ceramic Laboratory Bench) */}
            <group position={[0, -2.2, 0]}>
                <Box args={[16, 0.4, 10]} receiveShadow>
                    <meshStandardMaterial color="#ffffff" roughness={0.12} metalness={0.05} />
                </Box>
                {/* Viền hợp kim nhôm sáng bóng */}
                <Box args={[16.2, 0.08, 10.2]} position={[0, 0.2, 0]}>
                    <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
                </Box>
                {/* Vân lưới kỹ thuật phòng thí nghiệm */}
                <gridHelper args={[16, 16, '#cbd5e1', '#e2e8f0']} position={[0, 0.21, 0]} />
                {/* Chân đế cao su chống rung */}
                {[
                    [-7.5, -0.3, -4.5], [7.5, -0.3, -4.5],
                    [-7.5, -0.3, 4.5], [7.5, -0.3, 4.5]
                ].map((pos, idx) => (
                    <mesh key={idx} position={pos as [number, number, number]}>
                        <cylinderGeometry args={[0.3, 0.35, 0.3, 16]} />
                        <meshStandardMaterial color="#0f172a" roughness={0.9} />
                    </mesh>
                ))}
            </group>

            {/* 2. Dây Mạch Điện 3D & Dòng Hạt Electron Chuyển Động */}
            <FlowingWireLoop pathPoints={circuitPoints} current={current} particleCount={60} color="#38bdf8" />

            {/* 3. Bộ Nguồn Điện Cung Cấp (DC / AC Power Supply Box) */}
            <group position={[-4.5, -1.2, 0]}>
                <Box args={[1.6, 1.0, 1.6]} castShadow>
                    <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
                </Box>
                {/* Màn hình LED nguồn */}
                <Box args={[1.2, 0.4, 0.05]} position={[0, 0.2, 0.81]}>
                    <meshBasicMaterial color="#0284c7" />
                </Box>
                <Text position={[0, 0.2, 0.84]} fontSize={0.16} color="#ffffff">
                    {sourceMode === 'AC' ? `AC: ${sourceV.toFixed(0)}V` : `DC: ${sourceV.toFixed(0)}V`}
                </Text>
                {/* 2 Cọc đấu dây đỏ / đen */}
                <Cylinder args={[0.08, 0.08, 0.2, 16]} position={[-0.4, -0.2, 0.82]} rotation={[Math.PI / 2, 0, 0]}>
                    <meshStandardMaterial color="#ef4444" />
                </Cylinder>
                <Cylinder args={[0.08, 0.08, 0.2, 16]} position={[0.4, -0.2, 0.82]} rotation={[Math.PI / 2, 0, 0]}>
                    <meshStandardMaterial color="#0f172a" />
                </Cylinder>
            </group>

            {/* 4. Khóa Chuyển Mạch Đảo Chiều (3-Way Knife Switch) */}
            <group position={[-3.0, -1.2, 2.2]}>
                <Box args={[1.2, 0.2, 0.8]}>
                    <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.1} />
                </Box>
                {/* Cần gạt dao đồng */}
                <group
                    position={[0, 0.1, 0]}
                    rotation={[
                        0,
                        0,
                        switchPos === 'Nạp' ? -Math.PI / 6 : switchPos === 'Phóng' ? Math.PI / 6 : 0
                    ]}
                >
                    <Box args={[0.1, 0.8, 0.1]} position={[0, 0.4, 0]}>
                        <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} />
                    </Box>
                    <Sphere args={[0.12, 16, 16]} position={[0, 0.8, 0]}>
                        <meshStandardMaterial color="#ef4444" />
                    </Sphere>
                </group>
                <Text position={[0, 1.1, 0]} fontSize={0.2} color="#94a3b8">
                    {`Khóa: ${switchPos}`}
                </Text>
            </group>

            {/* 5. Điện Trở Chuẩn R (Precision Resistor Block) */}
            <group position={[-1.0, -1.2, 2.2]}>
                <Box args={[1.4, 0.5, 0.5]} castShadow>
                    <meshStandardMaterial color="#d97706" roughness={0.6} />
                </Box>
                {/* Vòng màu điện trở */}
                {[-0.3, -0.1, 0.1, 0.3].map((x, i) => (
                    <Box key={i} args={[0.08, 0.52, 0.52]} position={[x, 0, 0]}>
                        <meshBasicMaterial color={i === 0 ? '#b91c1c' : i === 1 ? '#047857' : '#eab308'} />
                    </Box>
                ))}
                <Text position={[0, 0.6, 0]} fontSize={0.22} color="#f59e0b">
                    {`R = ${r_val} Ω`}
                </Text>
            </group>

            {/* 6. Cuộn Cảm L (Inductor Coil) */}
            <group position={[1.2, -1.2, 2.2]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.35, 0.35, 1.4, 24]} />
                    <meshStandardMaterial color="#7c3aed" metalness={0.8} roughness={0.2} />
                </mesh>
                <Text position={[0, 0.6, 0]} fontSize={0.22} color="#a78bfa">
                    {`L = ${l_val} H`}
                </Text>
            </group>

            {/* 7. Bóng Đèn Tải Dây Tóc Phát Sáng (Filament Load Bulb) */}
            <group position={[3.8, -1.2, 0]}>
                {/* Đui đèn kim loại */}
                <Cylinder args={[0.3, 0.35, 0.4, 16]} position={[0, 0, 0]}>
                    <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.1} />
                </Cylinder>
                {/* Bóng thủy tinh */}
                <Sphere args={[0.45, 24, 24]} position={[0, 0.5, 0]}>
                    <meshPhysicalMaterial
                        color={bulbBrightness > 0.1 ? '#fef08a' : '#ffffff'}
                        emissive={new THREE.Color('#facc15')}
                        emissiveIntensity={bulbBrightness * 3.5}
                        transparent
                        opacity={0.85}
                        roughness={0.1}
                    />
                </Sphere>
                {/* Ánh sáng tỏa ra */}
                {bulbBrightness > 0.1 && (
                    <pointLight position={[0, 0.6, 0]} intensity={bulbBrightness * 2.5} color="#fef08a" distance={4} />
                )}
                <Text position={[0, 1.2, 0]} fontSize={0.2} color="#facc15">
                    Đèn Tải Tiêu Thụ
                </Text>
            </group>

            {/* 8. Bản Cực Tụ Điện Phẳng (Parallel Plate Capacitor) */}
            {/* Bản cực Trái (Left Plate) */}
            <Box args={[0.2, 3.8, 3.8]} position={[-d_mm * 0.4, 0, 0]} castShadow>
                <meshStandardMaterial color={leftColor} metalness={0.9} roughness={0.1} />
                <Text position={[0, 2.3, 0]} fontSize={0.28} color={leftColor}>
                    {vc >= 0 ? '+ Q' : '- Q'}
                </Text>
            </Box>

            {/* Tấm Điện Môi Chèn Giữa Bản Tụ (Dielectric Slab) */}
            {dielectric > 1 && (
                <Box args={[Math.max(0.1, d_mm * 0.8 - 0.2), 3.6, 3.6]} position={[0, 0, 0]}>
                    <meshPhysicalMaterial
                        color={dielectric === 80 ? '#06b6d4' : dielectric === 7 ? '#10b981' : '#f59e0b'}
                        transmission={0.85}
                        opacity={0.65}
                        transparent
                        roughness={0.1}
                        ior={1.45}
                    />
                </Box>
            )}

            {/* Bản cực Phải (Right Plate) */}
            <Box args={[0.2, 3.8, 3.8]} position={[d_mm * 0.4, 0, 0]} castShadow>
                <meshStandardMaterial color={rightColor} metalness={0.9} roughness={0.1} />
                <Text position={[0, 2.3, 0]} fontSize={0.28} color={rightColor}>
                    {vc >= 0 ? '- Q' : '+ Q'}
                </Text>
            </Box>

            {/* Chùm Hạt Electron 3D Chuyển Động Trôi Dạt Giữa 2 Bản Tụ (Thay thế hoàn toàn mũi giáo) */}
            <CapacitorDriftElectrons d_mm={d_mm} vc={vc} particleCount={64} />
        </group>
    );
};

export const CapacitorLabPro: React.FC = () => {
    const [subLab, setSubLab] = useState<CapacitorSubLab>('plate');
    const [sourceMode, setSourceMode] = useState<'DC' | 'AC'>('DC');
    const [vIn, setVIn] = useState<number>(120);
    const [acAmp, setAcAmp] = useState<number>(150);
    const [acFreq, setAcFreq] = useState<number>(2.0);
    const [d_mm, setD] = useState<number>(4.0);
    const [dielectric, setDielectric] = useState<number>(1.0);
    const [switchPos, setSwitchPos] = useState<'Nạp' | 'Ngắt' | 'Phóng'>('Nạp');
    const [r_val, setRVal] = useState<number>(50);
    const [l_val, setLVal] = useState<number>(0.5);
    const [isPaused, setIsPaused] = useState<boolean>(false);

    const [vc, setVc] = useState<number>(0);
    const [sourceV, setSourceV] = useState<number>(120);
    const [current, setCurrent] = useState<number>(0);
    const vcRef = useRef<number>(0);

    const EPS_0 = 8.854e-12;
    const AREA = 0.04;
    const C_F = (EPS_0 * dielectric * AREA) / (d_mm * 1e-3);
    const C_pF = C_F * 1e12;
    const E_field = Math.abs(vc) / (d_mm * 1e-3);

    const f0_res = useMemo(() => {
        return 1 / (2 * Math.PI * Math.sqrt(Math.max(1e-4, l_val) * (C_pF * 1e-6)));
    }, [l_val, C_pF]);

    useEffect(() => {
        let animId: number;
        let lastT = performance.now();

        const tick = () => {
            const now = performance.now();
            const dt = Math.min((now - lastT) / 1000, 0.05);
            lastT = now;

            if (!isPaused) {
                const t = now / 1000;
                let currentSourceV = vIn;

                if (sourceMode === 'AC') {
                    currentSourceV = acAmp * Math.cos(2 * Math.PI * acFreq * t);
                }

                setSourceV(currentSourceV);

                let targetV = currentSourceV;
                let rEff = r_val;

                if (switchPos === 'Ngắt') {
                    targetV = vcRef.current;
                    rEff = 1e9;
                } else if (switchPos === 'Phóng') {
                    targetV = 0;
                    rEff = r_val;
                }

                const tau = Math.max(0.02, (rEff / 100) * (C_pF / 100) * 0.1);
                const dV = ((targetV - vcRef.current) / tau) * dt;
                vcRef.current += dV;

                const i_val = (targetV - vcRef.current) / Math.max(1, rEff);

                setVc(vcRef.current);
                setCurrent(i_val);
                daq.pushSample(t, currentSourceV, vcRef.current, i_val);
            }

            animId = requestAnimationFrame(tick);
        };

        animId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(animId);
    }, [isPaused, sourceMode, vIn, acAmp, acFreq, switchPos, r_val, C_pF]);

    return (
        <div className="w-full h-full flex flex-col bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* Header Tabs */}
            <div className="flex items-center gap-2 p-3 bg-[#080d18] border-b border-white/10 shrink-0 z-30 shadow-lg">
                <div className="flex items-center gap-2 pr-4 border-r border-white/10 mr-1 shrink-0">
                    <Zap className="text-cyan-400" size={20} />
                    <span className="font-bold text-xs uppercase tracking-widest text-cyan-300">TỤ ĐIỆN & MẠCH RLC 3D</span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto custom-scroll">
                    <button
                        onClick={() => setSubLab('plate')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            subLab === 'plate' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        1. Tụ Điện Phẳng & Điện Trường
                    </button>
                    <button
                        onClick={() => setSubLab('rc')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            subLab === 'rc' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        2. Mạch Nạp - Xả RC (Thời gian τ)
                    </button>
                    <button
                        onClick={() => { setSubLab('rlc'); setSourceMode('AC'); }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            subLab === 'rlc' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        3. Mạch RLC Xoay Chiều & Cộng Hưởng
                    </button>
                    <button
                        onClick={() => setSubLab('combo')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            subLab === 'combo' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        4. Ghép Tụ Nối Tiếp & Song Song
                    </button>
                </div>
            </div>

            {/* Main Lab Viewport */}
            <div className="flex-1 flex overflow-hidden relative">
                <div className="flex-1 h-full relative">
                    <Canvas camera={{ position: [0, 5.0, 9.5], fov: 45 }}>
                        <color attach="background" args={['#0b1120']} />
                        <ambientLight intensity={1.5} />
                        <directionalLight position={[10, 16, 10]} intensity={2.0} />
                        <directionalLight position={[-10, 12, -8]} intensity={1.2} />
                        <pointLight position={[-10, 10, -5]} intensity={1.4} color="#06b6d4" />
                        <pointLight position={[10, 10, 5]} intensity={1.2} color="#f59e0b" />

                        <OrbitControls makeDefault minDistance={3} maxDistance={22} target={[0, 0, 0]} />

                        <Capacitor3DScene
                            d_mm={d_mm}
                            dielectric={dielectric}
                            vc={vc}
                            sourceV={sourceV}
                            sourceMode={sourceMode}
                            subLab={subLab}
                            r_val={r_val}
                            l_val={l_val}
                            switchPos={switchPos}
                            current={current}
                        />
                    </Canvas>

                    {/* Real-time Telemetry HUD */}
                    <div className="absolute top-4 left-4 p-3.5 bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 text-xs space-y-1.5 shadow-2xl pointer-events-none">
                        <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-1.5">
                            <Sparkles size={12} /> THÔNG SỐ ĐIỆN ĐỘNG HỌC 3D
                        </div>
                        <div className="text-slate-300">Điện dung (C): <span className="text-yellow-400 font-mono font-bold">{C_pF.toFixed(2)} pF</span></div>
                        <div className="text-slate-300">Điện áp tức thời (U_C): <span className="text-emerald-400 font-mono font-bold">{vc.toFixed(1)} V</span></div>
                        <div className="text-slate-300">Dòng điện trong dây (I): <span className="text-cyan-400 font-mono font-bold">{(current * 1000).toFixed(1)} mA</span></div>
                        <div className="text-slate-300">Điện trường (E): <span className="text-rose-400 font-mono font-bold">{(E_field / 1000).toFixed(2)} kV/m</span></div>
                        {subLab === 'rlc' && (
                            <div className="text-purple-300 font-bold pt-1 border-t border-white/10">
                                Tần số cộng hưởng f₀: <span className="text-yellow-400">{f0_res.toFixed(1)} Hz</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Controls */}
                <div className="w-80 shrink-0 h-full bg-[#080d1a]/95 backdrop-blur-2xl border-l border-white/10 p-4 flex flex-col justify-between overflow-y-auto custom-scrollbar">
                    <div className="space-y-4">
                        {/* Oscilloscope Mini Screen */}
                        <div>
                            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                                <Activity size={12} /> DAO ĐỘNG KÝ ĐIỆN ÁP (u & u_C)
                            </span>
                            <OscilloscopeScreen daq={daq} sourceMode={sourceMode} subLab={subLab} />
                        </div>

                        {/* Switch Modes */}
                        <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                                KHÓA CHUYỂN MẠCH 3 VỊ TRÍ
                            </span>
                            <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/10 text-xs font-bold">
                                {(['Nạp', 'Ngắt', 'Phóng'] as const).map((pos) => (
                                    <button
                                        key={pos}
                                        onClick={() => setSwitchPos(pos)}
                                        className={`py-1.5 rounded-lg transition-all text-center ${
                                            switchPos === pos ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        {pos}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Source Mode DC vs AC */}
                        <div className="space-y-2 bg-white/5 p-3 rounded-xl border border-white/10">
                            <div className="flex justify-between items-center text-xs">
                                <span className="font-bold text-slate-300">Nguồn cấp:</span>
                                <div className="flex gap-1 bg-black/50 p-0.5 rounded-lg text-[10px] font-bold">
                                    <button
                                        onClick={() => setSourceMode('DC')}
                                        className={`px-2.5 py-1 rounded-md transition-all ${sourceMode === 'DC' ? 'bg-amber-500 text-black' : 'text-slate-400'}`}
                                    >
                                        DC
                                    </button>
                                    <button
                                        onClick={() => setSourceMode('AC')}
                                        className={`px-2.5 py-1 rounded-md transition-all ${sourceMode === 'AC' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}
                                    >
                                        AC
                                    </button>
                                </div>
                            </div>

                            {sourceMode === 'DC' ? (
                                <div>
                                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                                        <span>Điện áp DC (V_in):</span>
                                        <span className="text-amber-400 font-mono font-bold">{vIn} V</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={10}
                                        max={240}
                                        step={5}
                                        value={vIn}
                                        onChange={(e) => setVIn(parseInt(e.target.value))}
                                        className="w-full accent-amber-400"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2 pt-1 border-t border-white/10">
                                    <div>
                                        <div className="flex justify-between text-xs text-slate-300 mb-1">
                                            <span>Biên độ AC (U₀):</span>
                                            <span className="text-indigo-400 font-mono font-bold">{acAmp} V</span>
                                        </div>
                                        <input
                                            type="range"
                                            min={20}
                                            max={240}
                                            step={5}
                                            value={acAmp}
                                            onChange={(e) => setAcAmp(parseInt(e.target.value))}
                                            className="w-full accent-indigo-400"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs text-slate-300 mb-1">
                                            <span>Tần số xoay chiều (f):</span>
                                            <span className="text-cyan-400 font-mono font-bold">{acFreq.toFixed(1)} Hz</span>
                                        </div>
                                        <input
                                            type="range"
                                            min={0.5}
                                            max={10.0}
                                            step={0.1}
                                            value={acFreq}
                                            onChange={(e) => setAcFreq(parseFloat(e.target.value))}
                                            className="w-full accent-cyan-400"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Physical Geometry Sliders */}
                        <div className="space-y-2.5">
                            <div>
                                <div className="flex justify-between text-xs text-slate-300 mb-1">
                                    <span>Khoảng cách bản tụ (d):</span>
                                    <span className="text-cyan-400 font-mono font-bold">{d_mm.toFixed(1)} mm</span>
                                </div>
                                <input
                                    type="range"
                                    min={1.5}
                                    max={10.0}
                                    step={0.1}
                                    value={d_mm}
                                    onChange={(e) => setD(parseFloat(e.target.value))}
                                    className="w-full accent-cyan-400"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between text-xs text-slate-300 mb-1">
                                    <span>Chất điện môi (ε):</span>
                                    <span className="text-yellow-400 font-mono font-bold">
                                        {dielectric === 1 ? 'Chân không (1.0)' : dielectric === 7 ? 'Thủy tinh (7.0)' : 'Gốm sứ (80.0)'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-1">
                                    <button
                                        onClick={() => setDielectric(1.0)}
                                        className={`py-1 rounded text-[10px] font-bold border transition-all ${
                                            dielectric === 1 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/5 text-slate-400'
                                        }`}
                                    >
                                        Chân không
                                    </button>
                                    <button
                                        onClick={() => setDielectric(7.0)}
                                        className={`py-1 rounded text-[10px] font-bold border transition-all ${
                                            dielectric === 7 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/5 text-slate-400'
                                        }`}
                                    >
                                        Thủy tinh
                                    </button>
                                    <button
                                        onClick={() => setDielectric(80.0)}
                                        className={`py-1 rounded text-[10px] font-bold border transition-all ${
                                            dielectric === 80 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/5 text-slate-400'
                                        }`}
                                    >
                                        Gốm sứ
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            setVIn(120);
                            setAcAmp(150);
                            setAcFreq(2.0);
                            setD(4.0);
                            setDielectric(1.0);
                            setSwitchPos('Nạp');
                        }}
                        className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyan-500/40 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5"
                    >
                        <RotateCcw size={14} /> Đặt lại mặc định
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CapacitorLabPro;

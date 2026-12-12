import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard, Cylinder, Box, Ring } from '@react-three/drei';
import * as THREE from 'three';
import {
    RotateCcw, Sparkles, Sliders, Activity, Compass, Zap,
    ArrowRightLeft, AlertTriangle, Info, Eye, Sun, Layers
} from 'lucide-react';
import { OpticalBreadboard } from '@/src/components/3d-optical/OpticalHardware';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

// ─── Danh Sách Môi Trường Chiết Suất Chuẩn (SGK Vật Lý) ─────────────────────
export interface MediumPreset {
    id: string;
    name: string;
    n: number;
    color: string;
    opacity: number;
    roughness: number;
}

export const MEDIUM_PRESETS: MediumPreset[] = [
    { id: 'air', name: 'Không khí (Chân không)', n: 1.000, color: '#94a3b8', opacity: 0.15, roughness: 0.1 },
    { id: 'water', name: 'Nước tinh khiết', n: 1.333, color: '#38bdf8', opacity: 0.55, roughness: 0.05 },
    { id: 'alcohol', name: 'Rượu Ethanol', n: 1.360, color: '#818cf8', opacity: 0.58, roughness: 0.05 },
    { id: 'glass_crown', name: 'Thủy tinh Crown', n: 1.520, color: '#a78bfa', opacity: 0.65, roughness: 0.02 },
    { id: 'glass_flint', name: 'Thủy tinh Flint', n: 1.660, color: '#c084fc', opacity: 0.70, roughness: 0.02 },
    { id: 'diamond', name: 'Kim cương tự nhiên', n: 2.419, color: '#e0e7ff', opacity: 0.82, roughness: 0.01 },
];

/** Chuyển bước sóng (nm) → Màu Hex */
export function wavelengthToHex(nm: number): string {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; g = 0; b = 1; }
    else if (nm >= 440 && nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
    else if (nm >= 490 && nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
    else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
    else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
    else if (nm >= 645 && nm <= 780) { r = 1; g = 0; b = 0; }
    const toHex = (c: number) => Math.round(c * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// ─── Component Thước Đo Độ Tròn 360° 3D (Circular Optical Protractor) ─────────
const CircularProtractor: React.FC<{ radius?: number; position?: [number, number, number] }> = ({
    radius = 3.6,
    position = [0, 0.02, 0]
}) => {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            const cx = 512;
            const cy = 512;
            const r = 480;

            // Vành đĩa trong suốt mờ
            ctx.clearRect(0, 0, 1024, 1024);

            // Vòng tròn ngoài & trong
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2);
            ctx.stroke();

            // Trục tọa độ vuông góc (Mặt phân cách & Pháp tuyến)
            ctx.strokeStyle = '#38bdf8'; // Mặt phân cách (Trục ngang)
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx - r, cy);
            ctx.lineTo(cx + r, cy);
            ctx.stroke();

            ctx.strokeStyle = '#f59e0b'; // Pháp tuyến (Trục dọc)
            ctx.lineWidth = 2.5;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(cx, cy - r);
            ctx.lineTo(cx, cy + r);
            ctx.stroke();
            ctx.setLineDash([]);

            // Chia vạch độ từ 0° đến 360°
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            for (let deg = 0; deg < 360; deg += 5) {
                const rad = (deg * Math.PI) / 180;
                const isMajor = deg % 30 === 0;
                const isMedium = deg % 10 === 0;
                const tickLen = isMajor ? 32 : (isMedium ? 20 : 12);

                const x1 = cx + Math.cos(rad) * (r - tickLen);
                const y1 = cy + Math.sin(rad) * (r - tickLen);
                const x2 = cx + Math.cos(rad) * r;
                const y2 = cy + Math.sin(rad) * r;

                ctx.strokeStyle = isMajor ? 'rgba(255, 255, 255, 0.8)' : (isMedium ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.25)');
                ctx.lineWidth = isMajor ? 2.5 : (isMedium ? 1.5 : 1);
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();

                if (isMajor) {
                    // Đánh số góc theo quy chuẩn quang học (0° ở pháp tuyến)
                    let displayDeg = deg;
                    if (deg <= 90) displayDeg = 90 - deg;
                    else if (deg <= 180) displayDeg = deg - 90;
                    else if (deg <= 270) displayDeg = 270 - deg;
                    else displayDeg = deg - 270;

                    const textR = r - 50;
                    const tx = cx + Math.cos(rad) * textR;
                    const ty = cy + Math.sin(rad) * textR;
                    ctx.fillText(`${displayDeg}°`, tx, ty);
                }
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
    }, []);

    return (
        <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[radius * 2, radius * 2]} />
            <meshBasicMaterial map={texture} transparent opacity={0.85} depthWrite={false} />
        </mesh>
    );
};

// ─── 3D Scene: Khúc Xạ & Phản Xạ Toàn Phần ───────────────────────────────────
interface Refraction3DSceneProps {
    n1: number;
    n2: number;
    incidentAngle_deg: number;
    lambda_nm: number;
    isWhiteLight: boolean;
    showNormals: boolean;
    showAngles: boolean;
    showProtractor: boolean;
}

const Refraction3DScene: React.FC<Refraction3DSceneProps> = ({
    n1,
    n2,
    incidentAngle_deg,
    lambda_nm,
    isWhiteLight,
    showNormals,
    showAngles,
    showProtractor
}) => {
    const laserColor = useMemo(() => wavelengthToHex(lambda_nm), [lambda_nm]);

    // Định luật Snell: n1 * sin(i) = n2 * sin(r)
    const i_rad = (incidentAngle_deg * Math.PI) / 180;
    const sin_i = Math.sin(i_rad);

    // Góc giới hạn phản xạ toàn phần: sin(i_gh) = n2 / n1 (khi n1 > n2)
    const hasTIR = n1 > n2;
    const sin_i_gh = hasTIR ? n2 / n1 : 1.0;
    const i_gh_deg = hasTIR ? (Math.asin(Math.min(1, sin_i_gh)) * 180) / Math.PI : 90;
    const isTIR_Active = hasTIR && incidentAngle_deg >= i_gh_deg;

    // Góc khúc xạ r
    const sin_r = (n1 * sin_i) / n2;
    const isRefracted = sin_r <= 1.0;
    const r_rad = isRefracted ? Math.asin(sin_r) : Math.PI / 2;
    const r_deg = (r_rad * 180) / Math.PI;

    // Tính hệ số phản xạ Fresnel (năng lượng)
    const cos_i = Math.cos(i_rad);
    const cos_r = Math.cos(r_rad);
    let R_fresnel = 0;
    if (isTIR_Active || !isRefracted) {
        R_fresnel = 1.0;
    } else {
        const rs = Math.pow((n1 * cos_i - n2 * cos_r) / (n1 * cos_i + n2 * cos_r), 2);
        const rp = Math.pow((n1 * cos_r - n2 * cos_i) / (n1 * cos_r + n2 * cos_i), 2);
        R_fresnel = (rs + rp) / 2;
    }
    const T_fresnel = Math.max(0, 1.0 - R_fresnel);

    // Tọa độ 3D
    const rayLength = 3.5;
    const originY = 0.05; // Mặt phân cách tại Y = 0

    // Điểm xuất phát của Tia Tới (Incident Ray) - từ góc trên bên trái
    const incStartX = -rayLength * Math.sin(i_rad);
    const incStartY = originY + rayLength * Math.cos(i_rad);

    // Điểm kết thúc của Tia Phản Xạ (Reflected Ray) - sang góc trên bên phải
    const refEndX = rayLength * Math.sin(i_rad);
    const refEndY = originY + rayLength * Math.cos(i_rad);

    // Điểm kết thúc của Tia Khúc Xạ (Refracted Ray) - sang góc dưới bên phải
    const refrEndX = rayLength * Math.sin(r_rad);
    const refrEndY = originY - rayLength * Math.cos(r_rad);

    // Các bước sóng tán sắc khi bật ánh sáng trắng
    const spectrumColors = [
        { name: 'Đỏ', nm: 700, color: '#ef4444', dn: -0.015 },
        { name: 'Cam', nm: 610, color: '#f97316', dn: -0.008 },
        { name: 'Vàng', nm: 580, color: '#eab308', dn: 0.000 },
        { name: 'Lục', nm: 530, color: '#22c55e', dn: 0.008 },
        { name: 'Lam', nm: 480, color: '#06b6d4', dn: 0.015 },
        { name: 'Chàm', nm: 440, color: '#3b82f6', dn: 0.022 },
        { name: 'Tím', nm: 400, color: '#a855f7', dn: 0.030 },
    ];

    return (
        <group position={[0, -0.2, 0]}>
            {/* 1. Bàn Quang Học Màu Xám Chuẩn Phòng Thí Nghiệm */}
            <OpticalBreadboard width={13} depth={10} position={[0, -1.2, 0]} />

            {/* 2. Thước Đo Độ Tròn 360° Khắc Trên Mặt Bàn */}
            {showProtractor && <CircularProtractor radius={3.8} position={[0, -0.99, 0]} />}

            {/* 3. Khối Bán Trụ Thủy Tinh / Môi Trường 2 (Semi-Cylindrical Optical Block 3D) */}
            <group position={[0, -0.5, 0]}>
                {/* Môi trường 2 (Phía dưới mặt phân cách) */}
                <mesh position={[0, -0.4, 0]} receiveShadow castShadow>
                    <cylinderGeometry args={[3.2, 3.2, 0.8, 48, 1, false, 0, Math.PI]} />
                    <meshPhysicalMaterial
                        color={n2 > 1.4 ? '#c084fc' : '#38bdf8'}
                        transmission={0.88}
                        opacity={0.65}
                        transparent
                        roughness={0.05}
                        metalness={0.05}
                        ior={n2}
                        thickness={1.5}
                    />
                </mesh>
                {/* Viền đế kim loại giữ khối bán trụ */}
                <mesh position={[0, -0.85, 0]}>
                    <cylinderGeometry args={[3.25, 3.3, 0.1, 48, 1, false, 0, Math.PI]} />
                    <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
                </mesh>
            </group>

            {/* 4. Pháp Tuyến Điểm Tới N-N' (Normal Line) */}
            {showNormals && (
                <group position={[0, 0, 0]}>
                    <mesh position={[0, 0, 0]}>
                        <cylinderGeometry args={[0.015, 0.015, 7.2, 12]} />
                        <meshBasicMaterial color="#f59e0b" transparent opacity={0.6} wireframe />
                    </mesh>
                    <Billboard position={[0.2, 3.7, 0]}>
                        <Text fontSize={0.24} color="#f59e0b" anchorX="left">
                            Pháp tuyến (N)
                        </Text>
                    </Billboard>
                    <Billboard position={[0.2, -3.7, 0]}>
                        <Text fontSize={0.24} color="#f59e0b" anchorX="left">
                            (N')
                        </Text>
                    </Billboard>
                </group>
            )}

            {/* 5. Nguồn Đèn Laser Công Nghiệp Trên Khung Ray Xoay Góc i */}
            <group position={[incStartX, incStartY, 0]} rotation={[0, 0, -i_rad]}>
                {/* Ống phát laser */}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.22, 0.28, 1.4, 32]} />
                    <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Vành thấu kính hội tụ laser */}
                <mesh position={[0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.15, 0.22, 0.15, 24]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.95} />
                </mesh>
                {/* Điểm diode laser */}
                <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <circleGeometry args={[0.08, 16]} />
                    <meshBasicMaterial color={isWhiteLight ? '#ffffff' : laserColor} />
                </mesh>
                {/* Chân trượt trên vành đo góc */}
                <mesh position={[-0.6, -0.3, 0]}>
                    <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>

                {/* Nhãn 3D của nguồn */}
                <Billboard position={[0, 0.8, 0]}>
                    <Text fontSize={0.22} color="#38bdf8" anchorX="center">
                        {isWhiteLight ? 'Nguồn Sáng Trắng' : `Laser ${lambda_nm} nm`} (i = {incidentAngle_deg.toFixed(1)}°)
                    </Text>
                </Billboard>
            </group>

            {/* 6. CHÙM TIA TỚI (Incident Ray) */}
            <mesh
                position={[(incStartX + 0) / 2, (incStartY + originY) / 2, 0]}
                rotation={[0, 0, -i_rad]}
            >
                <cylinderGeometry args={[0.035, 0.035, rayLength, 16]} />
                <meshBasicMaterial color={isWhiteLight ? '#ffffff' : laserColor} transparent opacity={0.95} />
            </mesh>

            {/* 7. CHÙM TIA PHẢN XẠ (Reflected Ray) */}
            <group>
                <mesh
                    position={[refEndX / 2, (originY + refEndY) / 2, 0]}
                    rotation={[0, 0, i_rad]}
                >
                    <cylinderGeometry args={[0.035 * Math.sqrt(R_fresnel), 0.035 * Math.sqrt(R_fresnel), rayLength, 16]} />
                    <meshBasicMaterial
                        color={isTIR_Active ? '#f43f5e' : (isWhiteLight ? '#ffffff' : laserColor)}
                        transparent
                        opacity={Math.max(0.2, R_fresnel)}
                    />
                </mesh>
                {/* Nhãn tia phản xạ */}
                <Billboard position={[refEndX * 0.7, refEndY * 0.7 + 0.3, 0]}>
                    <Text
                        fontSize={0.2}
                        color={isTIR_Active ? '#f43f5e' : '#e2e8f0'}
                        anchorX="left"
                    >
                        {isTIR_Active ? `⚡ Phản xạ toàn phần (100%)` : `Tia phản xạ (${(R_fresnel * 100).toFixed(1)}%)`}
                    </Text>
                </Billboard>
            </group>

            {/* 8. CHÙM TIA KHÚC XẠ (Refracted Ray) & TÁN SẮC */}
            {!isTIR_Active && isRefracted && (
                <group>
                    {isWhiteLight ? (
                        // Tán sắc 7 màu cầu vồng khi chiếu ánh sáng trắng
                        spectrumColors.map(colorItem => {
                            const n2_eff = Math.max(1.0, n2 + colorItem.dn);
                            const sin_r_color = (n1 * sin_i) / n2_eff;
                            const r_rad_color = Math.asin(Math.min(1.0, sin_r_color));
                            const rEndX_color = rayLength * Math.sin(r_rad_color);
                            const rEndY_color = originY - rayLength * Math.cos(r_rad_color);

                            return (
                                <mesh
                                    key={colorItem.name}
                                    position={[rEndX_color / 2, (originY + rEndY_color) / 2, 0]}
                                    rotation={[0, 0, Math.PI - r_rad_color]}
                                >
                                    <cylinderGeometry args={[0.018, 0.018, rayLength, 12]} />
                                    <meshBasicMaterial color={colorItem.color} transparent opacity={0.85} />
                                </mesh>
                            );
                        })
                    ) : (
                        // Đơn sắc
                        <mesh
                            position={[refrEndX / 2, (originY + refrEndY) / 2, 0]}
                            rotation={[0, 0, Math.PI - r_rad]}
                        >
                            <cylinderGeometry args={[0.035 * Math.sqrt(T_fresnel), 0.035 * Math.sqrt(T_fresnel), rayLength, 16]} />
                            <meshBasicMaterial color={laserColor} transparent opacity={Math.max(0.15, T_fresnel)} />
                        </mesh>
                    )}

                    {/* Nhãn tia khúc xạ */}
                    <Billboard position={[refrEndX * 0.7, refrEndY * 0.7 - 0.3, 0]}>
                        <Text fontSize={0.2} color="#38bdf8" anchorX="left">
                            {isWhiteLight ? `Quang phổ tán sắc (r = ${r_deg.toFixed(1)}°)` : `Tia khúc xạ (r = ${r_deg.toFixed(1)}°, ${(T_fresnel * 100).toFixed(1)}%)`}
                        </Text>
                    </Billboard>
                </group>
            )}

            {/* 9. Hiển Thị Góc i và Góc r (Angle Arcs & Labels) */}
            {showAngles && (
                <group position={[0, originY, 0]}>
                    {/* Cung góc tới i */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[0.9, 0.95, 32, 1, Math.PI / 2, i_rad]} />
                        <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
                    </mesh>
                    <Billboard position={[-0.6 * Math.sin(i_rad / 2), 0.8 * Math.cos(i_rad / 2), 0]}>
                        <Text fontSize={0.24} color="#38bdf8" anchorX="center">
                            {`i = ${incidentAngle_deg.toFixed(1)}°`}
                        </Text>
                    </Billboard>

                    {/* Cung góc khúc xạ r (nếu có) */}
                    {!isTIR_Active && isRefracted && (
                        <>
                            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                                <ringGeometry args={[0.9, 0.95, 32, 1, -Math.PI / 2, r_rad]} />
                                <meshBasicMaterial color="#a78bfa" side={THREE.DoubleSide} />
                            </mesh>
                            <Billboard position={[0.6 * Math.sin(r_rad / 2), -0.8 * Math.cos(r_rad / 2), 0]}>
                                <Text fontSize={0.24} color="#a78bfa" anchorX="center">
                                    {`r = ${r_deg.toFixed(1)}°`}
                                </Text>
                            </Billboard>
                        </>
                    )}
                </group>
            )}
        </group>
    );
};

// ─── Component Chính: RefractionLab3D ──────────────────────────────────────────
export const RefractionLab3D: React.FC = () => {
    // Thông số vật lý
    const [n1, setN1] = useState(1.000); // Môi trường 1 (Không khí)
    const [n2, setN2] = useState(1.520); // Môi trường 2 (Thủy tinh Crown)
    const [incidentAngle_deg, setIncidentAngle] = useState(45.0); // Góc tới i
    const [lambda_nm, setLambda] = useState(532); // Bước sóng Laser xanh 532nm
    const [isWhiteLight, setIsWhiteLight] = useState(false);

    // Tùy chọn giao diện
    const [showNormals, setShowNormals] = useState(true);
    const [showAngles, setShowAngles] = useState(true);
    const [showProtractor, setShowProtractor] = useState(true);

    // Tính toán vật lý
    const i_rad = (incidentAngle_deg * Math.PI) / 180;
    const sin_i = Math.sin(i_rad);
    const n21 = n2 / n1;

    // Góc giới hạn phản xạ toàn phần
    const hasTIR = n1 > n2;
    const sin_i_gh = hasTIR ? n2 / n1 : 1.0;
    const i_gh_deg = hasTIR ? (Math.asin(Math.min(1.0, sin_i_gh)) * 180) / Math.PI : 90;
    const isTIR_Active = hasTIR && incidentAngle_deg >= i_gh_deg;

    // Góc khúc xạ r
    const sin_r = (n1 * sin_i) / n2;
    const isRefracted = sin_r <= 1.0;
    const r_rad = isRefracted ? Math.asin(sin_r) : Math.PI / 2;
    const r_deg = (r_rad * 180) / Math.PI;

    // Góc lệch D = |i - r|
    const deviation_deg = isRefracted ? Math.abs(incidentAngle_deg - r_deg) : (180 - 2 * incidentAngle_deg);

    // Vận tốc ánh sáng v = c / n (c = 3.0 * 10^8 m/s)
    const v1 = (3.0 / n1).toFixed(2);
    const v2 = (3.0 / n2).toFixed(2);

    // Hệ số Fresnel
    const cos_i = Math.cos(i_rad);
    const cos_r = Math.cos(r_rad);
    let R_percent = 0;
    if (isTIR_Active || !isRefracted) {
        R_percent = 100.0;
    } else {
        const rs = Math.pow((n1 * cos_i - n2 * cos_r) / (n1 * cos_i + n2 * cos_r), 2);
        const rp = Math.pow((n1 * cos_r - n2 * cos_i) / (n1 * cos_r + n2 * cos_i), 2);
        R_percent = ((rs + rp) / 2) * 100;
    }
    const T_percent = Math.max(0, 100.0 - R_percent);

    // Đổi chiều 2 môi trường (n1 <-> n2)
    const handleSwapMedia = () => {
        const temp = n1;
        setN1(n2);
        setN2(temp);
    };

    return (
        <div className="w-full h-full flex bg-[#030712] text-white relative overflow-hidden font-sans">
            {/* 3D VIEWPORT */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [0, 5.5, 7.5], fov: 45 }}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#030712']} />
                    <ambientLight intensity={1.5} />
                    <directionalLight position={[10, 20, 10]} intensity={2.2} castShadow />
                    <directionalLight position={[-10, 10, -5]} intensity={1.0} color="#38bdf8" />
                    <pointLight position={[0, 6, 0]} intensity={1.2} color="#ffffff" />

                    <OrbitControls
                        makeDefault
                        enableDamping
                        dampingFactor={0.05}
                        minDistance={3.0}
                        maxDistance={22}
                        target={[0, 0, 0]}
                    />

                    <Refraction3DScene
                        n1={n1}
                        n2={n2}
                        incidentAngle_deg={incidentAngle_deg}
                        lambda_nm={lambda_nm}
                        isWhiteLight={isWhiteLight}
                        showNormals={showNormals}
                        showAngles={showAngles}
                        showProtractor={showProtractor}
                    />
                </Canvas>

                {/* HUD Cảnh Báo Phản Xạ Toàn Phần (TIR Banner) */}
                {isTIR_Active && (
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-rose-500/20 border border-rose-500/60 backdrop-blur-md px-6 py-3 rounded-full flex items-center gap-3 shadow-[0_0_30px_rgba(244,63,94,0.4)] animate-pulse">
                        <AlertTriangle className="text-rose-400" size={20} />
                        <span className="text-rose-200 font-bold text-sm tracking-wide">
                            ⚡ ĐANG XẢY RA PHẢN XẠ TOÀN PHẦN (i = {incidentAngle_deg.toFixed(1)}° ≥ i_gh = {i_gh_deg.toFixed(1)}°)
                        </span>
                    </div>
                )}

                {/* HUD Nút Thao Tác Nhanh */}
                <div className="absolute bottom-6 left-6 flex items-center gap-2 bg-[#0f172a]/90 backdrop-blur-md border border-white/10 p-2 rounded-2xl shadow-2xl">
                    <button
                        onClick={() => setShowNormals(!showNormals)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${showNormals ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Compass size={14} /> Pháp Tuyến
                    </button>
                    <button
                        onClick={() => setShowAngles(!showAngles)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${showAngles ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Eye size={14} /> Góc Đo
                    </button>
                    <button
                        onClick={() => setShowProtractor(!showProtractor)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${showProtractor ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Sliders size={14} /> Thước 360°
                    </button>
                </div>
            </div>

            {/* SIDEBAR BẢNG ĐIỀU KHIỂN & KẾT QUẢ THỰC NGHIỆM */}
            <div className="w-96 bg-[#0a0f18]/95 backdrop-blur-xl border-l border-white/10 p-6 flex flex-col justify-between overflow-y-auto custom-scroll shrink-0 shadow-2xl">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="border-b border-white/10 pb-4">
                        <div className="flex items-center gap-2 text-teal-400 font-bold text-xs uppercase tracking-wider mb-1">
                            <Activity size={16} /> Mô Phỏng Quang Học Pro
                        </div>
                        <h2 className="text-xl font-display font-black text-white">Khúc Xạ & Phản Xạ Toàn Phần</h2>
                        <p className="text-xs text-slate-400 mt-1">Khảo sát định luật Snell và hiện tượng phản xạ toàn phần theo chuẩn SGK Vật Lý 11.</p>
                    </div>

                    {/* Điều khiển Môi Trường 1 & Môi Trường 2 */}
                    <div className="space-y-4 bg-white/5 border border-white/10 p-4 rounded-2xl">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Thiết Lập Môi Trường</span>
                            <button
                                onClick={handleSwapMedia}
                                title="Đảo chiều 2 môi trường"
                                className="px-2.5 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 text-xs font-bold flex items-center gap-1 border border-teal-500/30 transition-all"
                            >
                                <ArrowRightLeft size={12} /> Đảo Chiều
                            </button>
                        </div>

                        {/* Môi trường 1 */}
                        <div>
                            <div className="flex justify-between text-xs mb-1.5">
                                <span className="text-slate-300 font-bold">Môi trường tới (n₁):</span>
                                <span className="font-mono text-teal-400 font-bold">{n1.toFixed(3)}</span>
                            </div>
                            <select
                                value={n1}
                                onChange={(e) => setN1(parseFloat(e.target.value))}
                                className="w-full bg-[#131b2c] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-teal-500/50 mb-2"
                            >
                                {MEDIUM_PRESETS.map(p => (
                                    <option key={`m1-${p.id}`} value={p.n}>{p.name} (n = {p.n.toFixed(3)})</option>
                                ))}
                            </select>
                            <input
                                type="range"
                                min={1.000}
                                max={2.600}
                                step={0.005}
                                value={n1}
                                onChange={(e) => setN1(parseFloat(e.target.value))}
                                className="w-full accent-teal-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                            />
                        </div>

                        {/* Môi trường 2 */}
                        <div className="pt-2 border-t border-white/5">
                            <div className="flex justify-between text-xs mb-1.5">
                                <span className="text-slate-300 font-bold">Môi trường khúc xạ (n₂):</span>
                                <span className="font-mono text-purple-400 font-bold">{n2.toFixed(3)}</span>
                            </div>
                            <select
                                value={n2}
                                onChange={(e) => setN2(parseFloat(e.target.value))}
                                className="w-full bg-[#131b2c] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-purple-500/50 mb-2"
                            >
                                {MEDIUM_PRESETS.map(p => (
                                    <option key={`m2-${p.id}`} value={p.n}>{p.name} (n = {p.n.toFixed(3)})</option>
                                ))}
                            </select>
                            <input
                                type="range"
                                min={1.000}
                                max={2.600}
                                step={0.005}
                                value={n2}
                                onChange={(e) => setN2(parseFloat(e.target.value))}
                                className="w-full accent-purple-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Góc Tới i */}
                    <div className="space-y-3 bg-white/5 border border-white/10 p-4 rounded-2xl">
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-300">Góc tới (i):</span>
                            <span className="font-mono text-amber-400 text-sm">{incidentAngle_deg.toFixed(1)}°</span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={89.5}
                            step={0.5}
                            value={incidentAngle_deg}
                            onChange={(e) => setIncidentAngle(parseFloat(e.target.value))}
                            className="w-full accent-amber-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                        />
                        {/* Nút góc nhanh */}
                        <div className="flex items-center gap-1.5 pt-1">
                            {[0, 30, 45, 60].map(deg => (
                                <button
                                    key={deg}
                                    onClick={() => setIncidentAngle(deg)}
                                    className={`flex-1 py-1 rounded-lg text-[11px] font-bold border transition-all ${Math.abs(incidentAngle_deg - deg) < 0.1 ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'}`}
                                >
                                    {deg}°
                                </button>
                            ))}
                            {hasTIR && (
                                <button
                                    onClick={() => setIncidentAngle(parseFloat(i_gh_deg.toFixed(1)))}
                                    title="Đặt góc tới bằng góc tới hạn i_gh"
                                    className={`flex-1 py-1 rounded-lg text-[11px] font-bold border transition-all ${Math.abs(incidentAngle_deg - i_gh_deg) < 0.2 ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'}`}
                                >
                                    i_gh ({i_gh_deg.toFixed(0)}°)
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Nguồn Sáng (Laser / Ánh sáng trắng) */}
                    <div className="space-y-3 bg-white/5 border border-white/10 p-4 rounded-2xl">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-300">Chế độ nguồn sáng:</span>
                            <button
                                onClick={() => setIsWhiteLight(!isWhiteLight)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border transition-all ${isWhiteLight ? 'bg-white text-slate-900 border-white shadow-lg' : 'bg-teal-500/20 text-teal-300 border-teal-500/30'}`}
                            >
                                {isWhiteLight ? <Sun size={12} /> : <Zap size={12} />}
                                {isWhiteLight ? 'Ánh sáng trắng' : 'Laser đơn sắc'}
                            </button>
                        </div>
                        {!isWhiteLight && (
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-400">Bước sóng (λ):</span>
                                    <span className="font-mono text-emerald-400 font-bold">{lambda_nm} nm</span>
                                </div>
                                <input
                                    type="range"
                                    min={380}
                                    max={750}
                                    step={1}
                                    value={lambda_nm}
                                    onChange={(e) => setLambda(parseInt(e.target.value))}
                                    className="w-full accent-emerald-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                                />
                            </div>
                        )}
                    </div>

                    {/* BẢNG KẾT QUẢ ĐO ĐẠC THỰC NGHIỆM */}
                    <div className="bg-[#111827] border border-white/10 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-400 border-b border-white/10 pb-2">
                            <Activity size={14} /> Kết Quả Thực Nghiệm
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="bg-white/5 p-2.5 rounded-xl">
                                <span className="text-slate-400 block text-[11px]">Góc khúc xạ (r):</span>
                                <span className={`font-mono font-bold text-sm ${isTIR_Active ? 'text-rose-400' : 'text-purple-400'}`}>
                                    {isTIR_Active ? 'Triệt tiêu (TIR)' : `${r_deg.toFixed(2)}°`}
                                </span>
                            </div>
                            <div className="bg-white/5 p-2.5 rounded-xl">
                                <span className="text-slate-400 block text-[11px]">Góc lệch (D):</span>
                                <span className="font-mono font-bold text-sm text-cyan-400">
                                    {deviation_deg.toFixed(2)}°
                                </span>
                            </div>
                            <div className="bg-white/5 p-2.5 rounded-xl">
                                <span className="text-slate-400 block text-[11px]">Góc tới hạn (i_gh):</span>
                                <span className="font-mono font-bold text-sm text-amber-400">
                                    {hasTIR ? `${i_gh_deg.toFixed(2)}°` : 'Không có (n₁ < n₂)'}
                                </span>
                            </div>
                            <div className="bg-white/5 p-2.5 rounded-xl">
                                <span className="text-slate-400 block text-[11px]">Chiết suất tỉ đối (n₂₁):</span>
                                <span className="font-mono font-bold text-sm text-slate-200">
                                    {n21.toFixed(3)}
                                </span>
                            </div>
                            <div className="bg-white/5 p-2.5 rounded-xl">
                                <span className="text-slate-400 block text-[11px]">Vận tốc v₁:</span>
                                <span className="font-mono font-bold text-slate-300">{v1} × 10⁸ m/s</span>
                            </div>
                            <div className="bg-white/5 p-2.5 rounded-xl">
                                <span className="text-slate-400 block text-[11px]">Vận tốc v₂:</span>
                                <span className="font-mono font-bold text-slate-300">{v2} × 10⁸ m/s</span>
                            </div>
                        </div>

                        {/* Năng Lượng Phân Bố */}
                        <div className="pt-2 border-t border-white/5 space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Năng lượng phản xạ (I_r):</span>
                                <span className="font-mono font-bold text-rose-400">{R_percent.toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Năng lượng khúc xạ (I_t):</span>
                                <span className="font-mono font-bold text-teal-400">{T_percent.toFixed(1)}%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Reset Button */}
                <div className="pt-4 border-t border-white/10">
                    <button
                        onClick={() => {
                            setN1(1.000);
                            setN2(1.520);
                            setIncidentAngle(45.0);
                            setLambda(532);
                            setIsWhiteLight(false);
                        }}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-slate-300 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                        <RotateCcw size={14} /> Đặt lại mặc định
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RefractionLab3D;

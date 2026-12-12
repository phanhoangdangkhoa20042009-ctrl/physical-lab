import React, { useMemo } from 'react';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';

// 1. BÀN QUANG HỌC KIM LOẠI LỖ REN M6 (Standard Optical Breadboard - Satin Grey Finish)
export const OpticalBreadboard: React.FC<{
    width?: number;
    depth?: number;
    thickness?: number;
    position?: [number, number, number];
}> = ({
    width = 12,
    depth = 10,
    thickness = 0.35,
    position = [0, -1.0, 0]
}) => {
    // Tạo texture lưới lỗ ren M6 trên bề mặt kim loại mạ nhôm xám sáng (Satin Laboratory Grey)
    const gridTexture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            // Nền bàn màu xám kim loại sáng chuẩn phòng lab
            ctx.fillStyle = '#cbd5e1'; // Light satin steel grey
            ctx.fillRect(0, 0, 1024, 1024);

            // Vân xước kim loại chải mịn (Brushed satin texture effect)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
            for (let i = 0; i < 1024; i += 4) {
                ctx.fillRect(0, i, 1024, 1.5);
            }
            ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
            for (let i = 2; i < 1024; i += 4) {
                ctx.fillRect(0, i, 1024, 1);
            }

            // Vẽ lưới ô vuông chuẩn 25x25mm
            ctx.strokeStyle = '#64748b'; // Slate grid line
            ctx.lineWidth = 1.8;
            const step = 64;
            for (let x = 0; x <= 1024; x += step) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, 1024);
                ctx.stroke();
            }
            for (let y = 0; y <= 1024; y += step) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(1024, y);
                ctx.stroke();
            }

            // Vẽ các lỗ ren M6 hình tròn mạ crom/thép có viền vát sáng
            for (let x = step / 2; x < 1024; x += step) {
                for (let y = step / 2; y < 1024; y += step) {
                    // Viền vát bóng ngoài lỗ ren
                    ctx.fillStyle = '#f8fafc';
                    ctx.beginPath();
                    ctx.arc(x, y, 9.0, 0, Math.PI * 2);
                    ctx.fill();

                    // Lòng lỗ ren ren M6 màu xám đậm
                    ctx.fillStyle = '#1e293b';
                    ctx.beginPath();
                    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
                    ctx.fill();

                    // Vòng ren xoắn ốc bên trong
                    ctx.strokeStyle = '#94a3b8';
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(width / 2, depth / 2);
        return tex;
    }, [width, depth]);

    return (
        <group position={position}>
            {/* Khối bàn quang học màu xám kim loại sáng */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[width, thickness, depth]} />
                <meshStandardMaterial
                    color="#e2e8f0"
                    metalness={0.78}
                    roughness={0.28}
                    map={gridTexture}
                />
            </mesh>

            {/* Viền nẹp nhôm vát cạnh bàn có khắc vạch đo mm */}
            <mesh position={[0, -thickness / 2 + 0.05, depth / 2 + 0.02]} castShadow>
                <boxGeometry args={[width + 0.05, 0.12, 0.05]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, -thickness / 2 + 0.05, -depth / 2 - 0.02]} castShadow>
                <boxGeometry args={[width + 0.05, 0.12, 0.05]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[width / 2 + 0.02, -thickness / 2 + 0.05, 0]} castShadow>
                <boxGeometry args={[0.05, 0.12, depth + 0.05]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[-width / 2 - 0.02, -thickness / 2 + 0.05, 0]} castShadow>
                <boxGeometry args={[0.05, 0.12, depth + 0.05]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>

            {/* Chân đế cao su chống rung */}
            {[
                [-width / 2 + 0.6, -thickness / 2 - 0.15, -depth / 2 + 0.6],
                [width / 2 - 0.6, -thickness / 2 - 0.15, -depth / 2 + 0.6],
                [-width / 2 + 0.6, -thickness / 2 - 0.15, depth / 2 - 0.6],
                [width / 2 - 0.6, -thickness / 2 - 0.15, depth / 2 - 0.6],
            ].map((pos, idx) => (
                <mesh key={idx} position={pos as [number, number, number]}>
                    <cylinderGeometry args={[0.35, 0.4, 0.3, 16]} />
                    <meshStandardMaterial color="#334155" roughness={0.8} />
                </mesh>
            ))}
        </group>
    );
};

// 2. GIÁ ĐỠ QUANG HỌC KÈM ỐC VI CHỈNH (Precision Kinematic Optical Mount)
export const PrecisionMirrorMount: React.FC<{
    position: [number, number, number];
    rotation?: [number, number, number];
    label?: string;
    color?: string;
    isMovable?: boolean;
    offsetValue?: string;
    size?: [number, number];
}> = ({
    position,
    rotation = [0, 0, 0],
    label = "Gương",
    color = "#94a3b8",
    isMovable = false,
    offsetValue,
    size = [1.6, 1.6]
}) => {
    return (
        <group position={position} rotation={rotation}>
            {/* Đế từ gắn bàn (Magnetic Base) với nút gạt On/Off */}
            <mesh position={[0, -1.0, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.55, 0.3, 24]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0.35, -0.95, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 0.25, 12]} />
                <meshStandardMaterial color="#d97706" metalness={0.9} />
            </mesh>

            {/* Trụ inox nâng độ cao có vạch khắc */}
            <mesh position={[0, -0.4, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.12, 1.0, 16]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Khung nhôm kẹp quang học */}
            <group position={[0, 0.3, 0]}>
                {/* Khung chữ U / Vỏ ngoài */}
                <mesh castShadow>
                    <boxGeometry args={[size[0] + 0.25, size[1] + 0.25, 0.2]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
                </mesh>

                {/* Bề mặt Gương phản xạ cao */}
                <mesh position={[0, 0, 0.11]}>
                    <planeGeometry args={[size[0], size[1]]} />
                    <meshStandardMaterial
                        color={color}
                        metalness={0.98}
                        roughness={0.02}
                        envMapIntensity={2.0}
                    />
                </mesh>

                {/* Ốc vi chỉnh góc Pitch & Yaw phía sau bằng đồng thau có khía răng */}
                <mesh position={[size[0] / 2 - 0.2, size[1] / 2 - 0.2, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.3, 16]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[-size[0] / 2 + 0.2, -size[1] / 2 + 0.2, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.3, 16]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
                </mesh>
            </group>

            {/* Nhãn 3D luôn hướng về camera bằng Billboard */}
            <Billboard position={[0, 1.4, 0]}>
                <Text
                    fontSize={0.22}
                    color={isMovable ? '#f59e0b' : '#38bdf8'}
                    anchorX="center"
                    anchorY="middle"
                >
                    {label} {offsetValue ? `(${offsetValue})` : ''}
                </Text>
            </Billboard>
        </group>
    );
};

// 3. ĐẦU PHÁT LASER CÔNG NGHIỆP 3D CHI TIẾT CAO (Industrial Diode / He-Ne Laser Source)
export const IndustrialLaserSource: React.FC<{
    position: [number, number, number];
    rotation?: [number, number, number];
    wavelength_nm: number;
    color: string;
}> = ({
    position,
    rotation = [0, 0, 0],
    wavelength_nm,
    color
}) => {
    return (
        <group position={position} rotation={rotation}>
            {/* Chân đế gắn bàn */}
            <mesh position={[0, -0.9, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.55, 0.3, 24]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.45, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 0.7, 16]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Thân ống laser kim loại có cánh tản nhiệt phay xước */}
            <group position={[0, 0, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.3, 0.35, 2.0, 32]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
                </mesh>

                {/* Các vòng tản nhiệt nhôm CNC dọc thân ống */}
                {[-0.4, -0.2, 0, 0.2, 0.4].map((offset, i) => (
                    <mesh key={i} position={[offset, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <torusGeometry args={[0.33, 0.02, 16, 32]} />
                        <meshStandardMaterial color="#64748b" metalness={0.9} />
                    </mesh>
                ))}

                {/* Vành khẩu độ đầu ra và nắp chắn tia an toàn */}
                <mesh position={[1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.2, 0.28, 0.15, 24]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
                </mesh>

                {/* Điểm phát sáng Laser Diode */}
                <mesh position={[1.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <circleGeometry args={[0.08, 16]} />
                    <meshBasicMaterial color={color} />
                </mesh>

                {/* Đèn LED báo nguồn an toàn */}
                <mesh position={[-0.6, 0.35, 0]}>
                    <sphereGeometry args={[0.05, 12, 12]} />
                    <meshBasicMaterial color="#22c55e" />
                </mesh>

                {/* Tem cảnh báo Laser Class 3B */}
                <mesh position={[-0.1, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.4, 0.15]} />
                    <meshBasicMaterial color="#eab308" />
                </mesh>
            </group>

            {/* Nhãn nguồn laser Billboard */}
            <Billboard position={[0, 0.85, 0]}>
                <Text fontSize={0.22} color="#94a3b8" anchorX="center" anchorY="middle">
                    {`Nguồn Laser (${wavelength_nm} nm)`}
                </Text>
            </Billboard>
        </group>
    );
};

// 4. MÀN HỨNG VÂN & CẢM BIẾN QUANG HỌC 3D (Observation Screen / Photodetector)
export const OpticalDetectorScreen: React.FC<{
    position: [number, number, number];
    rotation?: [number, number, number];
    label?: string;
    texture?: THREE.Texture | null;
    width?: number;
    height?: number;
}> = ({
    position,
    rotation = [0, 0, 0],
    label = "Màn Hứng Vân",
    texture,
    width = 2.4,
    height = 2.4
}) => {
    return (
        <group position={position} rotation={rotation}>
            {/* Chân đế gắn bàn */}
            <mesh position={[0, -1.0, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.55, 0.3, 24]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.4, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 1.0, 16]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Khung màn hình */}
            <mesh position={[0, 0.4, 0]} castShadow>
                <boxGeometry args={[width + 0.25, height + 0.25, 0.12]} />
                <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
            </mesh>

            {/* Bề mặt hứng vân phát quang */}
            <mesh position={[0, 0.4, 0.07]}>
                <planeGeometry args={[width, height]} />
                {texture ? (
                    <meshBasicMaterial map={texture} />
                ) : (
                    <meshStandardMaterial color="#020617" roughness={0.8} />
                )}
            </mesh>

            {/* Nhãn Billboard */}
            <Billboard position={[0, height / 2 + 0.8, 0]}>
                <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                    {label}
                </Text>
            </Billboard>
        </group>
    );
};

// 5. KÍNH HIỂN VI TRẮC VI QUANG HỌC 3D SIÊU CHI TIẾT (Ultra-Detailed Travelling / Measuring Microscope)
export const TravellingMicroscope: React.FC<{
    position: [number, number, number];
    rotation?: [number, number, number];
    label?: string;
    focusHeight?: number;
}> = ({
    position,
    rotation = [0, 0, 0],
    label = "Kính Hiển Vi Trắc Vi",
    focusHeight = 0
}) => {
    return (
        <group position={position} rotation={rotation}>
            {/* Trụ đứng inox gắn bàn quang học có rãnh trượt bánh răng (Rack & Pinion track) */}
            <mesh position={[-0.9, 0.4, 0]} castShadow>
                <cylinderGeometry args={[0.09, 0.09, 2.6, 24]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
            </mesh>
            {/* Thanh răng cưa kim loại dọc thân trụ inox */}
            <mesh position={[-0.82, 0.4, 0]} castShadow>
                <boxGeometry args={[0.03, 2.2, 0.05]} />
                <meshStandardMaterial color="#d97706" metalness={0.9} />
            </mesh>

            {/* Khớp trượt vi cấp trên trụ đứng (Vernier carriage) */}
            <group position={[-0.9, 0.5 + focusHeight, 0]}>
                <mesh castShadow>
                    <boxGeometry args={[0.3, 0.4, 0.3]} />
                    <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Thước phụ Vernier có vạch chia */}
                <mesh position={[0.16, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <planeGeometry args={[0.2, 0.3]} />
                    <meshBasicMaterial color="#e2e8f0" />
                </mesh>
            </group>

            {/* Cần vươn ngang giữ ống kính */}
            <mesh position={[-0.45, 0.5 + focusHeight, 0]} castShadow>
                <boxGeometry args={[0.9, 0.15, 0.2]} />
                <meshStandardMaterial color="#1e293b" metalness={0.8} />
            </mesh>

            {/* Ống thân kính hiển vi thẳng đứng */}
            <group position={[0, 0.5 + focusHeight, 0]}>
                {/* Ống kim loại chính */}
                <mesh castShadow>
                    <cylinderGeometry args={[0.22, 0.19, 1.6, 32]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Vành mạ crom trang trí */}
                <mesh position={[0, 0.3, 0]}>
                    <torusGeometry args={[0.22, 0.02, 16, 32]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>
                {/* Thị kính ngắm phía trên (Eyepiece Ocular) */}
                <mesh position={[0, 0.95, 0]} castShadow>
                    <cylinderGeometry args={[0.25, 0.16, 0.35, 32]} />
                    <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Vòng cao su đệm mắt */}
                <mesh position={[0, 1.15, 0]}>
                    <torusGeometry args={[0.22, 0.03, 16, 32]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.9} />
                </mesh>

                {/* Ổ xoay vật kính (Revolving Nosepiece Turret) */}
                <mesh position={[0, -0.85, 0]} rotation={[0, 0, 0]}>
                    <cylinderGeometry args={[0.26, 0.22, 0.12, 24]} />
                    <meshStandardMaterial color="#334155" metalness={0.9} />
                </mesh>
                {/* Cụm 3 vật kính (4x, 10x, 40x) */}
                <mesh position={[0, -1.02, 0]} castShadow>
                    <cylinderGeometry args={[0.1, 0.14, 0.22, 24]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.12, -0.98, 0.08]} rotation={[0.3, 0.4, 0]}>
                    <cylinderGeometry args={[0.07, 0.09, 0.18, 16]} />
                    <meshStandardMaterial color="#64748b" metalness={0.9} />
                </mesh>
                <mesh position={[-0.12, -0.98, -0.08]} rotation={[-0.3, -0.4, 0]}>
                    <cylinderGeometry args={[0.07, 0.09, 0.18, 16]} />
                    <meshStandardMaterial color="#64748b" metalness={0.9} />
                </mesh>

                {/* Núm vặn vi chỉnh tiêu cự thô & tinh kép bằng đồng thau */}
                <mesh position={[0.28, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.16, 0.16, 0.18, 24]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.38, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.1, 24]} />
                    <meshStandardMaterial color="#f59e0b" metalness={0.95} />
                </mesh>

                <mesh position={[-0.28, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.16, 0.16, 0.18, 24]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[-0.38, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.1, 24]} />
                    <meshStandardMaterial color="#f59e0b" metalness={0.95} />
                </mesh>
            </group>

            {/* Nhãn 3D luôn nhìn về camera */}
            <Billboard position={[0, 2.0 + focusHeight, 0]}>
                <Text fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                    {label}
                </Text>
            </Billboard>
        </group>
    );
};

// 6. BẢN KÍNH BÁN MẠ 45° TRÊN GIÁ ĐỠ QUANG HỌC GIMBAL (Beam Splitter 45° Mount)
export const BeamSplitter45Mount: React.FC<{
    position: [number, number, number];
    rotation?: [number, number, number];
    size?: [number, number];
    label?: string;
}> = ({
    position,
    rotation = [0, 0, 0],
    size = [2.2, 1.8],
    label = "Bản Bán Mạ (45°)"
}) => {
    return (
        <group position={position} rotation={rotation}>
            {/* Chân đế và trụ đỡ quang học */}
            <mesh position={[0, -0.6, 0]} castShadow>
                <cylinderGeometry args={[0.3, 0.35, 0.2, 24]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.25, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.5, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Khung xoay giữ kính nghiêng 45 độ quanh trục Z */}
            <group rotation={[0, 0, Math.PI / 4]}>
                {/* Tấm kính bán mạ trong suốt phản xạ 50 / truyền qua 50 */}
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[size[0], 0.06, size[1]]} />
                    <meshPhysicalMaterial
                        color="#38bdf8"
                        transmission={0.85}
                        opacity={0.65}
                        transparent
                        roughness={0.03}
                        metalness={0.1}
                        ior={1.52}
                    />
                </mesh>
                {/* Viền nẹp hợp kim giữ kính */}
                <mesh position={[0, 0, -size[1] / 2 - 0.04]}>
                    <boxGeometry args={[size[0] + 0.1, 0.1, 0.08]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.8} />
                </mesh>
                {/* Ốc kẹp đệm cao su */}
                <mesh position={[0, 0.05, -size[1] / 2 - 0.04]}>
                    <cylinderGeometry args={[0.05, 0.05, 0.1, 12]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} />
                </mesh>
            </group>

            {/* Nhãn 3D */}
            <Billboard position={[0, 0.9, 0]}>
                <Text fontSize={0.2} color="#38bdf8" anchorX="center" anchorY="middle">
                    {label}
                </Text>
            </Billboard>
        </group>
    );
};

// 7. KHUNG 3 ỐC ÉP THẤU KÍNH QUANG HỌC CÓ BỌT THỦY CÂN BẰNG (Three-Screw Lens Cell with Spirit Level)
export const ThreeScrewLensCell: React.FC<{
    radius?: number;
    position?: [number, number, number];
}> = ({ radius = 2.4, position = [0, 0, 0] }) => {
    return (
        <group position={position}>
            {/* Vành kim loại tròn mạ crom bao ngoài thấu kính */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[radius, 0.12, 16, 48]} />
                <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
            </mesh>

            {/* Bọt thủy ni-vô cân bằng quang học tròn (Circular Spirit Level) */}
            <group position={[0, 0.12, radius - 0.1]}>
                <mesh>
                    <cylinderGeometry args={[0.15, 0.15, 0.06, 24]} />
                    <meshStandardMaterial color="#1e293b" />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                    <circleGeometry args={[0.12, 24]} />
                    <meshBasicMaterial color="#22c55e" />
                </mesh>
                {/* Bọt khí nhỏ */}
                <mesh position={[0.02, 0.05, 0]}>
                    <circleGeometry args={[0.03, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                </mesh>
            </group>

            {/* 3 ốc ép vi chỉnh tiếp xúc góc 120 độ bằng đồng thau có lò xo giảm chấn */}
            {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, idx) => (
                <group key={idx} rotation={[0, angle, 0]} position={[0, 0, 0]}>
                    {/* Trụ ren và lò xo */}
                    <mesh position={[radius + 0.15, 0.1, 0]}>
                        <cylinderGeometry args={[0.07, 0.07, 0.35, 16]} />
                        <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
                    </mesh>
                    {/* Đầu vặn ốc có khía răng */}
                    <mesh position={[radius + 0.15, 0.3, 0]}>
                        <cylinderGeometry args={[0.13, 0.13, 0.1, 24]} />
                        <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.15} />
                    </mesh>
                </group>
            ))}
        </group>
    );
};

// 8. NGÀM KẸP NÊM QUANG HỌC CÓ ĐẦU PANME VI CẤP (Wedge Clamp with Micrometer Head)
export const WedgeClampMount: React.FC<{
    position: [number, number, number];
    width?: number;
}> = ({ position, width = 4.8 }) => {
    return (
        <group position={position}>
            {/* Thanh kẹp trên kim loại phay CNC */}
            <mesh position={[0, 0.22, 0]} castShadow>
                <boxGeometry args={[0.4, 0.12, width]} />
                <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
            </mesh>
            {/* Thanh kẹp dưới kim loại phay CNC */}
            <mesh position={[0, -0.22, 0]} castShadow>
                <boxGeometry args={[0.4, 0.12, width]} />
                <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
            </mesh>
            {/* Đầu panme vi cấp (Micrometer Thimble) ép áp lực nêm */}
            <group position={[0, 0.35, 0]} rotation={[0, 0, 0]}>
                <mesh>
                    <cylinderGeometry args={[0.1, 0.1, 0.35, 24]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
                </mesh>
                <mesh position={[0, 0.22, 0]}>
                    <cylinderGeometry args={[0.14, 0.14, 0.15, 24]} />
                    <meshStandardMaterial color="#d97706" metalness={0.9} />
                </mesh>
            </group>
            {/* 2 ốc hãm hai đầu */}
            <mesh position={[0, 0.35, width / 2 - 0.3]}>
                <cylinderGeometry args={[0.08, 0.08, 0.2, 16]} />
                <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.35, -width / 2 + 0.3]}>
                <cylinderGeometry args={[0.08, 0.08, 0.2, 16]} />
                <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
            </mesh>
        </group>
    );
};

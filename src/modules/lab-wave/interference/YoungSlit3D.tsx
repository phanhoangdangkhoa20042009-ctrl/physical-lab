import React, { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Cylinder, Box, Line } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

interface YoungSlit3DProps {
    lambda_nm: number; // 380 - 780 nm
    d_mm: number;      // 0.1 - 2.0 mm
    L_m: number;       // 0.5 - 3.0 m
}

export function wavelengthToHexColor(nm: number): string {
    if (nm < 440) return '#8b5cf6'; // Tím Violet
    if (nm < 490) return '#3b82f6'; // Lam Blue
    if (nm < 510) return '#06b6d4'; // Chàm Cyan
    if (nm < 580) return '#10b981'; // Lục Green
    if (nm < 610) return '#eab308'; // Vàng Yellow
    if (nm < 645) return '#f97316'; // Cam Orange
    return '#ef4444';               // Đỏ Red
}

export const YoungSlitScene: React.FC<YoungSlit3DProps> = ({ lambda_nm, d_mm, L_m }) => {
    const laserColor = useMemo(() => wavelengthToHexColor(lambda_nm), [lambda_nm]);

    // Khoảng vân i = lambda * L / d (đơn vị mm)
    const lambda_m = lambda_nm * 1e-9;
    const d_m = d_mm * 1e-3;
    const i_mm = (lambda_m * L_m / d_m) * 1000;

    // Khoảng cách L trong không gian 3D (1m = 3.2 đơn vị 3D)
    const screenX = -1.0 + L_m * 3.2;

    // Chùm tia sáng hình quạt giao thoa từ 2 khe S1, S2 tới màn hứng
    const rayPointsS1 = useMemo(() => {
        const lines: THREE.Vector3[][] = [];
        for (let k = -12; k <= 12; k++) {
            const yScreen = (k * i_mm) * 0.15;
            if (Math.abs(yScreen) <= 2.8) {
                lines.push([
                    new THREE.Vector3(-1.0, 0.3, 0),
                    new THREE.Vector3(screenX, yScreen, 0)
                ]);
            }
        }
        return lines;
    }, [screenX, i_mm]);

    const rayPointsS2 = useMemo(() => {
        const lines: THREE.Vector3[][] = [];
        for (let k = -12; k <= 12; k++) {
            const yScreen = (k * i_mm) * 0.15;
            if (Math.abs(yScreen) <= 2.8) {
                lines.push([
                    new THREE.Vector3(-1.0, -0.3, 0),
                    new THREE.Vector3(screenX, yScreen, 0)
                ]);
            }
        }
        return lines;
    }, [screenX, i_mm]);

    return (
        <group position={[-2.5, 0, 0]}>
            {/* 1. Băng Quang Học Kim Loại (Precision Aluminum Optical Rail) */}
            <group position={[3.5, -2.1, 0]}>
                {/* Thân ray nhôm định hình đen anodized */}
                <Box args={[18, 0.35, 1.4]} castShadow receiveShadow>
                    <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
                </Box>
                {/* 2 Ray trượt inox dẫn hướng kép sáng bóng */}
                <mesh position={[0, 0.18, -0.45]}>
                    <cylinderGeometry args={[0.04, 0.04, 18, 16]} rotation={[0, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0.18, 0.45]}>
                    <cylinderGeometry args={[0.04, 0.04, 18, 16]} rotation={[0, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
                </mesh>

                {/* Thước chia vạch milimet chuẩn dọc băng quang học */}
                {Array.from({ length: 19 }).map((_, idx) => (
                    <group key={idx} position={[-8 + idx * 0.9, 0.18, 0.6]}>
                        <Box args={[0.02, 0.02, 0.18]}>
                            <meshBasicMaterial color="#94a3b8" />
                        </Box>
                        {idx % 2 === 0 && (
                            <Text position={[0, 0.1, 0.1]} fontSize={0.12} color="#64748b" rotation={[-Math.PI / 2, 0, 0]}>
                                {`${idx * 10}cm`}
                            </Text>
                        )}
                    </group>
                ))}
            </group>

            {/* 2. Đèn Laser Thể Tích Gắn Giá Đỡ Từ Tính (He-Ne / Semiconductor Laser Head) */}
            <group position={[-4.5, 0, 0]}>
                {/* Chân đế trượt trên ray */}
                <Box args={[1.2, 0.6, 1.2]} position={[0, -1.7, 0]}>
                    <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.3} />
                </Box>
                {/* Trụ nâng kim loại có ốc vặn điều chỉnh độ cao */}
                <Cylinder args={[0.08, 0.08, 1.6, 16]} position={[0, -0.8, 0]}>
                    <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
                </Cylinder>
                {/* Ống phát Laser hình trụ công nghiệp */}
                <Cylinder args={[0.28, 0.32, 2.2, 32]} rotation={[0, 0, Math.PI / 2]}>
                    <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
                </Cylinder>
                {/* Đầu phát khẩu độ (Aperture Nozzle) */}
                <Cylinder args={[0.12, 0.18, 0.3, 24]} position={[1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <meshStandardMaterial color="#0284c7" metalness={0.9} roughness={0.1} />
                </Cylinder>
                <Cylinder args={[0.06, 0.06, 0.05, 16]} position={[1.36, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <meshBasicMaterial color={laserColor} />
                </Cylinder>

                {/* Chùm Laser hội tụ lõi phát sáng (Intense Core Laser Beam) */}
                <Cylinder args={[0.02, 0.02, 2.4, 8]} position={[2.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <meshBasicMaterial color={laserColor} />
                </Cylinder>
                {/* Quầng sáng Laser khói (Volumetric Beam Glow) */}
                <Cylinder args={[0.06, 0.06, 2.4, 16]} position={[2.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <meshBasicMaterial color={laserColor} transparent opacity={0.35} />
                </Cylinder>

                <Text position={[0, 1.4, 0]} fontSize={0.25} color="#e2e8f0">
                    {`Laser Phát S₀ (${lambda_nm} nm)`}
                </Text>
            </group>

            {/* 3. Màn Chắn Khe Đôi Young (Double Slit Diaphragm Assembly) */}
            <group position={[-1.0, 0, 0]}>
                {/* Chân đế giá đỡ khe */}
                <Box args={[1.0, 0.6, 1.2]} position={[0, -1.7, 0]}>
                    <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.3} />
                </Box>
                <Cylinder args={[0.08, 0.08, 1.6, 16]} position={[0, -0.8, 0]}>
                    <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
                </Cylinder>
                {/* Khung giữ phiến khe bằng thép đen */}
                <Box args={[0.1, 4.0, 3.0]} castShadow>
                    <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
                </Box>
                {/* Khe S1, S2 phát sáng */}
                <Box args={[0.12, 0.9, 0.05]} position={[0, 0.3, 0]}>
                    <meshBasicMaterial color={laserColor} />
                </Box>
                <Box args={[0.12, 0.9, 0.05]} position={[0, -0.3, 0]}>
                    <meshBasicMaterial color={laserColor} />
                </Box>

                <Text position={[0, 2.3, 0]} fontSize={0.25} color="#38bdf8">
                    {`Khe đôi d = ${d_mm.toFixed(2)} mm`}
                </Text>
                <Text position={[0, 0.85, 0]} fontSize={0.2} color="#94a3b8">S₁</Text>
                <Text position={[0, -0.85, 0]} fontSize={0.2} color="#94a3b8">S₂</Text>
            </group>

            {/* 4. Quạt Tia Giao Thoa Huygens-Fresnel từ S1 và S2 */}
            {rayPointsS1.map((pts, idx) => (
                <Line key={`s1-${idx}`} points={pts} color={laserColor} lineWidth={1.0} transparent opacity={0.4} />
            ))}
            {rayPointsS2.map((pts, idx) => (
                <Line key={`s2-${idx}`} points={pts} color={laserColor} lineWidth={1.0} transparent opacity={0.4} />
            ))}

            {/* 5. Màn Hứng Vân Giao Thoa (High-Contrast Observation Screen) */}
            <group position={[screenX, 0, 0]}>
                {/* Chân đế màn hứng */}
                <Box args={[1.0, 0.6, 1.2]} position={[0, -1.7, 0]}>
                    <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.3} />
                </Box>
                <Cylinder args={[0.08, 0.08, 1.6, 16]} position={[0, -0.8, 0]}>
                    <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
                </Cylinder>
                {/* Mặt bảng hứng vân */}
                <Box args={[0.12, 5.2, 3.8]} castShadow receiveShadow>
                    <meshStandardMaterial color="#020617" roughness={0.9} />
                </Box>

                {/* Các dải vân sáng giao thoa thực tế kèm bao nhiễu xạ */}
                {Array.from({ length: 29 }).map((_, idx) => {
                    const k = idx - 14;
                    const yPos = (k * i_mm) * 0.15;
                    if (Math.abs(yPos) > 2.5) return null;
                    
                    // Phân bố cường độ giao thoa I = I0 * cos^2
                    const diffEnv = Math.pow(Math.sin((k * 0.25) || 1e-4) / ((k * 0.25) || 1e-4), 2);
                    const intensity = Math.max(0.08, Math.min(1.0, diffEnv * 1.2));

                    return (
                        <group key={k} position={[0.07, yPos, 0]}>
                            {/* Dải vân sáng */}
                            <Box args={[0.02, 0.06 + Math.min(0.06, i_mm * 0.02), 3.4]}>
                                <meshBasicMaterial color={laserColor} transparent opacity={intensity} />
                            </Box>
                            {/* Nhãn bậc vân k */}
                            {Math.abs(k) <= 5 && (
                                <Text position={[0, 0, 1.9]} fontSize={0.15} color="#94a3b8" rotation={[0, Math.PI / 2, 0]}>
                                    {k === 0 ? 'Vân sáng trung tâm (k=0)' : `k=${k}`}
                                </Text>
                            )}
                        </group>
                    );
                })}

                <Text position={[0, 2.9, 0]} fontSize={0.28} color="#facc15">
                    {`Màn Hứng: L = ${L_m.toFixed(2)} m | Khoảng vân i = ${i_mm.toFixed(3)} mm`}
                </Text>
            </group>
        </group>
    );
};

export const YoungSlit3D: React.FC<YoungSlit3DProps> = (props) => {
    return (
        <div className="w-full h-full relative bg-[#02040a]">
            <Canvas camera={{ position: [0, 2.5, 11], fov: 45 }}>
                <WebGLGarbageCollector />
                <color attach="background" args={['#02040a']} />
                <ambientLight intensity={0.6} />
                <directionalLight position={[10, 15, 10]} intensity={1.8} />
                <pointLight position={[-10, 5, 2]} intensity={1.2} color="#38bdf8" />
                
                <YoungSlitScene {...props} />
                
                <OrbitControls 
                    makeDefault 
                    enablePan={true}
                    enableZoom={true}
                    enableRotate={true}
                    enableDamping={true}
                    dampingFactor={0.05}
                    minDistance={3} 
                    maxDistance={35} 
                />
            </Canvas>
        </div>
    );
};

export default YoungSlit3D;

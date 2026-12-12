import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Line, OrbitControls, Billboard, Box, Cylinder, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { useFaradayStore } from '@/src/modules/lab-electromagnetism/model/faradayStore';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

interface FaradaySceneProps {
    numLoops: number;
    loopArea: number;
    polarity: 'NS' | 'SN';
    scenario: number;
    hasIronCore?: boolean;
    tubeMaterial?: 'Copper' | 'Plastic';
    showFieldLines: boolean;
    showLenzVector: boolean;
}

// 1. THANH DÂY DẪN ĐIỆN UỐN CONG 3D (3D Catmull-Rom Curved Circuit Wire Cable)
const CircuitWire: React.FC<{
    start: [number, number, number];
    mid: [number, number, number];
    end: [number, number, number];
    color: string;
    radius?: number;
}> = ({ start, mid, end, color, radius = 0.045 }) => {
    const geometry = useMemo(() => {
        const p1 = new THREE.Vector3(...start);
        const p2 = new THREE.Vector3(...mid);
        const p3 = new THREE.Vector3(...end);
        const curve = new THREE.CatmullRomCurve3([p1, p2, p3]);
        return new THREE.TubeGeometry(curve, 32, radius, 8, false);
    }, [start, mid, end, radius]);

    return (
        <mesh geometry={geometry} castShadow>
            <meshStandardMaterial
                color={color}
                roughness={0.3}
                metalness={0.4}
            />
        </mesh>
    );
};

// 2. THANH NAM CHÂM VĨNH CỬU ALNICO 3D (Interactive Alnico Bar Magnet)
const BarMagnet = ({ polarity, scenario }: { polarity: 'NS' | 'SN', scenario: number }) => {
    const groupRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!groupRef.current) return;
        const state = useFaradayStore.getState();

        if (scenario === 4) {
            // Nam châm rơi dọc theo trục Y trong ống Foucault
            const mappedY = 3.2 - (state.magnetY / 500) * 6.5;
            groupRef.current.position.set(0, mappedY, 0);
            groupRef.current.rotation.set(0, 0, Math.PI / 2);
        } else {
            const mappedX = ((state.magnetX - 400) / 400) * 8.5;
            groupRef.current.position.set(mappedX, 0, 0);
            if (scenario === 2) {
                groupRef.current.rotation.set(0, 0, state.magnetAngle);
            } else {
                groupRef.current.rotation.set(0, 0, 0);
            }
        }
    });

    if (scenario === 3 || scenario === 5) return null;

    const northColor = polarity === 'NS' ? '#ef4444' : '#3b82f6';
    const southColor = polarity === 'NS' ? '#3b82f6' : '#ef4444';
    const northLabel = polarity === 'NS' ? 'N' : 'S';
    const southLabel = polarity === 'NS' ? 'S' : 'N';

    return (
        <group ref={groupRef}>
            {/* Cực Bắc (North) */}
            <mesh position={[-1.4, 0, 0]} castShadow>
                <boxGeometry args={[2.8, 1.1, 1.1]} />
                <meshStandardMaterial color={northColor} metalness={0.75} roughness={0.2} />
            </mesh>
            <Billboard position={[-1.4, 0.8, 0]}>
                <Text fontSize={0.35} color="white">
                    {northLabel}
                </Text>
            </Billboard>

            {/* Cực Nam (South) */}
            <mesh position={[1.4, 0, 0]} castShadow>
                <boxGeometry args={[2.8, 1.1, 1.1]} />
                <meshStandardMaterial color={southColor} metalness={0.75} roughness={0.2} />
            </mesh>
            <Billboard position={[1.4, 0.8, 0]}>
                <Text fontSize={0.35} color="white">
                    {southLabel}
                </Text>
            </Billboard>

            {/* Trục quay cho máy phát điện AC (Scenario 2) */}
            {scenario === 2 && (
                <group>
                    <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.08, 0.08, 4.5, 16]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
                    </mesh>
                    <group position={[0, 0, 2.2]}>
                        <mesh position={[0, 0.6, 0]}>
                            <boxGeometry args={[0.12, 1.2, 0.12]} />
                            <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} />
                        </mesh>
                        <mesh position={[0, 1.1, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.12, 0.12, 0.4, 16]} />
                            <meshStandardMaterial color="#ef4444" />
                        </mesh>
                    </group>
                </group>
            )}
        </group>
    );
};

// 3. ĐƯỜNG SỨC TỪ 3D LƯỠNG CỰC TỪ (3D Spline Magnetic Field Lines)
const MagneticFieldLines = ({ polarity, scenario }: { polarity: 'NS' | 'SN', scenario: number }) => {
    const groupRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!groupRef.current) return;
        const state = useFaradayStore.getState();
        if (scenario === 4) {
            const mappedY = 3.2 - (state.magnetY / 500) * 6.5;
            groupRef.current.position.set(0, mappedY, 0);
            groupRef.current.rotation.set(0, 0, Math.PI / 2);
        } else {
            const mappedX = ((state.magnetX - 400) / 400) * 8.5;
            groupRef.current.position.set(mappedX, 0, 0);
            if (scenario === 2) {
                groupRef.current.rotation.set(0, 0, state.magnetAngle);
            } else {
                groupRef.current.rotation.set(0, 0, 0);
            }
        }
    });

    if (scenario === 3 || scenario === 5) return null;

    const fieldSplines = useMemo(() => {
        const splines: THREE.Vector3[][] = [];
        const numRadii = [2.0, 3.2, 4.6];
        const numAngles = 8;

        numRadii.forEach(R0 => {
            for (let a = 0; a < numAngles; a++) {
                const phi = (a / numAngles) * Math.PI * 2;
                const pts: THREE.Vector3[] = [];
                const steps = 32;

                for (let i = 0; i <= steps; i++) {
                    const theta = (i / steps) * Math.PI;
                    const r = R0 * Math.pow(Math.sin(theta), 2);
                    const x = r * Math.cos(theta);
                    const y = r * Math.sin(theta) * Math.cos(phi);
                    const z = r * Math.sin(theta) * Math.sin(phi);

                    if (polarity === 'NS') {
                        pts.push(new THREE.Vector3(-x, y, z));
                    } else {
                        pts.push(new THREE.Vector3(x, y, z));
                    }
                }
                splines.push(pts);
            }
        });
        return splines;
    }, [polarity]);

    return (
        <group ref={groupRef}>
            {fieldSplines.map((pts, i) => (
                <Line
                    key={i}
                    points={pts}
                    color="#38bdf8"
                    lineWidth={1.2}
                    transparent
                    opacity={0.45}
                />
            ))}
        </group>
    );
};

// 4. CUỘN DÂY ĐỒNG 3D TRÊN KHUNG MICA (Copper Coil & Terminals)
const CopperCoil = ({
    numLoops,
    loopArea,
    hasIronCore
}: {
    numLoops: number;
    loopArea: number;
    hasIronCore: boolean;
}) => {
    const radius = 1.35 * (loopArea / 50);
    const loops = Math.min(16, Math.max(4, Math.floor(numLoops / 2)));

    return (
        <group position={[0, 0, 0]}>
            {/* Lõi sắt từ chèn bên trong cuộn dây */}
            {hasIronCore && (
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[radius * 0.85, radius * 0.85, loops * 0.45 + 0.6, 32]} />
                    <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} />
                </mesh>
            )}

            {/* Trụ mica trong suốt đỡ ống cuộn dây */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[radius * 0.96, radius * 0.96, loops * 0.45 + 0.2, 32, 1, true]} />
                <meshPhysicalMaterial color="#ffffff" transmission={0.9} opacity={0.35} transparent roughness={0.1} />
            </mesh>

            {/* Vòng dây đồng quấn quanh */}
            {Array.from({ length: loops }).map((_, i) => (
                <mesh key={i} position={[(i - loops / 2) * 0.35, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <torusGeometry args={[radius, 0.08, 16, 48]} />
                    <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
                </mesh>
            ))}

            {/* Cọc cực đấu dây của cuộn dây (Terminal Posts) */}
            <mesh position={[-0.4, -radius - 0.2, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.4, 16]} />
                <meshStandardMaterial color="#ef4444" metalness={0.8} />
            </mesh>
            <mesh position={[0.4, -radius - 0.2, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.4, 16]} />
                <meshStandardMaterial color="#0284c7" metalness={0.8} />
            </mesh>

            {/* Chân đế kim loại gắn vào bàn */}
            <mesh position={[0, -radius - 1.0, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 1.8, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[0, -radius - 1.8, 0]}>
                <boxGeometry args={[1.8, 0.2, 1.8]} />
                <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
            </mesh>
        </group>
    );
};

// 5. ĐỒNG HỒ VÔN KẾ / GALVANOMETER CHI TIẾT 3D (Detailed Analog Meter)
// 5. ĐỒNG HỒ ĐO VÔN KẾ ANALOG CHUYÊN NGHIỆP (Sharp Flat Dial Analog Voltmeter)
const DetailedGalvanometer = () => {
    const needleRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!needleRef.current) return;
        const emf = useFaradayStore.getState().emf;
        // Góc quay của kim vôn kế tỉ lệ với suất điện động cảm ứng (-10V -> +10V)
        const targetAngle = -Math.max(-1.0, Math.min(1.0, emf / 8.0)) * (Math.PI / 4.2);
        needleRef.current.rotation.z = THREE.MathUtils.lerp(needleRef.current.rotation.z, targetAngle, 0.25);
    });

    // Tạo các điểm cho cung tròn vạch chia độ
    const arcPoints = useMemo(() => {
        const pts: [number, number, number][] = [];
        for (let i = 0; i <= 30; i++) {
            const angle = Math.PI * 0.25 + (i / 30) * (Math.PI * 0.5);
            pts.push([Math.cos(angle) * 0.95, Math.sin(angle) * 0.95 - 0.25, 0.53]);
        }
        return pts;
    }, []);

    return (
        <group position={[-3.8, -1.3, 1.8]} rotation={[-0.15, 0.35, 0]}>
            {/* 1. Thân vỏ máy màu trắng ngọc trang nhã có viền đen */}
            <mesh position={[0, 0, 0]} castShadow>
                <boxGeometry args={[2.8, 2.2, 0.9]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.2} roughness={0.2} />
            </mesh>

            {/* Khung viền mặt kính đồng hồ */}
            <mesh position={[0, 0.1, 0.46]}>
                <boxGeometry args={[2.55, 1.75, 0.05]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
            </mesh>

            {/* 2. Mặt đĩa đồng hồ màu trắng tinh khiết */}
            <mesh position={[0, 0.1, 0.5]}>
                <planeGeometry args={[2.45, 1.65]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>

            {/* Vạch cung tròn chia độ */}
            <Line points={arcPoints} color="#334155" lineWidth={2.5} />

            {/* Tiêu đề & Đơn vị đo VÔN KẾ (V) */}
            <Text
                position={[0, 0.62, 0.53]}
                fontSize={0.16}
                color="#0f172a"
                anchorX="center"
                anchorY="middle"
                fontWeight={800}
            >
                VÔN KẾ CẢM ỨNG (V)
            </Text>

            {/* Các vạch số rõ ràng không bị che khuất */}
            <Text position={[-0.85, 0.38, 0.53]} fontSize={0.14} color="#dc2626" anchorX="center" fontWeight={700}>
                -10V
            </Text>
            <Text position={[-0.42, 0.48, 0.53]} fontSize={0.12} color="#475569" anchorX="center" fontWeight={600}>
                -5V
            </Text>
            <Text position={[0, 0.52, 0.53]} fontSize={0.16} color="#0284c7" anchorX="center" fontWeight={800}>
                0
            </Text>
            <Text position={[0.42, 0.48, 0.53]} fontSize={0.12} color="#475569" anchorX="center" fontWeight={600}>
                +5V
            </Text>
            <Text position={[0.85, 0.38, 0.53]} fontSize={0.14} color="#16a34a" anchorX="center" fontWeight={700}>
                +10V
            </Text>

            {/* Kim đo màu đỏ thanh mảnh sắc nét */}
            <group ref={needleRef} position={[0, -0.25, 0.54]}>
                <mesh position={[0, 0.48, 0]}>
                    <boxGeometry args={[0.03, 0.95, 0.01]} />
                    <meshBasicMaterial color="#ef4444" />
                </mesh>
                <mesh position={[0, 0.96, 0]}>
                    <coneGeometry args={[0.04, 0.12, 12]} />
                    <meshBasicMaterial color="#ef4444" />
                </mesh>
                {/* Trục xoay kim màu đen */}
                <mesh position={[0, 0, 0.01]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.03, 20]} rotation={[Math.PI / 2, 0, 0]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.9} />
                </mesh>
            </group>

            {/* 2 Cọc cắm dây chuối đỏ / xanh (Banana Binding Posts) */}
            <group position={[-0.75, -0.8, 0.48]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.11, 0.11, 0.22, 16]} />
                    <meshStandardMaterial color="#ef4444" metalness={0.8} roughness={0.2} />
                </mesh>
                <Text position={[0, -0.2, 0.12]} fontSize={0.1} color="#ef4444" fontWeight={800}>
                    (+)
                </Text>
            </group>

            <group position={[0.75, -0.8, 0.48]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.11, 0.11, 0.22, 16]} />
                    <meshStandardMaterial color="#0284c7" metalness={0.8} roughness={0.2} />
                </mesh>
                <Text position={[0, -0.2, 0.12]} fontSize={0.1} color="#0284c7" fontWeight={800}>
                    (-)
                </Text>
            </group>
        </group>
    );
};

// 6. BÓNG ĐÈN TẢI PHÁT SÁNG THEO ĐỊNH LUẬT LENZ (Filament Bulb)
const LightBulb = () => {
    const bulbGlowRef = useRef<THREE.MeshBasicMaterial>(null);
    const lightRef = useRef<THREE.PointLight>(null);

    useFrame(() => {
        const emf = useFaradayStore.getState().emf;
        const brightness = Math.min(1.0, Math.abs(emf) / 4.0);

        if (bulbGlowRef.current) {
            const glowColor = new THREE.Color('#facc15').multiplyScalar(brightness * 3.5);
            bulbGlowRef.current.color.copy(brightness > 0.05 ? glowColor : new THREE.Color('#475569'));
        }
        if (lightRef.current) {
            lightRef.current.intensity = brightness * 3.5;
            lightRef.current.visible = brightness > 0.05;
        }
    });

    return (
        <group position={[3.8, -1.5, 2.0]}>
            {/* Đui đèn kim loại */}
            <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[0.35, 0.4, 0.45, 16]} />
                <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
            </mesh>

            {/* Bóng thủy tinh */}
            <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.5, 24, 24]} />
                <meshPhysicalMaterial color="#ffffff" transmission={0.92} opacity={0.85} transparent roughness={0.08} />
            </mesh>

            {/* Dây tóc phát sáng */}
            <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.14, 16, 16]} />
                <meshBasicMaterial ref={bulbGlowRef} color="#475569" />
            </mesh>

            <pointLight ref={lightRef} position={[0, 0.6, 0]} color="#fef08a" distance={6} visible={false} />

            <Billboard position={[0, 1.3, 0]}>
                <Text fontSize={0.22} color="#facc15" anchorX="center" anchorY="middle">
                    Đèn Báo Dòng Cảm Ứng
                </Text>
            </Billboard>
        </group>
    );
};

// 7. MÔ HÌNH PHANH FOUCAULT 3D ỐNG CẮT DỌC (Scenario 4 - Eddy Current Brake)
const FoucaultEddyTube = ({
    tubeMaterial = 'Copper'
}: {
    tubeMaterial?: 'Copper' | 'Plastic';
}) => {
    const isCopper = tubeMaterial === 'Copper';
    const eddyRingRef = useRef<THREE.Mesh>(null);

    useFrame(() => {
        if (!eddyRingRef.current) return;
        const state = useFaradayStore.getState();
        const mappedY = 3.2 - (state.magnetY / 500) * 6.5;
        eddyRingRef.current.position.y = mappedY;
    });

    return (
        <group position={[0, 0, 0]}>
            {/* Thân ống trụ cắt dọc 3/4 để quan sát nam châm rơi bên trong */}
            <mesh position={[0, 0, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.3, 1.3, 6.8, 36, 1, false, 0, Math.PI * 1.55]} />
                <meshStandardMaterial
                    color={isCopper ? '#ea580c' : '#475569'}
                    metalness={isCopper ? 0.88 : 0.15}
                    roughness={isCopper ? 0.25 : 0.8}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Các vòng xoáy dòng điện Foucault phát sáng quanh vị trí nam châm khi rơi trong ống đồng */}
            {isCopper && (
                <group ref={eddyRingRef}>
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[1.35, 0.06, 16, 32]} />
                        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
                    </mesh>
                    <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[1.35, 0.04, 16, 32]} />
                        <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} />
                    </mesh>
                    <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[1.35, 0.04, 16, 32]} />
                        <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} />
                    </mesh>
                </group>
            )}

            {/* Nhãn hiển thị trạng thái vật liệu ống */}
            <Billboard position={[0, 4.0, 0]}>
                <Text fontSize={0.26} color={isCopper ? '#fb923c' : '#94a3b8'} anchorX="center">
                    {isCopper ? 'Ống Đồng Dẫn Điện (Phanh Foucault Chậm)' : 'Ống Nhựa Cách Điện (Rơi Tự Do Nhanh)'}
                </Text>
            </Billboard>
        </group>
    );
};

// 8. MÔ HÌNH MÁY BIẾN ÁP KHÉP KÍN 3D (Scenario 3 - Transformer Model)
const Transformer3DModel = ({ hasIronCore }: { hasIronCore: boolean }) => {
    const fluxGlowRef = useRef<THREE.MeshBasicMaterial>(null);

    useFrame((state) => {
        if (fluxGlowRef.current) {
            const time = state.clock.getElapsedTime();
            const pulse = (Math.sin(time * 8) + 1) / 2;
            fluxGlowRef.current.opacity = 0.3 + pulse * 0.6;
        }
    });

    return (
        <group position={[0, 0, 0]}>
            {/* Khung lõi sắt từ hình chữ U-I khép kín */}
            <group>
                <mesh position={[-2.2, 0, 0]} castShadow>
                    <boxGeometry args={[0.8, 3.6, 0.8]} />
                    <meshStandardMaterial color={hasIronCore ? '#334155' : '#1e293b'} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[2.2, 0, 0]} castShadow>
                    <boxGeometry args={[0.8, 3.6, 0.8]} />
                    <meshStandardMaterial color={hasIronCore ? '#334155' : '#1e293b'} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, 1.4, 0]} castShadow>
                    <boxGeometry args={[5.2, 0.8, 0.8]} />
                    <meshStandardMaterial color={hasIronCore ? '#334155' : '#1e293b'} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, -1.4, 0]} castShadow>
                    <boxGeometry args={[5.2, 0.8, 0.8]} />
                    <meshStandardMaterial color={hasIronCore ? '#334155' : '#1e293b'} metalness={0.9} roughness={0.2} />
                </mesh>
            </group>

            {/* Vòng từ thông biến thiên khép kín phát sáng */}
            <mesh position={[0, 0, 0]}>
                <ringGeometry args={[1.5, 2.1, 32]} />
                <meshBasicMaterial
                    ref={fluxGlowRef}
                    color="#38bdf8"
                    transparent
                    opacity={0.5}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Cuộn sơ cấp N1 (bên trái - nối nguồn AC) */}
            <group position={[-2.2, 0, 0]}>
                {Array.from({ length: 8 }).map((_, i) => (
                    <mesh key={i} position={[0, (i - 4) * 0.25, 0]}>
                        <torusGeometry args={[0.7, 0.08, 16, 32]} />
                        <meshStandardMaterial color="#ef4444" metalness={0.85} />
                    </mesh>
                ))}
                <Billboard position={[0, 2.2, 0]}>
                    <Text fontSize={0.22} color="#ef4444" anchorX="center" anchorY="middle">
                        Cuộn Sơ Cấp N1 (AC In)
                    </Text>
                </Billboard>
            </group>

            {/* Cuộn thứ cấp N2 (bên phải - nối tải đầu ra) */}
            <group position={[2.2, 0, 0]}>
                {Array.from({ length: 12 }).map((_, i) => (
                    <mesh key={i} position={[0, (i - 6) * 0.2, 0]}>
                        <torusGeometry args={[0.7, 0.07, 16, 32]} />
                        <meshStandardMaterial color="#f59e0b" metalness={0.85} />
                    </mesh>
                ))}
                <Billboard position={[0, 2.2, 0]}>
                    <Text fontSize={0.22} color="#f59e0b" anchorX="center" anchorY="middle">
                        Cuộn Thứ Cấp N2 (Tải Ra)
                    </Text>
                </Billboard>
            </group>

            {/* Chân đế gắn bàn */}
            <mesh position={[0, -2.2, 0]}>
                <boxGeometry args={[6.0, 0.4, 2.2]} />
                <meshStandardMaterial color="#334155" metalness={0.8} />
            </mesh>
        </group>
    );
};

// 9. MÔ HÌNH THANH RAY DẪN ĐIỆN 3D (Scenario 5 - Motional EMF Rails)
const MotionalRail3D = () => {
    const rodRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!rodRef.current) return;
        const railX = useFaradayStore.getState().railX;
        const mappedX = ((railX - 350) / 250) * 4.0;
        rodRef.current.position.x = mappedX;
    });

    return (
        <group position={[0, 0, 0]}>
            {/* 2 Thanh ray kim loại song song */}
            <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 9.0, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.1} />
            </mesh>
            <mesh position={[0, -1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 9.0, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Thanh dẫn điện MN trượt trên 2 ray */}
            <group ref={rodRef} position={[0, 0, 0]}>
                <mesh position={[0, 0, 0.05]}>
                    <cylinderGeometry args={[0.09, 0.09, 2.8, 16]} />
                    <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.15} />
                </mesh>
                <Billboard position={[0, 1.7, 0]}>
                    <Text fontSize={0.22} color="#f59e0b" anchorX="center">
                        Thanh Trượt MN (v)
                    </Text>
                </Billboard>
            </group>

            {/* Vector từ trường B đều thẳng đứng hướng vào mặt phẳng */}
            {[-3, -1.5, 0, 1.5, 3].map((x) => (
                [-0.6, 0.6].map((y) => (
                    <group key={`${x}-${y}`} position={[x, y, 0]}>
                        <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.015, 0.015, 0.6, 8]} />
                            <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} />
                        </mesh>
                    </group>
                ))
            ))}

            {/* Nhãn hiển thị công thức e = B·v·l */}
            <Billboard position={[0, 2.3, 0]}>
                <Text fontSize={0.24} color="#38bdf8" anchorX="center">
                    Suất Điện Động Cảm Ứng: e = B·v·l
                </Text>
            </Billboard>
        </group>
    );
};

// 10. SCENE HOÀN CHỈNH
export const FaradayScene3D: React.FC<FaradaySceneProps> = ({
    numLoops,
    loopArea,
    polarity,
    scenario,
    hasIronCore = false,
    tubeMaterial = 'Copper',
    showFieldLines
}) => {
    return (
        <Canvas
            camera={{ position: [0, 3.5, 9.8], fov: 45 }}
            gl={{ antialias: true, alpha: true }}
            style={{ width: '100%', height: '100%' }}
        >
            <WebGLGarbageCollector />
            <ambientLight intensity={1.6} />
            <directionalLight position={[8, 16, 8]} intensity={2.2} castShadow />
            <directionalLight position={[-8, 12, -6]} intensity={1.2} />
            <pointLight position={[-8, 8, -5]} intensity={1.2} color="#06b6d4" />
            <pointLight position={[8, 8, 5]} intensity={1.2} color="#f59e0b" />
            <OrbitControls enableDamping dampingFactor={0.05} maxPolarAngle={Math.PI / 2 + 0.1} />

            <group position={[0, 0, 0]}>
                {/* 1. Mặt bàn thí nghiệm gốm trắng tinh khiết sáng sủa */}
                <mesh position={[0, -2.8, 0]} receiveShadow>
                    <boxGeometry args={[22, 0.4, 14]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.12} metalness={0.05} />
                </mesh>

                {/* Khung viền vát cạnh hợp kim nhôm sáng */}
                <mesh position={[0, -3.02, 0]}>
                    <boxGeometry args={[22.3, 0.08, 14.3]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
                </mesh>

                {/* Vân lưới kỹ thuật phòng lab cao cấp */}
                <gridHelper args={[22, 22, '#cbd5e1', '#e2e8f0']} position={[0, -2.59, 0]} />

                {/* Kịch bản 3: Máy biến áp */}
                {scenario === 3 ? (
                    <Transformer3DModel hasIronCore={hasIronCore} />
                ) : scenario === 4 ? (
                    /* Kịch bản 4: Phanh Foucault */
                    <>
                        <BarMagnet polarity={polarity} scenario={scenario} />
                        {showFieldLines && <MagneticFieldLines polarity={polarity} scenario={scenario} />}
                        <FoucaultEddyTube tubeMaterial={tubeMaterial} />
                    </>
                ) : scenario === 5 ? (
                    /* Kịch bản 5: Thanh ray dẫn điện */
                    <MotionalRail3D />
                ) : (
                    /* Kịch bản 0, 1, 2: Nam châm & Cuộn dây cảm ứng */
                    <>
                        <BarMagnet polarity={polarity} scenario={scenario} />
                        {showFieldLines && <MagneticFieldLines polarity={polarity} scenario={scenario} />}
                        <CopperCoil numLoops={numLoops} loopArea={loopArea} hasIronCore={hasIronCore} />
                    </>
                )}

                {/* Hệ thống Dây cáp điện 3D uốn cong nổi bật */}
                <CircuitWire
                    start={[-0.4, -1.8, 0]}
                    mid={[-2.2, -2.5, 0.8]}
                    end={[-4.5, -2.2, 2.3]}
                    color="#ef4444"
                />
                <CircuitWire
                    start={[0.4, -1.8, 0]}
                    mid={[2.2, -2.5, 0.8]}
                    end={[3.8, -1.5, 2.0]}
                    color="#0284c7"
                />
                <CircuitWire
                    start={[-3.1, -2.2, 2.3]}
                    mid={[0, -2.7, 2.5]}
                    end={[3.5, -1.5, 2.0]}
                    color="#38bdf8"
                />

                {/* Đồng hồ Vôn kế chi tiết */}
                <DetailedGalvanometer />

                {/* Bóng đèn phát sáng */}
                <LightBulb />
            </group>
        </Canvas>
    );
};

export default FaradayScene3D;

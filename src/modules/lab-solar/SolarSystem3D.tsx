import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Stars, Billboard, Line } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { Play, Pause, RotateCcw, Sparkles, Eye } from 'lucide-react';

export interface Planet3DInfo {
    id: string;
    name: string;
    nameVi: string;
    color: string;
    radius: number;
    distance: number;
    period: number;
    eccentricity: number;
    hasRings?: boolean;
    hasMoon?: boolean;
    realData: {
        radiusKm: number;
        massKg: string;
        orbitalPeriodDays: number;
        gravity: number;
        tempC: string;
        facts: string;
    };
}

export const SOLAR_PLANETS: Planet3DInfo[] = [
    {
        id: 'mercury',
        name: 'Mercury',
        nameVi: 'Sao Thủy',
        color: '#a1a1aa',
        radius: 0.28,
        distance: 4.2,
        period: 0.24,
        eccentricity: 0.205,
        realData: {
            radiusKm: 2439.7,
            massKg: '3.30 × 10²³',
            orbitalPeriodDays: 88,
            gravity: 3.7,
            tempC: '-180°C đến 430°C',
            facts: 'Hành tinh nhỏ nhất và gần Mặt Trời nhất. Bề mặt đầy hố va chạm tương tự Mặt Trăng.'
        }
    },
    {
        id: 'venus',
        name: 'Venus',
        nameVi: 'Sao Kim',
        color: '#eab308',
        radius: 0.48,
        distance: 6.2,
        period: 0.615,
        eccentricity: 0.007,
        realData: {
            radiusKm: 6051.8,
            massKg: '4.87 × 10²⁴',
            orbitalPeriodDays: 224.7,
            gravity: 8.87,
            tempC: '462°C',
            facts: 'Hành tinh nóng nhất do hiệu ứng nhà kính cực đoan từ khí quyển CO2 dày đặc.'
        }
    },
    {
        id: 'earth',
        name: 'Earth',
        nameVi: 'Trái Đất',
        color: '#2563eb',
        radius: 0.52,
        distance: 8.5,
        period: 1.0,
        eccentricity: 0.017,
        hasMoon: true,
        realData: {
            radiusKm: 6371.0,
            massKg: '5.97 × 10²⁴',
            orbitalPeriodDays: 365.25,
            gravity: 9.81,
            tempC: '-88°C đến 58°C (tb 15°C)',
            facts: 'Nơi duy nhất trong vũ trụ được biết có sự sống, khí quyển giàu Oxy và nước lỏng.'
        }
    },
    {
        id: 'mars',
        name: 'Mars',
        nameVi: 'Sao Hỏa',
        color: '#dc2626',
        radius: 0.38,
        distance: 11.0,
        period: 1.88,
        eccentricity: 0.093,
        realData: {
            radiusKm: 3389.5,
            massKg: '6.42 × 10²³',
            orbitalPeriodDays: 687,
            gravity: 3.72,
            tempC: '-140°C đến 20°C',
            facts: 'Hành tinh đỏ giàu oxit sắt, sở hữu núi lửa Olympus Mons cao 22km lớn nhất Hệ Mặt Trời.'
        }
    },
    {
        id: 'jupiter',
        name: 'Jupiter',
        nameVi: 'Sao Mộc',
        color: '#d97706',
        radius: 1.35,
        distance: 16.5,
        period: 11.86,
        eccentricity: 0.048,
        realData: {
            radiusKm: 69911,
            massKg: '1.90 × 10²⁷',
            orbitalPeriodDays: 4333,
            gravity: 24.79,
            tempC: '-110°C',
            facts: 'Hành tinh khí khổng lồ lớn nhất, có Vết Đỏ Lớn là siêu bão xoáy tồn tại trên 300 năm.'
        }
    },
    {
        id: 'saturn',
        name: 'Saturn',
        nameVi: 'Sao Thổ',
        color: '#fbbf24',
        radius: 1.1,
        distance: 21.5,
        period: 29.46,
        eccentricity: 0.056,
        hasRings: true,
        realData: {
            radiusKm: 58232,
            massKg: '5.68 × 10²⁶',
            orbitalPeriodDays: 10759,
            gravity: 10.44,
            tempC: '-140°C',
            facts: 'Nổi tiếng với hệ thống vành đai ngoạn mục cấu tạo từ hàng tỷ tảng băng, bụi và đá vụn.'
        }
    },
    {
        id: 'uranus',
        name: 'Uranus',
        nameVi: 'Sao Thiên Vương',
        color: '#06b6d4',
        radius: 0.75,
        distance: 26.5,
        period: 84.01,
        eccentricity: 0.046,
        hasRings: true,
        realData: {
            radiusKm: 25362,
            massKg: '8.68 × 10²⁵',
            orbitalPeriodDays: 30685,
            gravity: 8.69,
            tempC: '-195°C',
            facts: 'Hành tinh băng khổng lồ, trục tự quay nghiêng tới 98 độ lăn ngang trên quỹ đạo.'
        }
    },
    {
        id: 'neptune',
        name: 'Neptune',
        nameVi: 'Sao Hải Vương',
        color: '#4f46e5',
        radius: 0.72,
        distance: 31.0,
        period: 164.8,
        eccentricity: 0.010,
        realData: {
            radiusKm: 24622,
            massKg: '1.02 × 10²⁶',
            orbitalPeriodDays: 60190,
            gravity: 11.15,
            tempC: '-200°C',
            facts: 'Hành tinh xa nhất, có những cơn gió bão siêu âm dữ dội nhất đạt vận tốc 2.100 km/h.'
        }
    }
];

// 1. MẶT TRỜI PHÁT SÁNG CÓ VẦNG HÀO QUANG QUẦNG CORONA (Dynamic Glowing Sun with Corona)
const GlowingSun = () => {
    const coronaRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (coronaRef.current) {
            const time = state.clock.getElapsedTime();
            const scale = 1.0 + Math.sin(time * 2.0) * 0.04;
            coronaRef.current.scale.set(scale, scale, scale);
            coronaRef.current.rotation.z += 0.002;
        }
    });

    return (
        <group position={[0, 0, 0]}>
            {/* Lõi plasma Mặt Trời phát sáng */}
            <mesh>
                <sphereGeometry args={[2.3, 32, 32]} />
                <meshBasicMaterial color="#f59e0b" />
            </mesh>

            {/* Vầng hào quang quầng nhật hoa Corona */}
            <mesh ref={coronaRef}>
                <sphereGeometry args={[2.65, 32, 32]} />
                <meshBasicMaterial
                    color="#fef08a"
                    transparent
                    opacity={0.35}
                    side={THREE.BackSide}
                />
            </mesh>

            {/* Ánh sáng điểm rọi toàn hệ hành tinh */}
            <pointLight intensity={4.5} distance={150} color="#fffbeb" decay={0.8} />

            <Billboard position={[0, 3.2, 0]}>
                <Text fontSize={0.35} color="#fbbf24" anchorX="center" anchorY="middle">
                    Mặt Trời (Sun)
                </Text>
            </Billboard>
        </group>
    );
};

// 2. VÀNH ĐAI TIỂU HÀNH TINH GIỮA SAO HỎA VÀ SAO MỘC (Asteroid Belt Instanced)
const AsteroidBelt = () => {
    const count = 350;
    const asteroids = useMemo(() => {
        const temp: { pos: [number, number, number]; scale: number; rot: [number, number, number] }[] = [];
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 13.0 + Math.random() * 2.2;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            const y = (Math.random() - 0.5) * 0.7;
            const scale = 0.04 + Math.random() * 0.08;
            temp.push({
                pos: [x, y, z],
                scale,
                rot: [Math.random() * Math.PI, Math.random() * Math.PI, 0]
            });
        }
        return temp;
    }, []);

    return (
        <group>
            {asteroids.map((ast, i) => (
                <mesh key={i} position={ast.pos} scale={ast.scale} rotation={ast.rot}>
                    <dodecahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial color="#71717a" roughness={0.9} metalness={0.1} />
                </mesh>
            ))}
        </group>
    );
};

// 3. MÔ HÌNH HÀNH TINH 3D ĐA CHI TIẾT (Detailed Planet with Moon/Atmosphere/Rings)
const PlanetObject: React.FC<{
    info: Planet3DInfo;
    speed: number;
    paused: boolean;
    isSelected: boolean;
    onSelect: (info: Planet3DInfo) => void;
}> = ({ info, speed, paused, isSelected, onSelect }) => {
    const groupRef = useRef<THREE.Group>(null);
    const angleRef = useRef(Math.random() * Math.PI * 2);
    const moonAngleRef = useRef(0);
    const moonMeshRef = useRef<THREE.Mesh>(null);

    useFrame((_, delta) => {
        if (!paused && groupRef.current) {
            // Định luật Kepler III: Vận tốc góc omega tỉ lệ nghịch với căn bậc 3 của bán trục lớn
            const omega = (1.6 / Math.sqrt(Math.pow(info.distance, 1.5))) * speed;
            angleRef.current += omega * delta;

            const x = Math.cos(angleRef.current) * info.distance;
            const z = Math.sin(angleRef.current) * info.distance;
            groupRef.current.position.set(x, 0, z);
            groupRef.current.rotation.y += 0.015;

            // Quỹ đạo Mặt Trăng quanh Trái Đất
            if (info.hasMoon && moonMeshRef.current) {
                moonAngleRef.current += 3.0 * delta * speed;
                const mx = Math.cos(moonAngleRef.current) * (info.radius * 2.2);
                const mz = Math.sin(moonAngleRef.current) * (info.radius * 2.2);
                moonMeshRef.current.position.set(mx, 0.1, mz);
            }
        }
    });

    return (
        <group ref={groupRef} position={[info.distance, 0, 0]}>
            {/* Khối cầu Hành tinh chính */}
            <mesh
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect(info);
                }}
                castShadow
                receiveShadow
            >
                <sphereGeometry args={[info.radius, 32, 32]} />
                <meshStandardMaterial
                    color={info.color}
                    metalness={0.2}
                    roughness={0.5}
                    emissive={isSelected ? info.color : '#000000'}
                    emissiveIntensity={isSelected ? 0.35 : 0}
                />
            </mesh>

            {/* Chi tiết riêng cho Trái Đất: Lớp khí quyển mỏng & Mặt Trăng */}
            {info.id === 'earth' && (
                <>
                    {/* Bầu khí quyển Trái Đất */}
                    <mesh>
                        <sphereGeometry args={[info.radius * 1.08, 32, 32]} />
                        <meshPhysicalMaterial
                            color="#60a5fa"
                            transparent
                            opacity={0.25}
                            roughness={0.1}
                        />
                    </mesh>
                    {/* Mặt Trăng (Moon) */}
                    <mesh ref={moonMeshRef} position={[info.radius * 2.2, 0, 0]}>
                        <sphereGeometry args={[0.12, 16, 16]} />
                        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
                    </mesh>
                </>
            )}

            {/* Chi tiết cho Sao Mộc: Dải vân khí quyển và Vết Đỏ Lớn */}
            {info.id === 'jupiter' && (
                <group rotation={[0.05, 0, 0.05]}>
                    <mesh position={[0, -0.2, info.radius * 0.95]}>
                        <sphereGeometry args={[0.22, 16, 16]} />
                        <meshStandardMaterial color="#b91c1c" roughness={0.6} />
                    </mesh>
                </group>
            )}

            {/* Vành đai Sao Thổ (Saturn Rings với khe hở Cassini) */}
            {info.id === 'saturn' && (
                <group rotation={[Math.PI / 3.2, 0, 0]}>
                    {/* Vành A & B */}
                    <mesh>
                        <ringGeometry args={[info.radius * 1.35, info.radius * 2.2, 64]} />
                        <meshStandardMaterial
                            color="#d4af37"
                            side={THREE.DoubleSide}
                            transparent
                            opacity={0.8}
                        />
                    </mesh>
                    {/* Vành ngoài C */}
                    <mesh>
                        <ringGeometry args={[info.radius * 2.25, info.radius * 2.65, 64]} />
                        <meshStandardMaterial
                            color="#a16207"
                            side={THREE.DoubleSide}
                            transparent
                            opacity={0.45}
                        />
                    </mesh>
                </group>
            )}

            {/* Vành đai Sao Thiên Vương (Uranus thin ring) */}
            {info.id === 'uranus' && (
                <mesh rotation={[Math.PI / 2.1, 0, 0]}>
                    <ringGeometry args={[info.radius * 1.25, info.radius * 1.55, 64]} />
                    <meshStandardMaterial
                        color="#67e8f9"
                        side={THREE.DoubleSide}
                        transparent
                        opacity={0.5}
                    />
                </mesh>
            )}

            {/* Nhãn tên hành tinh với Billboard chống lộn ngược chữ */}
            <Billboard position={[0, info.radius + 0.45, 0]}>
                <Text
                    fontSize={0.26}
                    color={isSelected ? '#38bdf8' : '#94a3b8'}
                    anchorX="center"
                    anchorY="middle"
                >
                    {info.nameVi}
                </Text>
            </Billboard>

            {/* Vòng sáng chọn hành tinh */}
            {isSelected && (
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[info.radius * 1.2, info.radius * 1.35, 32]} />
                    <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
                </mesh>
            )}
        </group>
    );
};

export const SolarSystem3D: React.FC = () => {
    const [speed, setSpeed] = useState(1.0);
    const [paused, setPaused] = useState(false);
    const [selectedPlanet, setSelectedPlanet] = useState<Planet3DInfo | null>(SOLAR_PLANETS[2]); // Mặc định: Trái Đất

    return (
        <div className="w-full h-full relative bg-[#020308] overflow-hidden flex font-sans">
            {/* 3D WebGL Canvas Viewport */}
            <div className="flex-1 h-full relative">
                <Canvas camera={{ position: [0, 26, 38], fov: 45 }}>
                    <WebGLGarbageCollector />
                    <color attach="background" args={['#020308']} />
                    <ambientLight intensity={0.2} />

                    {/* Hàng ngàn ngôi sao vũ trụ nền */}
                    <Stars radius={180} depth={60} count={4000} factor={4} saturation={0} fade speed={1} />

                    {/* Mặt Trời phát sáng trung tâm */}
                    <GlowingSun />

                    {/* Vành đai tiểu hành tinh giữa Sao Hỏa và Sao Mộc */}
                    <AsteroidBelt />

                    {/* Đường elip quỹ đạo của 8 hành tinh */}
                    {SOLAR_PLANETS.map((p) => {
                        const pts: THREE.Vector3[] = [];
                        for (let i = 0; i <= 64; i++) {
                            const theta = (i / 64) * Math.PI * 2;
                            pts.push(new THREE.Vector3(Math.cos(theta) * p.distance, 0, Math.sin(theta) * p.distance));
                        }
                        const isSel = selectedPlanet?.id === p.id;
                        return (
                            <group key={`orbit-${p.id}`}>
                                <Line
                                    points={pts}
                                    color={isSel ? '#38bdf8' : '#1e293b'}
                                    lineWidth={isSel ? 1.8 : 0.75}
                                    transparent
                                    opacity={isSel ? 0.9 : 0.35}
                                />
                            </group>
                        );
                    })}

                    {/* 8 Hành tinh 3D */}
                    {SOLAR_PLANETS.map((p) => (
                        <PlanetObject
                            key={p.id}
                            info={p}
                            speed={speed}
                            paused={paused}
                            isSelected={selectedPlanet?.id === p.id}
                            onSelect={setSelectedPlanet}
                        />
                    ))}

                    <OrbitControls
                        makeDefault
                        enablePan={true}
                        enableZoom={true}
                        enableRotate={true}
                        enableDamping={true}
                        dampingFactor={0.05}
                        minDistance={4}
                        maxDistance={90}
                    />
                </Canvas>

                {/* Bottom Playback Time Warp Controls */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-black/80 backdrop-blur-xl px-5 py-2.5 rounded-2xl border border-white/10 shadow-2xl">
                    <button
                        onClick={() => setPaused(!paused)}
                        className="p-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all shadow-lg shadow-cyan-500/25"
                        title={paused ? 'Tiếp tục' : 'Tạm dừng'}
                    >
                        {paused ? <Play size={16} fill="black" /> : <Pause size={16} fill="black" />}
                    </button>

                    <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-slate-400">Tốc độ:</span>
                        {[0.5, 1.0, 2.5, 5.0].map((s) => (
                            <button
                                key={s}
                                onClick={() => setSpeed(s)}
                                className={`px-2.5 py-1 rounded-lg font-bold border transition-all ${
                                    speed === s
                                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                                        : 'border-white/5 text-slate-400 hover:text-white'
                                }`}
                            >
                                {s}×
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => {
                            setSpeed(1.0);
                            setPaused(false);
                        }}
                        className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
                        title="Đặt lại"
                    >
                        <RotateCcw size={14} />
                    </button>
                </div>
            </div>

            {/* Right Information HUD for Selected Planet */}
            <div className="w-84 h-full bg-[#060910]/95 backdrop-blur-2xl border-l border-white/10 p-5 flex flex-col z-20 overflow-y-auto custom-scroll text-slate-300">
                {selectedPlanet ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div>
                                <h3 className="text-xl font-bold text-white tracking-wide">{selectedPlanet.nameVi}</h3>
                                <p className="text-xs text-slate-500 font-mono">{selectedPlanet.name}</p>
                            </div>
                            <div
                                className="w-5 h-5 rounded-full shadow-lg"
                                style={{ backgroundColor: selectedPlanet.color, boxShadow: `0 0 12px ${selectedPlanet.color}` }}
                            />
                        </div>

                        {/* Thông số vật lý chính */}
                        <div className="space-y-2 text-xs font-mono">
                            <div className="flex justify-between bg-white/5 p-2.5 rounded-lg">
                                <span className="text-slate-400">Bán kính:</span>
                                <span className="text-cyan-300 font-bold">{selectedPlanet.realData.radiusKm.toLocaleString()} km</span>
                            </div>
                            <div className="flex justify-between bg-white/5 p-2.5 rounded-lg">
                                <span className="text-slate-400">Khối lượng:</span>
                                <span className="text-amber-300 font-bold">{selectedPlanet.realData.massKg} kg</span>
                            </div>
                            <div className="flex justify-between bg-white/5 p-2.5 rounded-lg">
                                <span className="text-slate-400">Chu kỳ quỹ đạo:</span>
                                <span className="text-purple-300 font-bold">{selectedPlanet.realData.orbitalPeriodDays} ngày</span>
                            </div>
                            <div className="flex justify-between bg-white/5 p-2.5 rounded-lg">
                                <span className="text-slate-400">Gia tốc trọng trường:</span>
                                <span className="text-emerald-300 font-bold">{selectedPlanet.realData.gravity} m/s²</span>
                            </div>
                            <div className="flex justify-between bg-white/5 p-2.5 rounded-lg">
                                <span className="text-slate-400">Nhiệt độ bề mặt:</span>
                                <span className="text-rose-300 font-bold">{selectedPlanet.realData.tempC}</span>
                            </div>
                        </div>

                        {/* Đặc điểm nổi bật */}
                        <div className="bg-cyan-950/20 border border-cyan-500/20 p-3 rounded-xl space-y-1.5">
                            <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs">
                                <Sparkles size={14} /> Đặc Điểm Nổi Bật
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                                {selectedPlanet.realData.facts}
                            </p>
                        </div>

                        {/* Định luật Kepler III */}
                        <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-1 text-xs">
                            <div className="text-slate-400 font-bold">Định luật Kepler III:</div>
                            <div className="text-[11px] font-mono text-slate-400">
                                T² ∝ a³ (Chu kỳ {selectedPlanet.period} năm ứng với bán trục {selectedPlanet.distance.toFixed(1)} đv)
                            </div>
                        </div>

                        {/* Danh sách chọn nhanh hành tinh */}
                        <div className="space-y-1.5 pt-2">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hành Tinh Trong Hệ:</div>
                            <div className="grid grid-cols-2 gap-1.5">
                                {SOLAR_PLANETS.map((p) => (
                                    <button
                                        key={p.id}
                                        onClick={() => setSelectedPlanet(p)}
                                        className={`py-1.5 px-2.5 rounded-lg text-xs font-bold text-left border transition-all truncate ${
                                            selectedPlanet.id === p.id
                                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                                                : 'bg-black/30 border-white/5 text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        {p.nameVi}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500 text-xs">
                        Nhấp vào hành tinh bất kỳ để xem thông tin chi tiết
                    </div>
                )}
            </div>
        </div>
    );
};

export default SolarSystem3D;

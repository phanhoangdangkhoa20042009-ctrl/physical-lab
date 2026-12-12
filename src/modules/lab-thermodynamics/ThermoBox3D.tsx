import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePhysicsEngine } from '@/src/core/store/usePhysicsEngine';
import { Box, MeshTransmissionMaterial } from '@react-three/drei';
import { UniversalLab3D } from '@/src/components/ui/core/UniversalLab3D';
import { SideConsole, ConsoleModule, ConsoleSlider, LEDScreen, ConsoleButton } from '@/src/components/ui/core/SideConsole';

const MAX_PARTICLES = 2500;

const ThermoBoxScene = ({ volume, temperature }: { volume: number, temperature: number }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const isPlaying = usePhysicsEngine(s => s.isPlaying);

    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < MAX_PARTICLES; i++) {
            temp.push({
                position: new THREE.Vector3(
                    (Math.random() - 0.5) * volume,
                    (Math.random() - 0.5) * 4,
                    (Math.random() - 0.5) * 4
                ),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 2
                )
            });
        }
        return temp;
    }, [volume]); // Re-init when volume changes drastically, or we can just bound them

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state, delta) => {
        if (!meshRef.current || !isPlaying) return;

        // Speed scales with temperature
        const speed = temperature / 100;
        const bounds = { x: volume / 2, y: 2.5, z: 2.5 };

        particles.forEach((p, i) => {
            p.position.addScaledVector(p.velocity, delta * speed);

            // Bounce off walls
            if (p.position.x > bounds.x || p.position.x < -bounds.x) {
                p.velocity.x *= -1;
                p.position.x = Math.sign(p.position.x) * bounds.x;
            }
            if (p.position.y > bounds.y || p.position.y < -bounds.y) {
                p.velocity.y *= -1;
                p.position.y = Math.sign(p.position.y) * bounds.y;
            }
            if (p.position.z > bounds.z || p.position.z < -bounds.z) {
                p.velocity.z *= -1;
                p.position.z = Math.sign(p.position.z) * bounds.z;
            }

            dummy.position.copy(p.position);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <>
            {/* The Glass Box */}
            <Box args={[volume, 5, 5]} position={[0, 0, 0]}>
                <MeshTransmissionMaterial 
                    backside
                    samples={4}
                    thickness={0.2}
                    chromaticAberration={0.05}
                    anisotropy={0.1}
                    distortion={0.1}
                    distortionScale={0.3}
                    temporalDistortion={0.1}
                    color="#0ea5e9" 
                    transparent 
                    opacity={0.9} 
                />
            </Box>
            
            {/* Emissive Neon Particles */}
            <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PARTICLES]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshStandardMaterial 
                    color="#fff" 
                    emissive="#0ea5e9" 
                    emissiveIntensity={2.5} 
                    toneMapped={false} 
                />
            </instancedMesh>
        </>
    );
};

export const ThermoBox3D = () => {
    const isPlaying = usePhysicsEngine(s => s.isPlaying);
    const togglePlay = usePhysicsEngine(s => s.togglePlay);
    const reset = usePhysicsEngine(s => s.reset);
    
    // UI Controls
    const [volume, setVolume] = useState(5);
    const [temperature, setTemperature] = useState(300);
    
    // Theory Math
    const n = 1; // moles
    const R = 8.314;
    const pressure = (n * R * temperature) / volume; // P = nRT/V
    const kineticEnergy = (3/2) * R * temperature; // E = 3/2 RT

    const consoleUI = (
        <SideConsole>
            <ConsoleModule title="ĐIỀU KHIỂN HỆ THỐNG">
                <ConsoleSlider 
                    label="Thể tích buồng (V)" 
                    value={volume} min={2} max={10} step={0.5} unit=" L"
                    onChange={setVolume} 
                />
                <ConsoleSlider 
                    label="Nhiệt độ (T)" 
                    value={temperature} min={50} max={1000} step={10} unit=" K"
                    onChange={setTemperature} 
                />
            </ConsoleModule>

            <ConsoleModule title="CHẾ ĐỘ MÔ PHỎNG">
                <div className="flex gap-2">
                    <ConsoleButton variant={isPlaying ? 'stop' : 'start'} onClick={togglePlay}>
                        {isPlaying ? 'Tạm Dừng' : 'Bắt Đầu'}
                    </ConsoleButton>
                    <ConsoleButton variant="reset" onClick={reset}>
                        Đặt Lại
                    </ConsoleButton>
                </div>
            </ConsoleModule>

            <ConsoleModule title="MÁY ĐO ĐIỆN TỬ (TRỰC TIẾP)">
                <LEDScreen label="Áp suất khí lý tưởng (P)" value={pressure.toFixed(1)} unit=" kPa" />
                <LEDScreen label="Động năng phân tử (K)" value={kineticEnergy.toFixed(0)} unit=" J/mol" />
            </ConsoleModule>
        </SideConsole>
    );

    return (
        <UniversalLab3D title="NHIỆT ĐỘNG HỌC (V10 INSTANCED)" cameraPos={[0, 0, 15]} sideConsole={consoleUI}>
            <ThermoBoxScene volume={volume} temperature={temperature} />
        </UniversalLab3D>
    );
};

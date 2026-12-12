import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, DragControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import { calculateMagneticField } from '@/src/core/hooks/useGeneratorPhysics';

export const FieldMeter = () => {
    const groupRef = useRef<THREE.Group>(null);
    const [readings, setReadings] = useState({ B: 0, Bx: 0, By: 0, theta: 0 });
    const { magnetStrength, omega, polarity } = useGeneratorStore();
    const angleRef = useRef(0);
    const lastUpdateRef = useRef(0);

    useFrame((state, delta) => {
        angleRef.current -= omega * delta;

        // Update readings at 10fps to avoid flickering/performance hit
        if (Date.now() - lastUpdateRef.current > 100 && groupRef.current) {
            lastUpdateRef.current = Date.now();

            const worldPos = new THREE.Vector3();
            groupRef.current.getWorldPosition(worldPos);

            const B = calculateMagneticField(
                worldPos,
                { x: 0, y: -2, z: 0 }, // Assuming magnet at center of turbine
                angleRef.current,
                magnetStrength * polarity
            );

            // Calculate Magnitude and Angle
            // Theta in X-Y plane usually? Or relative to something?
            // PhET theta is angle of B vector.
            const magnitude = Math.sqrt(B.x * B.x + B.y * B.y + B.z * B.z);
            let theta = Math.atan2(B.y, B.x) * (180 / Math.PI);
            // Normalize to 0-360? Or -180 to 180?
            // PhET uses -180 to 180 usually.

            setReadings({
                B: magnitude,
                Bx: B.x,
                By: B.y,
                theta: theta
            });
        }
    });

    return (
        <group position={[3, 1, 0]}>
            <DragControls axisLock='z'>
                <group ref={groupRef}>
                    {/* Probe Sensor */}
                    <mesh>
                        <sphereGeometry args={[0.1, 16, 16]} />
                        <meshStandardMaterial color="#333" />
                        <meshBasicMaterial color="cyan" wireframe />
                    </mesh>

                    {/* Meter Body (HTML Overlay attached) */}
                    <Html position={[0.2, 0.2, 0]} className="pointer-events-none">
                        <div className="bg-gray-800 border-2 border-gray-600 rounded p-2 text-[10px] text-cyan-400 font-mono w-24 opacity-90 shadow-xl pointer-events-auto select-none">
                            <div className="flex justify-between"><span>|B|</span> <span>{readings.B.toFixed(2)} G</span></div>
                            <div className="flex justify-between"><span>Bx</span> <span>{readings.Bx.toFixed(2)} G</span></div>
                            <div className="flex justify-between"><span>By</span> <span>{readings.By.toFixed(2)} G</span></div>
                            <div className="flex justify-between"><span>θ</span> <span>{readings.theta.toFixed(1)}°</span></div>
                        </div>
                    </Html>
                </group>
            </DragControls>
        </group>
    );
};

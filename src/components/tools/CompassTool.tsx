import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, DragControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import { calculateMagneticField } from '@/src/core/hooks/useGeneratorPhysics';

export const CompassTool = () => {
    const groupRef = useRef<THREE.Group>(null);
    const needleRef = useRef<THREE.Group>(null);
    const [pos, setPos] = useState(new THREE.Vector3(2, 0, 2));
    const [isDragging, setIsDragging] = useState(false);

    const { magnetStrength, omega, polarity } = useGeneratorStore();

    // Simulate Magnet Angle based on Omega integration from store? 
    // Wait, Store only gives Omega (speed), not current Angle!
    // We need to sync with the physics simulation time or pass Angle from store?
    // OR we just integrate locally if we trust the loop?
    // UseRef for angle accumulation like GeneratorScene.
    const angleRef = useRef(0);

    useFrame((state, delta) => {
        // Sync Angle
        // NOTE:Ideally we should get angle from Store or Physics Engine to be 100% sync.
        // For now, simple integration
        angleRef.current -= omega * delta; // Match Turbine rotation direction

        if (groupRef.current && needleRef.current) {
            // Update position from drag if needed? DragControls handles object pos.
            // We just need to read world position to calc field.
            const worldPos = new THREE.Vector3();
            groupRef.current.getWorldPosition(worldPos);

            // Calculate B Field
            const B = calculateMagneticField(
                worldPos,
                { x: 0, y: -2, z: 2 }, // Magnet Position (Hardcoded from Magnet.tsx)
                angleRef.current,
                magnetStrength * polarity
            );

            // Orient Needle
            // B is a vector pointing direction.
            // We want needle (Active Axis Y?) to lookAt B?
            // Actually, compass needle aligns with B.
            // Let's us LookAt. 
            // Target = CurrentPos + B
            const target = worldPos.clone().add(new THREE.Vector3(B.x, B.y, B.z));
            needleRef.current.lookAt(target);
        }
    });

    return (
        <group position={[2, 0, 2]}>
            <DragControls
                onDragStart={() => setIsDragging(true)}
                onDragEnd={() => setIsDragging(false)}
                axisLock='z' // Keep on a plane if desired? Or free 3D? Let's try free.
            >
                <group ref={groupRef}>
                    {/* Compass Body */}
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
                        <meshStandardMaterial color="white" metalness={0.5} roughness={0.2} />
                    </mesh>

                    {/* Glass Face */}
                    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                        <cylinderGeometry args={[0.45, 0.45, 0.02, 32]} />
                        <meshStandardMaterial color="#aaf" transparent opacity={0.2} />
                    </mesh>

                    {/* Needle */}
                    <group ref={needleRef} position={[0, 0.1, 0]}>
                        {/* Red (North) */}
                        <mesh position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
                            <coneGeometry args={[0.08, 0.4, 8]} />
                            <meshStandardMaterial color="red" />
                        </mesh>
                        {/* White (South) */}
                        <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
                            <coneGeometry args={[0.08, 0.4, 8]} />
                            <meshStandardMaterial color="white" />
                        </mesh>
                    </group>

                    {/* Label */}
                    <Html position={[0, 0.5, 0]} center pointerEvents="none">
                        <div className="text-white text-xs bg-black/50 px-1 rounded whitespace-nowrap">
                            🧭 Compass
                        </div>
                    </Html>
                </group>
            </DragControls>
        </group>
    );
};

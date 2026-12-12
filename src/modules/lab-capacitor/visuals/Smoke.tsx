import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const Smoke = ({ position = [0, 0, 0] }: { position?: [number, number, number] }) => {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((_, delta) => {
        if (groupRef.current) {
            groupRef.current.children.forEach((child, i) => {
                child.position.y += delta * (0.4 + i * 0.15);
                child.scale.multiplyScalar(1 + delta * 0.2);
                if (child.position.y > 1.8) {
                    child.position.y = 0;
                    child.scale.setScalar(0.2);
                }
            });
        }
    });

    return (
        <group ref={groupRef} position={position}>
            {Array.from({ length: 5 }).map((_, i) => (
                <mesh key={i} position={[(Math.random() - 0.5) * 0.2, i * 0.25, (Math.random() - 0.5) * 0.2]}>
                    <sphereGeometry args={[0.18, 8, 8]} />
                    <meshStandardMaterial color="#64748b" transparent opacity={0.35} />
                </mesh>
            ))}
        </group>
    );
};

export default Smoke;

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';
import * as THREE from 'three';

export const CenterOfMass = ({ objectRefs }: { objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const showCom = useCollisionStore(state => state.showCom);
    const balls = useCollisionStore(state => state.balls);
    const meshRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!meshRef.current || !showCom) return;

        // Calculate COM: (m1*r1 + m2*r2 + ...) / (m1 + m2 + ...)
        let totalMass = 0;
        let cmX = 0, cmY = 0, cmZ = 0;

        balls.forEach((b, i) => {
            const mesh = objectRefs.current[i];
            if (mesh) {
                totalMass += b.mass;
                cmX += b.mass * mesh.position.x;
                cmY += b.mass * mesh.position.y;
                cmZ += b.mass * mesh.position.z;
            }
        });

        if (totalMass > 0) {
            meshRef.current.position.set(cmX / totalMass, cmY / totalMass, cmZ / totalMass);
        }
    });

    if (!showCom) return null;

    return (
        <group ref={meshRef}>
            {/* Visual Marker for COM */}
            <mesh>
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshBasicMaterial color="yellow" wireframe />
            </mesh>
            <axesHelper args={[0.5]} />
        </group>
    );
};

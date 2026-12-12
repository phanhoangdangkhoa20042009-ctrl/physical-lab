import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh } from 'three';
import * as THREE from 'three';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import { calculateMagneticField } from '@/src/core/hooks/useGeneratorPhysics';

const GRID_SIZE = 8; // Increased from 6 for more coverage
const SPACING = 0.8;
const COUNT = Math.pow(GRID_SIZE, 3);

export const MagneticFieldLines = () => {
    const meshRef = useRef<InstancedMesh>(null);
    const angleRef = useRef(0);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    // Generate grid points once
    const points = useMemo(() => {
        const pts = [];
        const offset = (GRID_SIZE * SPACING) / 2;
        for (let x = 0; x < GRID_SIZE; x++) {
            for (let y = 0; y < GRID_SIZE; y++) {
                for (let z = 0; z < GRID_SIZE; z++) {
                    pts.push(new THREE.Vector3(
                        x * SPACING - offset,
                        y * SPACING - offset + 2,
                        z * SPACING - offset
                    ));
                }
            }
        }
        return pts;
    }, []);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        const genState = useGeneratorStore.getState();
        const omega = genState.omega;
        const magnetStrength = genState.magnetStrength;
        const polarity = genState.polarity;

        angleRef.current -= omega * delta;

        let idx = 0;
        points.forEach(pos => {
            const magnetPos = new THREE.Vector3(0, -2, 0);

            const B = calculateMagneticField(pos, magnetPos, angleRef.current, magnetStrength * polarity);
            const intensity = Math.sqrt(B.x * B.x + B.y * B.y + B.z * B.z);

            if (intensity < 0.02) {
                dummy.scale.set(0, 0, 0);
            } else {
                dummy.position.copy(pos);
                dummy.lookAt(pos.x + B.x, pos.y + B.y, pos.z + B.z);

                // Larger scale for better visibility
                const s = Math.min(intensity * 8, 1.2);
                dummy.scale.set(s, s, s);
            }
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(idx++, dummy.matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
            <coneGeometry args={[0.08, 0.35, 8]} />
            <meshStandardMaterial
                color="#00d4ff"
                emissive="#0088ff"
                emissiveIntensity={0.5}
                transparent
                opacity={0.85}
            />
        </instancedMesh>
    );
};

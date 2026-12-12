import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const GPGPUParticles = ({ count = 2500, distance = 5.0 }: { count?: number, distance?: number, daq?: any }) => {
    const meshRef = useRef<THREE.Points>(null);
    const halfD = Math.max(0.5, distance / 2);

    const [positions, speeds] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const spd = new Float32Array(count);
        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * distance;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 3.6;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 3.6;
            spd[i] = 0.5 + Math.random() * 1.5;
        }
        return [pos, spd];
    }, [count, distance]);

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        const posAttr = meshRef.current.geometry.attributes.position as THREE.BufferAttribute;
        if (!posAttr) return;
        const array = posAttr.array as Float32Array;

        for (let i = 0; i < count; i++) {
            array[i * 3] += speeds[i] * delta * 2.0;
            if (array[i * 3] > halfD) {
                array[i * 3] = -halfD;
            }
        }
        posAttr.needsUpdate = true;
    });

    return (
        <points ref={meshRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={count}
                    array={positions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.06}
                color="#22d3ee"
                transparent
                opacity={0.75}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
};

export default GPGPUParticles;

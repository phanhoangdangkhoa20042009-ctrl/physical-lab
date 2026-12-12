import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Line, Cone, Text } from '@react-three/drei';
import * as THREE from 'three';

export interface PhysicsVector3DHandle {
    setVisible: (visible: boolean) => void;
    update: (
        origin: [number, number, number],
        direction: [number, number, number],
        magnitude: number,
        label?: string
    ) => void;
}

export const PhysicsVector3D = forwardRef<PhysicsVector3DHandle, { color?: string, scaleFactor?: number }>(
    ({ color = '#fbbf24', scaleFactor = 1.0 }, ref) => {
        const [visible, setVisible] = useState(false);
        const [origin, setOrigin] = useState<[number, number, number]>([0, 0, 0]);
        const [end, setEnd] = useState<[number, number, number]>([0, 1, 0]);
        const [label, setLabel] = useState<string>('');

        useImperativeHandle(ref, () => ({
            setVisible,
            update: (orig, dir, mag, lbl) => {
                const len = mag * scaleFactor;
                const norm = new THREE.Vector3(...dir).normalize();
                const target: [number, number, number] = [
                    orig[0] + norm.x * len,
                    orig[1] + norm.y * len,
                    orig[2] + norm.z * len,
                ];
                setOrigin(orig);
                setEnd(target);
                if (lbl) setLabel(lbl);
            },
        }));

        if (!visible) return null;

        const dirVec = new THREE.Vector3(end[0] - origin[0], end[1] - origin[1], end[2] - origin[2]);
        const length = dirVec.length();
        if (length < 0.05) return null;

        return (
            <group>
                <Line points={[origin, end]} color={color} lineWidth={2.5} />
                <group position={end}>
                    <Cone args={[0.2, 0.5, 16]} position={[0, 0, 0]}>
                        <meshBasicMaterial color={color} />
                    </Cone>
                </group>
                {label && (
                    <Text
                        position={[(origin[0] + end[0]) / 2, (origin[1] + end[1]) / 2 + 0.3, (origin[2] + end[2]) / 2]}
                        fontSize={0.25}
                        color={color}
                    >
                        {label}
                    </Text>
                )}
            </group>
        );
    }
);

PhysicsVector3D.displayName = 'PhysicsVector3D';
export default PhysicsVector3D;

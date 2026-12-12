import React, { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';

export const ArcFlash = ({ distance }: { distance: number }) => {
    const [points, setPoints] = useState<[number, number, number][]>([]);

    useFrame(() => {
        const pts: [number, number, number][] = [];
        const segments = 10;
        const halfD = Math.max(0.5, distance / 2);

        for (let i = 0; i <= segments; i++) {
            const frac = i / segments;
            const x = -halfD + frac * distance;
            const y = (Math.random() - 0.5) * 1.2 * Math.sin(Math.PI * frac);
            const z = (Math.random() - 0.5) * 1.2 * Math.sin(Math.PI * frac);
            pts.push([x, y, z]);
        }
        setPoints(pts);
    });

    if (points.length < 2) return null;

    return (
        <group>
            <Line points={points} color="#ffffff" lineWidth={3} />
            <Line points={points} color="#00ffff" lineWidth={6} transparent opacity={0.6} />
            <pointLight position={[0, 0, 0]} intensity={8} color="#00ffff" distance={10} />
        </group>
    );
};

export default ArcFlash;

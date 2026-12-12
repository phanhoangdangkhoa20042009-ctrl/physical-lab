import React, { useMemo } from 'react';
import { Line } from '@react-three/drei';

export const FringingField = ({ distance }: { distance: number, daq?: any }) => {
    const loops = useMemo(() => {
        const curveList: [number, number, number][][] = [];
        const d = distance;
        const plateW = 4.0;
        const numLines = 6;

        // Field lines inside and curving outside
        for (let i = 0; i < numLines; i++) {
            const yOffset = ((i / (numLines - 1)) - 0.5) * plateW * 0.8;
            // Straight lines between plates
            curveList.push([
                [-d / 2, yOffset, 0],
                [d / 2, yOffset, 0]
            ]);

            // Fringing curves on top and bottom
            const curvePointsTop: [number, number, number][] = [];
            const curvePointsBottom: [number, number, number][] = [];
            const R = (i + 1) * 0.45;
            
            for (let t = 0; t <= 16; t++) {
                const frac = t / 16;
                const angle = Math.PI * frac;
                const x = (-d / 2) + frac * d;
                const yTop = plateW / 2 + Math.sin(angle) * R * 1.5;
                const yBottom = -plateW / 2 - Math.sin(angle) * R * 1.5;
                curvePointsTop.push([x, yTop, 0]);
                curvePointsBottom.push([x, yBottom, 0]);
            }
            curveList.push(curvePointsTop);
            curveList.push(curvePointsBottom);
        }
        return curveList;
    }, [distance]);

    return (
        <group>
            {loops.map((pts, idx) => (
                <Line
                    key={idx}
                    points={pts}
                    color={idx % 2 === 0 ? "#06b6d4" : "#ec4899"}
                    lineWidth={1.2}
                    transparent
                    opacity={0.65}
                />
            ))}
        </group>
    );
};

export default FringingField;

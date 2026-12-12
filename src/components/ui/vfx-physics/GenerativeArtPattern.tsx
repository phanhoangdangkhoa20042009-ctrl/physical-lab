import React, { useMemo } from 'react';

interface GenerativeArtPatternProps {
    seed?: string;
    className?: string;
}

export const GenerativeArtPattern: React.FC<GenerativeArtPatternProps> = ({ seed = 'physics', className = '' }) => {
    // Generate deterministic pseudo-random visual nodes based on string seed
    const nodes = useMemo(() => {
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            hash = (hash << 5) - hash + seed.charCodeAt(i);
            hash |= 0;
        }

        const count = 12;
        const result: { cx: number; cy: number; r: number; color: string }[] = [];
        const colors = ['#06b6d4', '#8b5cf6', '#ec4899', '#3b82f6', '#10b981'];

        for (let i = 0; i < count; i++) {
            const rand1 = Math.abs(Math.sin(hash + i * 1.5));
            const rand2 = Math.abs(Math.cos(hash + i * 2.3));
            const cx = 20 + rand1 * 160;
            const cy = 20 + rand2 * 160;
            const r = 4 + (rand1 * rand2) * 16;
            const color = colors[Math.floor(rand1 * colors.length)];
            result.push({ cx, cy, r, color });
        }
        return result;
    }, [seed]);

    return (
        <div className={`relative w-full h-full overflow-hidden opacity-30 ${className}`}>
            <svg viewBox="0 0 200 200" className="w-full h-full">
                {/* Connecting subtle lines */}
                {nodes.map((n1, i) =>
                    nodes.slice(i + 1, i + 3).map((n2, j) => (
                        <line
                            key={`${i}-${j}`}
                            x1={n1.cx}
                            y1={n1.cy}
                            x2={n2.cx}
                            y2={n2.cy}
                            stroke={n1.color}
                            strokeWidth={0.8}
                            strokeDasharray="2,2"
                            opacity={0.5}
                        />
                    ))
                )}
                {/* Nodes */}
                {nodes.map((n, i) => (
                    <circle
                        key={i}
                        cx={n.cx}
                        cy={n.cy}
                        r={n.r}
                        fill={n.color}
                        opacity={0.6}
                    />
                ))}
            </svg>
        </div>
    );
};

export default GenerativeArtPattern;

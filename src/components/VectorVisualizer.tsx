import React from 'react';
import { FormulaVector } from '@/src/domain/types';

interface VectorVisualizerProps {
    vectors: FormulaVector[];
}

const VectorVisualizer: React.FC<VectorVisualizerProps> = ({ vectors }) => {
    if (!vectors || vectors.length === 0) return null;

    const cx = 150;
    const cy = 150;
    const scale = 80;

    return (
        <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 shadow-[0_6px_0_#263D5B] w-full flex flex-col items-center justify-center relative overflow-hidden text-[#263D5B]">
            <div className="w-full flex justify-between items-center mb-4">
                <span className="text-xs font-black text-[#263D5B] uppercase tracking-wider font-mono">
                    Mô Hình Phân Tích Vector Vật Lý
                </span>
                <span className="badge-stamp text-[10px]">VECTOR 2D</span>
            </div>

            <svg width="300" height="300" viewBox="0 0 300 300" className="border-2 border-[#263D5B]/20 rounded-2xl bg-amber-50/40">
                {/* Grid */}
                <defs>
                    <pattern id="tactile-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#263D5B" strokeOpacity="0.08" strokeWidth="1" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#tactile-grid)" />

                {/* Axes */}
                <line x1="150" y1="0" x2="150" y2="300" stroke="#263D5B" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="0" y1="150" x2="300" y2="150" stroke="#263D5B" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Center point */}
                <circle cx="150" cy="150" r="5" fill="#263D5B" />

                {/* Vectors */}
                {vectors.map((vec, idx) => {
                    const angleStep = (2 * Math.PI) / (vectors.length || 1);
                    const angle = idx * angleStep - Math.PI / 2;

                    const x2 = cx + Math.cos(angle) * scale;
                    const y2 = cy + Math.sin(angle) * scale;

                    return (
                        <g key={idx} className="group">
                            <line
                                x1={cx} y1={cy}
                                x2={x2} y2={y2}
                                stroke={vec.color || '#C83000'}
                                strokeWidth="3.5"
                                markerEnd={`url(#arrow-${idx})`}
                                className="transition-all duration-300"
                            />
                            <defs>
                                <marker id={`arrow-${idx}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                                    <polygon points="0 0, 10 3.5, 0 7" fill={vec.color || '#C83000'} />
                                </marker>
                            </defs>
                            {/* Label */}
                            <text
                                x={x2 + Math.cos(angle) * 18}
                                y={y2 + Math.sin(angle) * 18}
                                fill="#263D5B"
                                fontSize="12"
                                fontWeight="bold"
                                textAnchor="middle"
                                dominantBaseline="middle"
                            >
                                {vec.label || vec.symbol}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};

export default VectorVisualizer;

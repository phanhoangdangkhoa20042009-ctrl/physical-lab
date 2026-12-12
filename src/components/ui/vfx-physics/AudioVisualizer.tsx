import React from 'react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div as any;

interface AudioVisualizerProps {
    isActive?: boolean;
    barCount?: number;
    color?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
    isActive = false,
    barCount = 16,
    color = '#22d3ee'
}) => {
    return (
        <div className="flex items-center justify-center gap-1 h-8 px-2 py-1 bg-black/40 backdrop-blur-md rounded-lg border border-white/10">
            {Array.from({ length: barCount }).map((_, i) => (
                <MotionDiv
                    key={i}
                    className="w-1 rounded-full"
                    style={{ backgroundColor: color }}
                    animate={
                        isActive
                            ? {
                                  height: [4, Math.random() * 24 + 4, 4],
                                  opacity: [0.4, 1, 0.4]
                              }
                            : { height: 4, opacity: 0.3 }
                    }
                    transition={
                        isActive
                            ? {
                                  duration: 0.4 + (i % 5) * 0.1,
                                  repeat: Infinity,
                                  repeatType: 'reverse',
                                  ease: 'easeInOut',
                                  delay: (i * 0.05) % 0.3
                              }
                            : { duration: 0.2 }
                    }
                />
            ))}
        </div>
    );
};

export default AudioVisualizer;

import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';

const MotionDiv = motion.div as any;

interface HologramAvatarProps {
    size?: number;
}

export const HologramAvatar: React.FC<HologramAvatarProps> = ({ size = 40 }) => {
    return (
        <div 
            className="relative flex items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-indigo-500/20 to-purple-500/20 border border-cyan-400/40 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.4)] overflow-hidden"
            style={{ width: size, height: size }}
        >
            {/* Hologram scanline effect */}
            <MotionDiv
                className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent pointer-events-none"
                animate={{ y: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            />

            {/* Glowing avatar icon */}
            <Bot size={size * 0.55} className="text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] relative z-10" />

            {/* Corner spark */}
            <Sparkles size={size * 0.3} className="absolute top-1 right-1 text-purple-400 opacity-70 animate-pulse" />
        </div>
    );
};

export default HologramAvatar;

import React from 'react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div as any;

export interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    hoverEffect?: boolean;
    glowColor?: string;
    intensity?: string;
    [key: string]: any;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
    children, 
    className = '', 
    onClick, 
    hoverEffect = true,
    glowColor = 'rgba(38, 61, 91, 0.08)',
    intensity,
    ...rest
}) => {
    return (
        <MotionDiv
            whileHover={hoverEffect ? { y: -3, transition: { duration: 0.15 } } : undefined}
            onClick={onClick}
            className={`relative overflow-hidden rounded-[24px] bg-white border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(38,61,91,0.08)] text-[#263D5B] transition-shadow ${className}`}
            {...rest}
        >
            {children}
        </MotionDiv>
    );
};

export default GlassCard;

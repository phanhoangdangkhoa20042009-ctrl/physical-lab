import React, { useEffect, useState, useRef } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

const MotionDiv = motion.div as any;

const LiquidCursor = () => {
    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);
    
    // Smooth trailing effect
    const springConfig = { damping: 25, stiffness: 400 };
    const cursorXSpring = useSpring(cursorX, springConfig);
    const cursorYSpring = useSpring(cursorY, springConfig);

    const [isHovering, setIsHovering] = useState(false);
    const [isClicking, setIsClicking] = useState(false);

    useEffect(() => {
        const moveCursor = (e: MouseEvent) => {
            cursorX.set(e.clientX - 16);
            cursorY.set(e.clientY - 16);
        };

        const handleMouseDown = () => setIsClicking(true);
        const handleMouseUp = () => setIsClicking(false);

        const handleMouseOver = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            // Check if hovering over clickable elements
            if (target.tagName.toLowerCase() === 'button' || 
                target.tagName.toLowerCase() === 'a' ||
                target.closest('button') || 
                target.closest('a') ||
                window.getComputedStyle(target).cursor === 'pointer') {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('mouseover', handleMouseOver);
        };
    }, []);

    // Only show on desktop devices (no touch)
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
        return null;
    }

    return (
        <MotionDiv
            className="fixed top-0 left-0 w-8 h-8 pointer-events-none z-[9999] mix-blend-screen"
            style={{
                x: cursorXSpring,
                y: cursorYSpring,
            }}
        >
            {/* Outer Glow - Solar Flare & Astral Gold */}
            <MotionDiv 
                className="absolute inset-0 rounded-full border border-amber-400/50 shadow-[0_0_18px_rgba(245,158,11,0.6)] bg-orange-500/10 backdrop-blur-[1px]"
                animate={{
                    scale: isClicking ? 0.5 : isHovering ? 1.6 : 1,
                    borderColor: isHovering ? 'rgba(249,115,22,0.9)' : 'rgba(245,158,11,0.4)',
                    backgroundColor: isHovering ? 'rgba(249,115,22,0.25)' : 'rgba(245,158,11,0.06)',
                    boxShadow: isHovering ? '0 0 24px rgba(249,115,22,0.8), inset 0 0 10px rgba(245,158,11,0.3)' : '0 0 14px rgba(245,158,11,0.4)',
                }}
                transition={{ duration: 0.15 }}
            />
            {/* Inner Core - Astral Gold Star */}
            <MotionDiv 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-amber-300 rounded-full shadow-[0_0_10px_#f59e0b]"
                animate={{
                    scale: isClicking ? 0 : 1,
                    opacity: isHovering ? 0 : 1
                }}
                transition={{ duration: 0.1 }}
            />
        </MotionDiv>
    );
};

export default LiquidCursor;

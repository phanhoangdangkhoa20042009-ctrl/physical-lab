import React, { useEffect, useRef } from 'react';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    baseAlpha: number;
    alpha: number;
    color: string;
    pulseSpeed: number;
    pulseAngle: number;
}

const COLORS = [
    '#f59e0b', // Astral Gold
    '#fbbf24', // Amber Star
    '#f97316', // Solar Orange
    '#ef4444', // Supernova Red
    '#ffffff'  // Starlight White
];

const ParticlesBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let width = (canvas.width = window.innerWidth);
        let height = (canvas.height = window.innerHeight);

        const handleResize = () => {
            if (!canvas) return;
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);

        // Generate 45 cosmic stardust particles
        const particleCount = Math.min(45, Math.floor((width * height) / 30000));
        const particles: Particle[] = [];

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35 - 0.05, // Slight upward drift
                radius: Math.random() * 1.8 + 0.6,
                baseAlpha: Math.random() * 0.5 + 0.2,
                alpha: 0.3,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                pulseSpeed: Math.random() * 0.02 + 0.01,
                pulseAngle: Math.random() * Math.PI * 2
            });
        }

        // Render loop
        const render = () => {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.pulseAngle += p.pulseSpeed;
                p.alpha = p.baseAlpha + Math.sin(p.pulseAngle) * 0.25;

                // Screen wrap
                if (p.x < 0) p.x = width;
                else if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                else if (p.y > height) p.y = 0;

                ctx.save();
                ctx.globalAlpha = Math.max(0.05, Math.min(1, p.alpha));
                ctx.fillStyle = p.color;
                ctx.shadowBlur = p.radius * 4;
                ctx.shadowColor = p.color;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 w-full h-full pointer-events-none -z-10 opacity-70"
        />
    );
};

export default ParticlesBackground;

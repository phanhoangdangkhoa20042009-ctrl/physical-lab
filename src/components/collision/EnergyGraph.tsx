import React, { useRef, useEffect } from 'react';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';

export const EnergyGraph: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const historyRef = useRef<{ total: number; b1: number; b2: number }[]>([]);
    
    const balls = useCollisionStore(state => state.balls);

    // Calculate individual kinetic energies
    const e1 = balls[0] ? 0.5 * balls[0].mass * (balls[0].velocity[0] ** 2 + balls[0].velocity[1] ** 2 + balls[0].velocity[2] ** 2) : 0;
    const e2 = balls[1] ? 0.5 * balls[1].mass * (balls[1].velocity[0] ** 2 + balls[1].velocity[1] ** 2 + balls[1].velocity[2] ** 2) : 0;
    const etot = e1 + e2;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Push current energies to history
        historyRef.current.push({ total: etot, b1: e1, b2: e2 });
        if (historyRef.current.length > 200) {
            historyRef.current.shift();
        }

        const W = canvas.width;
        const H = canvas.height;

        // Clear with Warm Cream Background
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#FAF7F0';
        ctx.fillRect(0, 0, W, H);

        // Grid lines
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1;
        for (let y = 20; y < H - 20; y += 25) {
            ctx.beginPath();
            ctx.moveTo(35, y);
            ctx.lineTo(W - 10, y);
            ctx.stroke();
        }

        const maxE = Math.max(...historyRef.current.map(h => Math.max(h.total, h.b1, h.b2)), 5);
        const padX = 35;
        const padBottom = 25;
        const graphH = H - padBottom - 25;

        // Draw Line 1: Ball 1 (Rose/Red)
        ctx.strokeStyle = '#E11D48';
        ctx.lineWidth = 2;
        ctx.beginPath();
        historyRef.current.forEach((h, idx) => {
            const x = padX + (idx / 200) * (W - padX - 10);
            const y = (H - padBottom) - (h.b1 / maxE) * graphH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw Line 2: Ball 2 (Cyan/Blue)
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        historyRef.current.forEach((h, idx) => {
            const x = padX + (idx / 200) * (W - padX - 10);
            const y = (H - padBottom) - (h.b2 / maxE) * graphH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw Line 3: Total Energy (Orange / Supernova Red)
        ctx.strokeStyle = '#C83000';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        historyRef.current.forEach((h, idx) => {
            const x = padX + (idx / 200) * (W - padX - 10);
            const y = (H - padBottom) - (h.total / maxE) * graphH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Axes (Ink Navy)
        ctx.strokeStyle = '#263D5B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padX, 10);
        ctx.lineTo(padX, H - padBottom);
        ctx.lineTo(W - 10, H - padBottom);
        ctx.stroke();

        // Axis labels
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('E (J)', 5, 16);
        ctx.fillText('0', padX - 12, H - padBottom + 4);
        ctx.fillText(`${maxE.toFixed(0)}J`, padX - 25, 25);
        ctx.fillText('t (thời gian)', W - 70, H - 8);

    }, [etot, e1, e2]);

    return (
        <div className="bg-white/95 backdrop-blur-xl border-2 border-[#263D5B] rounded-2xl p-3 shadow-[0_4px_0_#263D5B] space-y-2 text-[#263D5B]">
            {/* Header / Legends */}
            <div className="flex items-center justify-between gap-3 text-[11px] font-mono border-b-2 border-[#263D5B]/20 pb-1.5">
                <div className="flex items-center gap-1.5 text-[#E11D48] font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] border border-[#263D5B] inline-block shadow-sm" />
                    Vật 1: {e1.toFixed(2)} J
                </div>
                <div className="flex items-center gap-1.5 text-[#0284C7] font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] border border-[#263D5B] inline-block shadow-sm" />
                    Vật 2: {e2.toFixed(2)} J
                </div>
                <div className="flex items-center gap-1.5 text-[#C83000] font-black">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C83000] border border-[#263D5B] inline-block shadow-sm" />
                    Tổng E: {etot.toFixed(2)} J
                </div>
            </div>
            <canvas ref={canvasRef} width={380} height={140} className="block rounded-xl border border-[#263D5B]/20" />
        </div>
    );
};

export default EnergyGraph;

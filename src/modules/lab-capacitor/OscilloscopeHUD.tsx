import React, { useRef, useEffect } from 'react';
import { OscilloscopeRingBuffer } from '@/src/core/lib/OscilloscopeDAQ';

export const OscilloscopeHUD = ({ daq }: { daq: OscilloscopeRingBuffer }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no alpha
        if (!ctx) return;

        let animationId: number;
        const render = () => {
            const width = canvas.width;
            const height = canvas.height;
            
            // Draw background
            ctx.fillStyle = '#0a0f18';
            ctx.fillRect(0, 0, width, height);

            // Draw grid
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < width; i += 20) {
                ctx.moveTo(i, 0); ctx.lineTo(i, height);
            }
            for (let i = 0; i < height; i += 20) {
                ctx.moveTo(0, i); ctx.lineTo(width, i);
            }
            ctx.stroke();

            // Center line
            ctx.strokeStyle = '#334155';
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.stroke();

            const data = daq.getSnapshot(width);
            const channels = daq.channels;
            const numSamples = data.length / channels;

            if (numSamples === 0) {
                animationId = requestAnimationFrame(render);
                return;
            }

            // Draw V_C (Cyan)
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 4;
            ctx.beginPath();
            for (let i = 0; i < numSamples; i++) {
                const x = (i / numSamples) * width;
                const v = data[i * channels + 2]; // V_C
                const y = height / 2 - (v / 500) * (height / 2); // Center 0V at middle of oscilloscope
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Draw I_L (Pink)
            ctx.strokeStyle = '#f472b6';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#f472b6';
            ctx.shadowBlur = 4;
            ctx.beginPath();
            for (let i = 0; i < numSamples; i++) {
                const x = (i / numSamples) * width;
                const current = data[i * channels + 3] * 1000; // mA
                const y = height / 2 - (current / 50) * (height / 2); // Assuming max +-50mA
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            
            // Reset shadow
            ctx.shadowBlur = 0;

            animationId = requestAnimationFrame(render);
        };
        render();

        return () => cancelAnimationFrame(animationId);
    }, [daq]);

    return (
        <div className="mt-6 border border-white/10 rounded-lg overflow-hidden bg-black/50 p-3 shadow-inner">
            <div className="flex justify-between text-[10px] text-slate-500 mb-2 font-bold tracking-widest">
                <span className="text-cyan-400 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-cyan-400"></div> V_C (Voltage)</span>
                <span className="text-pink-400 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-pink-400"></div> I_L (Current)</span>
            </div>
            <canvas ref={canvasRef} width={270} height={100} className="w-full h-24 rounded border border-white/5 bg-[#0a0f18]" />
            
            {/* CP9 FIX: Charging Curve Annotation */}
            <div className="mt-3 p-2 bg-cyan-950/20 border border-cyan-900/50 rounded flex flex-col gap-1">
                <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                    <span>Hằng số thời gian: <strong className="text-cyan-400">τ = R × C</strong></span>
                    <span>Tại t = τ: <strong className="text-cyan-400">V_C ≈ 63% V_in</strong></span>
                </div>
                <div className="text-[8px] text-slate-500 text-center italic mt-1 border-t border-white/5 pt-1">
                    Điện áp nạp: V(t) = V_in × (1 - e^(-t/τ))
                </div>
            </div>
        </div>
    );
};

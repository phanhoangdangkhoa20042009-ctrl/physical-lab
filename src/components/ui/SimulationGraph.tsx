import React, { useEffect, useState, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';

// Limit data points to keep performance high
const MAX_POINTS = 100;

export const SimulationGraph = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { timeScale, setTimeScale, emf } = useGeneratorStore();

    // Config
    const CANVAS_WIDTH = 400;
    const CANVAS_HEIGHT = 200;
    const MAX_HISTORY = 400; // Pixels width

    // Refs for animation loop
    const historyRef = useRef<number[]>(new Array(MAX_HISTORY).fill(0));
    const animFrameRef = useRef<number | null>(null);

    useEffect(() => {
        const render = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // 1. Update Data
            // Get latest EMF from store (Zustand state is transient if accessed via getState, but here we bound via hook which triggers re-render? 
            // Better to access transiently for 60fps loop!)
            const currentEMF = useGeneratorStore.getState().emf;

            // Push new data point
            const history = historyRef.current;
            history.push(currentEMF);
            if (history.length > MAX_HISTORY) history.shift();

            // 2. Clear
            ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            // 3. Draw Grid (Oscilloscope style)
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            ctx.beginPath();
            // Horizontal lines
            for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
                ctx.moveTo(0, y);
                ctx.lineTo(CANVAS_WIDTH, y);
            }
            // Vertical lines
            for (let x = 0; x < CANVAS_WIDTH; x += 40) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, CANVAS_HEIGHT);
            }
            ctx.stroke();

            // Center Axis
            ctx.strokeStyle = '#666';
            ctx.beginPath();
            ctx.moveTo(0, CANVAS_HEIGHT / 2);
            ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT / 2);
            ctx.stroke();

            // 4. Draw Waveform
            ctx.strokeStyle = '#00ff00'; // Matrix Green
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.shadowBlur = 4;
            ctx.shadowColor = '#00ff00';

            const scaleY = 0.5; // Scale for visual fit
            const centerY = CANVAS_HEIGHT / 2;

            // Trigger Logic: Find the first zero-crossing rising edge to stabilize the wave
            let startIndex = 0;
            // Scan for zero crossing (negative to positive)
            for (let i = 0; i < history.length - 1; i++) {
                if (history[i] < 0 && history[i + 1] >= 0) {
                    startIndex = i;
                    break;
                }
            }

            for (let i = startIndex; i < history.length; i++) {
                const x = (i - startIndex); // Start drawing from 0 relative to trigger
                if (x > CANVAS_WIDTH) break;

                const value = history[i];
                const y = centerY - (value * scaleY);

                if (i === startIndex) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Loop
            animFrameRef.current = requestAnimationFrame(render);
        };

        animFrameRef.current = requestAnimationFrame(render);

        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        }
    }, []);

    // Digital Meter Value
    const rmsVoltage = Math.abs(emf * 0.707).toFixed(1);

    return (
        <div className="absolute bottom-4 left-4 p-4 bg-black/60 backdrop-blur-md rounded-xl border border-white/20 shadow-xl z-10 w-[400px]">
            {/* Header */}
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <span>📉 Dao Động Ký (Oscilloscope)</span>
                </h3>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400">Scale: {timeScale}x</span>
                    <input
                        aria-label="Tốc độ thời gian"
                        title="Time Scale"
                        type="range" min="0.1" max="2" step="0.1"
                        value={timeScale}
                        onChange={(e) => setTimeScale(parseFloat(e.target.value))}
                        className="w-16 neon-slider"
                    />
                </div>
            </div>

            {/* Canvas Screen */}
            <div className="relative border border-green-900/50 rounded bg-black overflow-hidden shadow-inner">
                <canvas ref={canvasRef} width={400} height={200} className="block" />

                {/* Digital Overlay */}
                <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded border border-green-500/30">
                    <div className="text-[10px] text-green-600 font-mono">V_RMS (HIỆU DỤNG)</div>
                    <div className="text-xl font-mono font-bold text-green-400">{rmsVoltage} V</div>
                </div>
            </div>
        </div>
    );
};

import React, { useRef, useEffect } from 'react';
import { Zap, Activity, RotateCcw, Flame, Radio, Cpu, Sparkles } from 'lucide-react';
import { OscilloscopeRingBuffer } from '@/src/core/lib/OscilloscopeDAQ';

interface InstrumentationPanelProps {
    data: {
        V_in: number;
        d: number;
        dielectric: number;
        breakdown: boolean;
        fused: boolean;
        sourceMode: 'DC' | 'AC';
        acAmplitude: number;
        acFrequency: number;
        switchPosition: 'Nạp' | 'Ngắt' | 'Phóng';
        topology: 'Single' | 'Parallel' | 'Series';
    };
    onParamChange: (key: string, value: any) => void;
    daq: OscilloscopeRingBuffer;
}

const OscilloscopeScreen: React.FC<{ daq: OscilloscopeRingBuffer }> = ({ daq }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let animId: number;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const render = () => {
            const W = canvas.width;
            const H = canvas.height;
            ctx.clearRect(0, 0, W, H);

            // Background Grid
            ctx.fillStyle = '#050c14';
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = '#0d2538';
            ctx.lineWidth = 1;
            // Vertical grid lines
            for (let x = 0; x < W; x += 30) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, H);
                ctx.stroke();
            }
            // Horizontal grid lines
            for (let y = 0; y < H; y += 20) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(W, y);
                ctx.stroke();
            }

            // Center zero line
            ctx.strokeStyle = '#1e3a5f';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, H / 2);
            ctx.lineTo(W, H / 2);
            ctx.stroke();

            // Fetch DAQ snapshot [Time, U_in, U_C, I]
            const snapshot = daq.getSnapshot ? daq.getSnapshot(120) : null;
            if (snapshot && snapshot.length >= 8) {
                const numSamples = snapshot.length / 4;

                // 1. Draw Input Voltage V_in (Yellow)
                ctx.strokeStyle = '#eab308';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                for (let i = 0; i < numSamples; i++) {
                    const x = (i / (numSamples - 1)) * W;
                    const uIn = snapshot[i * 4 + 1];
                    const y = H / 2 - (uIn / 300) * (H * 0.4);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();

                // 2. Draw Capacitor Voltage V_C (Cyan)
                ctx.strokeStyle = '#06b6d4';
                ctx.lineWidth = 2;
                ctx.beginPath();
                for (let i = 0; i < numSamples; i++) {
                    const x = (i / (numSamples - 1)) * W;
                    const uC = snapshot[i * 4 + 2];
                    const y = H / 2 - (uC / 300) * (H * 0.4);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }

            animId = requestAnimationFrame(render);
        };

        animId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(animId);
    }, [daq]);

    return (
        <div className="relative rounded-xl overflow-hidden border border-cyan-500/30 bg-[#050c14] shadow-inner">
            <canvas ref={canvasRef} width={260} height={120} className="w-full h-28 block" />
            <div className="absolute top-2 left-2 flex items-center gap-3 text-[9px] font-mono font-bold">
                <span className="text-yellow-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span> V_in
                </span>
                <span className="text-cyan-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> V_C(t)
                </span>
            </div>
            <div className="absolute bottom-1 right-2 text-[8px] font-mono text-slate-500">
                TIME / DIV: 50ms
            </div>
        </div>
    );
};

export const InstrumentationPanel: React.FC<InstrumentationPanelProps> = ({
    data,
    onParamChange,
    daq
}) => {
    return (
        <div className="w-80 h-full bg-[#0a0f16]/95 backdrop-blur-2xl border-r border-[#1f2937] flex flex-col z-20 font-sans shadow-2xl shrink-0 overflow-y-auto custom-scroll text-slate-200">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Zap className="text-emerald-400" size={18} />
                    <span className="font-bold text-xs uppercase tracking-wider text-white">Bảng Điều Khiển Tụ Điện</span>
                </div>
                <button
                    onClick={() => onParamChange('reset', null)}
                    className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                    title="Đặt lại toàn bộ thông số"
                >
                    <RotateCcw size={14} />
                </button>
            </div>

            <div className="p-4 space-y-5 flex-1">
                {/* 1. Dao Động Ký (Oscilloscope) */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <Activity size={12} className="text-cyan-400" /> Dao Động Ký (DAQ)
                        </span>
                        {data.breakdown && (
                            <span className="text-[9px] font-bold text-red-400 bg-red-500/20 px-2 py-0.5 rounded border border-red-500/40 animate-pulse flex items-center gap-1">
                                <Flame size={10} /> ĐÁNH THỦNG
                            </span>
                        )}
                    </div>
                    <OscilloscopeScreen daq={daq} />
                </div>

                {/* 2. Khóa Chuyển Mạch 3 Vị Trí */}
                <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Khóa Chuyển Mạch (3 Vị Trí)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/10">
                        {(['Nạp', 'Ngắt', 'Phóng'] as const).map((pos) => (
                            <button
                                key={pos}
                                onClick={() => onParamChange('switchPosition', pos)}
                                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                                    data.switchPosition === pos
                                        ? pos === 'Nạp'
                                            ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                                            : pos === 'Ngắt'
                                            ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/30'
                                            : 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30'
                                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {pos === 'Nạp' ? '⚡ Nạp' : pos === 'Ngắt' ? '⛔ Ngắt' : '💡 Phóng'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 3. Nguồn Điện (DC / AC) */}
                <div className="space-y-3 bg-white/3 p-3.5 rounded-xl border border-white/8">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                            <Radio size={14} className="text-amber-400" /> Nguồn Cấp Điện
                        </span>
                        <div className="flex bg-black/50 p-0.5 rounded-lg border border-white/10 text-[10px]">
                            <button
                                onClick={() => onParamChange('sourceMode', 'DC')}
                                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                                    data.sourceMode === 'DC' ? 'bg-amber-500 text-black' : 'text-slate-400'
                                }`}
                            >
                                DC
                            </button>
                            <button
                                onClick={() => onParamChange('sourceMode', 'AC')}
                                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                                    data.sourceMode === 'AC' ? 'bg-indigo-500 text-white' : 'text-slate-400'
                                }`}
                            >
                                AC
                            </button>
                        </div>
                    </div>

                    {data.sourceMode === 'DC' ? (
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Điện áp DC (V_in)</span>
                                <span className="font-mono text-amber-300 font-bold">{data.V_in} V</span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={300}
                                step={5}
                                value={data.V_in}
                                onChange={(e) => onParamChange('V_in', Number(e.target.value))}
                                className="w-full accent-amber-400 cursor-pointer h-1.5"
                            />
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-400">Biên độ AC (U_0)</span>
                                    <span className="font-mono text-indigo-300 font-bold">{data.acAmplitude} V</span>
                                </div>
                                <input
                                    type="range"
                                    min={10}
                                    max={250}
                                    step={5}
                                    value={data.acAmplitude}
                                    onChange={(e) => onParamChange('acAmplitude', Number(e.target.value))}
                                    className="w-full accent-indigo-400 cursor-pointer h-1.5"
                                />
                            </div>
                            <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-400">Tần số (f)</span>
                                    <span className="font-mono text-indigo-300 font-bold">{data.acFrequency} Hz</span>
                                </div>
                                <input
                                    type="range"
                                    min={0.2}
                                    max={5.0}
                                    step={0.1}
                                    value={data.acFrequency}
                                    onChange={(e) => onParamChange('acFrequency', Number(e.target.value))}
                                    className="w-full accent-indigo-400 cursor-pointer h-1.5"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* 4. Hình Học Tụ Điện (Khoảng cách d & Điện môi) */}
                <div className="space-y-3 bg-white/3 p-3.5 rounded-xl border border-white/8">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Cpu size={14} className="text-emerald-400" /> Cấu Trúc Bản Tụ
                    </span>

                    {/* Khoảng cách d */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Khoảng cách bản (d)</span>
                            <span className="font-mono text-emerald-300 font-bold">{data.d.toFixed(1)} mm</span>
                        </div>
                        <input
                            type="range"
                            min={1.5}
                            max={10.0}
                            step={0.1}
                            value={data.d}
                            onChange={(e) => onParamChange('d', Number(e.target.value))}
                            className="w-full accent-emerald-400 cursor-pointer h-1.5"
                        />
                    </div>

                    {/* Chất điện môi */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Hằng số điện môi (ε)</span>
                            <span className="font-mono text-cyan-300 font-bold">ε = {data.dielectric}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-[10px]">
                            {[
                                { label: 'Chân không', val: 1.0 },
                                { label: 'Thủy tinh', val: 7.0 },
                                { label: 'Gốm cao cấp', val: 80.0 },
                            ].map((item) => (
                                <button
                                    key={item.val}
                                    onClick={() => onParamChange('dielectric', item.val)}
                                    className={`py-1.5 rounded-lg font-bold border transition-all ${
                                        data.dielectric === item.val
                                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                                            : 'bg-black/30 text-slate-400 border-white/5 hover:border-white/20'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 5. Cấu Hình Mạch (Topology) */}
                <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Cấu Hình Mạch Ghép Tụ
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                        {(['Single', 'Parallel', 'Series'] as const).map((top) => (
                            <button
                                key={top}
                                onClick={() => onParamChange('topology', top)}
                                className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                                    data.topology === top
                                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-sm'
                                        : 'bg-black/30 text-slate-400 border-white/5 hover:border-white/20'
                                }`}
                            >
                                {top === 'Single' ? 'Tụ Đơn' : top === 'Parallel' ? 'Song Song' : 'Nối Tiếp'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

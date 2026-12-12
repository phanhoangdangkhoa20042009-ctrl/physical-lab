import React, { useRef, useEffect, useState } from 'react';

export const RotaryKnob = ({ value, min, max, onChange, label, unit }: any) => {
    const knobRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            const delta = -e.movementY; // Moving up increases value
            const range = max - min;
            let newValue = value + (delta / 100) * range;
            newValue = Math.max(min, Math.min(max, newValue));
            onChange(newValue);
        };
        const handleMouseUp = () => setIsDragging(false);

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, value, min, max, onChange]);

    const rotation = ((value - min) / (max - min)) * 270 - 135; // -135deg to +135deg

    return (
        <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold tracking-widest">{label}</span>
            <div 
                ref={knobRef}
                onMouseDown={() => setIsDragging(true)}
                className="w-12 h-12 rounded-full border-2 border-slate-700 bg-gradient-to-br from-slate-800 to-black shadow-[inset_0_2px_4px_rgba(255,255,255,0.1),_0_4px_8px_rgba(0,0,0,0.5)] cursor-pointer relative flex items-center justify-center group hover:border-slate-500 transition-colors"
            >
                <div 
                    className="w-full h-full absolute transition-transform"
                    style={{ transform: `rotate(${rotation}deg)` }}
                >
                    <div className="w-1.5 h-3 bg-cyan-400 absolute top-1 left-1/2 -translate-x-1/2 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)] group-hover:bg-cyan-300"></div>
                </div>
                {/* Center dot */}
                <div className="w-4 h-4 rounded-full bg-slate-900 border border-slate-700 shadow-inner"></div>
            </div>
            <span className="text-cyan-300 font-mono text-sm font-bold bg-black/40 px-2 py-0.5 rounded-md border border-white/5">
                {typeof value === 'number' && value < 10 ? value.toFixed(1) : Math.round(value)}{unit}
            </span>
        </div>
    );
};

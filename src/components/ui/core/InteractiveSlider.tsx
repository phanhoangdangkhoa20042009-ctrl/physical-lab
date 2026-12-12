import React from 'react';
import { motion } from 'framer-motion';

interface Props {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (val: number) => void;
    unit?: string;
    glowColor?: string;
    disabled?: boolean;
}

const InteractiveSlider: React.FC<Props> = ({ label, value, min, max, step, onChange, unit, glowColor = 'cyan', disabled = false }) => {
    // Basic tailwind color map for custom styles
    const colors: any = {
        cyan: '#22d3ee',
        orange: '#fb923c',
        emerald: '#34d399',
        purple: '#c084fc',
        blue: '#60a5fa'
    };
    
    const hexColor = colors[glowColor] || colors.cyan;

    return (
        <div className={`flex flex-col gap-2 my-3 w-full group ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-slate-200 transition-colors">
                <span>{label}</span>
                <span className="font-mono text-sm" style={{ color: hexColor }}>{value} <span className="text-[10px] text-slate-500">{unit}</span></span>
            </div>
            <div className="relative h-1.5 bg-slate-800/80 rounded-full flex items-center">
                <input 
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    className={`absolute w-full h-full opacity-0 z-10 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                />
                <div 
                    className="absolute h-full rounded-full transition-all duration-75"
                    style={{ 
                        width: `${((value - min) / (max - min)) * 100}%`,
                        backgroundColor: hexColor,
                        boxShadow: `0 0 10px ${hexColor}80`
                    }}
                ></div>
                <div 
                    className="absolute w-3 h-3 bg-white rounded-full transition-all duration-75 shadow-lg border-2 border-slate-900"
                    style={{ 
                        left: `calc(${((value - min) / (max - min)) * 100}% - 6px)`,
                        boxShadow: `0 0 10px ${hexColor}`
                    }}
                ></div>
            </div>
        </div>
    );
};

export default InteractiveSlider;

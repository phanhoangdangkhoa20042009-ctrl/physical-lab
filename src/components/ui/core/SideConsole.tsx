import React, { ReactNode } from 'react';
import InteractiveSlider from './InteractiveSlider';

export const SideConsole: React.FC<{children: ReactNode}> = ({ children }) => {
    return (
        <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4">
            {children}
        </div>
    );
};

export const ConsoleModule: React.FC<{title: string, children: ReactNode}> = ({ title, children }) => {
    return (
        <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none group-hover:bg-cyan-500/10 transition-colors duration-500"></div>
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 border-b border-white/5 pb-2 mb-1 drop-shadow-md relative z-10">{title}</h3>
            <div className="relative z-10 space-y-2">
                {children}
            </div>
        </div>
    );
};

export const ConsoleSlider = InteractiveSlider;

export const ConsoleButton: React.FC<{ onClick?: () => void; children: ReactNode; variant?: string; ariaLabel?: string }> = ({ onClick, children, variant = 'primary', ariaLabel }) => {
    const isPrimary = variant === 'primary';
    return (
        <button 
            aria-label={ariaLabel}
            onClick={onClick}
            className={`w-full py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-md active:scale-95
            ${isPrimary ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white'}`}
        >
            {children}
        </button>
    );
};

export const LEDScreen: React.FC<{label: string, value: string | number, unit?: string, color?: string}> = ({ label, value, unit, color = 'text-cyan-400' }) => {
    return (
        <div className="bg-black/60 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden group shadow-inner">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
            <span className="text-[9px] uppercase tracking-widest text-slate-500 mb-1 z-10">{label}</span>
            <div className={`font-mono text-xl font-black ${color} drop-shadow-[0_0_8px_currentColor] z-10 tracking-tight`}>
                {value} <span className="text-[10px] opacity-70 font-sans tracking-normal ml-1">{unit}</span>
            </div>
        </div>
    );
};

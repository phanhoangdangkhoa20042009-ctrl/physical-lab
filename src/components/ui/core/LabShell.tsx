import React, { ReactNode } from 'react';

interface LabShellProps {
    title: string;
    icon: ReactNode;
    onReset?: () => void;
    sidebar: ReactNode;
    children?: ReactNode;
    canvas?: ReactNode;
}

export const LabShell: React.FC<LabShellProps> = ({ title, icon, onReset, sidebar, children, canvas }) => {
    return (
        <div className="flex w-full h-full bg-[#0a0e10] overflow-hidden relative">
            {/* Main simulation area */}
            <div className="flex-1 relative overflow-hidden flex flex-col">
                {/* Simulation Canvas Container */}
                <div className="flex-1 w-full relative z-0">
                    {canvas || children}
                </div>

                {/* Overlaid Header */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-3 pointer-events-none">
                    <div className="p-2 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 shadow-lg text-cyan-400 flex items-center justify-center pointer-events-auto">
                        {icon}
                    </div>
                    <div className="bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 shadow-lg pointer-events-auto">
                        <h1 className="text-sm font-bold text-white uppercase tracking-wider drop-shadow-md">{title}</h1>
                    </div>
                </div>
                
                {onReset && (
                    <button 
                        onClick={onReset}
                        className="absolute top-4 right-4 z-10 bg-slate-900/80 hover:bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 shadow-lg text-xs font-bold text-slate-300 hover:text-white uppercase tracking-wider transition-colors flex items-center gap-2 pointer-events-auto"
                    >
                        <span className="text-cyan-400">🔄</span> Đặt lại
                    </button>
                )}
            </div>

            {/* Sidebar area */}
            <div className="w-full md:w-[340px] shrink-0 border-l border-white/10 bg-[#0e1416]/95 backdrop-blur-2xl relative z-20 shadow-2xl flex flex-col h-full overflow-hidden">
                {sidebar}
            </div>
        </div>
    );
};

export default LabShell;

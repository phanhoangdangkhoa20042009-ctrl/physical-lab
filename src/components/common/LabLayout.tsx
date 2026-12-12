import React, { useState } from 'react';
import { ChevronLeft, Menu } from 'lucide-react';

interface LabLayoutProps {
    title: string;
    sidebarContent: React.ReactNode;
    children: React.ReactNode;
    overlayContent?: React.ReactNode; // For control panels floating over 3D
}

export const LabLayout: React.FC<LabLayoutProps> = ({ title, sidebarContent, children, overlayContent }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    return (
        <div className="flex h-full w-full bg-[#050508] text-slate-200 overflow-hidden font-sans relative">
            {/* Sidebar */}
            <div
                className={`
                    absolute left-0 top-0 bottom-0 z-30 bg-[#0a0a0f]/95 border-r border-white/10 backdrop-blur-xl transition-all duration-300 ease-spring
                    flex flex-col shadow-2xl
                    ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-0 -translate-x-full opacity-0'}
                `}
            >
                <div className="p-6 border-b border-white/10 shrink-0 flex items-center justify-between">
                    <div>
                        <h2 className="font-display font-black text-white text-lg tracking-wider uppercase">Phòng Thí Nghiệm</h2>
                        <p className="text-xs text-slate-500 mt-1 truncate max-w-[200px]">{title}</p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-2">
                    {sidebarContent}
                </div>
            </div>

            {/* Toggle Button (Visible when sidebar is closed or open) */}
            <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`
                    absolute top-4 z-40 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 backdrop-blur text-white shadow-lg transition-all duration-300
                    ${isSidebarOpen ? 'left-80 ml-4' : 'left-4'}
                `}
            >
                {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
            </button>

            {/* Main Content (Simulation) */}
            <div className={`flex-1 relative h-full transition-all duration-300 ${isSidebarOpen ? 'ml-80' : 'ml-0'}`}>
                {children}

                {/* Floating Overlay Controls (if any) */}
                {overlayContent && (
                    <div className="absolute top-4 right-4 z-20 pointer-events-none">
                        <div className="pointer-events-auto">
                            {overlayContent}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

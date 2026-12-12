import React, { useState } from 'react';
import { LayoutDashboard, PenTool, Zap, BrainCircuit, BarChart2, Gamepad2, GraduationCap, Target, Bot, Map, Home } from 'lucide-react';

interface SidebarProps {
    view: 'dashboard' | 'graph' | 'write' | 'learn' | 'test' | 'match' | 'evaluation' | 'goals' | 'tutor' | 'roadmap';
    setView: (v: any) => void;
    onBackToHome?: () => void;
}

const SecondBrainSidebar: React.FC<SidebarProps> = ({ view, setView, onBackToHome }) => {
    const [isHovered, setIsHovered] = useState(false);

    const NavBtn = ({ id, icon: Icon, label }: { id: typeof view, icon: any, label: string }) => {
        const isActive = view === id;

        return (
            <button
                onClick={() => setView(id)}
                className={`relative flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group overflow-hidden w-full ${
                    isActive 
                        ? 'bg-[#C83000] text-white border-2 border-[#263D5B] shadow-[0_3px_0_#992400] font-bold' 
                        : 'text-[#263D5B] hover:bg-amber-100/60 font-semibold'
                }`}
                title={!isHovered ? label : undefined}
            >
                <div className={`shrink-0 z-10 transition-transform ${isActive ? 'scale-110 text-white' : 'group-hover:scale-110 text-[#263D5B]'}`}>
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`whitespace-nowrap font-bold text-xs sm:text-sm tracking-wide z-10 ${isHovered ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
                    {label}
                </span>
            </button>
        );
    };

    return (
        <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`h-full bg-white/95 backdrop-blur-md border-r-[2.5px] border-[#263D5B] shadow-[4px_0_0_#263D5B] flex flex-col py-6 px-2.5 gap-3 z-30 transition-all duration-300 ${
                isHovered ? 'w-60' : 'w-18'
            }`}
            style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
        >
            <div className={`mb-3 flex items-center justify-center transition-all ${isHovered ? 'px-2 justify-start gap-3' : ''}`}>
                <div className="w-10 h-10 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shrink-0 shadow-[0_3px_0_#263D5B]">
                    <BrainCircuit size={22} className="text-[#B45309]" />
                </div>
                <div className={`flex flex-col overflow-hidden transition-all ${isHovered ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden'}`}>
                    <span className="font-black text-[#263D5B] text-base leading-none whitespace-nowrap">Second Brain</span>
                    <span className="text-[9px] text-[#C83000] font-black uppercase tracking-wider whitespace-nowrap mt-1">Hệ Tri Thức 3D</span>
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto custom-scroll px-0.5">
                <NavBtn id="dashboard" icon={LayoutDashboard} label="Tổng Quan" />
                <NavBtn id="write" icon={PenTool} label="Soạn Thảo" />
                <NavBtn id="graph" icon={BrainCircuit} label="Mạng Tri Thức" />

                <div className="h-[2px] bg-[#263D5B]/15 my-2 mx-1"></div>
                <div className={`px-2 text-[10px] uppercase font-black text-slate-500 tracking-wider ${isHovered ? 'block' : 'hidden'}`}>
                    Luyện Tập
                </div>

                <NavBtn id="learn" icon={GraduationCap} label="Học Tập" />
                <NavBtn id="test" icon={Zap} label="Kiểm Tra" />
                <NavBtn id="match" icon={Gamepad2} label="Ghép Thẻ" />

                <div className="h-[2px] bg-[#263D5B]/15 my-2 mx-1"></div>
                <div className={`px-2 text-[10px] uppercase font-black text-slate-500 tracking-wider ${isHovered ? 'block' : 'hidden'}`}>
                    Phát Triển
                </div>

                <NavBtn id="goals" icon={Target} label="Mục Tiêu" />
                <NavBtn id="roadmap" icon={Map} label="Lộ Trình" />
                <NavBtn id="tutor" icon={Bot} label="Gia Sư AI" />
                <NavBtn id="evaluation" icon={BarChart2} label="Đánh Giá" />
            </div>

            {/* Back to Home Button */}
            <div className="pt-2 border-t-2 border-[#263D5B]/15 mt-auto">
                <button
                    onClick={onBackToHome}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group w-full text-[#263D5B] hover:bg-amber-100/70 font-bold border-2 border-transparent hover:border-[#263D5B]"
                    title="Quay lại Trang Chủ"
                >
                    <div className="shrink-0 z-10 transition-transform group-hover:scale-110 text-[#C83000]">
                        <Home size={20} strokeWidth={2.5} />
                    </div>
                    <span className={`whitespace-nowrap font-bold text-xs sm:text-sm tracking-wide z-10 text-[#C83000] ${isHovered ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
                        Về Trang Chủ
                    </span>
                </button>
            </div>
        </div>
    );
};

export default SecondBrainSidebar;

import React, { useState } from 'react';
import { 
    Rocket, Activity, Zap, Eye, CircleDot, 
    FlaskConical, Thermometer, Magnet, ZapOff, 
    Waves, MousePointerSquare, Cpu, ShieldAlert, Globe,
    ChevronLeft, ChevronRight, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

export interface AnimatedSidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    activeMode: string;
    onSelectMode: (mode: string) => void;
    onHoverMode: (mode: string) => void;
}

const MODULES = [
    { id: 'collision_pro', icon: ShieldAlert, label: 'Va Chạm Đàn Hồi Pro', tag: '3D', color: 'orange' },
    { id: 'projectile', icon: Rocket, label: 'Chuyển Động Ném Xiên', tag: '3D', color: 'rose' },
    { id: 'wave', icon: Activity, label: 'Sóng Cơ & Lan Truyền', tag: '2D', color: 'cyan' },
    { id: 'interference', icon: Waves, label: 'Giao Thoa Sóng Nước & Khe', tag: '3D', color: 'indigo' },
    { id: 'capacitor', icon: Zap, label: 'Tụ Điện & Mạch RC Pro', tag: '3D', color: 'emerald' },
    { id: 'circuit', icon: Cpu, label: 'Mạch Điện 2D (MNA)', tag: '2D', color: 'blue' },
    { id: 'static', icon: ZapOff, label: 'Tương Tác Điện Tích 3D', tag: '3D', color: 'purple' },
    { id: 'faraday', icon: Magnet, label: 'Cảm Ứng Từ & Faraday', tag: '3D', color: 'red' },
    { id: 'optics', icon: Eye, label: 'Quang Hình Học Tuyến Tính', tag: '3D', color: 'teal' },
    { id: 'pendulum', icon: CircleDot, label: 'Con Lắc Đôi Hỗn Loạn', tag: '2D', color: 'orange' },
    { id: 'lab', icon: FlaskConical, label: 'Dao Động Cơ Lò Xo & Dây', tag: '3D', color: 'rose' },
    { id: 'thermo', icon: Thermometer, label: 'Khí Lý Tưởng & Nhiệt Động', tag: '2D', color: 'cyan' },
    { id: 'astronomy', icon: Globe, label: 'Thiên Văn Hệ Mặt Trời', tag: '3D', color: 'indigo' },
    { id: 'builder', icon: MousePointerSquare, label: 'Sandbox Vật Lý Tự Do', tag: 'PRO', color: 'emerald' },
];

const colorGlowMap: Record<string, { active: string; badge: string }> = {
    orange: {
        active: 'from-orange-500/20 to-orange-950/40 text-orange-300 border-l-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.25)]',
        badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40'
    },
    rose: {
        active: 'from-rose-500/20 to-rose-950/40 text-rose-300 border-l-rose-400 shadow-[0_0_15px_rgba(251,113,133,0.25)]',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
    },
    cyan: {
        active: 'from-cyan-500/20 to-cyan-950/40 text-cyan-300 border-l-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.25)]',
        badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
    },
    indigo: {
        active: 'from-indigo-500/20 to-indigo-950/40 text-indigo-300 border-l-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.25)]',
        badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
    },
    emerald: {
        active: 'from-emerald-500/20 to-emerald-950/40 text-emerald-300 border-l-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.25)]',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    },
    blue: {
        active: 'from-blue-500/20 to-blue-950/40 text-blue-300 border-l-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.25)]',
        badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40'
    },
    purple: {
        active: 'from-purple-500/20 to-purple-950/40 text-purple-300 border-l-purple-400 shadow-[0_0_15px_rgba(192,132,252,0.25)]',
        badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
    },
    red: {
        active: 'from-red-500/20 to-red-950/40 text-red-300 border-l-red-400 shadow-[0_0_15px_rgba(248,113,113,0.25)]',
        badge: 'bg-red-500/20 text-red-300 border-red-500/40'
    },
    teal: {
        active: 'from-teal-500/20 to-teal-950/40 text-teal-300 border-l-teal-400 shadow-[0_0_15px_rgba(45,212,191,0.25)]',
        badge: 'bg-teal-500/20 text-teal-300 border-teal-500/40'
    },
};

export const AnimatedSidebar: React.FC<AnimatedSidebarProps> = ({
    isOpen,
    setIsOpen,
    activeMode,
    onSelectMode,
    onHoverMode
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const [hoveredMod, setHoveredMod] = useState<string | null>(null);

    const isExpanded = isOpen || isHovered;

    return (
        <MotionDiv 
            initial={{ width: 68 }}
            animate={{ width: isExpanded ? 280 : 68 }}
            transition={{ duration: 0.28, type: "spring", bounce: 0.1 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="h-full shrink-0 border-r-[2.5px] border-[#263D5B] bg-white/95 backdrop-blur-md flex flex-col z-30 relative shadow-[4px_0_0_#263D5B] text-[#263D5B]"
            style={{ 
                fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" 
            }}
        >
            {/* Header / Brand */}
            <div className="h-14 px-3 flex items-center justify-between border-b-2 border-[#263D5B]/15 shrink-0">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shrink-0 shadow-[0_2px_0_#263D5B]">
                        <Sparkles size={16} />
                    </div>
                    {isExpanded && (
                        <MotionDiv 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col min-w-0"
                        >
                            <span className="text-xs font-black tracking-wider text-[#263D5B] uppercase truncate">
                                THÍ NGHIỆM ẢO
                            </span>
                            <span className="text-[9px] font-mono text-[#C83000] font-bold tracking-wider">
                                14 PHÒNG LAB
                            </span>
                        </MotionDiv>
                    )}
                </div>

                {isExpanded && (
                    <button 
                        onClick={() => setIsOpen(!isOpen)}
                        className="p-1 rounded-lg hover:bg-amber-100 text-[#263D5B] transition-colors"
                        title={isOpen ? "Thu gọn cố định" : "Ghim mở rộng"}
                    >
                        {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                    </button>
                )}
            </div>

            {/* Modules List */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-1.5 custom-scrollbar">
                {MODULES.map((mod) => {
                    const isActive = activeMode === mod.id;
                    const isItemHovered = hoveredMod === mod.id;
                    const glowConfig = colorGlowMap[mod.color] || colorGlowMap.orange;
                    const Icon = mod.icon;

                    return (
                        <div key={mod.id} className="relative w-full">
                            <MotionButton
                                whileHover={{ x: isExpanded ? 3 : 0 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => onSelectMode(mod.id)}
                                onMouseEnter={() => {
                                    setHoveredMod(mod.id);
                                    onHoverMode(mod.id);
                                }}
                                onMouseLeave={() => setHoveredMod(null)}
                                className={`relative flex items-center rounded-xl transition-all duration-150 w-full text-left whitespace-nowrap overflow-hidden group
                                    ${isExpanded ? 'gap-3 px-3 py-2 h-10' : 'justify-center py-2 px-0 h-10'}
                                    ${isActive 
                                        ? 'bg-[#C83000] text-white border-2 border-[#263D5B] shadow-[0_3px_0_#992400] font-bold' 
                                        : 'text-[#263D5B] hover:bg-amber-100/70 font-semibold'
                                    }
                                `}
                            >
                                {/* Left active indicator bar for collapsed mode */}
                                {!isExpanded && isActive && (
                                    <div className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#C83000]" />
                                )}

                                {/* Hover Highlight Background */}
                                {isItemHovered && !isActive && (
                                    <MotionDiv 
                                        layoutId="sidebar-hover-highlight" 
                                        className="absolute inset-0 bg-amber-200/40 rounded-xl"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                                    />
                                )}

                                {/* Animated Icon */}
                                <MotionDiv
                                    animate={isItemHovered || isActive ? { scale: 1.15 } : { scale: 1 }}
                                    transition={{ duration: 0.2 }}
                                    className="shrink-0 relative z-10 flex items-center justify-center"
                                >
                                    <Icon 
                                        size={19} 
                                        className={isActive ? 'text-white' : 'text-[#263D5B] transition-colors'} 
                                    />
                                </MotionDiv>

                                <AnimatePresence>
                                    {isExpanded && (
                                        <MotionDiv 
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -8 }}
                                            className="flex-1 flex items-center justify-between min-w-0 z-10 gap-1.5"
                                        >
                                            <span className={`text-xs font-bold truncate leading-tight transition-colors ${isActive ? 'text-white' : 'text-[#263D5B]'}`}>
                                                {mod.label}
                                            </span>
                                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase shrink-0 ${isActive ? 'bg-white/20 text-white border-white/30' : 'bg-white text-[#263D5B] border-[#263D5B]/30'}`}>
                                                {mod.tag}
                                            </span>
                                        </MotionDiv>
                                    )}
                                </AnimatePresence>

                                {/* Active Dot indicator in expanded mode */}
                                {isExpanded && isActive && (
                                    <div className="w-2 h-2 rounded-full bg-white shrink-0 shadow-sm" />
                                )}
                            </MotionButton>

                            {/* Floating Tooltip when collapsed */}
                            {!isExpanded && isItemHovered && (
                                <div className="fixed left-20 z-50 px-3 py-1.5 bg-[#FAF7F0] border-2 border-[#263D5B] rounded-xl shadow-[4px_4px_0_#263D5B] pointer-events-none flex items-center gap-2 -translate-y-9 animate-in fade-in zoom-in-95 duration-150">
                                    <span className="text-xs font-black text-[#263D5B] whitespace-nowrap">
                                        {mod.label}
                                    </span>
                                    <span className="text-[8px] font-black px-1.5 py-0.5 rounded border border-[#263D5B]/30 bg-amber-100 text-[#C83000] uppercase">
                                        {mod.tag}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </MotionDiv>
    );
};
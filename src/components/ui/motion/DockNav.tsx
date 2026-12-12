import React from 'react';
import { motion } from 'framer-motion';
import { Home, History, BrainCircuit, FlaskConical, Sigma, Bot } from 'lucide-react';

interface DockNavProps {
    activePage: string;
    onNavigate: (page: string) => void;
}

const ITEMS = [
    { id: 'home', icon: Home, label: 'Trang chủ' },
    { id: 'history', icon: History, label: 'Lịch sử' },
    { id: 'simulations', icon: FlaskConical, label: 'Mô phỏng' },
    { id: 'second_brain', icon: BrainCircuit, label: 'Second Brain' },
    { id: 'formulas', icon: Sigma, label: 'Công thức' },
    { id: 'ai_chat', icon: Bot, label: 'AI Chat' }
];

const MotionDiv = motion.div as React.ComponentType<any>;

const DockNav: React.FC<DockNavProps> = ({ activePage, onNavigate }) => {
    // Ẩn hoàn toàn DockNav khi ở màn hình Second Brain hoặc Simulation Lab
    // để tránh đè lên các nút điều khiển, input soạn thảo và con trỏ tương tác.
    const isImmersive = activePage === 'simulations' || activePage === 'second_brain';
    if (isImmersive) return null;

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center pointer-events-none">
            <div className="flex items-center gap-2 p-2 rounded-full border-[2.5px] border-[#263D5B] bg-white/95 backdrop-blur-xl shadow-[0_6px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.2)] pointer-events-auto relative">
                {ITEMS.map((item) => {
                    const isActive = activePage === item.id;
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all group overflow-hidden ${
                                isActive 
                                    ? 'text-white' 
                                    : 'text-[#263D5B] hover:bg-amber-100/70'
                            }`}
                            aria-label={item.label}
                        >
                            {isActive && (
                                <MotionDiv
                                    layoutId="dock-indicator"
                                    className="absolute inset-0 bg-[#C83000] border-2 border-[#263D5B] rounded-full shadow-[0_3px_0_#992400]"
                                    initial={false}
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                                />
                            )}
                            <Icon 
                                size={isActive ? 22 : 20} 
                                className={`relative z-10 transition-transform ${
                                    isActive ? 'scale-110 text-white' : 'group-hover:scale-110 text-[#263D5B]'
                                }`} 
                            />
                            
                            {/* Tactile Tooltip */}
                            <div className="absolute -top-11 opacity-0 group-hover:opacity-100 transition-opacity bg-[#263D5B] text-white px-3 py-1 rounded-lg text-[11px] font-black tracking-wider uppercase border border-[#263D5B] shadow-[0_3px_0_#0F172A] whitespace-nowrap pointer-events-none font-mono">
                                {item.label}
                            </div>
                            
                            {/* Active dot indicator */}
                            {isActive && (
                                <div className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#FEF08A] z-10"></div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default DockNav;

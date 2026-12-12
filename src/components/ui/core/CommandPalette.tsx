import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MotionDiv = motion.div as any;
import { Search, Home, BookOpen, Brain, Activity, Calculator, MessageSquare, Terminal, X } from 'lucide-react';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (page: string) => void;
}

const COMMANDS = [
    { id: 'home', label: 'Trang Chủ', icon: Home, page: 'home', shortcut: 'H' },
    { id: 'history', label: 'Lịch Sử Vật Lý', icon: BookOpen, page: 'history', shortcut: 'L' },
    { id: 'second_brain', label: 'Bộ Não Thứ Hai', icon: Brain, page: 'second_brain', shortcut: 'B' },
    { id: 'simulations', label: 'Phòng Thí Nghiệm', icon: Activity, page: 'simulations', shortcut: 'P' },
    { id: 'formulas', label: 'Công Thức', icon: Calculator, page: 'formulas', shortcut: 'C' },
    { id: 'ai_chat', label: 'Trợ Lý AI', icon: MessageSquare, page: 'ai_chat', shortcut: 'A' },
    { id: 'stress_test', label: 'Stress Test System', icon: Terminal, page: 'stress_test', shortcut: 'T' },
];

export default function CommandPalette({ isOpen, onClose, onNavigate }: CommandPaletteProps) {
    const [search, setSearch] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const filteredCommands = COMMANDS.filter(cmd => 
        cmd.label.toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        if (isOpen) {
            setSearch('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [search]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredCommands[selectedIndex]) {
                handleExecute(filteredCommands[selectedIndex]);
            }
        } else if (e.key === 'Escape') {
            onClose();
        }
    };

    const handleExecute = (cmd: typeof COMMANDS[0]) => {
        onNavigate(cmd.page);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
                    <MotionDiv 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#263D5B]/40 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <MotionDiv
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="relative w-full max-w-2xl bg-[#FAF7F0] border-[2.5px] border-[#263D5B] rounded-[24px] shadow-[0_12px_0_#263D5B,0_20px_40px_rgba(38,61,91,0.2)] overflow-hidden"
                    >
                        <div className="flex items-center px-4 border-b-2 border-[#263D5B]/20 bg-white">
                            <Search className="text-[#C83000] w-5 h-5 mr-3 shrink-0" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Gõ lệnh hoặc tìm kiếm... (Ví dụ: Trang Chủ)"
                                className="flex-1 bg-transparent py-4 text-[#263D5B] font-bold outline-none placeholder:text-[#263D5B]/40 font-mono text-sm"
                            />
                            <button 
                                onClick={onClose}
                                className="p-1.5 rounded-lg text-[#263D5B]/60 hover:text-[#C83000] hover:bg-slate-100 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1 bg-[#FAF7F0]">
                            {filteredCommands.length === 0 ? (
                                <div className="p-8 text-center text-[#263D5B]/60 font-mono text-sm">
                                    Không tìm thấy lệnh nào phù hợp.
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {filteredCommands.map((cmd, idx) => {
                                        const isSelected = idx === selectedIndex;
                                        const Icon = cmd.icon;
                                        return (
                                            <button
                                                key={cmd.id}
                                                onClick={() => handleExecute(cmd)}
                                                onMouseEnter={() => setSelectedIndex(idx)}
                                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-mono
                                                    ${isSelected 
                                                        ? 'bg-amber-100 text-[#C83000] border-2 border-[#C83000] shadow-[0_3px_0_#C83000]' 
                                                        : 'text-[#263D5B] hover:bg-white/80 border-2 border-transparent'
                                                    }
                                                `}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Icon className={isSelected ? 'text-[#C83000]' : 'text-[#263D5B]'} size={18} />
                                                    <span className="font-bold text-sm">{cmd.label}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[11px] font-black text-[#263D5B] border border-[#263D5B]/30 rounded-md bg-white px-2 py-0.5 shadow-sm">
                                                        {cmd.shortcut}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        
                        <div className="px-4 py-3 text-xs text-[#263D5B]/70 border-t-2 border-[#263D5B]/15 flex items-center justify-between font-mono bg-white">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1 font-bold">Dùng <kbd className="bg-[#FAF7F0] rounded px-1.5 py-0.5 text-[#263D5B] border border-[#263D5B]/30 shadow-xs">↑</kbd> <kbd className="bg-[#FAF7F0] rounded px-1.5 py-0.5 text-[#263D5B] border border-[#263D5B]/30 shadow-xs">↓</kbd> để di chuyển</span>
                                <span className="flex items-center gap-1 font-bold">Dùng <kbd className="bg-[#FAF7F0] rounded px-1.5 py-0.5 text-[#263D5B] border border-[#263D5B]/30 shadow-xs">Enter</kbd> để chọn</span>
                            </div>
                        </div>
                    </MotionDiv>
                </div>
            )}
        </AnimatePresence>
    );
}

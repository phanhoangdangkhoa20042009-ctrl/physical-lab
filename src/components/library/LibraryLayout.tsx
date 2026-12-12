import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Sparkles } from 'lucide-react';

interface LibraryLayoutProps {
    children: React.ReactNode;
    title?: string;
    showBack?: boolean;
    onBack?: () => void;
    searchTerm?: string;
    onSearch?: (term: string) => void;
    backgroundOverlay?: React.ReactNode;
}

const MotionButton = motion.button as any;
const MotionH1 = motion.h1 as any;

const LibraryLayout: React.FC<LibraryLayoutProps> = ({
    children,
    title = "Thư Viện Vật Lý",
    showBack = false,
    onBack,
    searchTerm,
    onSearch,
    backgroundOverlay
}) => {
    return (
        <div 
            className="relative min-h-full w-full bg-[#FAF7F0] text-[#263D5B] overflow-hidden flex flex-col font-sans selection:bg-amber-300 selection:text-[#263D5B]"
            style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
        >
            {/* Background Dot Grid */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-15">
                <div 
                    className="absolute inset-0"
                    style={{
                        backgroundImage: 'radial-gradient(#263D5B 1px, transparent 1px)',
                        backgroundSize: '36px 36px'
                    }}
                />
                {backgroundOverlay}
            </div>

            {/* HEADER */}
            <header className="relative z-50 h-20 px-6 md:px-10 flex items-center justify-between border-b-[2.5px] border-[#263D5B] bg-white/95 backdrop-blur-md shadow-sm shrink-0">
                <div className="flex items-center gap-4 sm:gap-6">
                    <AnimatePresence>
                        {showBack && (
                            <MotionButton
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onClick={onBack}
                                className="btn-3d btn-3d-white p-2.5 rounded-xl"
                                aria-label="Quay lại"
                            >
                                <ArrowLeft className="w-5 h-5 text-[#263D5B]" />
                            </MotionButton>
                        )}
                    </AnimatePresence>

                    <MotionH1
                        layoutId="page-title"
                        className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-[#263D5B] flex items-center gap-2 sm:gap-3"
                    >
                        <Sparkles className="text-[#C83000] w-5 h-5 sm:w-6 sm:h-6" fill="#C83000" />
                        <span className="truncate">{title}</span>
                    </MotionH1>
                </div>

                <div className="flex items-center gap-4">
                    {/* Search Bar - only show if onSearch provided */}
                    {onSearch !== undefined && (
                        <div className="relative hidden md:block">
                            <div className="relative flex items-center bg-white border-2 border-[#263D5B] rounded-xl pl-3 pr-4 py-1.5 shadow-[0_3px_0_#263D5B] w-64 focus-within:w-80 transition-all">
                                <Search className="w-4 h-4 text-slate-500 mr-2" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiến thức, định luật..."
                                    value={searchTerm}
                                    onChange={(e) => onSearch(e.target.value)}
                                    className="bg-transparent border-none outline-none text-xs sm:text-sm text-[#263D5B] placeholder:text-slate-400 w-full font-bold"
                                />
                            </div>
                        </div>
                    )}

                    {/* User Avatar Badge */}
                    <div className="w-10 h-10 rounded-xl bg-amber-100 border-2 border-[#263D5B] shadow-[0_3px_0_#263D5B] flex items-center justify-center font-black text-xs text-[#263D5B]">
                        PL
                    </div>
                </div>
            </header>

            {/* MAIN SCROLLABLE CONTENT */}
            <main className="flex-1 relative z-10 overflow-y-auto custom-scroll p-4 sm:p-6 md:p-10 scroll-smooth">
                <div className="max-w-[1600px] mx-auto min-h-full pb-32">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default LibraryLayout;

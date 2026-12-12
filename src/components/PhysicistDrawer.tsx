import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SCIENTISTS_DATA } from '@/src/domain/constants';
import { X, ExternalLink, Award, BookOpen } from 'lucide-react';
import ImageWithFallback from './ui/core/ImageWithFallback';

interface PhysicistDrawerProps {
    scientistId: string | null;
    onClose: () => void;
}

const MotionDiv = motion.div as any;

const PhysicistDrawer: React.FC<PhysicistDrawerProps> = ({ scientistId, onClose }) => {
    const scientist = SCIENTISTS_DATA.find(s => s.id === scientistId);

    const wikiUrl = scientist?.wikiUrl || (scientist ? `https://vi.wikipedia.org/wiki/${encodeURIComponent(scientist.name)}` : '#');

    const content = (
        <AnimatePresence>
            {scientist && (
                <>
                    {/* Backdrop */}
                    <MotionDiv
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        style={{
                            position: 'fixed',
                            top: 0, left: 0, right: 0, bottom: 0,
                            backgroundColor: 'rgba(38, 61, 91, 0.4)',
                            backdropFilter: 'blur(4px)',
                            zIndex: 60
                        }}
                    />

                    {/* Drawer */}
                    <MotionDiv
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 22, stiffness: 260 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#FAF7F0] border-l-[2.5px] border-[#263D5B] z-[70] p-6 sm:p-8 shadow-[-8px_0_0_#263D5B] overflow-y-auto text-[#263D5B] custom-scroll"
                        style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
                    >
                        <button
                            onClick={onClose}
                            className="btn-3d btn-3d-white p-2.5 absolute top-5 right-5"
                            aria-label="Đóng"
                            title="Đóng"
                        >
                            <X size={18} className="text-[#263D5B]" />
                        </button>

                        <div className="mt-4 flex flex-col items-center text-center">
                            <div className="w-32 h-32 rounded-3xl overflow-hidden border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] mb-5 relative bg-white">
                                <ImageWithFallback
                                    src={scientist.image}
                                    alt={scientist.name}
                                    className="w-full h-full object-cover"
                                    fallbackSrc="/assets/placeholder_scientist.jpg"
                                />
                            </div>
                            <span className="badge-stamp text-[10px] mb-2">
                                NHÀ VẬT LÝ HỌC LỖI LẠC
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#263D5B] leading-tight">
                                {scientist.name}
                            </h2>
                            <span className="mt-1 text-[#C83000] font-mono font-bold text-sm">
                                {scientist.life}
                            </span>
                            <span className="mt-2 px-3 py-1 rounded-full bg-amber-100 text-[#B45309] text-xs font-bold uppercase tracking-wider border border-[#B45309]/30 font-mono">
                                {scientist.field}
                            </span>
                        </div>

                        <div className="mt-8 space-y-5">
                            <div className="bg-white p-5 rounded-2xl border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B]">
                                <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider mb-2.5 flex items-center gap-2 font-mono">
                                    <BookOpen size={16} className="text-[#C83000]" /> Tiểu sử & Di sản
                                </h3>
                                <p className="text-sm text-[#263D5B] leading-relaxed whitespace-pre-line text-justify font-medium">
                                    {scientist.desc || "Một trong những nhà vật lý vĩ đại nhất lịch sử."}
                                </p>
                            </div>

                            <a 
                                href={wikiUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="w-full btn-3d btn-3d-orange py-3.5 flex items-center justify-center gap-2 text-xs font-black tracking-wider uppercase"
                            >
                                <ExternalLink size={16} /> Tra Cứu Wikipedia Chi Tiết
                            </a>
                        </div>
                    </MotionDiv>
                </>
            )}
        </AnimatePresence>
    );

    return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

export default PhysicistDrawer;

import React from 'react';
import { createPortal } from 'react-dom';
import { TimelineEvent } from '@/src/domain/types';
import { User, ArrowRight, X, Calendar, BookOpen, Star, ExternalLink, Sparkles } from 'lucide-react';
import ImageWithFallback from './ui/core/ImageWithFallback';

// Memoized to prevent re-renders when other list items update
export const TimelineItem = React.memo(({
    event: e,
    index,
    isVisible,
    onSelect
}: {
    event: TimelineEvent;
    index: number;
    isVisible: boolean;
    onSelect: (e: TimelineEvent) => void
}) => {
    const isEven = index % 2 === 0;

    return (
        <div
            data-id={e.id}
            className={`timeline-item relative flex flex-col md:flex-row items-center gap-8 md:gap-16 transition-all duration-700 transform ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
            }`}
        >
            {/* Year Node */}
            <div className="absolute left-6 md:left-1/2 md:-translate-x-1/2 w-12 h-12 flex items-center justify-center z-20 mt-6 md:mt-0">
                <div className="w-5 h-5 bg-[#C83000] rounded-full border-2 border-[#263D5B] shadow-[0_2px_0_#263D5B] z-10"></div>
                <div className="absolute left-14 md:left-auto md:top-12 bg-white px-3.5 py-1 rounded-full border-2 border-[#263D5B] text-[#263D5B] font-mono font-black text-sm whitespace-nowrap shadow-[0_3px_0_#263D5B]">
                    {e.year}
                </div>
            </div>

            {/* Content Card */}
            <div className={`w-full md:w-1/2 pl-16 md:pl-0 flex ${isEven ? 'md:justify-end text-right' : 'md:order-2 md:justify-start text-left'}`}>
                <div
                    onClick={() => onSelect(e)}
                    className="group relative w-full max-w-xl cursor-pointer"
                >
                    <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] overflow-hidden shadow-[0_6px_0_#263D5B] group-hover:translate-y-[-3px] group-hover:shadow-[0_9px_0_#263D5B] transition-all text-[#263D5B]">

                        {/* Card Image */}
                        <div className="h-56 overflow-hidden relative border-b-2 border-[#263D5B]">
                            <ImageWithFallback
                                src={e.img}
                                alt={e.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                fallbackSrc="/assets/placeholder_event.jpg"
                            />
                            <div className={`absolute top-4 ${isEven ? 'left-4' : 'right-4'} z-20`}>
                                <span className="badge-stamp text-[10px] bg-white text-[#263D5B] shadow-sm">
                                    {e.category}
                                </span>
                            </div>
                        </div>

                        {/* Card Content */}
                        <div className="p-6">
                            <h3 className="text-xl sm:text-2xl font-black text-[#263D5B] mb-2 group-hover:text-[#C83000] transition-colors leading-tight">
                                {e.title}
                            </h3>
                            <div className={`flex items-center gap-2 text-xs text-[#4B6382] font-mono font-bold mb-3 ${isEven ? 'md:justify-end' : ''}`}>
                                <User size={14} className="text-[#C83000]" /> <span>{e.physicist}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-[#263D5B] leading-relaxed line-clamp-3 mb-4 font-medium opacity-90">
                                {e.shortDesc}
                            </p>
                            <div className={`flex items-center text-xs font-black text-[#C83000] uppercase tracking-wider gap-1 group-hover:gap-2 transition-all ${isEven ? 'md:flex-row-reverse' : ''}`}>
                                Khám phá chi tiết <ArrowRight size={14} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="hidden md:block w-1/2"></div>
        </div>
    );
});

export const DetailModal: React.FC<{
    event: TimelineEvent | null;
    onClose: () => void;
}> = ({ event: selected, onClose }) => {
    if (!selected) return null;

    const wikiUrl = selected.link || `https://vi.wikipedia.org/wiki/${encodeURIComponent(selected.physicist)}`;

    const modalContent = (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
            <div className="absolute inset-0 bg-[#263D5B]/60 backdrop-blur-sm animate-[fadeIn_0.2s]" onClick={onClose}></div>
            <div 
                className="relative w-full max-w-4xl max-h-[92vh] bg-[#FAF7F0] border-[2.5px] border-[#263D5B] rounded-[28px] overflow-hidden flex flex-col shadow-[0_12px_0_#263D5B] animate-[scaleIn_0.25s] text-[#263D5B] z-10"
                style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
            >
                {/* Close Button */}
                <button 
                    onClick={onClose} 
                    className="btn-3d btn-3d-white p-2.5 absolute top-5 right-5 z-50 rounded-xl" 
                    aria-label="Đóng" 
                    title="Đóng"
                >
                    <X size={20} className="text-[#263D5B]" />
                </button>

                <div className="flex-1 overflow-y-auto custom-scroll">
                    {/* Hero Image Header */}
                    <div className="relative h-64 sm:h-80 w-full shrink-0 border-b-[2.5px] border-[#263D5B] bg-slate-100">
                        <ImageWithFallback
                            src={selected.img}
                            alt={selected.title}
                            className="w-full h-full object-cover"
                            fallbackSrc="/assets/placeholder_event.jpg"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
                        <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8 z-20 text-white">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="badge-stamp text-[10px] bg-white text-[#263D5B]">
                                    {selected.category}
                                </span>
                                <div className="flex items-center gap-1.5 text-xs font-mono font-bold bg-white/20 backdrop-blur px-2.5 py-0.5 rounded-full border border-white/30">
                                    <Calendar size={13} /> {selected.year}
                                </div>
                            </div>
                            <h2 className="text-3xl sm:text-5xl font-black leading-tight drop-shadow-md">
                                {selected.title}
                            </h2>
                            <p className="text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2 mt-1">
                                <User size={16} /> {selected.physicist}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
                        {/* Main Content */}
                        <div className="lg:col-span-8 space-y-6">
                            <div className="bg-amber-50 p-5 rounded-2xl border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B]">
                                <p className="text-base sm:text-lg text-[#263D5B] font-bold italic leading-relaxed" style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
                                    "{selected.shortDesc}"
                                </p>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B]">
                                <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-[#263D5B]/15">
                                    <BookOpen size={18} className="text-[#C83000]" />
                                    <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider font-mono">
                                        Nội dung phát kiến lịch sử
                                    </h3>
                                </div>
                                <p className="text-[#263D5B] font-medium leading-relaxed whitespace-pre-line text-justify text-sm sm:text-base" style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
                                    {selected.fullDesc}
                                </p>
                            </div>
                        </div>

                        {/* Sidebar Info */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white rounded-2xl border-2 border-[#263D5B] p-5 shadow-[0_4px_0_#263D5B]">
                                <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider mb-4 flex items-center gap-2 border-b-2 border-[#263D5B]/15 pb-2 font-mono">
                                    <Star size={16} className="text-[#C83000]" /> Điểm nổi bật
                                </h3>
                                <ul className="space-y-3">
                                    {selected.highlights?.map((point, i) => (
                                        <li key={i} className="flex gap-2.5 items-start text-xs sm:text-sm font-bold text-[#263D5B]">
                                            <div className="w-5 h-5 rounded-full bg-amber-100 border border-[#263D5B] flex items-center justify-center shrink-0 mt-0.5 text-[#C83000]">
                                                ✓
                                            </div>
                                            <span className="leading-snug">{point}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-6 pt-4 border-t-2 border-[#263D5B]/15">
                                    <a 
                                        href={wikiUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="btn-3d btn-3d-orange w-full py-3 text-xs flex items-center justify-center gap-2 font-black uppercase tracking-wider"
                                    >
                                        <ExternalLink size={15} /> Tra Cứu Wikipedia
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

import React, { useState, useEffect, useRef } from 'react';
import { EVENTS_DATA, SCIENTISTS_DATA } from '@/src/domain/constants';
import { TimelineEvent } from '@/src/domain/types';
import { Search, X, BookOpen, Star, Sparkles } from 'lucide-react';
import { TimelineItem, DetailModal } from '@/src/components/HistoryParts';
import ImageWithFallback from '@/src/components/ui/core/ImageWithFallback';
import PhysicistDrawer from '@/src/components/PhysicistDrawer';

const CATEGORIES = ['Tất cả', 'Cơ học', 'Thiên văn', 'Điện từ', 'Quang học', 'Lượng tử', 'Hạt nhân'];

const HistoryView: React.FC = () => {
    const [selected, setSelected] = useState<TimelineEvent | null>(null);
    const [selectedScientistId, setSelectedScientistId] = useState<string | null>(null);
    const [filter, setFilter] = useState('');
    const [activeCategory, setActiveCategory] = useState('Tất cả');
    const [visibleItems, setVisibleItems] = useState<number[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    const filteredEvents = React.useMemo(() => {
        return (EVENTS_DATA || []).filter(e => {
            if (!e) return false;
            const matchesSearch = e.title.toLowerCase().includes(filter.toLowerCase()) ||
                e.physicist.toLowerCase().includes(filter.toLowerCase()) ||
                e.year.includes(filter);
            const matchesCat = activeCategory === 'Tất cả' || e.category === activeCategory;
            return matchesSearch && matchesCat;
        }).sort((a, b) => a.numericYear - b.numericYear);
    }, [filter, activeCategory]);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = Number(entry.target.getAttribute('data-id'));
                    setVisibleItems(prev => prev.includes(id) ? prev : [...prev, id]);
                }
            });
        }, { threshold: 0.1, root: containerRef.current });

        const elements = document.querySelectorAll('.timeline-item');
        elements.forEach(el => observer.observe(el));

        return () => observer.disconnect();
    }, [filteredEvents]);

    return (
        <div 
            ref={containerRef} 
            className="h-full w-full overflow-y-auto custom-scroll relative bg-[#FAF7F0] text-[#263D5B] scroll-smooth"
            style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
        >
            {/* Background Dot Grid */}
            <div className="fixed inset-0 pointer-events-none z-0 opacity-15">
                <div 
                    className="absolute inset-0"
                    style={{
                        backgroundImage: 'radial-gradient(#263D5B 1px, transparent 1px)',
                        backgroundSize: '36px 36px'
                    }}
                />
            </div>

            {/* Header */}
            <section className="relative z-10 pt-16 pb-10 px-4 sm:px-6 text-center">
                <div className="max-w-5xl mx-auto flex flex-col items-center gap-6">
                    
                    {/* Badge Stamp */}
                    <div className="badge-stamp mb-1">
                        <Sparkles size={14} className="text-[#C83000]" />
                        <span>TIẾN TRÌNH PHÁT KIẾN KHOA HỌC THẾ GIỚI</span>
                    </div>

                    {/* Title */}
                    <div className="relative space-y-2">
                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-[#263D5B] uppercase tracking-tight">
                            Dòng Chảy{' '}
                            <span className="highlight-marker text-[#C83000]">
                                Lịch Sử
                            </span>
                        </h1>
                        <p className="text-sm sm:text-base font-bold text-slate-600 max-w-xl mx-auto">
                            Hành trình khám phá chân lý vật lý từ thời cổ đại đến kỷ nguyên lượng tử
                        </p>
                    </div>

                    {/* Search & Filter */}
                    <div className="w-full max-w-2xl mt-2 relative group z-20">
                        <div className="relative flex items-center bg-white rounded-2xl border-[2.5px] border-[#263D5B] shadow-[0_5px_0_#263D5B] transition-all">
                            <div className="pl-5 text-[#263D5B]"><Search size={22} /></div>
                            <input
                                type="text" 
                                value={filter} 
                                onChange={(e) => setFilter(e.target.value)}
                                placeholder="Tìm kiếm sự kiện, nhà khoa học, năm phát minh..." 
                                className="w-full bg-transparent border-none py-3.5 px-4 text-[#263D5B] font-bold focus:ring-0 placeholder:text-slate-400 text-sm sm:text-base outline-none"
                                aria-label="Tìm kiếm sự kiện"
                            />
                            {filter && (
                                <button 
                                    onClick={() => setFilter('')} 
                                    className="pr-5 text-slate-400 hover:text-[#C83000]" 
                                    aria-label="Xóa tìm kiếm"
                                >
                                    <X size={18} />
                                </button>
                            )}
                        </div>

                        {/* Category Pills */}
                        <div className="flex flex-wrap justify-center gap-2 mt-5">
                            {CATEGORIES.map(cat => (
                                <button 
                                    key={cat} 
                                    onClick={() => setActiveCategory(cat)}
                                    className={`btn-3d text-xs py-1.5 px-4 ${
                                        activeCategory === cat 
                                            ? 'btn-3d-orange' 
                                            : 'btn-3d-white'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Overview Logbook Card */}
                    <div className="max-w-4xl mx-auto bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 sm:p-8 text-left shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(38,61,91,0.08)] my-4">
                        <div className="flex items-center gap-3 mb-4 border-b-2 border-[#263D5B]/15 pb-3">
                            <BookOpen className="text-[#C83000]" size={22} />
                            <h3 className="text-base font-black uppercase tracking-wider text-[#263D5B]">
                                Tổng quan Lịch sử Vật lý
                            </h3>
                        </div>
                        <p className="text-slate-700 leading-relaxed text-justify text-sm sm:text-base font-medium whitespace-pre-line space-y-3">
                            Lịch sử vật lý là câu chuyện vĩ đại nhất về trí tò mò của nhân loại, kéo dài từ những quan sát thiên văn đầu tiên của người cổ đại đến các máy gia tốc hạt khổng lồ ngày nay. Nó bắt đầu khi các triết gia Hy Lạp như Aristotle và Archimedes cố gắng giải thích thế giới bằng lý trí thay vì thần thoại. Tiếp nối là Galileo Galilei và Isaac Newton, người đã thống nhất chuyển động của quả táo rơi và quỹ đạo mặt trăng bằng một định luật vạn vật hấp dẫn duy nhất.
                            <br /><br />
                            Thế kỷ 19 chứng kiến sự bùng nổ của Điện từ học với Faraday và Maxwell, mở đường cho kỷ nguyên ánh sáng và điện năng. Đầu thế kỷ 20, Thuyết Tương đối của Einstein và Cơ học Lượng tử của Planck, Bohr, Heisenberg đã tái định hình toàn bộ tư duy khoa học thế giới.
                        </p>
                    </div>
                </div>
            </section>

            {/* Main Content Grid */}
            <div className="relative z-10 px-4 sm:px-8 pb-36 max-w-[1500px] mx-auto min-h-screen">
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">

                    {/* Left Column: Timeline */}
                    <div className="xl:col-span-3">
                        <div className="relative">
                            <div className="absolute left-6 md:left-12 top-0 bottom-0 w-[3px] bg-[#263D5B]/30 rounded-full"></div>
                            <div className="space-y-12">
                                {filteredEvents.map((e, index) => (
                                    <TimelineItem 
                                        key={e.id} 
                                        event={e} 
                                        index={index} 
                                        isVisible={visibleItems.includes(e.id)} 
                                        onSelect={setSelected} 
                                    />
                                ))}
                                {filteredEvents.length === 0 && (
                                    <div className="text-center text-slate-500 text-lg font-bold py-20">
                                        Không tìm thấy sự kiện phù hợp.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Scientists Hall of Fame */}
                    <div className="xl:col-span-1">
                        <div className="sticky top-20 space-y-4">
                            <div className="flex items-center gap-2 mb-2 pb-2 border-b-2 border-[#263D5B]">
                                <Star className="text-[#F59E0B]" fill="#F59E0B" size={20} />
                                <h2 className="text-base font-black text-[#263D5B] uppercase tracking-wider">
                                    Huyền Thoại Vật Lý
                                </h2>
                            </div>

                            <div className="space-y-3 max-h-[75vh] overflow-y-auto custom-scroll pr-2">
                                {SCIENTISTS_DATA.map(s => (
                                    <div 
                                        key={s.id} 
                                        onClick={() => setSelectedScientistId(s.id)} 
                                        className="group bg-white rounded-2xl border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B] hover:-translate-y-1 hover:shadow-[0_6px_0_#263D5B] transition-all cursor-pointer p-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 border-[#263D5B] relative">
                                                <ImageWithFallback
                                                    src={s.image}
                                                    alt={s.name}
                                                    className="w-full h-full object-cover"
                                                    fallbackSrc="/assets/placeholder_scientist.jpg"
                                                />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-black text-[#263D5B] text-sm group-hover:text-[#C83000] transition-colors truncate">
                                                    {s.name}
                                                </h3>
                                                <p className="text-[11px] text-slate-500 font-mono font-bold">
                                                    {s.life}
                                                </p>
                                                <span className="text-[10px] bg-amber-100 text-[#B45309] border border-[#B45309]/30 font-bold px-2 py-0.5 rounded-full mt-1 inline-block">
                                                    {s.field}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Modal */}
            <DetailModal event={selected} onClose={() => setSelected(null)} />
            
            {/* Physicist Drawer */}
            <PhysicistDrawer scientistId={selectedScientistId} onClose={() => setSelectedScientistId(null)} />
        </div>
    );
};

export default HistoryView;

import React, { useState } from 'react';
import { Flashcard } from '@/src/domain/types';
import { generateFlashcards } from '@/src/core/services/geminiService';
import { RefreshCw, Plus, Play, BookOpen, Layers, CheckCircle2, ChevronRight, Award, Flame, RotateCcw } from 'lucide-react';

interface Props {
    cards: Flashcard[];
    setCards: (c: Flashcard[]) => void;
}

const SecondBrainFlashcards: React.FC<Props> = ({ cards, setCards }) => {
    const [topic, setTopic] = useState("");
    const [loading, setLoading] = useState(false);
    const [reviewMode, setReviewMode] = useState(false);
    const [activeFilter, setActiveFilter] = useState<string>('all');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);

    // Get cards due for review
    const dueCards = cards.filter(c => c.nextReview <= Date.now());

    // Unique topics
    const topics = Array.from(new Set(cards.map(c => c.topic || 'Vật Lý Tổng Hợp')));

    const filteredCards = activeFilter === 'all' 
        ? cards 
        : cards.filter(c => (c.topic || 'Vật Lý Tổng Hợp') === activeFilter);

    const handleCreate = async () => {
        if (!topic.trim()) return;
        setLoading(true);
        try {
            const newCardsRaw = await generateFlashcards(topic, 5);
            const newCards: Flashcard[] = newCardsRaw.map((c: any, i: number) => ({
                id: Date.now().toString() + i,
                noteId: 'gen_' + Date.now(),
                question: c.question || c.front,
                answer: c.answer || c.back,
                type: 'Basic',
                interval: 0,
                easeFactor: 2.5,
                nextReview: Date.now(),
                repetition: 0,
                streak: 0,
                status: 'new',
                topic: topic
            }));
            setCards([...cards, ...newCards]);
            setTopic("");
        } catch(e) { 
            console.error(e); 
        } finally { 
            setLoading(false); 
        }
    };

    const handleRate = (quality: number) => {
        const targetList = dueCards.length > 0 ? dueCards : filteredCards;
        const card = targetList[currentIndex];
        if (!card) return;

        let nextInterval, nextEase, nextRepetition;

        if (quality >= 3) {
            if (card.repetition === 0) nextInterval = 1;
            else if (card.repetition === 1) nextInterval = 6;
            else nextInterval = Math.round(card.interval * card.easeFactor);
            
            nextRepetition = card.repetition + 1;
            nextEase = card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
            if (nextEase < 1.3) nextEase = 1.3;
        } else {
            nextInterval = 1;
            nextRepetition = 0;
            nextEase = card.easeFactor;
        }

        const updated: Flashcard = {
            ...card,
            interval: nextInterval,
            easeFactor: nextEase,
            repetition: nextRepetition,
            nextReview: Date.now() + nextInterval * 24 * 60 * 60 * 1000,
            status: quality >= 4 ? 'mastered' : 'learning'
        };

        setCards(cards.map(c => c.id === card.id ? updated : c));
        setFlipped(false);

        if (currentIndex < targetList.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setReviewMode(false);
            setCurrentIndex(0);
        }
    };

    if (reviewMode) {
        const targetList = dueCards.length > 0 ? dueCards : filteredCards;
        const card = targetList[currentIndex];

        if (!card) {
            return (
                <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-8 flex flex-col items-center justify-center text-center">
                    <h2 className="text-2xl font-black mb-4">Bạn đã hoàn thành lượt ôn tập!</h2>
                    <button onClick={() => setReviewMode(false)} className="btn-3d btn-3d-orange py-2 px-6">
                        Quay lại danh sách thẻ
                    </button>
                </div>
            );
        }

        return (
            <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-8 flex flex-col items-center justify-center relative select-none">
                <div className="w-full max-w-2xl mb-4 flex justify-between items-center">
                    <button onClick={() => setReviewMode(false)} className="btn-3d btn-3d-white py-1.5 px-3 text-xs font-bold">
                        ← Thoát ôn tập
                    </button>
                    <span className="text-xs font-mono font-bold text-[#4B6382]">
                        Thẻ {currentIndex + 1} / {targetList.length}
                    </span>
                </div>

                <div className="w-full max-w-2xl aspect-[3/2] perspective-1000">
                    <div 
                        className={`relative w-full h-full duration-500 transform-style-3d cursor-pointer ${flipped ? 'rotate-y-180' : ''}`} 
                        onClick={() => setFlipped(!flipped)}
                    >
                        {/* Front */}
                        <div className="absolute inset-0 backface-hidden bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-8 sm:p-10 flex flex-col items-center justify-center text-center shadow-[0_8px_0_#263D5B]">
                            <span className="badge-stamp text-[10px] mb-3">
                                CÂU HỎI ({currentIndex + 1}/{targetList.length})
                            </span>
                            <p className="text-xl sm:text-2xl font-black text-[#263D5B] leading-relaxed">{card.question}</p>
                            <p className="mt-6 text-xs text-[#4B6382] font-semibold">Chạm hoặc click để lật mặt sau</p>
                        </div>
                        {/* Back */}
                        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-amber-50 border-[2.5px] border-[#263D5B] rounded-[28px] p-8 sm:p-10 flex flex-col items-center justify-center text-center shadow-[0_8px_0_#263D5B]">
                            <span className="badge-stamp text-[10px] text-emerald-800 bg-emerald-100 mb-3">
                                ĐÁP ÁN & GIẢI THÍCH
                            </span>
                            <p className="text-lg sm:text-xl font-bold text-[#263D5B] leading-relaxed">{card.answer}</p>
                        </div>
                    </div>
                </div>

                {flipped && (
                    <div className="flex flex-wrap gap-3 mt-6 justify-center">
                        <button onClick={() => handleRate(0)} className="btn-3d py-2.5 px-4 text-xs bg-rose-50 border-2 border-[#C83000] text-[#C83000] shadow-[0_3px_0_#C83000]">Quên (0)</button>
                        <button onClick={() => handleRate(3)} className="btn-3d py-2.5 px-4 text-xs bg-amber-50 border-2 border-amber-600 text-amber-800 shadow-[0_3px_0_#b45309]">Khó (3)</button>
                        <button onClick={() => handleRate(4)} className="btn-3d py-2.5 px-4 text-xs bg-emerald-50 border-2 border-emerald-600 text-emerald-800 shadow-[0_3px_0_#059669]">Tốt (4)</button>
                        <button onClick={() => handleRate(5)} className="btn-3d py-2.5 px-4 text-xs btn-3d-orange">Dễ (5)</button>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col space-y-6 pb-16 animate-[fadeIn_0.3s]">
            <div className="max-w-6xl mx-auto w-full">
                {/* Header Bar */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B]">
                            <Layers size={24} className="text-[#C83000]" />
                        </div>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#263D5B]">Hệ Thống Thẻ Ghi Nhớ Flashcard</h2>
                            <p className="text-xs sm:text-sm text-[#4B6382] font-medium">
                                Tổng cộng {cards.length} thẻ ôn thi vật lý 10, 11, 12 theo phương pháp lặp lại ngắt quãng (SM-2).
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <input 
                            value={topic} 
                            onChange={e => setTopic(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleCreate()}
                            placeholder="Tạo bộ thẻ AI mới (VD: Quang hình học)..."
                            className="bg-white border-2 border-[#263D5B] rounded-xl px-4 py-2 text-xs sm:text-sm text-[#263D5B] font-bold outline-none flex-1 sm:w-72 shadow-[0_2px_0_#263D5B]"
                        />
                        <button 
                            onClick={handleCreate} 
                            disabled={loading || !topic.trim()} 
                            className="btn-3d btn-3d-orange p-2.5 text-xs flex items-center justify-center"
                            title="Tạo bộ thẻ AI"
                        >
                            {loading ? <RefreshCw className="animate-spin" size={16} /> : <Plus size={16} />}
                        </button>
                    </div>
                </div>

                {/* Filter Topics */}
                <div className="flex flex-wrap gap-2 mb-6">
                    <button
                        onClick={() => setActiveFilter('all')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${
                            activeFilter === 'all'
                                ? 'bg-[#C83000] text-white border-[#263D5B] shadow-[0_2px_0_#992400]'
                                : 'bg-white text-[#263D5B] border-[#263D5B]/30 hover:border-[#263D5B]'
                        }`}
                    >
                        Tất cả ({cards.length})
                    </button>
                    {topics.map(t => (
                        <button
                            key={t}
                            onClick={() => setActiveFilter(t)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${
                                activeFilter === t
                                    ? 'bg-[#C83000] text-white border-[#263D5B] shadow-[0_2px_0_#992400]'
                                    : 'bg-white text-[#263D5B] border-[#263D5B]/30 hover:border-[#263D5B]'
                            }`}
                        >
                            {t} ({cards.filter(c => (c.topic || 'Vật Lý Tổng Hợp') === t).length})
                        </button>
                    ))}
                </div>

                {/* Grid Cards — YouPass inspired clean card style */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Due Review Hub Card */}
                    <div className="bg-white border-[2.5px] border-[#263D5B] p-6 rounded-[24px] shadow-[0_6px_0_#263D5B] flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-3">
                                <span className="badge-stamp text-[10px] bg-[#C83000] text-white">
                                    ĐẾN HẠN HÔM NAY
                                </span>
                                <div className="w-8 h-8 rounded-full bg-emerald-100 border-2 border-[#263D5B] flex items-center justify-center text-emerald-700 shadow-sm">
                                    <CheckCircle2 size={16} />
                                </div>
                            </div>
                            <h3 className="text-xl font-black text-[#263D5B] mb-1">Phiên Ôn Tập Ngắt Quãng</h3>
                            <p className="text-xs text-[#4B6382] font-semibold mb-4">
                                Lần ôn tập cuối: {new Date().toLocaleDateString('vi-VN')}
                            </p>
                            <div className="text-4xl font-mono font-black text-[#C83000] mb-1">
                                {dueCards.length} <span className="text-sm font-sans text-slate-500 font-bold">thẻ cần ôn</span>
                            </div>
                        </div>

                        <div className="flex gap-2.5 mt-4">
                            <button 
                                onClick={() => { setCurrentIndex(0); setFlipped(false); setReviewMode(true); }}
                                className="btn-3d btn-3d-white flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5 font-bold"
                            >
                                <RotateCcw size={14} /> Xem lại
                            </button>
                            <button 
                                onClick={() => { setCurrentIndex(0); setFlipped(false); setReviewMode(true); }}
                                className="btn-3d btn-3d-orange flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5 font-bold"
                            >
                                <Play size={14} /> Luyện tập
                            </button>
                        </div>
                    </div>

                    {/* Individual Flashcards */}
                    {filteredCards.map((c, idx) => {
                        const isMastered = c.status === 'mastered';
                        return (
                            <div 
                                key={c.id} 
                                className="bg-white border-[2.5px] border-[#263D5B] p-6 rounded-[24px] shadow-[0_5px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_8px_0_#263D5B] transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-[10px] font-black uppercase text-[#263D5B] bg-amber-100 border border-[#263D5B]/20 px-2.5 py-0.5 rounded-full font-mono">
                                            {c.topic || 'Vật Lý'}
                                        </span>
                                        <div className={`w-7 h-7 rounded-full border-2 border-[#263D5B] flex items-center justify-center text-xs shadow-sm ${
                                            isMastered ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
                                        }`}>
                                            {isMastered ? '✓' : idx + 1}
                                        </div>
                                    </div>
                                    <h4 className="font-black text-sm text-[#263D5B] mb-2 line-clamp-2 leading-snug">
                                        {c.question}
                                    </h4>
                                    <p className="text-xs text-[#4B6382] font-medium line-clamp-2 leading-relaxed mb-4">
                                        {c.answer}
                                    </p>
                                </div>

                                <div>
                                    <div className="text-[11px] font-mono font-bold text-slate-500 flex justify-between items-center mb-3 pt-3 border-t border-[#263D5B]/15">
                                        <span>Chu kỳ: {c.interval} ngày</span>
                                        <span className={isMastered ? 'text-emerald-700 font-black' : 'text-amber-700 font-bold'}>
                                            {isMastered ? '● Đã thành thạo' : '○ Đang học'}
                                        </span>
                                    </div>

                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => {
                                                const cardIdx = targetCardsIndex(c.id);
                                                setCurrentIndex(cardIdx >= 0 ? cardIdx : 0);
                                                setFlipped(true);
                                                setReviewMode(true);
                                            }}
                                            className="btn-3d btn-3d-white flex-1 py-2 text-xs flex items-center justify-center gap-1 font-bold"
                                        >
                                            Xem lại
                                        </button>
                                        <button 
                                            onClick={() => {
                                                const cardIdx = targetCardsIndex(c.id);
                                                setCurrentIndex(cardIdx >= 0 ? cardIdx : 0);
                                                setFlipped(false);
                                                setReviewMode(true);
                                            }}
                                            className="btn-3d btn-3d-orange flex-1 py-2 text-xs flex items-center justify-center gap-1 font-bold"
                                        >
                                            Luyện tập
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    function targetCardsIndex(cardId: string) {
        const targetList = dueCards.length > 0 ? dueCards : filteredCards;
        return targetList.findIndex(c => c.id === cardId);
    }
};

export default SecondBrainFlashcards;

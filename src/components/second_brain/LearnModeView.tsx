import React, { useState, useRef } from 'react';
import MathRenderer from '../ui/core/MathRenderer';
import { Flashcard, Note } from '@/src/domain/types';
import { Check, X, Brain, ChevronRight, BookOpen, Sparkles, HelpCircle, Calendar, Play, RotateCcw } from 'lucide-react';
import { calculateSRS } from '@/src/core/utils/srsLogic';
import GenerativeArtPattern from '../ui/vfx-physics/GenerativeArtPattern';

interface LearnModeProps {
    flashcards: Flashcard[];
    notes: Note[];
    updateFlashcard: (card: Flashcard) => void;
    onAddXP: (amount: number) => void;
}

const LearnModeView: React.FC<LearnModeProps> = ({ flashcards, notes, updateFlashcard, onAddXP }) => {
    // Session State
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
    const [sessionQueue, setSessionQueue] = useState<Flashcard[]>([]);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState<boolean>(false);

    const [sessionStats, setSessionStats] = useState({ correct: 0, incorrect: 0, mastered: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    // Get unique notes from flashcards to populate selector
    const availableNotes = Array.from(new Set(flashcards.map(f => f.noteId))) as string[];

    const startSession = (noteId: string | 'all') => {
        let candidates = flashcards;

        if (noteId !== 'all') {
            candidates = flashcards.filter(f => f.noteId === noteId);
        }

        const now = Date.now();
        candidates = candidates
            .filter(f => {
                if (f.status === 'mastered') return false;
                if (f.nextReview && f.nextReview > now) return false;
                return true;
            })
            .sort((a, b) => {
                const aDue = a.nextReview || 0;
                const bDue = b.nextReview || 0;
                if (aDue !== bDue) return aDue - bDue;
                return 0;
            })
            .slice(0, 20);

        if (candidates.length === 0) {
            const allAvailable = noteId === 'all' 
                ? [...flashcards].sort(() => 0.5 - Math.random()).slice(0, 20)
                : flashcards.filter(f => f.noteId === noteId);
            candidates = allAvailable.length > 0 ? allAvailable : flashcards.slice(0, 20);
        }

        setSessionQueue(candidates);
        setIsSessionActive(true);
        setCurrentCardIndex(0);
        setIsFlipped(false);
        setSessionStats({ correct: 0, incorrect: 0, mastered: 0 });
    };

    const handleEvaluation = (quality: number) => {
        const currentCard = sessionQueue[currentCardIndex];
        let nextQueue = [...sessionQueue];

        const srsResult = calculateSRS(currentCard, quality);
        const updatedCard = { ...currentCard, ...srsResult };

        if (quality >= 3) {
            setSessionStats(p => ({ ...p, correct: p.correct + 1 }));
            onAddXP(10);
            if (updatedCard.status === 'mastered' && currentCard.status !== 'mastered') {
                setSessionStats(p => ({ ...p, mastered: p.mastered + 1 }));
                onAddXP(50);
            }
        } else {
            setSessionStats(p => ({ ...p, incorrect: p.incorrect + 1 }));
            if (quality < 3) {
                nextQueue.push(currentCard);
            }
        }

        updateFlashcard(updatedCard);

        if (currentCardIndex < nextQueue.length - 1) {
            setSessionQueue(nextQueue);
            setCurrentCardIndex(p => p + 1);
            setIsFlipped(false);
        } else {
            setIsSessionActive(false);
            setSelectedNoteId(null);
        }
    };

    // --- SELECTION SCREEN (YouPass Reference Card Aesthetic) ---
    if (!isSessionActive) {
        return (
            <div className="flex flex-col w-full min-h-full bg-[#FAF7F0] p-6 md:p-8 animate-[fadeIn_0.3s] text-[#263D5B]">
                <div className="max-w-5xl mx-auto w-full">
                    <div className="flex flex-col gap-4 mb-8 pr-0 md:pr-64">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="badge-stamp text-[10px]">HỆ THỐNG GHI NHỚ THÔNG MINH</span>
                            </div>
                            <h2 className="text-3xl font-black text-[#263D5B] flex items-center gap-3">
                                <Brain className="text-[#C83000]" /> Chế Độ Học Tập & Flashcards
                            </h2>
                            <p className="text-slate-600 text-sm mt-1 font-medium">Ôn luyện ngắt quãng (Leitner & SM-2) để ghi nhớ bản chất công thức lâu dài.</p>
                        </div>

                        <div>
                            <button
                                onClick={() => startSession('all')}
                                className="btn-3d btn-3d-orange px-6 py-3 text-xs font-black uppercase tracking-wider inline-flex items-center gap-2"
                            >
                                <Play size={16} /> Luyện Tập Toàn Bộ ({flashcards.length} thẻ)
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {availableNotes.map((noteId, index) => {
                            const count = flashcards.filter(f => f.noteId === noteId).length;
                            const linkedNote = notes.find(n => n.id === noteId);
                            const displayTitle = linkedNote ? linkedNote.title : `Chuyên đề ${index + 1}`;
                            const todayStr = "15/11/2026";

                            return (
                                <div
                                    key={noteId}
                                    className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-5 shadow-[0_6px_0_#263D5B] hover:shadow-[0_9px_0_#263D5B] hover:translate-y-[-2px] transition-all flex flex-col justify-between text-[#263D5B]"
                                >
                                    <div>
                                        {/* Card Header: Topic Badge & Stamp */}
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <span className="badge-stamp text-[10px] bg-amber-100 text-[#B45309] border border-[#B45309]/30 font-bold px-2.5 py-0.5 rounded-full">
                                                CHUYÊN ĐỀ {index + 1}
                                            </span>
                                            <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-300">
                                                {count} thẻ
                                            </span>
                                        </div>

                                        {/* Main Title */}
                                        <h3 className="text-base font-black text-[#263D5B] leading-snug line-clamp-2 min-h-[2.8rem] mb-4">
                                            {displayTitle}
                                        </h3>

                                        {/* Last Review & Status Icon (YouPass Style) */}
                                        <div className="flex items-center justify-between border-t-2 border-[#263D5B]/10 pt-3 mb-4">
                                            <div>
                                                <p className="text-[11px] text-slate-500 font-medium">Lần ôn tập gần nhất</p>
                                                <p className="text-sm font-black font-mono text-[#263D5B]">{todayStr}</p>
                                            </div>
                                            <div className="w-9 h-9 rounded-full bg-[#16A34A] border-2 border-[#263D5B] flex items-center justify-center text-white shadow-[0_2px_0_#263D5B]">
                                                <Check size={18} strokeWidth={3} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons: [Xem lại] and [Làm bài] */}
                                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                                        <button
                                            onClick={() => startSession(noteId)}
                                            className="btn-3d btn-3d-white py-2 text-xs font-bold flex items-center justify-center gap-1.5"
                                        >
                                            <RotateCcw size={13} className="text-[#263D5B]" /> Xem lại
                                        </button>
                                        <button
                                            onClick={() => startSession(noteId)}
                                            className="btn-3d btn-3d-orange py-2 text-xs font-black flex items-center justify-center gap-1.5"
                                        >
                                            <Play size={13} /> Làm bài
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    const currentCard = sessionQueue[currentCardIndex];
    const progress = ((currentCardIndex) / sessionQueue.length) * 100;

    return (
        <div className="flex flex-col w-full min-h-full bg-[#FAF7F0] p-6 text-[#263D5B]" ref={containerRef}>
            {/* Header */}
            <div className="flex justify-between items-center mb-6 max-w-3xl mx-auto w-full">
                <button onClick={() => setIsSessionActive(false)} className="btn-3d btn-3d-white py-2 px-4 text-xs font-bold flex items-center gap-2">
                    <ChevronRight className="rotate-180" size={14} /> Thoát bài học
                </button>
                <div className="w-48 h-3 bg-white border-2 border-[#263D5B] rounded-full overflow-hidden shadow-[0_2px_0_#263D5B]">
                    <div className="h-full bg-gradient-to-r from-[#C83000] to-[#F59E0B] transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            {/* Card Area */}
            <div className="flex-1 flex flex-col items-center justify-center perspective-1000 relative my-4">
                <div
                    className="relative w-full max-w-3xl min-h-[380px] cursor-pointer transition-transform duration-500"
                    style={{
                        transformStyle: 'preserve-3d',
                        WebkitTransformStyle: 'preserve-3d',
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    }}
                    onClick={() => !isFlipped && setIsFlipped(true)}
                >

                    {/* Front */}
                    <div 
                        className="absolute inset-0 bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-8 md:p-12 flex flex-col items-center justify-center text-center shadow-[0_8px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.12)] text-[#263D5B]"
                        style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateY(0deg)',
                            WebkitTransform: 'rotateY(0deg)',
                        }}
                    >
                        <span className="badge-stamp text-xs mb-6">CÂU HỎI BÀI HỌC</span>
                        <div className="text-2xl md:text-3xl font-black text-[#263D5B] leading-relaxed max-w-xl">
                            <MathRenderer content={currentCard.question} />
                        </div>
                        <p className="mt-8 text-xs font-bold text-slate-400 font-mono animate-pulse">Nhấn vào thẻ để lật xem đáp án</p>
                    </div>

                    {/* Back */}
                    <div 
                        className="absolute inset-0 bg-amber-50 border-[2.5px] border-[#263D5B] rounded-[28px] p-8 md:p-12 flex flex-col items-center justify-center text-center shadow-[0_8px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.12)] text-[#263D5B]"
                        style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateY(180deg)',
                            WebkitTransform: 'rotateY(180deg)',
                        }}
                    >
                        <span className="badge-stamp text-xs mb-6">ĐÁP ÁN CHÍNH XÁC</span>
                        <div className="text-xl md:text-2xl text-[#263D5B] font-bold leading-relaxed max-w-xl">
                            {currentCard.type === 'Quiz' && currentCard.options
                                ? <>
                                    <div className="font-black text-[#C83000] mb-3 text-2xl">
                                        <MathRenderer content={currentCard.options[currentCard.correctIndex || 0]} />
                                    </div>
                                    <div className="text-sm font-medium border-t-2 border-[#263D5B]/15 pt-4 mt-4 text-slate-700">
                                        <MathRenderer content={currentCard.answer} />
                                    </div>
                                </>
                                : <MathRenderer content={currentCard.answer} />
                            }
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className={`h-24 flex items-center justify-center gap-4 transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'}`}>
                <button onClick={() => handleEvaluation(1)} className="btn-3d btn-3d-white px-5 py-3 flex flex-col items-center gap-1">
                    <X size={20} className="text-red-600" />
                    <span className="text-[10px] font-black text-red-600 uppercase font-mono">Quên (1)</span>
                </button>
                <button onClick={() => handleEvaluation(3)} className="btn-3d btn-3d-white px-5 py-3 flex flex-col items-center gap-1">
                    <HelpCircle size={20} className="text-[#F59E0B]" />
                    <span className="text-[10px] font-black text-[#F59E0B] uppercase font-mono">Khó (3)</span>
                </button>
                <div className="w-[2px] h-10 bg-[#263D5B]/20"></div>
                <button onClick={() => handleEvaluation(4)} className="btn-3d btn-3d-white px-5 py-3 flex flex-col items-center gap-1">
                    <Check size={20} className="text-emerald-600" />
                    <span className="text-[10px] font-black text-emerald-600 uppercase font-mono">Tốt (4)</span>
                </button>
                <button onClick={() => handleEvaluation(5)} className="btn-3d btn-3d-orange px-6 py-3 flex flex-col items-center gap-1">
                    <Sparkles size={20} className="text-white" />
                    <span className="text-[10px] font-black text-white uppercase font-mono">Dễ (5)</span>
                </button>
            </div>
        </div>
    );
};

export default LearnModeView;

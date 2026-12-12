import React, { useState, useEffect, useRef } from 'react';
import { FileText, CheckCircle2, CheckCircle, Repeat, ThumbsDown, ThumbsUp, Star } from 'lucide-react';
import { Flashcard } from '@/src/domain/types';

interface ReviewProps {
    flashcards: Flashcard[];
    onRate: (id: string, ease: number) => void;
}

const SecondBrainReview: React.FC<ReviewProps> = ({ flashcards, onRate }) => {
    const queue = flashcards.filter(f => f.nextReview < Date.now());
    const [isRevealed, setIsRevealed] = useState(false);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
    
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (containerRef.current && (window as any).MathJax) {
            requestAnimationFrame(() => {
                (window as any).MathJax.typesetPromise([containerRef.current]).catch(() => {
                    (window as any).MathJax?.typesetClear?.();
                });
            });
        }
    }, [queue.length, isRevealed, selectedOption]);

    if (flashcards.length === 0) {
        return (
            <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] flex flex-col items-center justify-center text-center p-8 space-y-4">
                <div className="w-20 h-20 bg-amber-100 border-2 border-[#263D5B] rounded-3xl flex items-center justify-center shadow-[0_4px_0_#263D5B]">
                    <FileText size={36} className="text-[#C83000]" />
                </div>
                <h2 className="text-2xl font-black text-[#263D5B]">Chưa có thẻ ghi nhớ</h2>
                <p className="text-xs text-[#4B6382] font-medium">Hãy tạo ghi chú mới để bắt đầu học tập.</p>
            </div>
        );
    }

    if (queue.length === 0) {
        return (
            <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] flex flex-col items-center justify-center text-center p-8 space-y-5 animate-[fadeIn_0.5s]">
                <div className="w-20 h-20 bg-emerald-100 border-2 border-[#263D5B] rounded-3xl flex items-center justify-center shadow-[0_4px_0_#263D5B]">
                    <CheckCircle size={40} className="text-emerald-700" />
                </div>
                <div>
                    <h2 className="text-3xl font-black text-[#263D5B] mb-1">Tuyệt Vời!</h2>
                    <p className="text-xs sm:text-sm text-[#4B6382] font-semibold">Bạn đã hoàn thành tất cả thẻ cần ôn tập hôm nay.</p>
                </div>
            </div>
        );
    }
    
    const card = queue[0];
    
    const handleNext = (quality: number) => { 
        onRate(card.id, quality); 
        setIsRevealed(false); 
        setSelectedOption(null);
        setSelectedBool(null);
    };

    const handleAnswerQuiz = (index: number) => {
        if (isRevealed) return;
        setSelectedOption(index);
        setIsRevealed(true);
    };

    const handleAnswerBool = (val: boolean) => {
        if (isRevealed) return;
        setSelectedBool(val);
        setIsRevealed(true);
    };

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center pb-24" ref={containerRef}>
            <div className="w-full max-w-2xl flex justify-between text-xs text-[#4B6382] font-mono font-bold mb-6 uppercase tracking-wider">
                <span>Còn lại: {queue.length}</span>
                <span className="px-2 py-0.5 bg-amber-100 border border-[#263D5B]/30 rounded text-[#263D5B]">{card.type} CARD</span>
                <span>Streak: {card.streak}</span>
            </div>
            
            <div className="relative w-full max-w-3xl min-h-[360px] bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-10 flex flex-col items-center justify-center text-center shadow-[0_8px_0_#263D5B] transition-all">
                <span className="text-xs font-black text-[#C83000] uppercase tracking-widest mb-4 block">Câu Hỏi</span>
                <h3 className="text-xl sm:text-2xl font-black text-[#263D5B] leading-relaxed mb-6">{card.question}</h3>
                
                {!isRevealed && card.type === 'Basic' && (
                    <button 
                        onClick={() => setIsRevealed(true)} 
                        className="btn-3d btn-3d-primary py-2.5 px-6 text-xs mt-4"
                    >
                        Hiện Đáp Án
                    </button>
                )}
                
                {card.type === 'Quiz' && card.options && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full mt-2">
                        {card.options.map((opt, idx) => {
                            let style = "bg-white border-[#263D5B]/30 text-[#263D5B] hover:bg-amber-50";
                            if (isRevealed) {
                                if (idx === card.correctIndex) style = "bg-emerald-50 border-emerald-600 text-emerald-800 font-bold";
                                else if (idx === selectedOption) style = "bg-rose-50 border-[#C83000] text-[#C83000]";
                                else style = "bg-slate-50 border-slate-200 text-slate-400 opacity-60";
                            }
                            return (
                                <button 
                                    key={idx} 
                                    onClick={() => handleAnswerQuiz(idx)} 
                                    disabled={isRevealed} 
                                    className={`p-4 rounded-xl border-2 text-left text-xs font-bold transition-all shadow-[0_2px_0_#263D5B] ${style}`}
                                >
                                    <span className="opacity-60 mr-2">{String.fromCharCode(65+idx)}.</span> {opt}
                                </button>
                            );
                        })}
                    </div>
                )}
                
                {card.type === 'TrueFalse' && (
                    <div className="flex gap-4 w-full max-w-md mt-4">
                        <button 
                            onClick={() => handleAnswerBool(true)} 
                            disabled={isRevealed} 
                            className={`flex-1 py-4 rounded-2xl font-black text-lg border-2 border-[#263D5B] transition-all ${
                                isRevealed 
                                    ? (card.correctValue ? 'bg-emerald-100 text-emerald-900' : (selectedBool ? 'bg-rose-100 text-[#C83000]' : 'bg-white text-slate-400'))
                                    : 'bg-white hover:bg-emerald-50 text-emerald-800 shadow-[0_3px_0_#263D5B]'
                            }`}
                        >
                            ĐÚNG
                        </button>
                        <button 
                            onClick={() => handleAnswerBool(false)} 
                            disabled={isRevealed} 
                            className={`flex-1 py-4 rounded-2xl font-black text-lg border-2 border-[#263D5B] transition-all ${
                                isRevealed 
                                    ? (!card.correctValue ? 'bg-emerald-100 text-emerald-900' : (!selectedBool ? 'bg-rose-100 text-[#C83000]' : 'bg-white text-slate-400'))
                                    : 'bg-white hover:bg-rose-50 text-[#C83000] shadow-[0_3px_0_#263D5B]'
                            }`}
                        >
                            SAI
                        </button>
                    </div>
                )}
                
                {isRevealed && (
                    <div className="mt-6 pt-6 border-t-[2px] border-[#263D5B]/15 w-full animate-[fadeIn_0.3s]">
                        <span className="text-xs font-black text-emerald-800 uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
                            <CheckCircle2 size={16}/> Giải Thích
                        </span>
                        <p className="text-sm text-[#263D5B] font-medium leading-relaxed">{card.answer}</p>
                    </div>
                )}
            </div>
            
            <div className={`mt-6 grid grid-cols-4 gap-3 w-full max-w-2xl transition-all duration-300 ${
                isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
            }`}>
                <button onClick={() => handleNext(1)} className="btn-3d py-2.5 bg-rose-50 border-2 border-[#C83000] text-[#C83000] flex flex-col items-center gap-1 shadow-[0_3px_0_#C83000]">
                    <Repeat size={16}/>
                    <span className="text-[10px] font-black uppercase">Học lại</span>
                </button>
                <button onClick={() => handleNext(2)} className="btn-3d py-2.5 bg-amber-50 border-2 border-amber-600 text-amber-800 flex flex-col items-center gap-1 shadow-[0_3px_0_#b45309]">
                    <ThumbsDown size={16}/>
                    <span className="text-[10px] font-black uppercase">Khó</span>
                </button>
                <button onClick={() => handleNext(3)} className="btn-3d py-2.5 bg-sky-50 border-2 border-sky-600 text-sky-800 flex flex-col items-center gap-1 shadow-[0_3px_0_#0284c7]">
                    <ThumbsUp size={16}/>
                    <span className="text-[10px] font-black uppercase">Được</span>
                </button>
                <button onClick={() => handleNext(4)} className="btn-3d py-2.5 btn-3d-primary flex flex-col items-center gap-1">
                    <Star size={16}/>
                    <span className="text-[10px] font-black uppercase">Dễ</span>
                </button>
            </div>
        </div>
    );
};

export default SecondBrainReview;

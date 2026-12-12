import React, { useState, useEffect, useRef } from 'react';
import { Flashcard, Note } from '@/src/domain/types';
import { Zap, CheckCircle2, XCircle, FileQuestion, BookOpen, Award, ArrowLeft, RotateCcw } from 'lucide-react';
import MathRenderer from '../ui/core/MathRenderer';
import { useSecondBrainStore } from '@/src/modules/second-brain/store/useSecondBrainStore';

interface TestModeProps {
    flashcards: Flashcard[];
    notes?: Note[];
}

interface TestQuestion {
    id: string;
    cardId: string;
    question: string;
    type: 'multiple' | 'truefalse';
    options: string[];
    correctIndex: number;
    userAnswer?: number;
    isCorrect?: boolean;
    explanation: string;
}

const TestModeView: React.FC<TestModeProps> = ({ flashcards }) => {
    const storeNotes = useSecondBrainStore(state => state.notes);
    const addXP = useSecondBrainStore(state => state.addXP);
    const [status, setStatus] = useState<'select' | 'setup' | 'testing' | 'result'>('select');
    const [selectedNoteId, setSelectedNoteId] = useState<string | 'all'>('all');
    const [questionCount, setQuestionCount] = useState(10);
    const [questions, setQuestions] = useState<TestQuestion[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [score, setScore] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const availableNotes = Array.from(new Set(flashcards.map(f => f.noteId))) as string[];

    const getNoteTitle = (noteId: string) => {
        const found = storeNotes.find(n => n.id === noteId);
        if (found) return found.title;
        const titleMap: Record<string, string> = {
            mech_01: 'Cơ Học: Các Định Luật Newton',
            thermo_01: 'Nhiệt Học: Phương Trình Khí Lý Tưởng',
            elec_01: 'Điện Từ: Định Luật Coulomb & Tĩnh Điện',
            optics_01: 'Quang Học: Khúc Xạ & Sóng Ánh Sáng',
            nuclear_01: 'Hạt Nhân: Hệ Thức Năng Lượng Einstein'
        };
        return titleMap[noteId] || `Chuyên đề: ${noteId}`;
    };

    // MathJax re-render
    useEffect(() => {
        if (containerRef.current && (window as any).MathJax) {
            requestAnimationFrame(() => {
                (window as any).MathJax.typesetPromise([containerRef.current]).catch(() => { });
            });
        }
    }, [status, currentIdx]);

    const handleSelectNote = (id: string | 'all') => {
        setSelectedNoteId(id);
        setStatus('setup');
    };

    const generateTest = () => {
        let pool = flashcards;
        if (selectedNoteId !== 'all') {
            pool = flashcards.filter(f => f.noteId === selectedNoteId);
        }

        if (pool.length < 4) {
            alert("Cần ít nhất 4 thẻ trong bộ này để tạo bài kiểm tra.");
            return;
        }

        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        const finalCount = Math.min(questionCount, shuffled.length);
        const selected = shuffled.slice(0, finalCount);

        const generatedQuestions: TestQuestion[] = selected.map((card, index) => {
            const otherCards = pool.filter(c => c.id !== card.id);
            const distractors = otherCards
                .sort(() => 0.5 - Math.random())
                .slice(0, 3)
                .map(c => c.type === 'Quiz' && c.options ? c.options[c.correctIndex || 0] : c.answer)
                .filter(a => a !== card.answer);

            let options: string[];
            let correctIdx: number;

            if (card.type === 'Quiz' && card.options && card.options.length === 4) {
                options = card.options;
                correctIdx = card.correctIndex || 0;
            } else if (card.type === 'TrueFalse') {
                options = ["Đúng", "Sai"];
                correctIdx = card.correctValue ? 0 : 1;
            } else {
                const correct = card.answer;
                while (distractors.length < 3) distractors.push("Không có dữ liệu nhiễu phù hợp");
                options = [correct, ...distractors];
                options = options.sort(() => 0.5 - Math.random());
                correctIdx = options.indexOf(correct);
            }

            return {
                id: `q_${index}`,
                cardId: card.id,
                question: card.question,
                type: card.type === 'TrueFalse' ? 'truefalse' : 'multiple',
                options,
                correctIndex: correctIdx,
                explanation: (card as any).explanation || card.answer
            };
        });

        setQuestions(generatedQuestions);
        setCurrentIdx(0);
        setScore(0);
        setStatus('testing');
    };

    const handleAnswer = (optionIndex: number) => {
        const q = questions[currentIdx];
        const isCorrect = optionIndex === q.correctIndex;
        if (isCorrect) setScore(s => s + 1);

        const updated = [...questions];
        updated[currentIdx] = {
            ...q,
            userAnswer: optionIndex,
            isCorrect
        };
        setQuestions(updated);

        setTimeout(() => {
            if (currentIdx < questions.length - 1) {
                setCurrentIdx(i => i + 1);
            } else {
                // Done test - Award XP
                const finalScore = isCorrect ? score + 1 : score;
                const earnedXP = finalScore * 15;
                if (earnedXP > 0) addXP(earnedXP);
                setStatus('result');
            }
        }, 300);
    };

    if (status === 'select') {
        return (
            <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col space-y-6 pb-24 animate-[fadeIn_0.3s]">
                <div className="max-w-4xl mx-auto w-full">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B]">
                            <Zap size={22} className="text-[#C83000]" />
                        </div>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#263D5B]">Kiểm Tra Trắc Nghiệm</h2>
                            <p className="text-xs sm:text-sm text-[#4B6382] font-medium">Chọn chuyên đề bài học để ôn tập củng cố kiến thức.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        <button 
                            onClick={() => handleSelectNote('all')} 
                            className="bg-white border-[2.5px] border-[#263D5B] p-6 rounded-[24px] text-left shadow-[0_6px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_8px_0_#263D5B] transition-all group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="px-3 py-1 bg-[#C83000] text-white text-xs font-black uppercase rounded-lg border border-[#263D5B]">
                                    Tổng hợp
                                </span>
                                <span className="text-xs font-mono font-bold text-[#4B6382]">{flashcards.length} thẻ</span>
                            </div>
                            <h3 className="text-lg font-black text-[#263D5B] group-hover:text-[#C83000] transition-colors">
                                Kiểm tra toàn bộ kiến thức
                            </h3>
                            <p className="text-xs text-[#4B6382] mt-1 font-medium">Luyện tập ngẫu nhiên từ mọi thẻ trong Second Brain.</p>
                        </button>

                        {availableNotes.map(noteId => (
                            <button 
                                key={noteId} 
                                onClick={() => handleSelectNote(noteId)} 
                                className="bg-white border-[2.5px] border-[#263D5B] p-6 rounded-[24px] text-left shadow-[0_4px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#263D5B] transition-all group"
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-2">
                                        <BookOpen size={16} className="text-[#C83000]" />
                                        <span className="text-xs font-black text-[#263D5B] uppercase tracking-wide">Chuyên đề</span>
                                    </div>
                                    <span className="text-xs bg-amber-50 border border-[#263D5B]/20 px-2.5 py-0.5 rounded-full text-[#263D5B] font-mono font-bold">
                                        {flashcards.filter(f => f.noteId === noteId).length} thẻ
                                    </span>
                                </div>
                                <h3 className="text-base font-bold text-[#263D5B] group-hover:text-[#C83000] transition-colors line-clamp-1">
                                    {getNoteTitle(noteId)}
                                </h3>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'setup') {
        return (
            <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex items-center justify-center pb-24">
                <div className="bg-white border-[2.5px] border-[#263D5B] p-8 sm:p-10 rounded-[28px] shadow-[0_8px_0_#263D5B] max-w-lg w-full text-center">
                    <div className="w-16 h-16 bg-amber-100 border-2 border-[#263D5B] rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-[0_3px_0_#263D5B]">
                        <Zap size={32} className="text-[#C83000]" />
                    </div>
                    <h2 className="text-2xl font-black text-[#263D5B] mb-1">Cấu hình bài thi</h2>
                    <p className="text-xs text-[#4B6382] font-medium">{getNoteTitle(selectedNoteId)}</p>

                    <div className="space-y-3 mb-8 text-left mt-6">
                        <label className="block text-xs font-black text-[#263D5B] uppercase tracking-wider">Số lượng câu hỏi</label>
                        <div className="grid grid-cols-4 gap-2">
                            {[5, 10, 20, 50].map(n => (
                                <button 
                                    key={n} 
                                    onClick={() => setQuestionCount(n)} 
                                    className={`py-2.5 rounded-xl font-black text-sm border-2 border-[#263D5B] transition-all ${
                                        questionCount === n 
                                            ? 'bg-[#C83000] text-white shadow-[0_3px_0_#992400]' 
                                            : 'bg-white text-[#263D5B] hover:bg-amber-50 shadow-[0_2px_0_#263D5B]'
                                    }`}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button 
                            onClick={() => setStatus('select')} 
                            className="btn-3d btn-3d-white flex-1 py-3 text-sm flex items-center justify-center gap-1.5"
                        >
                            <ArrowLeft size={16} /> Quay lại
                        </button>
                        <button 
                            onClick={generateTest} 
                            className="btn-3d btn-3d-primary flex-[2] py-3 text-sm flex items-center justify-center gap-1.5"
                        >
                            Bắt đầu làm bài
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'result') {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col items-center pb-24">
                <div className="w-full max-w-4xl space-y-6">
                    <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-8 text-center shadow-[0_8px_0_#263D5B] relative overflow-hidden">
                        <div className="w-16 h-16 bg-amber-100 border-2 border-[#263D5B] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_3px_0_#263D5B]">
                            <Award size={36} className="text-[#C83000]" />
                        </div>
                        <h2 className="text-5xl font-black text-[#263D5B] mb-2 font-mono">{score}/{questions.length}</h2>
                        <p className="text-base text-[#4B6382] font-bold">
                            Tỷ lệ chính xác: <span className={percentage >= 80 ? 'text-emerald-600' : 'text-[#C83000]'}>{percentage}%</span>
                        </p>
                        <div className="w-full h-3 bg-amber-100 border border-[#263D5B] rounded-full overflow-hidden mt-4 max-w-md mx-auto">
                            <div className="h-full bg-[#C83000] rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                        </div>
                    </div>

                    <div className="space-y-4" ref={containerRef}>
                        <h3 className="text-lg font-black text-[#263D5B]">Chi tiết bài làm</h3>
                        {questions.map((q, i) => (
                            <div 
                                key={q.id} 
                                className={`p-6 rounded-[24px] border-[2px] border-[#263D5B] bg-white shadow-[0_4px_0_#263D5B]`}
                            >
                                <div className="flex gap-4">
                                    <div className={`w-8 h-8 rounded-xl border border-[#263D5B] flex items-center justify-center shrink-0 ${
                                        q.isCorrect ? 'bg-emerald-500 text-white' : 'bg-[#C83000] text-white'
                                    }`}>
                                        {q.isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-[#263D5B] font-bold text-base mb-3">
                                            Câu {i + 1}: <MathRenderer content={q.question} inline />
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                                            {q.options.map((opt, optIdx) => (
                                                <div 
                                                    key={optIdx} 
                                                    className={`p-3 rounded-xl text-xs font-semibold border-2 ${
                                                        optIdx === q.correctIndex
                                                            ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                                                            : optIdx === q.userAnswer
                                                                ? 'bg-rose-50 border-[#C83000] text-[#C83000]'
                                                                : 'bg-white border-slate-200 text-slate-500'
                                                    }`}
                                                >
                                                    <span className="font-bold mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                                                    <MathRenderer content={opt} inline />
                                                </div>
                                            ))}
                                        </div>
                                        {q.explanation && (
                                            <div className="p-3 bg-amber-50 rounded-xl border border-[#263D5B]/20 text-xs text-[#263D5B]">
                                                <span className="font-black text-[#C83000] mr-2">Giải thích:</span>
                                                <MathRenderer content={q.explanation} inline />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-center gap-4 pt-4">
                        <button 
                            onClick={() => setStatus('select')} 
                            className="btn-3d btn-3d-primary py-3 px-8 text-sm flex items-center gap-2"
                        >
                            <RotateCcw size={16} /> Quay lại danh sách
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const currentQ = questions[currentIdx];
    if (!currentQ) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-[#FAF7F0] text-[#263D5B] font-bold">
                Đang xử lý kết quả...
            </div>
        );
    }
    const progress = ((currentIdx + 1) / questions.length) * 100;

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col pb-24" ref={containerRef}>
            <div className="flex justify-between items-center mb-6 max-w-4xl mx-auto w-full">
                <div className="flex items-center gap-3">
                    <FileQuestion className="text-[#C83000]" size={24} />
                    <span className="text-[#263D5B] font-black font-mono">Câu {currentIdx + 1}/{questions.length}</span>
                </div>
                <div className="w-48 h-3 bg-white border border-[#263D5B] rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-[#C83000] rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-start max-w-4xl mx-auto w-full animate-[fadeIn_0.3s]">
                <div className="w-full bg-white border-[2.5px] border-[#263D5B] p-8 md:p-10 rounded-[28px] shadow-[0_6px_0_#263D5B] mb-6 min-h-[180px] flex items-center justify-center">
                    <h3 className="text-xl md:text-2xl font-black text-[#263D5B] text-center leading-relaxed">
                        <MathRenderer content={currentQ.question} />
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    {currentQ.options.map((opt, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleAnswer(idx)}
                            className="p-5 rounded-[20px] bg-white border-[2px] border-[#263D5B] text-[#263D5B] text-left shadow-[0_3px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_5px_0_#263D5B] hover:bg-amber-50 active:translate-y-[1px] transition-all group relative overflow-hidden"
                        >
                            <span className="font-mono text-base font-black text-[#C83000] mr-2">
                                {String.fromCharCode(65 + idx)}.
                            </span>
                            <span className="font-bold text-sm">
                                <MathRenderer content={opt} inline />
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TestModeView;

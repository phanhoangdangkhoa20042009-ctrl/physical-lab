import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Flashcard } from '@/src/domain/types';
import { Gamepad2, Timer, RotateCcw, Trophy, ArrowLeft, Brain, Zap, ChevronRight } from 'lucide-react';
import { shuffleArray } from '@/src/core/utils/helpers';
import { useSecondBrainStore } from '@/src/modules/second-brain/store/useSecondBrainStore';
import MathRenderer from '../ui/core/MathRenderer';

// --- 1. TYPE DEFINITIONS ---

interface MatchModeProps {
    flashcards: Flashcard[];
}

type TileStatus = 'hidden' | 'selected' | 'matched' | 'wrong';

interface Tile {
    id: string;
    content: string;
    pairId: string;
    type: 'Q' | 'A';
    status: TileStatus;
}

type GamePhase = 'select' | 'playing' | 'finished';

// --- 2. SUB-COMPONENTS ---

interface MatchTimerProps {
    isRunning: boolean;
    onFinish: (time: number) => void;
    penaltyTime: number;
}

const MatchTimer: React.FC<MatchTimerProps> = React.memo(({ isRunning, onFinish, penaltyTime }) => {
    const [displayTime, setDisplayTime] = useState("0.0");
    const startTimeRef = useRef<number>(0);
    const rafRef = useRef<number>(0);
    const elapsedRef = useRef<number>(0);

    const update = useCallback(() => {
        if (!startTimeRef.current) return;
        const now = performance.now();
        elapsedRef.current = (now - startTimeRef.current) / 1000;
        setDisplayTime(elapsedRef.current.toFixed(1));
        rafRef.current = requestAnimationFrame(update);
    }, []);

    useEffect(() => {
        if (isRunning) {
            startTimeRef.current = performance.now() - (elapsedRef.current * 1000);
            rafRef.current = requestAnimationFrame(update);
        } else {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            if (elapsedRef.current > 0) {
                onFinish(elapsedRef.current + penaltyTime);
            }
        }
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [isRunning, update, onFinish, penaltyTime]);

    const totalDisplay = (parseFloat(displayTime) + penaltyTime).toFixed(1);

    return (
        <div className={`
            flex items-center gap-2 px-5 py-2 rounded-2xl border-[2px] border-[#263D5B] font-mono text-xl font-black transition-all shadow-[0_3px_0_#263D5B] relative
            ${penaltyTime > 0 ? 'bg-rose-50 text-[#C83000]' : 'bg-amber-50 text-[#263D5B]'}
        `}>
            <Timer size={20} className={isRunning ? "animate-spin-slow text-[#C83000]" : "text-[#263D5B]"} />
            <span>{totalDisplay}s</span>
            {penaltyTime > 0 && (
                <span className="absolute -top-3 -right-3 bg-[#C83000] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow border border-[#263D5B]">
                    +{penaltyTime}s
                </span>
            )}
        </div>
    );
});

// --- 3. MAIN COMPONENT ---

const MatchModeView: React.FC<MatchModeProps> = ({ flashcards }) => {
    const addXP = useSecondBrainStore(state => state.addXP);
    const [gameState, setGameState] = useState<GamePhase>('select');
    const [tiles, setTiles] = useState<Tile[]>([]);
    
    const [selectedTiles, setSelectedTiles] = useState<Tile[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [finalTime, setFinalTime] = useState(0);
    const [penaltyTime, setPenaltyTime] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const mathJaxTimeoutRef = useRef<any>(null);

    const availableNotes = useMemo(() => {
        return Array.from(new Set(flashcards.map(f => f.noteId)));
    }, [flashcards]);

    useEffect(() => {
        if (gameState !== 'select') {
            if (mathJaxTimeoutRef.current) clearTimeout(mathJaxTimeoutRef.current);
            
            mathJaxTimeoutRef.current = setTimeout(() => {
                if ((window as any).MathJax && containerRef.current) {
                    (window as any).MathJax.typesetPromise([containerRef.current])
                        .catch((err: any) => console.warn('MathJax error:', err));
                }
            }, 150);
        }
        return () => {
            if (mathJaxTimeoutRef.current) clearTimeout(mathJaxTimeoutRef.current);
        };
    }, [gameState, tiles]);

    const startGame = useCallback((noteId: string | 'all') => {
        let pool = noteId === 'all' ? flashcards : flashcards.filter(f => f.noteId === noteId);

        if (pool.length < 3) {
            alert("Cần ít nhất 3 thẻ để bắt đầu trò chơi (để tạo lưới đủ lớn).");
            return;
        }

        const selectedCards = shuffleArray([...pool]).slice(0, 8);
        
        const newTiles: Tile[] = [];
        selectedCards.forEach(card => {
            newTiles.push({
                id: `${card.id}-Q`,
                content: card.question,
                pairId: card.id,
                type: 'Q',
                status: 'hidden'
            });
            newTiles.push({
                id: `${card.id}-A`,
                content: card.answer,
                pairId: card.id,
                type: 'A',
                status: 'hidden'
            });
        });

        setTiles(shuffleArray(newTiles));
        setGameState('playing');
        setSelectedTiles([]);
        setIsProcessing(false);
        setFinalTime(0);
        setPenaltyTime(0);
    }, [flashcards]);

    const handleTileClick = (clickedTile: Tile) => {
        if (isProcessing || gameState !== 'playing') return;
        if (clickedTile.status !== 'hidden') return; 

        const newTiles = tiles.map(t => t.id === clickedTile.id ? { ...t, status: 'selected' as const } : t);
        setTiles(newTiles);
        
        const currentSelection = [...selectedTiles, clickedTile];
        setSelectedTiles(currentSelection);

        if (currentSelection.length === 2) {
            setIsProcessing(true);
            const [first, second] = currentSelection;

            if (first.pairId === second.pairId) {
                setTimeout(() => {
                    setTiles(prev => {
                        const next = prev.map(t => 
                            (t.id === first.id || t.id === second.id) ? { ...t, status: 'matched' as const } : t
                        );
                        
                        const remaining = next.filter(t => t.status !== 'matched').length;
                        if (remaining === 0) {
                            addXP(50);
                            setGameState('finished');
                        }
                        return next;
                    });
                    setSelectedTiles([]);
                    setIsProcessing(false);
                }, 300);
            } else {
                setTiles(prev => prev.map(t => 
                    (t.id === first.id || t.id === second.id) ? { ...t, status: 'wrong' as const } : t
                ));
                setPenaltyTime(p => p + 2);

                setTimeout(() => {
                    setTiles(prev => prev.map(t => 
                        (t.id === first.id || t.id === second.id) ? { ...t, status: 'hidden' as const } : t
                    ));
                    setSelectedTiles([]);
                    setIsProcessing(false);
                }, 800);
            }
        }
    };

    const renderSelectScreen = () => (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col space-y-6 pb-24 animate-[fadeIn_0.3s]">
            <div className="max-w-6xl mx-auto w-full">
                <header className="mb-8 text-center sm:text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-[#263D5B] text-[#C83000] text-xs font-black uppercase tracking-wider mb-3">
                        <Zap size={14} className="animate-pulse" /> Minigame Phản Xạ
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-black text-[#263D5B] mb-2 tracking-tight">
                        Ghép Nối Thẻ Siêu Tốc
                    </h2>
                    <p className="text-[#4B6382] text-sm sm:text-base font-medium max-w-2xl">
                        Ghép nối câu hỏi và công thức/định nghĩa tương ứng nhanh nhất có thể để rèn luyện trí nhớ vật lý.
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Infinite Mode Card */}
                    <button 
                        onClick={() => startGame('all')}
                        className="group relative h-60 bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-8 text-left shadow-[0_6px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_8px_0_#263D5B] active:translate-y-[2px] transition-all overflow-hidden flex flex-col justify-between"
                    >
                        <div className="absolute top-[-10%] right-[-10%] p-6 opacity-10 text-[#263D5B]">
                            <Brain size={140} />
                        </div>
                        <div className="relative z-10 flex flex-col h-full justify-between">
                            <div>
                                <span className="inline-block px-3 py-1 bg-[#C83000] rounded-lg text-[10px] font-black text-white uppercase mb-3 border border-[#263D5B]">
                                    Tổng Hợp
                                </span>
                                <h3 className="text-2xl font-black text-[#263D5B] mb-1 leading-tight">Toàn Bộ Vũ Trụ</h3>
                                <p className="text-[#4B6382] text-xs font-medium">Trộn ngẫu nhiên {flashcards.length} thẻ từ toàn bộ bài học.</p>
                            </div>
                            <div className="flex items-center gap-2 text-[#C83000] font-black text-xs uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                                Bắt đầu <ChevronRight size={16} />
                            </div>
                        </div>
                    </button>

                    {/* Topic Cards */}
                    {availableNotes.map(noteId => {
                        const noteCards = flashcards.filter(f => f.noteId === noteId);
                        const storeNotes = useSecondBrainStore.getState().notes;
                        const linkedNote = storeNotes.find(n => n.id === noteId);
                        const displayTitle = linkedNote ? linkedNote.title : (
                            noteId === 'mech_01' ? 'Cơ Học: Các Định Luật Newton' :
                            noteId === 'thermo_01' ? 'Nhiệt Học: Khí Lý Tưởng' :
                            noteId === 'elec_01' ? 'Điện Từ: Tĩnh Điện & Cảm Ứng' :
                            noteId === 'optics_01' ? 'Quang Học: Khúc Xạ & Giao Thoa' :
                            noteId === 'nuclear_01' ? 'Hạt Nhân: Năng Lượng Einstein' :
                            `Chuyên đề ${noteId}`
                        );

                        return (
                            <button 
                                key={noteId}
                                onClick={() => startGame(noteId)}
                                className="group relative h-60 bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 text-left shadow-[0_4px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#263D5B] active:translate-y-[2px] transition-all overflow-hidden flex flex-col justify-between"
                            >
                                <div className="flex flex-col h-full justify-between relative z-10">
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#263D5B]">
                                                <Gamepad2 size={20} />
                                            </div>
                                            <span className="text-[11px] font-mono font-bold text-[#4B6382] bg-amber-50 px-2.5 py-1 rounded-lg border border-[#263D5B]/20">
                                                {noteCards.length} THẺ
                                            </span>
                                        </div>
                                        <h3 className="text-base font-black text-[#263D5B] group-hover:text-[#C83000] transition-colors line-clamp-2">
                                            {displayTitle}
                                        </h3>
                                        <p className="text-[#4B6382] text-xs mt-1.5 line-clamp-2 font-medium">
                                            Luyện tập phản xạ ghép cặp cho bài học này.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs font-black text-[#263D5B] uppercase tracking-wider group-hover:text-[#C83000] transition-colors">
                                        Bắt đầu <ChevronRight size={14} />
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    const renderPlayingScreen = () => (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col pb-24" ref={containerRef}>
            <div className="max-w-6xl mx-auto w-full flex flex-col flex-1">
                {/* HUD */}
                <header className="flex flex-row justify-between items-center mb-6 gap-4 bg-white border-[2.5px] border-[#263D5B] p-3.5 sm:p-4 rounded-[24px] shadow-[0_4px_0_#263D5B] relative z-20">
                    <button 
                        onClick={() => setGameState('select')} 
                        className="btn-3d btn-3d-white py-2 px-4 text-xs flex items-center gap-1.5"
                    >
                        <ArrowLeft size={16} /> Thoát
                    </button>
                    
                    <MatchTimer isRunning={true} penaltyTime={penaltyTime} onFinish={setFinalTime} />
                    
                    <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 border border-[#263D5B]/30 rounded-xl">
                        <span className="text-xs font-bold text-[#4B6382] uppercase">Tiến Độ:</span>
                        <span className="text-sm font-mono font-black text-[#C83000]">
                            {tiles.filter(t => t.status === 'matched').length / 2} / {tiles.length / 2}
                        </span>
                    </div>
                </header>

                {/* Grid */}
                <div className="flex-1 min-h-[350px]">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 h-full auto-rows-fr pb-4">
                        {tiles.map(tile => (
                            <button 
                                key={tile.id}
                                onClick={() => handleTileClick(tile)}
                                disabled={tile.status === 'matched' || tile.status === 'wrong'}
                                className={`
                                    relative w-full min-h-[100px] rounded-[22px] p-3 sm:p-4 flex items-center justify-center text-center select-none transition-all duration-200
                                    ${tile.status === 'hidden' 
                                        ? 'bg-white border-[2.5px] border-[#263D5B] text-[#263D5B] shadow-[0_4px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_6px_0_#263D5B] hover:bg-amber-50 active:translate-y-[1px] cursor-pointer' 
                                        : ''}
                                    ${tile.status === 'selected' 
                                        ? 'bg-[#C83000] border-[2.5px] border-[#263D5B] text-white shadow-[0_4px_0_#992400] scale-[0.98] z-10' 
                                        : ''}
                                    ${tile.status === 'matched' 
                                        ? 'bg-emerald-50 border-2 border-emerald-600 text-emerald-800 opacity-50 scale-95 pointer-events-none line-through' 
                                        : ''}
                                    ${tile.status === 'wrong' 
                                        ? 'bg-rose-100 border-[2.5px] border-[#C83000] text-[#C83000] animate-shake z-10' 
                                        : ''}
                                `}
                            >
                                <div className={`
                                    text-xs sm:text-sm font-bold leading-relaxed max-h-full overflow-hidden text-ellipsis
                                    ${tile.status === 'selected' ? 'text-white' : ''}
                                `}>
                                    <MathRenderer content={tile.content} inline />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            
            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    20%, 60% { transform: translateX(-6px); }
                    40%, 80% { transform: translateX(6px); }
                }
                .animate-shake { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; }
            `}</style>
        </div>
    );

    const renderFinishedScreen = () => (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex items-center justify-center pb-24 animate-[fadeIn_0.5s]">
            <div className="max-w-md w-full bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-8 text-center shadow-[0_8px_0_#263D5B] relative">
                <div className="w-20 h-20 bg-amber-100 border-2 border-[#263D5B] rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-[0_4px_0_#263D5B]">
                    <Trophy size={42} className="text-[#C83000]" />
                </div>

                <div className="inline-block px-4 py-1 rounded-full bg-emerald-100 border border-emerald-600 text-emerald-800 text-xs font-black uppercase mb-3">
                    Hoàn Thành Xuất Sắc
                </div>

                <h2 className="text-4xl sm:text-5xl font-mono font-black text-[#263D5B] tracking-tight mb-1">
                    {(finalTime - penaltyTime).toFixed(2)}<span className="text-xl text-[#4B6382] ml-1">s</span>
                </h2>
                <p className="text-xs text-[#4B6382] mb-6 font-bold">Thời gian hoàn thành thực tế (+50 XP)</p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-amber-50 border border-[#263D5B]/30 p-3.5 rounded-2xl">
                        <div className="text-[10px] text-[#4B6382] font-black uppercase mb-1">Tổng Thời Gian</div>
                        <div className="text-lg font-mono text-[#263D5B] font-black">{finalTime.toFixed(2)}s</div>
                    </div>
                    <div className="bg-rose-50 border border-[#C83000]/30 p-3.5 rounded-2xl">
                        <div className="text-[10px] text-[#C83000] font-black uppercase mb-1">Thời Gian Phạt</div>
                        <div className="text-lg font-mono text-[#C83000] font-black">+{penaltyTime}s</div>
                    </div>
                </div>

                <div className="flex gap-3 justify-center">
                    <button 
                        onClick={() => startGame('all')}
                        className="btn-3d btn-3d-primary flex-1 py-3 text-xs flex items-center justify-center gap-1.5"
                    >
                        <RotateCcw size={16}/> Chơi Lại
                    </button>
                    <button 
                        onClick={() => setGameState('select')}
                        className="btn-3d btn-3d-white flex-1 py-3 text-xs flex items-center justify-center gap-1.5"
                    >
                        <ArrowLeft size={16}/> Menu
                    </button>
                </div>
            </div>
        </div>
    );

    if (gameState === 'select') return renderSelectScreen();
    if (gameState === 'playing') return renderPlayingScreen();
    if (gameState === 'finished') return renderFinishedScreen();
    return null;
};

export default MatchModeView;

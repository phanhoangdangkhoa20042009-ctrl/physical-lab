import React, { useState, useEffect } from 'react';
import {
    Flame, Play, Pause, RefreshCw, CheckSquare, Plus, Sparkles, PieChart, Music, X,
    CheckCircle, Target, Calendar, Clock, CheckCircle2
} from 'lucide-react';
import { generatePhysicsResponse } from '@/src/core/services/geminiService';
import { Note, Flashcard, Formula } from '@/src/domain/types';
import { FORMULAS_DB } from '@/src/domain/constants';
import GamificationHUD from './second_brain/GamificationHUD';




import GlassCard from './ui/motion/GlassCard';
import Hero3D from './ui/3d-diegetic/Hero3D';
import ApiKeyModal from './ApiKeyModal'; // Added Import
import { Key } from 'lucide-react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy
} from '@dnd-kit/sortable';
import SortableWidget from './dnd/SortableWidget';



interface Props {
    notes: Note[];
    flashcards: Flashcard[];
    onNavigate?: (view: string) => void;
}

// --- LEGACY COMPONENTS (RESTORED) ---

const EpicHeader: React.FC<{ userParams: { name: string, level: number, xp: number } }> = ({ userParams }) => {
    return (
        <div className="relative overflow-hidden rounded-[24px] bg-white border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(38,61,91,0.08)] p-6 sm:p-10 mb-8 text-[#263D5B]">
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <span className="badge-stamp text-[10px]">
                            Level {userParams.level} Scholar
                        </span>
                        <div className="flex items-center gap-1 text-xs text-[#C83000] font-mono font-bold">
                            <Flame size={14} className="fill-[#C83000]" /> 12 ngày streak
                        </div>
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-black text-[#263D5B] mb-2 leading-tight">
                        Chào mừng trở lại, <span className="highlight-marker text-[#C83000]">{userParams.name}</span>
                    </h1>
                    <p className="text-slate-600 text-sm sm:text-base font-medium max-w-xl">
                        "Vũ trụ không chỉ kỳ lạ hơn chúng ta tưởng tượng, nó còn kỳ lạ hơn chúng ta có thể tưởng tượng."
                    </p>
                </div>

                <div className="flex gap-4 p-3 bg-amber-50 rounded-2xl border-2 border-[#263D5B] shadow-[0_3px_0_#263D5B]">
                    <div className="text-right">
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Kinh nghiệm</div>
                        <div className="text-xl font-mono font-black text-[#263D5B]">{userParams.xp.toLocaleString()} <span className="text-xs text-[#C83000]">XP</span></div>
                    </div>
                    <div className="w-[2px] h-10 bg-[#263D5B]/20"></div>
                    <div className="text-right">
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Mục tiêu ngày</div>
                        <div className="text-xl font-mono font-black text-emerald-700">85%</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DailyFact: React.FC = () => {
    const [fact, setFact] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchFact = async () => {
        setLoading(true);
        try {
            const prompt = "Hãy cho tôi một sự thật vật lý thú vị, ngắn gọn (dưới 50 từ) về vũ trụ hoặc lượng tử. Bằng tiếng Việt.";
            const response = await generatePhysicsResponse(prompt);
            setFact(response);
        } catch (e) {
            setFact("Ánh sáng từ Mặt Trời mất 8 phút 20 giây để đến Trái Đất.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFact(); }, []);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
            <div className="md:col-span-2 bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 relative overflow-hidden flex items-center shadow-[0_6px_0_#263D5B] text-[#263D5B]">
                <div className="flex-1 pr-12">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles size={16} className="text-[#C83000]" />
                        <h3 className="text-xs font-black uppercase tracking-wider text-[#263D5B] font-mono">Sự thật vật lý hôm nay</h3>
                    </div>
                    {loading ? (
                        <div className="animate-pulse h-12 bg-amber-50 rounded-xl w-3/4"></div>
                    ) : (
                        <p className="text-base md:text-lg text-[#263D5B] font-medium leading-relaxed italic">
                            "{fact}"
                        </p>
                    )}
                </div>
                <button onClick={fetchFact} className="btn-3d btn-3d-white p-2.5 absolute right-6 top-1/2 -translate-y-1/2" aria-label="Sự thật mới" title="Sự thật khác">
                    <RefreshCw size={18} className="text-[#263D5B]" />
                </button>
            </div>

            <div className="bg-amber-50 border-[2.5px] border-[#263D5B] rounded-[24px] p-6 flex flex-col justify-between shadow-[0_6px_0_#263D5B] text-[#263D5B] relative overflow-hidden">
                <div>
                    <h3 className="text-base font-black mb-1 font-mono text-[#263D5B]">Mục tiêu hôm nay</h3>
                    <p className="text-slate-600 text-xs font-medium">Hoàn thành để nhận điểm kinh nghiệm</p>
                </div>
                <div className="mt-4 space-y-2.5 z-10">
                    <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#263D5B]/20">
                        <CheckCircle2 size={16} className="text-emerald-600" />
                        <span className="text-xs font-bold text-slate-500 line-through">Ôn tập 10 thẻ</span>
                    </div>
                    <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#263D5B]/20">
                        <div className="w-4 h-4 rounded border-2 border-[#263D5B]"></div>
                        <span className="text-xs font-bold text-[#263D5B]">Giải 1 bài tập quang học</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- CONFIG & TYPES ---
type WidgetType = 'timer' | 'mastery' | 'fact' | 'countdown' | 'note' | 'formula' | 'music' | 'todo' | 'streak' | 'quest';

interface WidgetConfig {
    id: string;
    type: WidgetType;
    title: string;
    defaultSize: 'small' | 'medium' | 'large';
}

const ALL_WIDGETS: WidgetConfig[] = [
    { id: 'w_timer', type: 'timer', title: 'Đồng Hồ Tập Trung', defaultSize: 'large' },
    { id: 'w_streak', type: 'streak', title: 'Chuỗi Ngày', defaultSize: 'medium' },
    { id: 'w_mastery', type: 'mastery', title: 'Tiến Độ Ghi Nhớ', defaultSize: 'medium' },
    { id: 'w_quest', type: 'quest', title: 'Nhiệm Vụ Ngày', defaultSize: 'medium' },
    { id: 'w_countdown', type: 'countdown', title: 'Đếm Ngược Kỳ Thi', defaultSize: 'medium' },
    { id: 'w_formula', type: 'formula', title: 'Công Thức Ngẫu Nhiên', defaultSize: 'medium' },
    { id: 'w_todo', type: 'todo', title: 'Việc Cần Làm', defaultSize: 'medium' },
    { id: 'w_note', type: 'note', title: 'Ghi Chú Nhanh', defaultSize: 'small' },
];

// --- SUB COMPONENTS (WIDGETS) ---

const FocusTimer: React.FC = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        let interval: any;
        if (isRunning && timeLeft > 0) interval = setInterval(() => setTimeLeft(p => p - 1), 1000);
        else if (timeLeft === 0) setIsRunning(false);
        return () => clearInterval(interval);
    }, [isRunning, timeLeft]);

    const format = (s: number) => {
        const m = Math.floor(s / 60).toString().padStart(2, '0');
        const sec = (s % 60).toString().padStart(2, '0');
        return `${m}:${sec}`;
    };

    return (
        <GlassCard intensity="high" className="h-full px-6 py-8 relative flex flex-col items-center justify-center group">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border-2 border-[#263D5B]/10 pointer-events-none"></div>
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border-2 border-dashed border-[#C83000]/20 pointer-events-none ${isRunning ? 'animate-[spin_12s_linear_infinite]' : ''}`}></div>
            <div className="relative z-10 flex flex-col items-center">
                <div className="flex items-center gap-2 mb-6">
                    <span className={`w-2.5 h-2.5 rounded-full border border-[#263D5B] ${isRunning ? 'bg-[#C83000] animate-pulse' : 'bg-slate-400'}`}></span>
                    <span className="text-xs font-black tracking-widest text-[#263D5B] uppercase font-mono">Đồng Hồ Tập Trung</span>
                </div>
                <div className="text-6xl sm:text-7xl font-mono font-black text-[#263D5B] tracking-tight mb-8 tabular-nums select-none">
                    {format(timeLeft)}
                </div>
                <div className="flex gap-4 w-full max-w-[200px]">
                    <button onClick={() => setIsRunning(!isRunning)} className="flex-1 btn-3d btn-3d-orange py-2.5 px-6 flex items-center justify-center gap-2">
                        {isRunning ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <button onClick={() => { setIsRunning(false); setTimeLeft(25 * 60) }} className="btn-3d btn-3d-white p-2.5" title="Đặt lại đồng hồ">
                        <RefreshCw size={20} className="text-[#263D5B]" />
                    </button>
                </div>
            </div>
        </GlassCard>
    );
};

const MasteryChart: React.FC<{ flashcards: Flashcard[] }> = ({ flashcards }) => {
    const total = flashcards.length || 1;
    const mastered = flashcards.filter(f => f.status === 'mastered').length;
    const percent = Math.round((mastered / total) * 100);

    return (
        <GlassCard className="h-full p-6 relative flex flex-col justify-center">
            <div className="flex flex-col sm:flex-row gap-6 h-full items-center">
                <div className="flex-1 flex flex-col items-center justify-center">
                    <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider mb-4 font-mono">Tiến độ ghi nhớ</h3>
                    <div className="relative w-32 h-32">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5"></path>
                            <path className="text-[#C83000]" strokeDasharray={`${percent}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3.5"></path>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-black text-[#263D5B]">{percent}%</span>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tổng quan</span>
                        </div>
                    </div>
                </div>
                <div className="flex-1 w-full flex flex-col justify-center space-y-4">
                    <div>
                        <div className="flex justify-between text-xs mb-1 font-bold text-[#263D5B]">
                            <span>Toán học</span>
                            <span className="font-mono text-[#C83000]">8/10</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 border border-[#263D5B]/20 rounded-full overflow-hidden">
                            <div className="h-full bg-[#C83000] w-[80%] rounded-full"></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-xs mb-1 font-bold text-[#263D5B]">
                            <span>Vật lý</span>
                            <span className="font-mono text-[#263D5B]">4/10</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 border border-[#263D5B]/20 rounded-full overflow-hidden">
                            <div className="h-full bg-[#263D5B] w-[40%] rounded-full"></div>
                        </div>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
};

const CountdownWidget: React.FC = () => {
    const [targetDate, setTargetDate] = useState(() => localStorage.getItem('exam_date') || '2024-06-25');
    const daysLeft = Math.ceil((new Date(targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

    return (
        <GlassCard className="h-full p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-black text-[#C83000] uppercase tracking-wider font-mono">
                    <Clock size={16} className="text-[#C83000]" />
                    Đếm ngược kỳ thi
                </div>
                <input 
                    type="date" 
                    aria-label="Ngày thi" 
                    value={targetDate} 
                    onChange={e => { setTargetDate(e.target.value); localStorage.setItem('exam_date', e.target.value); }} 
                    className="bg-amber-50/80 text-[11px] font-bold text-[#263D5B] border border-[#263D5B]/30 rounded-lg px-2 py-0.5" 
                />
            </div>
            <div className="flex items-end gap-2 mt-4">
                <span className="text-5xl font-black text-[#C83000] tracking-tight">{daysLeft}</span>
                <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">ngày còn lại</span>
            </div>
            <div className="mt-4 relative h-2.5 bg-slate-100 border border-[#263D5B]/20 rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#C83000] to-[#F59E0B] w-[65%] rounded-full shadow-sm"></div>
            </div>
        </GlassCard>
    );
};

const StreakWidget: React.FC = () => {
    return (
        <GlassCard className="h-full p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider flex items-center gap-2 font-mono">
                    <Calendar size={16} className="text-[#C83000]" />
                    Chuỗi Ngày
                </h3>
                <span className="text-[10px] bg-amber-100 px-2.5 py-0.5 rounded-full text-[#B45309] font-mono font-bold tracking-wider border border-[#B45309]/30">NOV 2026</span>
            </div>
            <div className="text-center mb-6 relative">
                <div className="text-4xl font-black text-[#263D5B] font-mono tracking-tight">
                    12 Ngày
                </div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Liên tục học tập</p>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-2 font-bold font-mono">
                <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 flex-1">
                <div></div><div></div><div></div>
                <div className="aspect-square flex items-center justify-center text-slate-500 text-xs font-bold font-mono">1</div>
                <div className="aspect-square flex items-center justify-center text-slate-500 text-xs font-bold font-mono">2</div>
                <div className="aspect-square flex items-center justify-center text-white font-black text-xs font-mono rounded-full bg-[#C83000] shadow-[0_2px_0_#992400]">
                    3
                </div>
                <div className="aspect-square flex items-center justify-center text-white font-black text-xs font-mono rounded-full bg-[#C83000] shadow-[0_2px_0_#992400]">
                    4
                </div>
                <div className="aspect-square flex items-center justify-center text-white font-black text-xs font-mono rounded-full bg-[#263D5B] shadow-[0_2px_0_#1a293d]">
                    5
                </div>
                <div className="col-span-2 text-[10px] text-slate-400 font-bold flex items-center justify-center">...</div>
            </div>
        </GlassCard>
    );
};

const DailyQuestWidget: React.FC = () => {
    return (
        <GlassCard className="h-full p-6 relative flex flex-col justify-center">
            <h3 className="font-black text-base text-[#263D5B] mb-1 relative z-10 flex items-center gap-2 font-mono">
                <Sparkles size={16} className="text-[#F59E0B]" />
                Nhiệm vụ ngày
            </h3>
            <p className="text-xs text-slate-500 font-medium mb-5 relative z-10">Hoàn thành để nhận điểm kinh nghiệm</p>
            <div className="space-y-3 relative z-10">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50/70 border border-[#263D5B]/15">
                    <div className="w-5 h-5 rounded-md border-2 border-[#263D5B] flex items-center justify-center bg-white"></div>
                    <span className="text-xs font-bold text-[#263D5B]">Giải 1 bài tập quang học</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-[#263D5B]/10 opacity-70">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span className="text-xs font-bold text-slate-500 line-through">Ôn tập 10 thẻ</span>
                </div>
            </div>
        </GlassCard>
    );
};

const QuickNoteWidget: React.FC = () => {
    const [note, setNote] = useState(() => localStorage.getItem('quick_note') || '');

    return (
        <GlassCard className="h-full p-4 flex flex-col relative group">
            <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider mb-2 font-mono">Ghi chú nhanh</h3>
            <textarea
                className="flex-1 bg-amber-50/60 border border-[#263D5B]/20 rounded-xl p-3 resize-none focus:outline-none text-[#263D5B] font-medium text-xs leading-relaxed custom-scroll placeholder:text-slate-400"
                placeholder="Ghi chú nhanh ý tưởng, thắc mắc bài học..."
                value={note}
                onChange={e => { setNote(e.target.value); localStorage.setItem('quick_note', e.target.value); }}
                aria-label="Ghi chú nhanh"
            />
        </GlassCard>
    );
};

const RandomFormulaWidget: React.FC = () => {
    const [formula, setFormula] = useState<Formula>(FORMULAS_DB[0]);
    const formulaRef = React.useRef<HTMLDivElement>(null);

    const randomize = () => {
        const random = FORMULAS_DB[Math.floor(Math.random() * FORMULAS_DB.length)];
        setFormula(random);
    };

    useEffect(() => {
        if (formulaRef.current && (window as any).MathJax) {
            try {
                (window as any).MathJax.typesetClear([formulaRef.current]);
                (window as any).MathJax.typesetPromise([formulaRef.current]);
            } catch (e) {
                console.warn("MathJax error", e);
            }
        }
    }, [formula]);

    return (
        <div className="h-full bg-white border-[2.5px] border-[#263D5B] rounded-[24px] shadow-[0_6px_0_#263D5B] p-6 flex flex-col justify-center items-center text-center relative overflow-hidden group cursor-pointer" onClick={randomize}>
            <div className="mb-2 w-full flex justify-between items-center z-10">
                <span className="text-[11px] font-black tracking-widest text-[#C83000] uppercase font-mono">Công thức ngẫu nhiên</span>
                <button aria-label="Làm mới công thức" title="Làm mới công thức" onClick={(e) => { e.stopPropagation(); randomize(); }} className="text-[#263D5B] p-1.5 hover:bg-slate-100 rounded-lg transition-colors"><RefreshCw size={14} /></button>
            </div>
            <div ref={formulaRef} className="my-3 py-3 px-6 border-y-2 border-[#263D5B]/15 bg-amber-50/50 rounded-xl relative cursor-help w-full">
                <p className="font-serif italic text-2xl md:text-3xl text-[#263D5B] font-bold">
                    $$ {formula.eq} $$
                </p>
            </div>
            <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-1">{formula.name}</p>
        </div>
    );
};

const MiniMusicPlayer: React.FC = () => {
    const [playing, setPlaying] = useState(false);
    return (
        <GlassCard className="h-full p-6 flex flex-col items-center justify-center gap-4 relative overflow-hidden">
            <div className="flex items-center gap-4 z-10 w-full">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-[#263D5B] text-[#C83000] flex items-center justify-center shadow-[0_2px_0_#263D5B]">
                    <Music size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-black text-[#263D5B] truncate">Lofi Study Beats</div>
                    <div className="text-xs text-slate-500 font-medium">Nhạc tập trung ôn bài</div>
                </div>
            </div>
            <div className="flex gap-4">
                <button onClick={() => setPlaying(!playing)} className="btn-3d btn-3d-orange px-4 py-2 flex items-center justify-center" aria-label={playing ? "Tạm dừng" : "Phát"}>
                    {playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
                </button>
            </div>
        </GlassCard>
    );
};

const TodoListWidget: React.FC = () => {
    const [todos, setTodos] = useState<{ text: string, done: boolean }[]>(() =>
        JSON.parse(localStorage.getItem('widget_todos') || '[]')
    );
    const [input, setInput] = useState('');

    useEffect(() => localStorage.setItem('widget_todos', JSON.stringify(todos)), [todos]);

    const add = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        setTodos([...todos, { text: input, done: false }]);
        setInput('');
    };

    return (
        <GlassCard className="h-full p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider flex items-center gap-2 font-mono">
                    <CheckSquare size={16} className="text-[#C83000]" />
                    Nhiệm vụ cần làm
                </h3>
                <span className="text-[10px] bg-amber-100 text-[#B45309] font-bold font-mono px-2 py-0.5 rounded border border-[#B45309]/30">{todos.filter(t => !t.done).length} Còn lại</span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto pr-1 custom-scroll max-h-[160px]">
                {todos.map((t, i) => (
                    <div key={i} className={`flex items-start gap-2.5 p-2 rounded-xl border border-[#263D5B]/15 transition-all cursor-pointer ${t.done ? 'bg-slate-50 opacity-60' : 'bg-white hover:bg-amber-50/40'}`} onClick={() => { const n = [...todos]; n[i].done = !n[i].done; setTodos(n); }}>
                        <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${t.done ? 'bg-[#C83000] border-[#C83000]' : 'border-[#263D5B] bg-white'}`}>
                            {t.done && <CheckSquare size={10} className="text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={`text-xs font-bold transition-colors ${t.done ? 'text-slate-400 line-through' : 'text-[#263D5B]'}`}>{t.text}</p>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); setTodos(todos.filter((_, idx) => idx !== i)) }} className="text-slate-400 hover:text-[#C83000] transition-colors" aria-label="Xóa"><X size={14} /></button>
                    </div>
                ))}
            </div>
            <div className="mt-3 pt-3 border-t border-[#263D5B]/15">
                <form onSubmit={add} className="relative flex gap-2">
                    <input className="flex-1 bg-white border-2 border-[#263D5B] rounded-xl py-2 px-3 text-xs text-[#263D5B] font-bold placeholder:text-slate-400 focus:outline-none" placeholder="Thêm việc mới..." type="text" value={input} onChange={e => setInput(e.target.value)} />
                    <button type="submit" className="btn-3d btn-3d-orange px-3 py-2 flex items-center justify-center">
                        <Plus size={16} />
                    </button>
                </form>
            </div>
        </GlassCard>
    );
};

// --- MAIN COMPONENT ---

const SecondBrainDashboard: React.FC<Props> = ({ notes, flashcards, onNavigate }) => {
    const [activeWidgets, setActiveWidgets] = useState<string[]>(() => {
        const saved = localStorage.getItem('dashboard_widgets');
        return saved ? JSON.parse(saved) : ['w_timer', 'w_streak', 'w_mastery', 'w_quest', 'w_countdown', 'w_formula', 'w_todo'];
    });
    const [showManager, setShowManager] = useState(false);
    const [showApiModal, setShowApiModal] = useState(false); // Added State

    // Mock user profile
    const user = { name: "Khoa Phan", level: 12, xp: 12450 };

    useEffect(() => {
        localStorage.setItem('dashboard_widgets', JSON.stringify(activeWidgets));
    }, [activeWidgets]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (active.id !== over?.id) {
            setActiveWidgets((items) => {
                const oldIndex = items.indexOf(active.id as string);
                const newIndex = items.indexOf(over?.id as string);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const toggleWidget = (id: string) => {
        setActiveWidgets(prev => prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]);
    };

    const renderWidgetContent = (type: WidgetType) => {
        switch (type) {
            case 'timer': return <FocusTimer />;
            case 'streak': return <StreakWidget />;
            case 'mastery': return <MasteryChart flashcards={flashcards} />;
            case 'quest': return <DailyQuestWidget />;
            case 'countdown': return <CountdownWidget />;
            case 'note': return <QuickNoteWidget />;
            case 'formula': return <RandomFormulaWidget />;
            case 'music': return <MiniMusicPlayer />;
            case 'todo': return <TodoListWidget />;
            default: return <div className="text-slate-500 text-xs">Widget chưa sẵn sàng</div>;
        }
    };

    const getWidgetClasses = (size: string) => {
        switch (size) {
            case 'large': return 'col-span-1 md:col-span-6 lg:col-span-4 lg:row-span-2';
            case 'medium': return 'col-span-1 md:col-span-3 lg:col-span-3'; // Compact: 4 per row
            case 'small': return 'col-span-1 md:col-span-3 lg:col-span-2'; // Compact: 6 per row
            default: return 'col-span-1 md:col-span-3 lg:col-span-3';
        }
    };

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col space-y-6 pb-24">
            <header className="relative z-10 rounded-[28px] overflow-hidden p-6 md:p-8 border-[2.5px] border-[#263D5B] bg-white shadow-[0_8px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.12)] text-[#263D5B]">
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                        <div className="badge-stamp text-xs">
                            <Flame size={14} className="text-[#C83000] fill-[#C83000]" />
                            <span>12 NGÀY LIÊN TIẾP CHĂM CHỈ</span>
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <h1 className="text-3xl md:text-5xl font-black text-[#263D5B] mb-2 tracking-tight">
                                Chào mừng, <span className="text-[#C83000]">{user.name}</span>
                            </h1>
                            <p className="text-[#263D5B] text-xs md:text-sm max-w-lg font-medium leading-relaxed p-3.5 rounded-xl bg-amber-50/80 border-2 border-[#263D5B]/20">
                                "Vũ trụ không chỉ kỳ lạ hơn chúng ta tưởng tượng, nó còn kỳ lạ hơn chúng ta <span className="highlight-marker text-[#C83000]">có thể</span> tưởng tượng."
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <div className="p-3 rounded-2xl bg-white border-2 border-[#263D5B] shadow-[0_3px_0_#263D5B] flex flex-col min-w-[110px]">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 font-mono">Kinh nghiệm</span>
                                <div className="text-xl font-black font-mono text-[#263D5B]">{user.xp.toLocaleString()} <span className="text-xs text-[#C83000]">XP</span></div>
                                <div className="w-full h-1.5 bg-slate-100 border border-[#263D5B]/20 rounded-full mt-2 overflow-hidden">
                                    <div className="h-full bg-[#C83000] w-[70%]"></div>
                                </div>
                            </div>

                            <div className="p-3 rounded-2xl bg-white border-2 border-[#263D5B] shadow-[0_3px_0_#263D5B] flex flex-col min-w-[110px]">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 font-mono">Mục tiêu</span>
                                <div className="text-xl font-black font-mono text-emerald-700">85%</div>
                                <div className="w-full h-1.5 bg-slate-100 border border-[#263D5B]/20 rounded-full mt-2 overflow-hidden">
                                    <div className="h-full bg-emerald-600 w-[85%]"></div>
                                </div>
                            </div>

                            {/* API Key Settings Button */}
                            <button
                                onClick={() => setShowApiModal(true)}
                                className="btn-3d btn-3d-white p-3 flex flex-col items-center justify-center min-w-[85px] cursor-pointer"
                                title="Cấu hình API Key"
                            >
                                <Key size={18} className="text-[#C83000]" />
                                <span className="text-[10px] font-black text-[#263D5B] mt-1 font-mono">API KEY</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <ApiKeyModal
                isOpen={showApiModal}
                onClose={() => setShowApiModal(false)}
                onSave={(key, selectedModel, refinementEnabled) => {
                    localStorage.setItem('GEMINI_API_KEY', key);
                    localStorage.setItem('GEMINI_MODEL', selectedModel);
                    localStorage.setItem('GEMINI_REFINEMENT', String(refinementEnabled));
                    window.location.reload();
                }}
            />

            {/* Widget Manager Modal */}
            {showManager && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#263D5B]/40 backdrop-blur-sm p-4">
                    <div className="bg-[#FAF7F0] border-[2.5px] border-[#263D5B] rounded-[28px] w-full max-w-2xl overflow-hidden shadow-[0_12px_0_#263D5B]">
                        <div className="p-6 border-b-2 border-[#263D5B]/20 flex justify-between items-center bg-white">
                            <h2 className="text-xl font-black text-[#263D5B]">Quản lý Tiện ích</h2>
                            <button onClick={() => setShowManager(false)} className="text-[#263D5B] hover:text-[#C83000]"><X size={24} /></button>
                        </div>
                        <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto custom-scroll">
                            {ALL_WIDGETS.map(w => (
                                <button
                                    key={w.id}
                                    onClick={() => toggleWidget(w.id)}
                                    className={`p-4 rounded-2xl border-2 text-left transition-all ${activeWidgets.includes(w.id) ? 'bg-amber-100 border-[#C83000] shadow-[0_3px_0_#C83000]' : 'bg-white border-[#263D5B]/20 hover:border-[#263D5B]'}`}
                                >
                                    <div className="text-sm font-black text-[#263D5B] mb-1">{w.title}</div>
                                    <div className={`text-xs font-bold ${activeWidgets.includes(w.id) ? 'text-[#C83000]' : 'text-slate-500'}`}>{activeWidgets.includes(w.id) ? 'Đang hiển thị' : 'Đã ẩn'}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={activeWidgets} strategy={rectSortingStrategy}>
                    <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5 w-full">
                        {activeWidgets.map(widgetId => {
                            const config = ALL_WIDGETS.find(w => w.id === widgetId);
                            if (!config) return null;
                            return (
                                <SortableWidget
                                    key={widgetId}
                                    id={widgetId}
                                    className={`${getWidgetClasses(config.defaultSize)}`}
                                >
                                    {renderWidgetContent(config.type)}
                                </SortableWidget>
                            );
                        })}

                        {/* Add Widget Button */}
                        <div
                            onClick={() => setShowManager(true)}
                            className="col-span-1 md:col-span-3 lg:col-span-3 border-2 border-dashed border-[#263D5B]/30 hover:border-[#C83000] rounded-[24px] p-6 flex flex-col items-center justify-center min-h-[160px] bg-white/60 hover:bg-white transition-all cursor-pointer group shadow-sm"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-[#263D5B] group-hover:scale-105 flex items-center justify-center transition-all mb-2 shadow-[0_2px_0_#263D5B]">
                                <Plus size={22} className="text-[#C83000]" />
                            </div>
                            <span className="text-xs font-black text-[#263D5B] tracking-wider font-mono">THÊM TIỆN ÍCH</span>
                        </div>
                    </div>
                </SortableContext>
            </DndContext>
        </div >
    );
};

export default SecondBrainDashboard;

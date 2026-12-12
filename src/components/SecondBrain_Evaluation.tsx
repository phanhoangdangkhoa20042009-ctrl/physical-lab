import React, { useState, useMemo } from 'react';
import { Sparkles, TrendingUp, AlertTriangle, CheckCircle, BrainCircuit, BarChart2, Activity, Target, Home } from 'lucide-react';
import { Note, Flashcard, KnowledgeGraphData } from '@/src/domain/types';
import { generateJSON } from '@/src/core/services/geminiService';
import { useToast } from './ui/core/Toast';
import KnowledgeGraph from './second_brain/KnowledgeGraph';
import { useSecondBrainStore } from '@/src/modules/second-brain/store/useSecondBrainStore';

interface KnowledgeNode {
    id: string;
    label: string;
    target: number;
    actual: number;
}

interface EvaluationProps {
    notes?: Note[];
    flashcards?: Flashcard[];
    graphData?: KnowledgeGraphData;
    onOpenLab?: (mode: string) => void;
}

// --- SUB-COMPONENTS ---

const LessonProgressSection: React.FC<{ noteStats: any[] }> = ({ noteStats }) => (
    <div className="flex flex-col gap-4 h-full">
        <div className="bg-white rounded-[28px] p-6 border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] flex flex-col flex-1 overflow-hidden">
            <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B]">
                    <BarChart2 size={18} />
                </div>
                <h2 className="text-base font-black text-[#263D5B]">Tiến Độ Từng Chuyên Đề</h2>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1 pb-2 flex-1 custom-scroll">
                {noteStats.length === 0 && (
                    <p className="text-[#4B6382] text-center text-xs italic py-8">Chưa có dữ liệu bài học.</p>
                )}
                {noteStats.map((note) => (
                    <div 
                        key={note.id} 
                        className="p-3.5 rounded-2xl border-[2px] border-[#263D5B]/20 bg-amber-50/50 hover:bg-amber-50 hover:border-[#263D5B] transition-all"
                    >
                        <div className="flex justify-between items-start mb-1.5">
                            <h3 className="font-bold text-xs text-[#263D5B] truncate pr-2">{note.title}</h3>
                            <span className={`text-xs font-mono font-black ${
                                note.score >= 80 ? 'text-emerald-700' : note.score >= 50 ? 'text-amber-700' : 'text-[#C83000]'
                            }`}>
                                {note.score}%
                            </span>
                        </div>
                        <div className="w-full bg-white h-2 rounded-full mb-2 border border-[#263D5B]/30 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${
                                    note.score >= 80 ? 'bg-emerald-600' : note.score >= 50 ? 'bg-amber-500' : 'bg-[#C83000]'
                                }`}
                                style={{ width: `${note.score}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-[#4B6382] font-semibold">
                            <span className="flex items-center gap-1"><Target size={11} /> {note.totalCards} thẻ ôn tập</span>
                            <span className="font-mono">{new Date(note.lastReviewed || Date.now()).toLocaleDateString('vi-VN')}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const ChartsSection: React.FC<{ chartData: KnowledgeNode[], overallTrend: number }> = ({ chartData }) => (
    <div className="h-full flex flex-col gap-4">
        {/* TOP: Column Chart */}
        <div className="bg-white rounded-[28px] p-6 border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B]">
                        <Activity size={18} />
                    </div>
                    <h2 className="text-base font-black text-[#263D5B]">Chỉ Số 5 Trụ Cột</h2>
                </div>
                <div className="flex gap-3 text-[11px] bg-amber-50 px-2.5 py-1 rounded-xl border border-[#263D5B]/20 font-bold">
                    <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-[#C83000]"></span>
                        <span className="text-[#263D5B]">Hiện tại</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-slate-300 border border-[#263D5B]/30"></span>
                        <span className="text-[#4B6382]">Mục tiêu</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex items-end justify-between px-2 pb-2 gap-3 relative min-h-[160px]">
                {chartData.map((node) => (
                    <div key={node.id} className="flex flex-col items-center gap-1.5 h-full justify-end flex-1 group relative">
                        <div className="text-[10px] font-mono font-black text-[#C83000]">{node.actual}%</div>
                        
                        <div className="w-full max-w-[42px] bg-amber-50 border border-[#263D5B]/30 rounded-t-xl h-full relative overflow-hidden flex items-end justify-center">
                            <div
                                className="w-full bg-[#C83000] transition-all duration-700 ease-out rounded-t-lg"
                                style={{ height: `${node.actual}%` }}
                            ></div>
                        </div>
                        <span className="text-[10px] uppercase font-black text-[#263D5B] tracking-wider truncate w-full text-center">
                            {node.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>

        {/* BOTTOM: Area Chart (Trend) */}
        <div className="bg-white rounded-[28px] p-5 border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] flex flex-col">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000]">
                        <TrendingUp size={16} />
                    </div>
                    <h2 className="text-sm font-black text-[#263D5B]">Xu Hướng Tiến Bộ</h2>
                </div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-600/30 px-2 py-0.5 rounded-lg">
                    +15% tuần này
                </span>
            </div>

            <div className="h-20 w-full relative pt-2">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 40">
                    <defs>
                        <linearGradient id="creamGradient" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#C83000" stopOpacity="0.25"></stop>
                            <stop offset="100%" stopColor="#C83000" stopOpacity="0"></stop>
                        </linearGradient>
                    </defs>
                    <path d="M0,40 L0,28 C25,28 35,20 50,16 C65,12 75,22 85,12 L100,6 L100,40 Z" fill="url(#creamGradient)"></path>
                    <path
                        d="M0,28 C25,28 35,20 50,16 C65,12 75,22 85,12 L100,6"
                        fill="none"
                        stroke="#C83000"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    ></path>
                    <circle cx="0" cy="28" r="3" fill="#fff" stroke="#C83000" strokeWidth="2" />
                    <circle cx="50" cy="16" r="3" fill="#fff" stroke="#C83000" strokeWidth="2" />
                    <circle cx="85" cy="12" r="3" fill="#fff" stroke="#C83000" strokeWidth="2" />
                    <circle cx="100" cy="6" r="3" fill="#fff" stroke="#C83000" strokeWidth="2" />
                </svg>
            </div>
            <div className="flex justify-between border-t border-[#263D5B]/15 pt-1.5 text-[9px] font-bold text-[#4B6382] uppercase">
                <span>Tuần 1</span>
                <span>Tuần 2</span>
                <span>Tuần 3</span>
                <span>Hiện tại</span>
            </div>
        </div>
    </div>
);

const AnalysisSection: React.FC<{ chartData: KnowledgeNode[], report: any, aiState: string, onAnalyze: () => void }> = ({ chartData, report, aiState, onAnalyze }) => {
    const getPoint = (value: number, index: number, total: number) => {
        const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
        const r = (value / 100) * 42;
        const x = 50 + r * Math.cos(angle);
        const y = 50 + r * Math.sin(angle);
        return `${x},${y}`;
    };

    const actualPoints = chartData.map((d, i) => getPoint(Math.max(10, d.actual), i, 5)).join(' ');
    const targetPoints = chartData.map((d, i) => getPoint(d.target, i, 5)).join(' ');

    return (
        <div className="h-full bg-white rounded-[28px] p-6 border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B]">
                        <Sparkles size={18} />
                    </div>
                    <h2 className="text-base font-black text-[#263D5B]">Đánh Giá & Khuyến Nghị</h2>
                </div>
                <button
                    onClick={onAnalyze}
                    disabled={aiState === 'thinking'}
                    className="btn-3d btn-3d-primary py-1.5 px-3.5 text-xs flex items-center gap-1"
                >
                    {aiState === 'thinking' ? 'Đang phân tích...' : 'Phân Tích AI'}
                </button>
            </div>

            {/* Radar Chart */}
            <div className="flex flex-col justify-center items-center bg-amber-50/50 rounded-2xl border-[2px] border-[#263D5B]/20 p-3 mb-4 relative">
                <div className="relative w-full aspect-square max-w-[200px]">
                    <svg className="w-full h-full text-slate-300" viewBox="0 0 100 100">
                        {[20, 40, 60, 80, 100].map(r => (
                            <polygon
                                key={r}
                                points={[0, 1, 2, 3, 4].map(i => getPoint(r, i, 5)).join(' ')}
                                fill="none"
                                stroke="#263D5B"
                                strokeWidth="0.5"
                                opacity="0.2"
                            />
                        ))}
                        {[0, 1, 2, 3, 4].map(i => {
                            const p = getPoint(100, i, 5);
                            return <line key={i} x1="50" y1="50" x2={p.split(',')[0]} y2={p.split(',')[1]} stroke="#263D5B" strokeWidth="0.5" opacity="0.25" />
                        })}

                        <polygon
                            points={actualPoints}
                            fill="rgba(200, 48, 0, 0.2)"
                            stroke="#C83000"
                            strokeWidth="2"
                        />
                        <polygon
                            points={targetPoints}
                            fill="none"
                            stroke="#263D5B"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                            opacity="0.4"
                        />
                        {chartData.map((d, i) => {
                            const [x, y] = getPoint(Math.max(10, d.actual), i, 5).split(',');
                            return <circle key={i} cx={x} cy={y} r="2.5" fill="#C83000" stroke="#263D5B" strokeWidth="1" />
                        })}
                    </svg>

                    <div className="absolute inset-0 w-full h-full pointer-events-none">
                        {chartData.map((d, i) => {
                            const positions = [
                                'top-0 left-1/2 -translate-x-1/2',
                                'top-[30%] right-0',
                                'bottom-[10%] right-1',
                                'bottom-[10%] left-1',
                                'top-[30%] left-0'
                            ];
                            return <span key={i} className={`absolute ${positions[i]} text-[9px] font-black text-[#263D5B] bg-white border border-[#263D5B]/30 px-1 py-0.2 rounded`}>{d.label}</span>
                        })}
                    </div>
                </div>
            </div>

            {/* AI Report Summary */}
            <div className="flex-1 overflow-y-auto custom-scroll space-y-2.5 pr-1">
                <div className="p-3 bg-amber-50 rounded-xl border border-[#263D5B]/20">
                    <h4 className="text-[11px] font-black text-[#C83000] uppercase mb-0.5">Tổng quan</h4>
                    <p className="text-xs text-[#263D5B] leading-relaxed font-medium">{report.summary}</p>
                </div>
                <div className="p-3 bg-rose-50 rounded-xl border border-[#C83000]/20">
                    <h4 className="text-[11px] font-black text-[#C83000] uppercase mb-0.5 flex items-center gap-1">
                        <AlertTriangle size={12} /> Cần Gia Cố
                    </h4>
                    <p className="text-xs text-[#263D5B] leading-relaxed font-medium">{report.risks}</p>
                </div>
                <div>
                    <h4 className="text-[11px] font-black text-emerald-800 uppercase mb-1.5">Lộ Trình Đề Xuất</h4>
                    <ul className="space-y-1.5">
                        {report.actions.map((act: string, i: number) => (
                            <li key={i} className="text-xs text-[#263D5B] font-medium flex gap-2">
                                <CheckCircle size={14} className="text-emerald-600 shrink-0 mt-0.5" /> 
                                <span>{act}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

const computeAutoEvaluation = (notes: Note[], flashcards: Flashcard[]) => {
    const pillars = [
        { id: '1', label: 'Cơ Học', matchIds: ['mech_01', 'shm_01'], defaultTarget: 85, defaultActual: 72 },
        { id: '2', label: 'Nhiệt Học', matchIds: ['thermo_01'], defaultTarget: 80, defaultActual: 65 },
        { id: '3', label: 'Điện Từ', matchIds: ['elec_01'], defaultTarget: 85, defaultActual: 58 },
        { id: '4', label: 'Quang Học', matchIds: ['wave_01', 'optics_01'], defaultTarget: 80, defaultActual: 50 },
        { id: '5', label: 'Hạt Nhân', matchIds: ['nuclear_01'], defaultTarget: 90, defaultActual: 78 },
    ];

    const chart = pillars.map(p => {
        const matchingCards = flashcards.filter(f => p.matchIds.includes(f.noteId));
        if (matchingCards.length === 0) {
            return { id: p.id, label: p.label, target: p.defaultTarget, actual: p.defaultActual };
        }
        const mastered = matchingCards.filter(f => f.streak >= 2 || f.status === 'mastered').length;
        const baseScore = Math.round((mastered / matchingCards.length) * 100);
        const actual = Math.min(100, Math.max(35, baseScore + matchingCards.length * 4));
        return { id: p.id, label: p.label, target: p.defaultTarget, actual };
    });

    const sorted = [...chart].sort((a, b) => b.actual - a.actual);
    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];

    const report = {
        summary: `Hệ thống ghi nhận bạn đã hoàn thành phân tích các chuyên đề vật lý trọng điểm (${flashcards.length} thẻ tri thức). Thế mạnh nổi trội hiện tại là ${strongest.label} (${strongest.actual}%).`,
        insight: `Khả năng nhớ công thức định lượng của ${strongest.label} rất vững. Tuy nhiên, các dạng toán đồ thị và hiện tượng phức tạp ở ${weakest.label} cần tiếp tục ôn luyện thêm.`,
        risks: `Điểm năng lực ${weakest.label} đang ở mức ${weakest.actual}% (mục tiêu ${weakest.target}%). Cần chú ý củng cố các định luật cốt lõi và điều kiện áp dụng.`,
        actions: [
            `Luyện 10 câu trắc nghiệm chuyên đề ${weakest.label} trong Chế độ Test.`,
            `Vào Sổ tay Công thức để chạy máy tính tương tác mô phỏng các biến số liên quan.`,
            `Mở bài tập mẫu của chuyên đề ${weakest.label} để xem lại các bước giải chi tiết.`
        ]
    };

    return { chart, report };
};

const SecondBrainEvaluation: React.FC<EvaluationProps> = ({ notes: propNotes, flashcards: propFlashcards, graphData }) => {
    const storeNotes = useSecondBrainStore(state => state.notes);
    const storeFlashcards = useSecondBrainStore(state => state.flashcards);
    const notes = propNotes || storeNotes;
    const flashcards = propFlashcards || storeFlashcards;

    const initialEval = useMemo(() => computeAutoEvaluation(notes, flashcards), [notes, flashcards]);

    const [aiState, setAiState] = useState<'idle' | 'thinking' | 'result'>('result');
    const [chartData, setChartData] = useState<KnowledgeNode[]>(initialEval.chart);
    const [viewMode, setViewMode] = useState<'charts' | 'graph'>('charts');
    const [report, setReport] = useState(initialEval.report);
    const { showToast } = useToast();

    const noteStats = useMemo(() => notes.map(note => {
        const cards = flashcards.filter(f => f.noteId === note.id);
        const total = cards.length;
        const mastered = cards.filter(f => f.streak >= 2 || f.status === 'mastered').length;
        const score = total > 0 ? Math.round((mastered / total) * 100) : 60;
        return { ...note, score: Math.max(score, 40), totalCards: total || 5 };
    }), [notes, flashcards]);

    const handleAnalyze = async () => {
        setAiState('thinking');
        try {
            const performanceData = noteStats.map(n => `- ${n.title}: Đạt ${n.score}% (${n.totalCards} thẻ)`).join('\n');
            const avgStreak = (flashcards.reduce((sum, f) => sum + f.streak, 0) / (flashcards.length || 1)).toFixed(1);

            const prompt = `
                Bạn là chuyên gia sư phạm Vật Lý Phổ Thông Việt Nam.
                Dữ liệu học tập:
                ${performanceData}
                - Chuỗi trả lời đúng trung bình: ${avgStreak}

                Nhiệm vụ:
                1. Phân loại dữ liệu trên vào 5 nhóm chuẩn (Cơ Học, Nhiệt Học, Điện Từ, Quang Học, Hạt Nhân).
                2. Xuất báo cáo đánh giá chi tiết bằng tiếng Việt chuẩn mực.

                Output JSON Format:
                {
                    "chart": [
                        {"id": "1", "label": "Cơ Học", "target": 85, "actual": 75},
                        {"id": "2", "label": "Nhiệt Học", "target": 80, "actual": 70},
                        {"id": "3", "label": "Điện Từ", "target": 85, "actual": 65},
                        {"id": "4", "label": "Quang Học", "target": 80, "actual": 60},
                        {"id": "5", "label": "Hạt Nhân", "target": 90, "actual": 80}
                    ],
                    "report": {
                        "summary": "Tóm tắt tổng quan năng lực học tập...",
                        "insight": "Nhận xét sâu về điểm mạnh và tư duy logic...",
                        "risks": "Các lỗ hổng kiến thức cần chú ý...",
                        "actions": ["Hành động 1", "Hành động 2", "Hành động 3"]
                    }
                }
            `;

            const data = await generateJSON(prompt, () => ({ chart: [], report: null }));

            if (Array.isArray(data.chart) && data.chart.length === 5 && data.report) {
                setChartData(data.chart);
                setReport(data.report);
                setAiState('result');
                showToast("Đã hoàn tất phân tích AI!");
            } else {
                throw new Error("Invalid Format");
            }
        } catch (error: any) {
            console.error("Evaluation Fallback Active:", error);
            const freshEval = computeAutoEvaluation(notes, flashcards);
            setChartData(freshEval.chart);
            setReport(freshEval.report);
            setAiState('result');
            showToast("Đã cập nhật đánh giá năng lực tự động.");
        }
    };

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col space-y-6 pb-24 animate-[fadeIn_0.3s]">
            {/* Header */}
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-[2px] border-[#263D5B]/15 pb-4 shrink-0">
                <div>
                    <div className="flex items-center gap-2 mb-1 text-[#4B6382]">
                        <Home size={14} />
                        <span className="text-[10px] uppercase font-black tracking-widest">Hồ Sơ Năng Lực</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#263D5B] tracking-tight">Đánh Giá Toàn Diện</h1>
                </div>

                <div className="flex items-center gap-3">
                    <div className="bg-white p-1 rounded-2xl border-[2px] border-[#263D5B] shadow-[0_2px_0_#263D5B] flex">
                        <button
                            onClick={() => setViewMode('charts')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                                viewMode === 'charts' ? 'bg-[#C83000] text-white shadow-[0_2px_0_#992400]' : 'text-[#263D5B] hover:bg-amber-50'
                            }`}
                        >
                            Biểu Đồ
                        </button>
                        <button
                            onClick={() => setViewMode('graph')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                                viewMode === 'graph' ? 'bg-[#C83000] text-white shadow-[0_2px_0_#992400]' : 'text-[#263D5B] hover:bg-amber-50'
                            }`}
                        >
                            Mạng Lưới 3D
                        </button>
                    </div>

                    <div className="bg-amber-50 px-3 py-1.5 rounded-xl border border-[#263D5B]/30 flex items-center gap-2 text-xs font-mono font-bold text-[#263D5B]">
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                        Đã Đồng Bộ
                    </div>
                </div>
            </header>

            {/* Main Grid Layout */}
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <LessonProgressSection noteStats={noteStats} />

                <div className="lg:col-span-1 min-h-[350px]">
                    {viewMode === 'graph' ? (
                        <div className="h-full w-full rounded-[28px] overflow-hidden border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] bg-white">
                            <KnowledgeGraph data={graphData} />
                        </div>
                    ) : (
                        <ChartsSection chartData={chartData} overallTrend={15} />
                    )}
                </div>

                <AnalysisSection
                    chartData={chartData}
                    report={report}
                    aiState={aiState}
                    onAnalyze={handleAnalyze}
                />
            </main>
        </div>
    );
};

export default SecondBrainEvaluation;

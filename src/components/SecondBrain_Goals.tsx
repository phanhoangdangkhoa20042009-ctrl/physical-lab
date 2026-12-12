import React, { useState } from 'react';
import { GoalPlan } from '@/src/domain/types';
import { generateGoalPlan } from '@/src/core/services/geminiService';
import { Target, CheckCircle2, Circle, Trophy, Rocket, Trash2 } from 'lucide-react';

interface Props {
    plans?: GoalPlan[];
    setPlans?: (p: GoalPlan[]) => void;
}

const DEFAULT_PLANS: GoalPlan[] = [
    {
        id: '1',
        goal: 'Ôn tập toàn diện Vật Lý 12 - Chương trình mới GDPT 2018',
        progress: 35,
        timeline: [
            {
                id: 'ph_1',
                phase: 'Giai đoạn 1: Dao động điều hòa & Sóng cơ',
                tasks: [
                    { id: 't_1', name: 'Học thuộc 15 công thức con lắc lò xo và con lắc đơn', duration: '3 ngày', kpi: 'Đạt 100% trắc nghiệm', completed: true },
                    { id: 't_2', name: 'Luyện 20 câu trắc nghiệm giao thoa sóng', duration: '2 ngày', kpi: 'Đúng 18/20 câu', completed: true },
                    { id: 't_3', name: 'Thực hành mô phỏng sóng dừng trong phòng lab', duration: '1 ngày', kpi: 'Tự tạo 4 bụng sóng', completed: false }
                ]
            },
            {
                id: 'ph_2',
                phase: 'Giai đoạn 2: Dòng điện xoay chiều & Sóng ánh sáng',
                tasks: [
                    { id: 't_4', name: 'Nắm vững công thức cộng hưởng điện mạch RLC', duration: '3 ngày', kpi: 'Giải 5 bài tập tổng trở', completed: false },
                    { id: 't_5', name: 'Khảo sát giao thoa khe Young và nêm không khí', duration: '2 ngày', kpi: 'Đo bước sóng laser', completed: false }
                ]
            }
        ]
    }
];

const SecondBrainGoals: React.FC<Props> = ({ plans: propPlans, setPlans: propSetPlans }) => {
    const [localPlans, setLocalPlans] = useState<GoalPlan[]>(DEFAULT_PLANS);
    const plans = propPlans || localPlans;
    const setPlans = propSetPlans || setLocalPlans;

    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!input.trim()) return;
        setLoading(true);
        try {
            const planRaw = await generateGoalPlan(input);
            if (!planRaw || !planRaw.timeline) throw new Error("Invalid response");

            const newPlan: GoalPlan = {
                ...planRaw,
                id: Date.now().toString(),
                progress: 0
            };
            setPlans([newPlan, ...plans]);
            setInput("");
        } catch (e: any) {
            console.error("GOAL PLAN ERROR:", e);
            alert(`Lỗi khi tạo kế hoạch: ${e.message || "Vui lòng thử lại sau."}`);
        } finally {
            setLoading(false);
        }
    };

    const handleDeletePlan = (id: string) => {
        if (confirm("Bạn có chắc muốn xóa mục tiêu này?")) {
            setPlans(plans.filter(p => p.id !== id));
        }
    };

    const toggleTask = (planId: string, phaseId: string, taskId: string) => {
        const newPlans = plans.map(p => {
            if (p.id !== planId) return p;

            const newTimeline = p.timeline.map(ph => {
                if (ph.id !== phaseId) return ph;
                return {
                    ...ph,
                    tasks: ph.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
                };
            });

            let totalTasks = 0;
            let completedTasks = 0;
            newTimeline.forEach(ph => {
                totalTasks += ph.tasks.length;
                completedTasks += ph.tasks.filter(t => t.completed).length;
            });

            return { ...p, timeline: newTimeline, progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0 };
        });
        setPlans(newPlans);
    };

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col space-y-6 pb-24 animate-[fadeIn_0.3s]">
            <div className="max-w-6xl mx-auto w-full">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B]">
                        <Target size={22} className="text-[#C83000]" />
                    </div>
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-black text-[#263D5B]">Kế Hoạch & Mục Tiêu Học Tập</h2>
                        <p className="text-xs sm:text-sm text-[#4B6382] font-medium">Lập lộ trình từng bước đạt mục tiêu điểm số và chuyên đề vật lý.</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 my-6">
                    <input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleCreate()}
                        placeholder="Mục tiêu của bạn là gì? (VD: Đạt 9 điểm Lý thi THPT, Thành thạo Điện xoay chiều...)"
                        className="flex-1 bg-white border-[2.5px] border-[#263D5B] rounded-[20px] px-5 py-3 text-sm text-[#263D5B] font-bold placeholder-[#4B6382]/60 shadow-[0_4px_0_#263D5B] focus:outline-none"
                    />
                    <button
                        onClick={handleCreate} disabled={loading}
                        className="btn-3d btn-3d-primary py-3 px-6 text-sm flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                        {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Rocket size={16} />}
                        {loading ? "Đang lập..." : "Lập Kế Hoạch AI"}
                    </button>
                </div>

                <div className="space-y-6">
                    {plans.length === 0 && (
                        <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-12 text-center shadow-[0_6px_0_#263D5B]">
                            <Trophy size={60} className="mx-auto mb-3 text-amber-500" />
                            <h3 className="text-lg font-black text-[#263D5B]">Chưa có mục tiêu nào</h3>
                            <p className="text-xs text-[#4B6382] mt-1 font-medium">Nhập mục tiêu phía trên để AI giúp bạn thiết kế lộ trình chi tiết!</p>
                        </div>
                    )}

                    {plans.map(plan => (
                        <div key={plan.id} className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 relative shadow-[0_6px_0_#263D5B]">
                            <div className="absolute top-4 right-4">
                                <button 
                                    onClick={() => handleDeletePlan(plan.id)} 
                                    className="p-2 text-slate-400 hover:text-[#C83000] hover:bg-rose-50 rounded-xl transition-colors"
                                    title="Xóa mục tiêu"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pr-8">
                                <div>
                                    <h3 className="text-xl sm:text-2xl font-black text-[#263D5B] flex items-center gap-2">
                                        <Target className="text-[#C83000]" size={22} /> {plan.goal}
                                    </h3>
                                    <div className="flex items-center gap-3 mt-2">
                                        <div className="w-48 sm:w-64 h-3 bg-amber-50 border border-[#263D5B] rounded-full overflow-hidden shadow-inner">
                                            <div className="h-full bg-[#C83000] rounded-full transition-all duration-700 ease-out" style={{ width: `${plan.progress}%` }}></div>
                                        </div>
                                        <span className="text-xs font-black text-[#C83000]">{plan.progress}% hoàn thành</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {plan.timeline.map((phase, idx) => (
                                    <div key={phase.id || idx} className="bg-amber-50/60 rounded-[20px] p-4 border-[2px] border-[#263D5B]/20">
                                        <h4 className="font-black text-[#263D5B] mb-3 uppercase text-xs tracking-wider flex items-center gap-2">
                                            <span className="w-5 h-5 rounded-full bg-[#C83000] text-white flex items-center justify-center text-[10px] font-black">{idx + 1}</span>
                                            <span className="truncate">{phase.phase}</span>
                                        </h4>
                                        <div className="space-y-2">
                                            {phase.tasks.map(task => (
                                                <div
                                                    key={task.id}
                                                    onClick={() => toggleTask(plan.id, phase.id, task.id)}
                                                    className={`flex items-start gap-2.5 cursor-pointer p-2.5 rounded-xl transition-all border ${
                                                        task.completed 
                                                            ? 'bg-emerald-50 border-emerald-500/40' 
                                                            : 'bg-white border-[#263D5B]/20 hover:border-[#263D5B]'
                                                    }`}
                                                >
                                                    {task.completed 
                                                        ? <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={16} /> 
                                                        : <Circle className="text-slate-400 group-hover:text-[#C83000] shrink-0 mt-0.5" size={16} />}
                                                    <div className="min-w-0">
                                                        <div className={`text-xs font-bold leading-tight ${task.completed ? 'text-emerald-800 line-through' : 'text-[#263D5B]'}`}>
                                                            {task.name}
                                                        </div>
                                                        <div className="text-[10px] text-[#4B6382] mt-1 flex items-center gap-2 font-mono">
                                                            <span className="bg-white px-1.5 py-0.5 rounded border border-[#263D5B]/15">{task.duration}</span>
                                                            <span className="truncate">{task.kpi}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SecondBrainGoals;

import React, { useState, useEffect } from 'react';
import { Formula, Lesson } from '@/src/domain/types';
import { Atom, BookOpen, Activity, Grid, Sparkles, Layers, Sliders } from 'lucide-react';
import DOMPurify from 'dompurify';

// New Architecture Components
import LibraryLayout from '@/src/components/library/LibraryLayout';
import GradeSelector from '@/src/components/library/GradeSelector';
import LessonGrid from '@/src/components/library/LessonGrid';
import InteractiveMindMap from '@/src/components/library/InteractiveMindMap';
import MiniSim from '@/src/components/MiniSim';
import FormulaGraph from '@/src/components/FormulaGraph';
import VectorVisualizer from '@/src/components/VectorVisualizer';
import SymbolLegend from '@/src/components/SymbolLegend';
import InteractiveFormulaCalculator from '@/src/components/library/InteractiveFormulaCalculator';
import RichMathContent from '@/src/components/library/RichMathContent';

import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

const FormulasView: React.FC = () => {
    // STATE MANAGEMENT
    const [viewMode, setViewMode] = useState<'grades' | 'lessons' | 'lesson-detail' | 'formula-detail'>('grades');
    const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
    const [lessonTab, setLessonTab] = useState<'content' | 'map'>('content');
    const [selectedFormula, setSelectedFormula] = useState<Formula | null>(null);
    const [activeFormulaTab, setActiveFormulaTab] = useState<'theory' | 'interactive'>('theory');

    // Dynamic Grade Data Cache (Code-splitting per grade)
    const [gradeCache, setGradeCache] = useState<Record<number, Lesson[]>>({});
    const [isLoadingGrade, setIsLoadingGrade] = useState<boolean>(false);

    useEffect(() => {
        if (!selectedGrade) return;
        if (gradeCache[selectedGrade]) return;

        setIsLoadingGrade(true);
        if (selectedGrade === 10) {
            import('@/src/domain/data/grade10')
                .then(m => setGradeCache(prev => ({ ...prev, 10: m.GRADE_10_LESSONS })))
                .finally(() => setIsLoadingGrade(false));
        } else if (selectedGrade === 11) {
            import('@/src/domain/data/grade11')
                .then(m => setGradeCache(prev => ({ ...prev, 11: m.GRADE_11_LESSONS })))
                .finally(() => setIsLoadingGrade(false));
        } else if (selectedGrade === 12) {
            import('@/src/domain/data/grade12')
                .then(m => setGradeCache(prev => ({ ...prev, 12: m.GRADE_12_LESSONS })))
                .finally(() => setIsLoadingGrade(false));
        }
    }, [selectedGrade, gradeCache]);

    // Data Selection
    const currentLessons = selectedGrade ? (gradeCache[selectedGrade] || []) : [];

    // HANDLERS
    const handleGradeSelect = (grade: number) => {
        setSelectedGrade(grade);
        setViewMode('lessons');
    };

    const handleLessonSelect = (lesson: Lesson) => {
        setSelectedLesson(lesson);
        setLessonTab('content');
        setViewMode('lesson-detail');
    };

    const handleFormulaSelect = (formula: Formula) => {
        setSelectedFormula(formula);
        setActiveFormulaTab('theory');
        setViewMode('formula-detail');
        // MathJax / KaTeX render trigger
        setTimeout(() => {
            if ((window as any).MathJax) {
                (window as any).MathJax.typesetPromise();
            }
        }, 100);
    };

    const handleBack = () => {
        if (viewMode === 'formula-detail') setViewMode('lesson-detail');
        else if (viewMode === 'lesson-detail') setViewMode('lessons');
        else if (viewMode === 'lessons') setViewMode('grades');
    };

    return (
        <LibraryLayout
            title={
                viewMode === 'grades' ? 'Sổ Tay & Công Thức Vật Lý' :
                    viewMode === 'lessons' ? `Vật Lý Lớp ${selectedGrade} - Chương Trình Mới` :
                        viewMode === 'lesson-detail' ? (selectedLesson?.title || 'Chi Tiết Bài Học') :
                            (selectedFormula?.name || 'Chi Tiết Công Thức')
            }
            showBack={viewMode !== 'grades'}
            onBack={handleBack}
        >
            {/* 1. GRADE SELECTOR */}
            {viewMode === 'grades' && (
                <GradeSelector onSelectGrade={handleGradeSelect} />
            )}

            {/* 2. LESSON GRID */}
            {viewMode === 'lessons' && (
                isLoadingGrade ? (
                    <div className="flex h-64 items-center justify-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 rounded-full border-2 border-transparent border-t-[#C83000] animate-spin"></div>
                            <span className="text-xs font-bold text-[#4B6382]">Đang tải dữ liệu Vật Lý Lớp {selectedGrade}...</span>
                        </div>
                    </div>
                ) : (
                    <LessonGrid lessons={currentLessons} onSelectLesson={handleLessonSelect} />
                )
            )}

            {/* 3. LESSON DETAIL */}
            {viewMode === 'lesson-detail' && selectedLesson && (
                <div className="space-y-8 animate-[fadeIn_0.3s] pb-24">
                    {/* Mode Toggle Tabs */}
                    <div className="flex justify-center mb-6">
                        <div className="inline-flex p-1.5 rounded-2xl bg-white border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B] gap-2">
                            <button
                                onClick={() => setLessonTab('content')}
                                className={`px-6 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all ${
                                    lessonTab === 'content'
                                        ? 'bg-[#C83000] text-white shadow-[0_2px_0_#992400]'
                                        : 'text-[#263D5B] hover:bg-amber-50'
                                }`}
                            >
                                <BookOpen size={16} /> Nội dung bài học
                            </button>
                            <button
                                onClick={() => setLessonTab('map')}
                                className={`px-6 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all ${
                                    lessonTab === 'map'
                                        ? 'bg-[#C83000] text-white shadow-[0_2px_0_#992400]'
                                        : 'text-[#263D5B] hover:bg-amber-50'
                                }`}
                            >
                                <Grid size={16} /> Sơ đồ tư duy
                            </button>
                        </div>
                    </div>

                    {lessonTab === 'content' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Main Content Column */}
                            <div className="lg:col-span-2 space-y-8">
                                {/* Hero Card Banner */}
                                <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 shadow-[0_6px_0_#263D5B]">
                                    <div className="flex flex-wrap items-center gap-2 mb-3">
                                        <span className="badge-stamp text-[10px]">
                                            {selectedLesson.chapter}
                                        </span>
                                        <span className="text-[11px] font-bold text-[#4B6382] bg-amber-50 px-2.5 py-0.5 rounded-full border border-[#263D5B]/20 font-mono">
                                            Lớp {selectedLesson.grade}
                                        </span>
                                    </div>
                                    <h1 className="text-2xl sm:text-4xl font-black text-[#263D5B] mb-4 leading-tight">
                                        {selectedLesson.title}
                                    </h1>
                                    <div className="p-4 bg-amber-50/70 rounded-2xl border-2 border-[#263D5B]/20 mb-6">
                                        <h2 className="text-xs font-black uppercase text-[#C83000] tracking-wider mb-2 font-mono flex items-center gap-2">
                                            <BookOpen size={14} /> Tổng quan lý thuyết
                                        </h2>
                                        <RichMathContent content={selectedLesson.content} />
                                    </div>

                                    {/* Sections */}
                                    {selectedLesson.sections?.map((sec, idx) => (
                                        <div key={idx} className="mt-6 pt-6 border-t-2 border-[#263D5B]/15">
                                            <h3 className="text-lg font-black text-[#263D5B] mb-3 flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-[#C83000]"></span>
                                                {sec.title}
                                            </h3>
                                            <RichMathContent content={sec.content} />
                                        </div>
                                    ))}
                                </div>

                                {/* Simulation Card */}
                                {selectedLesson.miniSim && (
                                    <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] overflow-hidden shadow-[0_6px_0_#263D5B]">
                                        <div className="bg-amber-100/70 p-4 border-b-2 border-[#263D5B] flex items-center justify-between">
                                            <h3 className="font-black text-sm text-[#263D5B] flex items-center gap-2 font-mono">
                                                <Activity size={18} className="text-[#C83000]" /> Mô Phỏng Tương Tác Trực Quan
                                            </h3>
                                            <span className="badge-stamp text-[9px] py-0 px-2">CHẾ ĐỘ THỰC HÀNH</span>
                                        </div>
                                        <div className="p-4 bg-[#FAF7F0]">
                                            <MiniSim type={selectedLesson.miniSim as any} className="w-full rounded-2xl border-2 border-[#263D5B] overflow-hidden bg-white shadow-inner" />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Sidebar Formulas */}
                            <div className="lg:col-span-1">
                                <div className="sticky top-6 bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 shadow-[0_6px_0_#263D5B]">
                                    <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-[#263D5B]/15">
                                        <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-wider flex items-center gap-2 font-mono">
                                            <Atom size={16} className="text-[#C83000]" /> Công thức trong bài
                                        </h3>
                                        <span className="text-[10px] font-mono font-bold bg-amber-100 text-[#B45309] px-2 py-0.5 rounded border border-[#B45309]/30">
                                            {selectedLesson.formulas.length} công thức
                                        </span>
                                    </div>

                                    <div className="space-y-3.5 max-h-[70vh] overflow-y-auto pr-1 custom-scroll">
                                        {selectedLesson.formulas.map(f => (
                                            <div
                                                key={f.id}
                                                onClick={() => handleFormulaSelect(f)}
                                                className="group p-3.5 rounded-2xl bg-amber-50/60 border-2 border-[#263D5B] hover:border-[#C83000] hover:shadow-[0_4px_0_#C83000] hover:translate-y-[-1px] cursor-pointer transition-all"
                                            >
                                                <div className="flex justify-between items-center mb-1.5">
                                                    <span className="font-black text-xs text-[#263D5B] group-hover:text-[#C83000] transition-colors">{f.name}</span>
                                                    <span className="text-[10px] font-mono font-bold text-slate-500">{f.cat || 'Cơ bản'}</span>
                                                </div>
                                                <div className="text-center bg-white rounded-xl py-2 px-3 border border-[#263D5B]/20 overflow-x-auto no-scrollbar shadow-inner">
                                                    <span className="text-[#263D5B] font-serif text-sm">
                                                        <BlockMath math={f.eq} />
                                                    </span>
                                                </div>
                                                <div className="mt-2 text-right">
                                                    <span className="text-[10px] font-bold text-[#C83000] uppercase tracking-wider group-hover:underline">
                                                        Khám phá & tính toán →
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        // MIND MAP TAB (Now styled in warm cream tactile look with no oklab crash)
                        <div className="h-[75vh] w-full bg-[#FAF7F0] rounded-[28px] border-[2.5px] border-[#263D5B] overflow-hidden shadow-[0_8px_0_#263D5B] relative">
                            <InteractiveMindMap lesson={selectedLesson} onFormulaSelect={handleFormulaSelect} />
                        </div>
                    )}
                </div>
            )}

            {/* 4. FORMULA DETAIL */}
            {viewMode === 'formula-detail' && selectedFormula && (
                <div className="max-w-5xl mx-auto space-y-8 pb-24 animate-[fadeIn_0.3s]">
                    {/* Header Card */}
                    <div className="rounded-[28px] border-[2.5px] border-[#263D5B] p-8 sm:p-10 text-center bg-white shadow-[0_8px_0_#263D5B] text-[#263D5B]">
                        <span className="badge-stamp text-xs mb-4">
                            {selectedFormula.cat || 'VẬT LÝ PHỔ THÔNG'}
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-black text-[#263D5B] mb-6 tracking-tight">
                            {selectedFormula.name}
                        </h1>
                        <div className="inline-block p-6 sm:p-8 bg-amber-50 rounded-2xl border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B] min-w-[280px]">
                            <span className="text-2xl sm:text-4xl text-[#263D5B] font-serif font-bold">
                                <BlockMath math={selectedFormula.eq} />
                            </span>
                        </div>
                    </div>

                    {/* Content Tabs */}
                    <div className="space-y-6">
                        <div className="flex justify-center gap-3">
                            <button
                                onClick={() => setActiveFormulaTab('theory')}
                                className={`btn-3d text-xs sm:text-sm py-2.5 px-6 font-bold ${
                                    activeFormulaTab === 'theory' ? 'btn-3d-orange' : 'btn-3d-white'
                                }`}
                            >
                                Lý thuyết & Giải thích
                            </button>
                            <button
                                onClick={() => setActiveFormulaTab('interactive')}
                                className={`btn-3d text-xs sm:text-sm py-2.5 px-6 font-bold ${
                                    activeFormulaTab === 'interactive' ? 'btn-3d-orange' : 'btn-3d-white'
                                }`}
                            >
                                Đồ thị & Máy tính an toàn
                            </button>
                        </div>

                        {activeFormulaTab === 'theory' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 shadow-[0_6px_0_#263D5B]">
                                    <h3 className="text-base font-black text-[#263D5B] mb-4 uppercase tracking-wider flex items-center gap-2 font-mono">
                                        <Activity size={18} className="text-[#C83000]" /> Giải thích đại lượng
                                    </h3>
                                    <SymbolLegend variables={selectedFormula.variables} />
                                </div>
                                <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 shadow-[0_6px_0_#263D5B]">
                                    <h3 className="text-base font-black text-[#263D5B] mb-4 uppercase tracking-wider flex items-center gap-2 font-mono">
                                        <BookOpen size={18} className="text-[#C83000]" /> Ý nghĩa vật lý
                                    </h3>
                                    {selectedFormula.intro && (
                                        <p className="text-base text-[#263D5B] font-medium leading-relaxed italic border-l-4 border-[#C83000] pl-4 my-3 bg-amber-50/50 p-3 rounded-r-xl">
                                            "{selectedFormula.intro}"
                                        </p>
                                    )}
                                    <div className="mt-4 text-xs sm:text-sm text-[#4B6382] leading-relaxed whitespace-pre-line font-medium">
                                        {selectedFormula.detail || 'Công thức được chuẩn hóa theo chương trình giáo dục phổ thông Việt Nam (SGK mới).'}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                <InteractiveFormulaCalculator formula={selectedFormula} />
                                <FormulaGraph formula={selectedFormula} />
                                <VectorVisualizer vectors={selectedFormula.vectors || []} />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </LibraryLayout>
    );
};

export default FormulasView;

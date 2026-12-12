import React from 'react';
import { Lesson } from '@/src/domain/types';
import { Atom, ArrowRight, PlayCircle, BookOpen } from 'lucide-react';

interface LessonGridProps {
    lessons: Lesson[];
    onSelectLesson: (lesson: Lesson) => void;
}

const LessonGrid: React.FC<LessonGridProps> = ({ lessons, onSelectLesson }) => {
    // Group lessons by chapter
    const lessonsByChapter = lessons.reduce((acc, lesson) => {
        const chap = lesson.chapter || 'Chuyên Đề Trọng Tâm';
        if (!acc[chap]) acc[chap] = [];
        acc[chap].push(lesson);
        return acc;
    }, {} as Record<string, Lesson[]>);

    return (
        <div className="space-y-12 pb-20">
            {Object.entries(lessonsByChapter).map(([chapter, chapterLessons], idx) => (
                <div key={chapter} className="relative">
                    {/* Chapter Header */}
                    <div className="flex items-center gap-3 mb-6 sticky top-0 z-30 py-3 bg-[#FAF7F0]/95 backdrop-blur-md rounded-2xl px-3 border-b-[2px] border-[#263D5B]/20">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] font-black text-base shadow-[0_2px_0_#263D5B]">
                            {idx + 1}
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black text-[#263D5B]">
                            {chapter}
                        </h3>
                    </div>

                    {/* Lesson Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 px-1">
                        {chapterLessons.map((lesson) => (
                            <div
                                key={lesson.id}
                                onClick={() => onSelectLesson(lesson)}
                                className="group relative bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 cursor-pointer overflow-hidden transition-all duration-200 hover:shadow-[0_8px_0_#263D5B] hover:-translate-y-1 shadow-[0_4px_0_#263D5B] min-h-[200px] flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B] group-hover:scale-105 transition-transform">
                                            <Atom size={22} />
                                        </div>
                                        {lesson.miniSim && (
                                            <div className="px-2.5 py-1 bg-emerald-50 border border-emerald-600/30 rounded-xl text-emerald-800 text-[11px] font-black uppercase flex items-center gap-1 shadow-sm">
                                                <PlayCircle size={13} className="text-emerald-600" /> Mô phỏng
                                            </div>
                                        )}
                                    </div>

                                    <h4 className="text-lg font-black text-[#263D5B] mb-2 group-hover:text-[#C83000] transition-colors line-clamp-2">
                                        {lesson.title}
                                    </h4>
                                    {lesson.description && (
                                        <p className="text-xs text-[#4B6382] line-clamp-2 font-medium leading-relaxed">
                                            {lesson.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-4 pt-4 flex items-center justify-between border-t-[2px] border-[#263D5B]/15">
                                    <div className="text-xs font-mono font-bold text-[#263D5B] bg-amber-50 border border-[#263D5B]/20 px-3 py-1 rounded-xl">
                                        {lesson.formulas.length} công thức
                                    </div>
                                    <div className="w-8 h-8 rounded-xl bg-white border-2 border-[#263D5B] flex items-center justify-center text-[#263D5B] group-hover:bg-[#C83000] group-hover:text-white transition-all shadow-[0_2px_0_#263D5B]">
                                        <ArrowRight size={14} className="-rotate-45 group-hover:rotate-0 transition-transform" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default LessonGrid;

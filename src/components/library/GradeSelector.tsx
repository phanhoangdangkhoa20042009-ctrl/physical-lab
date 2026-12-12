import React from 'react';
import { motion } from 'framer-motion';
import { Atom, Zap, Radio, ArrowRight, BookOpen, Sparkles } from 'lucide-react';

interface GradeSelectorProps {
    onSelectGrade: (grade: number) => void;
}

const GRADES = [
    {
        id: 10,
        title: "Vật Lý Lớp 10",
        subtitle: "Cơ Học & Năng Lượng",
        desc: "Mô tả chuyển động, 3 Định luật Newton, Công - Công suất, Động lượng và Cân bằng vật rắn.",
        badge: "10 CHƯƠNG CHUẨN GDPT 2018",
        icon: Atom,
        color: "#C83000",
        bgBadge: "bg-[#C83000] text-white"
    },
    {
        id: 11,
        title: "Vật Lý Lớp 11",
        subtitle: "Dao Động, Sóng & Điện Từ",
        desc: "Dao động điều hòa, Sóng cơ & Sóng âm, Giao thoa sóng, Tụ điện mạch RC, Định luật Ohm và Thấu kính mỏng.",
        badge: "10 CHƯƠNG CHUẨN GDPT 2018",
        icon: Zap,
        color: "#B45309",
        bgBadge: "bg-amber-600 text-white"
    },
    {
        id: 12,
        title: "Vật Lý Lớp 12",
        subtitle: "Nhiệt Động, Điện Từ & Hạt Nhân",
        desc: "Nhiệt lượng & Khí lý tưởng, Lực từ Lorentz, Cảm ứng Faraday, Dòng điện xoay chiều RLC, Lượng tử và Hạt nhân.",
        badge: "10 CHƯƠNG CHUẨN GDPT 2018",
        icon: Radio,
        color: "#263D5B",
        bgBadge: "bg-[#263D5B] text-white"
    }
];

const GradeSelector: React.FC<GradeSelectorProps> = ({ onSelectGrade }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 py-6">
            <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 border border-[#263D5B] text-[#C83000] text-xs font-black uppercase tracking-wider">
                    <BookOpen size={14} /> Sổ Tay Công Thức & Lý Thuyết Toàn Diện
                </div>
                <h2 className="text-3xl sm:text-5xl font-black text-[#263D5B] tracking-tight">
                    Chọn Khối Lớp Học Tập
                </h2>
                <p className="text-[#4B6382] text-sm sm:text-base font-medium max-w-xl mx-auto">
                    Biên soạn đầy đủ theo chương trình GDPT 2018 (Kết nối tri thức, Cánh diều, Chân trời sáng tạo).
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl px-4">
                {GRADES.map((grade) => {
                    const Icon = grade.icon;
                    return (
                        <div
                            key={grade.id}
                            onClick={() => onSelectGrade(grade.id)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onSelectGrade(grade.id);
                                }
                            }}
                            role="button"
                            tabIndex={0}
                            aria-label={`Chọn ${grade.title}`}
                            className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_8px_0_#263D5B] hover:translate-y-[-4px] hover:shadow-[0_12px_0_#263D5B] active:translate-y-[2px] transition-all cursor-pointer group"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B] group-hover:scale-105 transition-transform">
                                        <Icon size={28} className="text-[#C83000]" />
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border border-[#263D5B] ${grade.bgBadge}`}>
                                        Lớp {grade.id}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-black text-[#263D5B] mb-1 group-hover:text-[#C83000] transition-colors">
                                    {grade.title}
                                </h3>
                                <p className="text-xs font-black text-[#C83000] uppercase tracking-wide mb-3">
                                    {grade.subtitle}
                                </p>
                                <p className="text-xs text-[#4B6382] leading-relaxed font-medium mb-6">
                                    {grade.desc}
                                </p>
                            </div>

                            <button className="btn-3d btn-3d-primary w-full py-3 text-xs flex items-center justify-center gap-2">
                                <span>Khám Phá Bài Giảng & Công Thức</span>
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default GradeSelector;

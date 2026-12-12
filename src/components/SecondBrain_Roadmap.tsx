import React from 'react';
import { Rocket, Target, Zap, BrainCircuit, Users, Gamepad2, Globe, Sparkles, BookOpen, Star, Clock, Mic, Layout, Share2, Layers, Map } from 'lucide-react';

const ROADMAP = [
    {
        phase: "Giai Đoạn 1: Nền Tảng (Hiện Tại)",
        items: [
            { icon: BookOpen, title: "Smart Flashcards", desc: "Hệ thống lặp lại ngắt quãng (SRS) thông minh theo thuật toán SM-2." },
            { icon: BrainCircuit, title: "Mạng Lưới Tri Thức", desc: "Trực quan hóa liên kết kiến thức và công thức 3D." },
            { icon: Zap, title: "Quick Capture", desc: "Ghi chú nhanh với hỗ trợ định dạng công thức LaTeX." }
        ]
    },
    {
        phase: "Giai Đoạn 2: Trò Chơi Hóa (Tiếp Theo)",
        items: [
            { icon: Gamepad2, title: "Hệ Thống XP & Cấp Độ", desc: "Nhận điểm kinh nghiệm khi hoàn thành thẻ ôn tập và trắc nghiệm." },
            { icon: Target, title: "Nhiệm Vụ Hàng Ngày", desc: "Thử thách giải bài tập và làm thí nghiệm mỗi ngày." },
            { icon: Users, title: "Bảng Xếp Hạng", desc: "So sánh tiến độ học tập và chuỗi ngày rèn luyện." }
        ]
    },
    {
        phase: "Giai Đoạn 3: Trí Tuệ Nhân Tạo",
        items: [
            { icon: Sparkles, title: "Gia Sư AI Vật Lý", desc: "Hỏi đáp hiện tượng vật lý, gợi mở công thức với Gemini." },
            { icon: Layers, title: "Tự Động Phân Loại", desc: "AI tự động gắn thẻ và liên kết ghi chú với 14 phòng thí nghiệm." },
            { icon: Layout, title: "Tổng Hợp Kiến Thức", desc: "Tóm tắt đề cương ôn tập trọng tâm cho các kỳ thi." }
        ]
    },
    {
        phase: "Giai Đoạn 4: Hệ Sinh Thái",
        items: [
            { icon: Globe, title: "Vườn Tri Thức", desc: "Chia sẻ bộ thẻ flashcard và ghi chú giữa các học sinh." },
            { icon: Share2, title: "Học Tập Cộng Tác", desc: "Cùng làm thí nghiệm mô phỏng và trao đổi số liệu." },
            { icon: Rocket, title: "Đồng Bộ Thiết Bị", desc: "Học tập mượt mà trên cả máy tính, máy tính bảng và điện thoại." }
        ]
    },
    {
        phase: "Ý Tưởng Tương Lai",
        items: [
            { icon: Star, title: "Cây Kỹ Năng RPG", desc: "Mở khóa danh hiệu nhà khoa học (Galileo, Newton, Einstein)." },
            { icon: Clock, title: "Nhật Ký Tiến Bộ", desc: "Theo dõi sự thấu hiểu vật lý theo thời gian." },
            { icon: Mic, title: "Ghi Chú Giọng Nói", desc: "Chuyển lời giảng của thầy cô thành ghi chú thông minh." }
        ]
    }
];

const SecondBrain_Roadmap: React.FC = () => {
    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col pb-24 animate-[fadeIn_0.3s]">
            <div className="max-w-5xl mx-auto space-y-10 w-full">
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-[#263D5B] text-[#C83000] text-xs font-black uppercase tracking-wider">
                        <Map size={14} /> Tương Lai Nền Tảng
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-black text-[#263D5B] tracking-tight">
                        Lộ Trình Phát Triển Second Brain
                    </h1>
                    <p className="text-[#4B6382] max-w-2xl mx-auto text-sm sm:text-base font-medium">
                        Kế hoạch nâng cấp liên tục để biến việc học vật lý trở thành trải nghiệm khám phá sống động và đầy cảm hứng.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    {ROADMAP.map((phase, idx) => (
                        <div 
                            key={idx} 
                            className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 space-y-6 shadow-[0_6px_0_#263D5B] hover:translate-y-[-2px] hover:shadow-[0_8px_0_#263D5B] transition-all"
                        >
                            <div className="flex items-center gap-3 border-b-2 border-[#263D5B]/15 pb-4">
                                <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider border border-[#263D5B] ${
                                    idx === 0 ? 'bg-[#C83000] text-white shadow-[0_2px_0_#992400]' : 'bg-amber-100 text-[#263D5B]'
                                }`}>
                                    {phase.phase.split(':')[0]}
                                </span>
                                <span className="text-[#263D5B] font-bold text-xs sm:text-sm">{phase.phase.split(':')[1]}</span>
                            </div>

                            <div className="space-y-3">
                                {phase.items.map((item, i) => (
                                    <div 
                                        key={i} 
                                        className="flex gap-4 p-3.5 rounded-2xl bg-amber-50/60 border border-[#263D5B]/20 hover:border-[#263D5B] hover:bg-amber-50 transition-colors"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#263D5B] flex items-center justify-center shrink-0 shadow-[0_2px_0_#263D5B]">
                                            <item.icon size={20} className="text-[#C83000]" />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-[#263D5B] text-sm mb-0.5">{item.title}</h4>
                                            <p className="text-xs text-[#4B6382] font-medium leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center pt-4">
                    <p className="text-[#4B6382] font-mono text-xs uppercase tracking-widest font-bold">Physical Lab Project — 2026</p>
                </div>
            </div>
        </div>
    );
};

export default SecondBrain_Roadmap;

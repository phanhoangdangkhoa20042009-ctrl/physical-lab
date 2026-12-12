import React from 'react';
import { motion } from 'framer-motion';
import {
    Zap,
    ArrowRight,
    BrainCircuit,
    History,
    FlaskConical,
    Bot,
    Sparkles,
    Atom,
    Award,
    Flame,
    CheckCircle2,
    Compass
} from 'lucide-react';

interface HomeViewProps {
    onNavigate: (page: string) => void;
    onOpenLab?: (mode: string) => void;
}

const MotionDiv = motion.div as React.ComponentType<any>;

const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
    // Dynamic Time Greeting
    const [currentTime, setCurrentTime] = React.useState(new Date());

    // Load real user profile from localStorage
    const [userProfile] = React.useState(() => {
        try {
            const saved = localStorage.getItem('sb_profile');
            return saved ? JSON.parse(saved) : { level: 1, streak: 1, xp: 0, nextLevelXp: 1000 };
        } catch {
            return { level: 1, streak: 1, xp: 0, nextLevelXp: 1000 };
        }
    });

    React.useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const hour = currentTime.getHours();
    const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

    // Format Date: "Thứ Bảy, 14 tháng 11, 2026"
    const dateString = currentTime.toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (
        <div 
            className="h-full w-full overflow-y-auto custom-scroll min-h-screen relative selection:bg-amber-300 selection:text-[#263D5B]"
            style={{ 
                background: '#FAF7F0', 
                color: '#263D5B',
                fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" 
            }}
        >
            {/* Background Subtle Ambience with Doodle Dots */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none opacity-25">
                <div className="absolute top-[-5%] right-[-5%] w-[450px] h-[450px] bg-orange-300/30 rounded-full blur-[140px]" />
                <div className="absolute bottom-[-5%] left-[10%] w-[400px] h-[400px] bg-amber-200/40 rounded-full blur-[120px]" />
                <div 
                    className="absolute inset-0"
                    style={{
                        backgroundImage: 'radial-gradient(#263D5B 1px, transparent 1px)',
                        backgroundSize: '36px 36px',
                        opacity: 0.15
                    }}
                />
            </div>

            <main className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8 space-y-12 pb-36 relative">

                {/* =========================================================================
                    KHỐI 1: HERO HEADER (Skeuomorphic Doodle & Research Stamp)
                    ========================================================================= */}
                <header className="flex flex-col items-center justify-center pt-4 pb-2 md:py-8 text-center space-y-7 relative z-20">
                    
                    {/* Top Status & Date Bar — Clean, No Overlapping Elements */}
                    <div className="w-full flex justify-between items-center px-2 pb-2">
                        <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#263D5B] animate-pulse"></span>
                            <span className="text-xs font-black tracking-wider uppercase text-[#263D5B] font-mono">
                                {greeting} • Hệ thống trực tuyến
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#263D5B] bg-white px-3 py-1 rounded-full border border-[#263D5B]/30 shadow-sm font-mono">
                                {dateString}
                            </span>
                        </div>
                    </div>

                    {/* Laboratory Stamp Badge with Clear Margin */}
                    <MotionDiv
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="badge-stamp mb-2"
                    >
                        <Sparkles size={14} className="text-[#C83000]" />
                        <span>ĐỀ TÀI NGHIÊN CỨU KHOA HỌC KỸ THUẬT (KHKT) 2026</span>
                    </MotionDiv>

                    {/* Main Title with Clean Layout & Non-overlapping Doodle Underline */}
                    <div className="relative space-y-4 max-w-4xl mx-auto">
                        <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-tight text-[#263D5B]">
                            Physical{' '}
                            <span className="text-[#C83000] relative inline-flex flex-col items-center">
                                <span>Lab</span>
                                {/* Doodle Hand-drawn Marker Stroke Underline Placed Cleanly Below */}
                                <svg 
                                    className="w-full h-3 -mt-1 overflow-visible pointer-events-none" 
                                    viewBox="0 0 100 12" 
                                    preserveAspectRatio="none"
                                >
                                    <path 
                                        d="M2 6 Q 50 1, 98 5" 
                                        stroke="#F59E0B" 
                                        strokeWidth="3.5" 
                                        strokeLinecap="round" 
                                        fill="none" 
                                    />
                                </svg>
                            </span>
                        </h1>

                        <p className="text-lg md:text-2xl font-bold text-[#263D5B] max-w-3xl mx-auto pt-1 leading-snug">
                            Phòng Thí Nghiệm Vật Lý Ảo —{' '}
                            <span className="highlight-marker text-[#C83000]">
                                Mô Phỏng & Nghiên Cứu Đa Chiều
                            </span>
                        </p>

                        <p className="text-xs sm:text-sm text-[#475569] max-w-xl mx-auto italic pt-1 leading-relaxed">
                            "Nơi những quy luật của vũ trụ không chỉ là công thức, mà là một cuộc hành trình tìm về bản ngã của sự thật."
                        </p>
                    </div>

                    {/* Primary Tactile 3D Action Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                        <button
                            onClick={() => onNavigate('simulations')}
                            className="btn-3d btn-3d-orange text-sm sm:text-base"
                        >
                            <FlaskConical size={18} />
                            <span>Khởi Động Thí Nghiệm Ngay</span>
                            <ArrowRight size={18} />
                        </button>

                        <button
                            onClick={() => onNavigate('second_brain')}
                            className="btn-3d btn-3d-white text-sm sm:text-base"
                        >
                            <BrainCircuit size={18} className="text-[#263D5B]" />
                            <span>Khám Phá Second Brain</span>
                        </button>
                    </div>
                </header>

                {/* =========================================================================
                    KHỐI 2: STATS TELEMETRY (4 Thẻ đo lường .meter-card xúc giác)
                    ========================================================================= */}
                <section className="bg-white dark:bg-[#121620] border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 shadow-[0_8px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.15)] space-y-6">
                    
                    {/* Header of Stats Card */}
                    <div className="flex justify-between items-center pb-2 border-b-2 border-[#263D5B]/15">
                        <div className="flex items-center gap-3">
                            <span className="w-3.5 h-7 bg-[#C83000] rounded-md border-2 border-[#263D5B]"></span>
                            <div>
                                <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#263D5B] dark:text-white">
                                    Bảng Đo Thông Số Thực Nghiệm
                                </h2>
                                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                                    Hồ sơ học tập & tiến trình khám phá
                                </p>
                            </div>
                        </div>

                        <div className="badge-stamp text-[10px] sm:text-xs">
                            <Compass size={12} className="text-[#C83000]" />
                            <span>CHÍNH XÁC SGK</span>
                        </div>
                    </div>

                    {/* 4 Meter Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                        
                        {/* Meter 1: Level */}
                        <div className="meter-card">
                            <div className="flex justify-between items-start">
                                <span className="text-[11px] font-black uppercase tracking-wider text-[#263D5B] font-mono">
                                    CẤP ĐỘ HIỆN TẠI
                                </span>
                                <Award size={18} className="text-[#F59E0B]" />
                            </div>
                            <div className="my-3">
                                <span className="text-4xl font-black text-[#263D5B] tracking-tight">
                                    Lvl {userProfile.level}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                <span>Danh hiệu</span>
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#B45309] border border-[#B45309]/30">
                                    Explorer
                                </span>
                            </div>
                        </div>

                        {/* Meter 2: Streak */}
                        <div className="meter-card">
                            <div className="flex justify-between items-start">
                                <span className="text-[11px] font-black uppercase tracking-wider text-[#263D5B] font-mono">
                                    CHUỖI NGÀY HỌC
                                </span>
                                <Flame size={18} className="text-[#C83000]" />
                            </div>
                            <div className="my-3">
                                <span className="text-4xl font-black text-[#C83000] tracking-tight">
                                    {userProfile.streak}{' '}
                                    <span className="text-lg font-bold text-slate-600">Ngày</span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                <span>Tần suất</span>
                                <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                                    <CheckCircle2 size={12} /> Đều đặn
                                </span>
                            </div>
                        </div>

                        {/* Meter 3: Accuracy */}
                        <div className="meter-card">
                            <div className="flex justify-between items-start">
                                <span className="text-[11px] font-black uppercase tracking-wider text-[#263D5B] font-mono">
                                    ĐỘ CHÍNH XÁC SGK
                                </span>
                                <Atom size={18} className="text-sky-600" />
                            </div>
                            <div className="my-3">
                                <span className="text-4xl font-black text-[#263D5B] tracking-tight">
                                    85%
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                <span>Sai số đo</span>
                                <span className="text-[#C83000] font-extrabold">{'< 5%'}</span>
                            </div>
                        </div>

                        {/* Meter 4: XP */}
                        <div className="meter-card">
                            <div className="flex justify-between items-start">
                                <span className="text-[11px] font-black uppercase tracking-wider text-[#263D5B] font-mono">
                                    TỔNG ĐIỂM KINH NGHIỆM
                                </span>
                                <Zap size={18} className="text-[#F59E0B]" />
                            </div>
                            <div className="my-3">
                                <span className="text-3xl sm:text-4xl font-black text-[#263D5B] tracking-tight">
                                    {userProfile.xp.toLocaleString()}{' '}
                                    <span className="text-base font-bold text-[#C83000]">XP</span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                <span>Cấp kế tiếp</span>
                                <span>{userProfile.nextLevelXp.toLocaleString()} XP</span>
                            </div>
                        </div>
                    </div>

                    {/* Mechanical XP Progress Bar */}
                    <div className="space-y-2 pt-2">
                        <div className="flex justify-between items-center text-xs font-bold text-[#263D5B] dark:text-zinc-300 font-mono">
                            <span className="flex items-center gap-1.5">
                                <Zap size={14} className="text-[#F59E0B]" /> Tiến độ nâng Cấp {userProfile.level + 1}
                            </span>
                            <span>
                                {userProfile.xp.toLocaleString()} / {userProfile.nextLevelXp.toLocaleString()} XP
                            </span>
                        </div>
                        <div className="h-4 w-full bg-slate-100 dark:bg-black/40 border-2 border-[#263D5B] rounded-full overflow-hidden p-0.5 shadow-inner">
                            <MotionDiv
                                initial={{ width: 0 }}
                                animate={{ 
                                    width: `${Math.min(100, Math.max(5, (userProfile.xp / userProfile.nextLevelXp) * 100))}%` 
                                }}
                                transition={{ duration: 0.8 }}
                                className="h-full bg-gradient-to-r from-[#DC2626] via-[#C83000] to-[#F59E0B] rounded-full"
                            />
                        </div>
                    </div>
                </section>

                {/* =========================================================================
                    KHỐI 3: FEATURE CARDS & ISAAC NEWTON QUOTE (Giữ nguyên lưới 3 cột gốc)
                    ========================================================================= */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Col 1 & 2: Feature Cards */}
                    <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Second Brain Card */}
                        <div 
                            onClick={() => onNavigate('second_brain')}
                            className="group bg-white dark:bg-[#121620] border-[2.5px] border-[#263D5B] rounded-[24px] p-6 sm:p-7 shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(38,61,91,0.1)] flex flex-col justify-between h-72 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_9px_0_#263D5B,0_16px_28px_rgba(38,61,91,0.15)]"
                        >
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B]">
                                        <BrainCircuit size={26} className="text-[#B45309]" />
                                    </div>
                                    <span className="badge-stamp text-[10px]">
                                        SECOND BRAIN
                                    </span>
                                </div>
                                <h3 className="text-xl sm:text-2xl font-black text-[#263D5B] dark:text-white group-hover:text-[#C83000] transition-colors">
                                    Vũ Trụ Kiến Thức
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-2 leading-relaxed">
                                    Lưu trữ, liên kết mạng lưới nơ-ron và ghi nhớ công thức vật lý dài hạn qua sơ đồ tri thức 3D.
                                </p>
                            </div>

                            <div className="pt-4">
                                <span className="btn-3d btn-3d-white text-xs w-full">
                                    <span>Mở Vũ Trụ Tri Thức</span>
                                    <ArrowRight size={14} />
                                </span>
                            </div>
                        </div>

                        {/* 3D Simulation Card */}
                        <div 
                            onClick={() => onNavigate('simulations')}
                            className="group bg-white dark:bg-[#121620] border-[2.5px] border-[#263D5B] rounded-[24px] p-6 sm:p-7 shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(38,61,91,0.1)] flex flex-col justify-between h-72 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_9px_0_#263D5B,0_16px_28px_rgba(38,61,91,0.15)]"
                        >
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-orange-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B]">
                                        <FlaskConical size={26} className="text-[#C83000]" />
                                    </div>
                                    <span className="badge-stamp text-[10px] bg-red-100 text-[#DC2626]">
                                        MÔ PHỎNG 3D
                                    </span>
                                </div>
                                <h3 className="text-xl sm:text-2xl font-black text-[#263D5B] dark:text-white group-hover:text-[#C83000] transition-colors">
                                    Mô Phỏng Vật Lý
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-2 leading-relaxed">
                                    Thao tác con lắc, từ trường Faraday, tụ điện, và sóng trong không gian 3D đạt chuẩn 60 FPS.
                                </p>
                            </div>

                            <div className="pt-4">
                                <span className="btn-3d btn-3d-orange text-xs w-full">
                                    <span>Vào Phòng Thí Nghiệm</span>
                                    <ArrowRight size={14} />
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Col 3: Isaac Newton Logbook Quote Card */}
                    <div className="lg:col-span-1">
                        <section className="bg-[#FAF7F0] dark:bg-[#161D2B] border-[2.5px] border-[#263D5B] rounded-[24px] p-6 sm:p-7 shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(38,61,91,0.1)] h-full flex flex-col justify-between min-h-[280px]">
                            <div className="flex justify-between items-center border-b-2 border-[#263D5B]/20 pb-2">
                                <span className="text-[11px] font-black text-[#263D5B] dark:text-amber-300 font-mono">
                                    LOGBOOK #1687
                                </span>
                                <span className="text-xs text-slate-500 font-mono">PRINCIPIA</span>
                            </div>

                            <blockquote className="my-auto py-4 text-center space-y-3">
                                <p className="text-base sm:text-lg font-bold italic text-[#263D5B] dark:text-zinc-100 leading-relaxed font-['Quicksand',sans-serif]">
                                    "Cái đẹp của vũ trụ không chỉ ở sự thống nhất trong đa dạng, mà còn ở sự đa dạng trong thống nhất."
                                </p>
                            </blockquote>

                            <div className="flex items-center justify-center gap-3 pt-2 border-t-2 border-[#263D5B]/20">
                                <span className="h-0.5 w-6 bg-[#C83000]"></span>
                                <cite className="not-italic text-xs font-black tracking-widest text-[#263D5B] dark:text-amber-300 uppercase font-mono">
                                    Isaac Newton
                                </cite>
                                <span className="h-0.5 w-6 bg-[#C83000]"></span>
                            </div>
                        </section>
                    </div>
                </div>

                {/* =========================================================================
                    KHỐI 4: HISTORY FLOW (Dòng chảy Lịch sử — 3 Phiếu tư liệu lịch sử)
                    ========================================================================= */}
                <section className="bg-white dark:bg-[#121620] border-[2.5px] border-[#263D5B] rounded-[28px] overflow-hidden shadow-[0_8px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.15)]">
                    
                    {/* Header */}
                    <div 
                        onClick={() => onNavigate('history')}
                        className="p-5 sm:p-6 border-b-[2.5px] border-[#263D5B] flex justify-between items-center hover:bg-amber-50 dark:hover:bg-amber-500/5 transition-colors cursor-pointer"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_3px_0_#263D5B]">
                                <History size={22} className="text-[#263D5B]" />
                            </div>
                            <div>
                                <h2 className="text-sm sm:text-base font-black text-[#263D5B] dark:text-white uppercase tracking-wider">
                                    Dòng Chảy Lịch Sử Vật Lý
                                </h2>
                                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tight font-mono">
                                    Dấu mốc phát kiến khoa học vĩ đại
                                </p>
                            </div>
                        </div>

                        <span className="btn-3d btn-3d-white text-xs hidden sm:inline-flex py-1.5 px-3">
                            Xem tất cả <ArrowRight size={14} />
                        </span>
                    </div>

                    {/* 3 Historical Milestone Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#263D5B]">
                        
                        {/* 1687 */}
                        <div 
                            onClick={() => onNavigate('history')}
                            className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group space-y-2"
                        >
                            <span className="badge-stamp text-[10px] bg-amber-100 text-[#B45309]">
                                NĂM 1687
                            </span>
                            <h4 className="text-base sm:text-lg font-black text-[#263D5B] dark:text-zinc-100 group-hover:text-[#C83000] transition-colors">
                                Định luật Vạn vật hấp dẫn
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                                Isaac Newton xuất bản 'Principia', đặt nền móng cơ học cổ điển và giải thích chuyển động của các thiên thể.
                            </p>
                        </div>

                        {/* 1905 */}
                        <div 
                            onClick={() => onNavigate('history')}
                            className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group space-y-2"
                        >
                            <span className="badge-stamp text-[10px] bg-orange-100 text-[#C83000]">
                                NĂM 1905
                            </span>
                            <h4 className="text-base sm:text-lg font-black text-[#263D5B] dark:text-zinc-100 group-hover:text-[#C83000] transition-colors">
                                Thuyết Tương Đối Hẹp
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                                Albert Einstein công bố công thức vĩ đại $E=mc^2$, tái định nghĩa mối liên hệ giữa không gian và thời gian.
                            </p>
                        </div>

                        {/* 1927 */}
                        <div 
                            onClick={() => onNavigate('history')}
                            className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group space-y-2"
                        >
                            <span className="badge-stamp text-[10px] bg-red-100 text-[#DC2626]">
                                NĂM 1927
                            </span>
                            <h4 className="text-base sm:text-lg font-black text-[#263D5B] dark:text-zinc-100 group-hover:text-[#C83000] transition-colors">
                                Nguyên lý Bất định
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                                Werner Heisenberg mở đường cho cơ học lượng tử, hé lộ bản chất xác suất kỳ thú của thế giới vi mô.
                            </p>
                        </div>
                    </div>
                </section>

                {/* =========================================================================
                    KHỐI 5: TRỢ LÝ & GIÁM KHẢO AI (Physical Control Console Banner)
                    ========================================================================= */}
                <div 
                    onClick={() => onNavigate('ai_chat')} 
                    className="bg-white dark:bg-[#121620] border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 shadow-[0_8px_0_#263D5B,0_12px_24px_rgba(38,61,91,0.15)] flex flex-col md:flex-row items-center justify-between gap-6 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_0_#263D5B,0_16px_32px_rgba(38,61,91,0.2)]"
                >
                    <div className="flex items-center gap-5 w-full md:w-auto">
                        <div className="w-16 h-16 rounded-2xl bg-[#C83000] border-2 border-[#263D5B] flex items-center justify-center shadow-[0_4px_0_#263D5B] shrink-0">
                            <Bot size={34} className="text-white" />
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg sm:text-xl font-black text-[#263D5B] dark:text-white">
                                    Trợ Lý & Giám Khảo Khảo Sát AI
                                </h3>
                                <span className="badge-stamp text-[9px] py-0.5 px-2">
                                    PRO 2.0
                                </span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 font-semibold leading-relaxed">
                                Đánh giá kết quả thí nghiệm, giải thích hiện tượng theo SGK và gợi ý lộ trình nghiên cứu cá nhân hóa.
                            </p>
                        </div>
                    </div>

                    <div className="w-full md:w-auto shrink-0 flex justify-end">
                        <span className="btn-3d btn-3d-orange text-sm w-full md:w-auto">
                            <span>Bắt Đầu Trò Chuyện</span>
                            <ArrowRight size={16} />
                        </span>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default HomeView;

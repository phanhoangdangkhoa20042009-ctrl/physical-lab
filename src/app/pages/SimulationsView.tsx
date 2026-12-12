import React, { useState, Suspense } from 'react';
import { EquipmentChest } from '@/src/components/ui/EquipmentChest';
import { AnimatedSidebar } from '@/src/components/ui/core/AnimatedSidebar';

const createLazyComponent = (importFn: () => Promise<any>) => {
    const Component = React.lazy(importFn);
    (Component as any).preload = importFn;
    return Component;
};

const CircuitSimulator = createLazyComponent(() => import('@/src/components/circuit/CircuitSimulator'));
const ProjectileSim = createLazyComponent(() => import('@/src/components/ProjectileSim'));
const WaveSim = createLazyComponent(() => import('@/src/components/wave/WaveLab'));
const CapacitorLabPro = createLazyComponent(() => import('@/src/modules/lab-capacitor/CapacitorLabPro').then(module => ({ default: module.CapacitorLabPro })));
const OpticsLab = createLazyComponent(() => import('@/src/modules/lab-optics/OpticsLab'));
const DoublePendulumSim = createLazyComponent(() => import('@/src/components/capacitor/DoublePendulumSim'));
const FaradayLab = createLazyComponent(() => import('@/src/modules/lab-electromagnetism/FaradayLab'));
const InterferenceLab = createLazyComponent(() => import('@/src/modules/lab-wave/InterferenceLab'));
const CustomScenarioBuilder = createLazyComponent(() => import('@/src/components/simulations/CustomScenarioBuilder'));

const GasLab2D = createLazyComponent(() => import('@/src/modules/lab-thermodynamics/GasLab2D').then(m => ({ default: m.GasLab2D })));
const Electro3D = createLazyComponent(() => import('@/src/modules/lab-electromagnetism/Electro3D').then(m => ({ default: m.Electro3D })));
const AstronomyLab = createLazyComponent(() => import('@/src/modules/lab-solar/AstronomyLab'));
const PendulumLab = createLazyComponent(() => import('@/src/modules/lab-mechanics/PendulumLab'));

// New High-End Labs
const CollisionScene = createLazyComponent(() => import('@/src/components/collision/CollisionScene').then(module => ({ default: module.CollisionScene })));

// Mechanics 3D Labs

const LabLoading: React.FC = () => (
    <div className="flex h-full w-full items-center justify-center bg-[#FAF7F0] text-[#263D5B]">
        <div className="flex flex-col items-center gap-5">
            <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C83000] animate-spin"></div>
                <div className="absolute inset-2 rounded-full border border-transparent border-b-[#F59E0B] animate-spin" style={{animationDirection:'reverse', animationDuration:'600ms'}}></div>
            </div>
            <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-mono text-[#C83000] tracking-widest animate-pulse font-bold">KHỞI ĐỘNG PHÒNG THÍ NGHIỆM...</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">PHYSICAL LAB 60FPS</span>
            </div>
        </div>
    </div>
);

import { Home } from 'lucide-react';

interface SimulationsViewProps {
    initialMode?: 'projectile' | 'wave' | 'capacitor' | 'optics' | 'pendulum' | 'lab' | 'thermo' | 'faraday' | 'static' | 'interference' | 'builder' | 'collision_pro' | 'circuit' | 'astronomy';
    onNavigate?: (page: string) => void;
}

const SimulationsView: React.FC<SimulationsViewProps> = ({ initialMode, onNavigate }) => {
    const [mode, setMode] = useState<typeof initialMode>(initialMode || 'collision_pro');

    React.useEffect(() => {
        if (initialMode) {
            setMode(initialMode);
        }
    }, [initialMode]);

    // Phím tắt Esc hoặc Home để quay lại Dashboard
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onNavigate?.('home');
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onNavigate]);

    const modulePreloaders = React.useMemo<Record<string, () => Promise<any>>>(() => ({
        projectile: (ProjectileSim as any).preload,
        wave: (WaveSim as any).preload,
        capacitor: (CapacitorLabPro as any).preload,
        optics: (OpticsLab as any).preload,
        pendulum: (DoublePendulumSim as any).preload,
        lab: (PendulumLab as any).preload,
        faraday: (FaradayLab as any).preload,
        interference: (InterferenceLab as any).preload,
        builder: (CustomScenarioBuilder as any).preload,
        circuit: (CircuitSimulator as any).preload,
        thermo: (GasLab2D as any).preload,
        static: (Electro3D as any).preload,
        astronomy: (AstronomyLab as any).preload,
        collision_pro: (CollisionScene as any).preload,
    }), []);

    // Preload các lab phổ biến khi trình duyệt rảnh rỗi (idle) để mở lab không giật lag
    React.useEffect(() => {
        const idleCallback = (window as any).requestIdleCallback || ((cb: () => void) => setTimeout(cb, 1000));
        const handle = idleCallback(() => {
            modulePreloaders['collision_pro']?.().catch(() => {});
            modulePreloaders['projectile']?.().catch(() => {});
            modulePreloaders['circuit']?.().catch(() => {});
        });
        return () => {
            if ((window as any).cancelIdleCallback) {
                (window as any).cancelIdleCallback(handle);
            }
        };
    }, [modulePreloaders]);

    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mặc định thu gọn khi vào lab

    // Safe Color Map for Tailwind (Prevent PurgeCSS issues)
    const colorMap: Record<string, string> = {
        orange: 'text-orange-400 shadow-[inset_0_0_12px_rgba(251,146,60,0.15)] border-l-orange-400',
        rose: 'text-rose-400 shadow-[inset_0_0_12px_rgba(251,113,133,0.15)] border-l-rose-400',
        cyan: 'text-cyan-400 shadow-[inset_0_0_12px_rgba(34,211,238,0.15)] border-l-cyan-400',
        indigo: 'text-indigo-400 shadow-[inset_0_0_12px_rgba(129,140,248,0.15)] border-l-indigo-400',
        emerald: 'text-emerald-400 shadow-[inset_0_0_12px_rgba(52,211,153,0.15)] border-l-emerald-400',
        blue: 'text-blue-400 shadow-[inset_0_0_12px_rgba(96,165,250,0.15)] border-l-blue-400',
        purple: 'text-purple-400 shadow-[inset_0_0_12px_rgba(192,132,252,0.15)] border-l-purple-400',
        red: 'text-red-400 shadow-[inset_0_0_12px_rgba(248,113,113,0.15)] border-l-red-400',
        teal: 'text-teal-400 shadow-[inset_0_0_12px_rgba(45,212,191,0.15)] border-l-teal-400',
    };

    const NavButton = ({ id, icon: Icon, label, color }: { id: typeof mode, icon: any, label: string, color: string }) => (
        <button
            onClick={() => {
                setMode(id);
                if (window.innerWidth < 768) setIsSidebarOpen(false); // Auto-close on mobile
            }}
            aria-current={mode === id ? "page" : undefined}
            title={!isSidebarOpen ? label : undefined}
            aria-label={`Chuyển sang ${label}`}
            className={`flex items-center rounded-xl border-l-2 border-transparent transition-all w-full text-left whitespace-nowrap group hover:translate-x-1
                ${isSidebarOpen ? 'gap-3 px-4 py-2.5' : 'justify-center py-3 px-0'}
                ${mode === id ? `bg-white/5 ${colorMap[color]} font-bold` : 'text-slate-400 hover:text-white hover:bg-white/5 font-medium'}
            `}
        >
            <Icon size={18} className={mode === id ? 'animate-[glow-breathe_2s_infinite]' : 'group-hover:scale-110 transition-transform'} />
            {isSidebarOpen && <span className="text-sm transition-opacity duration-200 opacity-100">{label}</span>}
        </button>
    );

    return (
        <div className="flex h-full w-full overflow-hidden bg-[#FAF7F0]">
            {/* Animated premium glassmorphism sidebar */}
            <AnimatedSidebar 
                isOpen={isSidebarOpen} 
                setIsOpen={setIsSidebarOpen} 
                activeMode={mode || 'collision_pro'} 
                onSelectMode={(target) => setMode(target as any)} 
                onHoverMode={(targetId) => {
                    const preload = modulePreloaders[targetId];
                    if (preload) preload().catch(() => {});
                }}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden relative w-full">
                {/* Premium Header Bar */}
                <div className="h-14 border-b-[2.5px] border-[#263D5B] shrink-0 px-4 flex items-center gap-3 bg-white/95 backdrop-blur-md shadow-sm z-20">
                    {/* Nút toggle sidebar luôn hiển thị */}
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-1.5 rounded-xl border-2 border-[#263D5B] bg-white text-[#263D5B] shadow-[0_2px_0_#263D5B] hover:bg-amber-50 transition-colors mr-2 shrink-0"
                        title={isSidebarOpen ? "Thu gọn menu" : "Mở rộng menu"}
                    >
                        {isSidebarOpen ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                        )}
                    </button>
                    <div className="w-2.5 h-2.5 rounded-full bg-[#C83000] border border-[#263D5B] animate-pulse shrink-0"></div>
                    <div className="flex flex-col min-w-0">
                        <h2 className="font-black text-[#263D5B] text-sm uppercase tracking-wide leading-tight truncate">
                            {mode === 'projectile' && 'Chuyển động Ném Xiên'}
                            {mode === 'wave' && 'Sóng Cơ & Giao Thoa Sóng'}
                            {mode === 'capacitor' && 'Tụ Điện & Mạch Điện RC'}
                            {mode === 'optics' && 'Quang Hình Học Pro'}
                            {mode === 'pendulum' && 'Hệ Hỗn Loạn: Con lắc đôi'}
                            {mode === 'lab' && 'Thí Nghiệm Dao Động'}
                            {mode === 'thermo' && 'Nhiệt Động Lực Học — GasLab 2D'}
                            {mode === 'faraday' && 'Cảm Ứng Điện Từ Faraday'}
                            {mode === 'static' && 'Điện Tích & Điện Trường'}
                            {mode === 'interference' && 'Giao Thoa & Nhiễu Xạ Ánh Sáng'}
                            {mode === 'builder' && 'Physics Sandbox 2D'}
                            {mode === 'circuit' && 'Mạch Điện 2D Lab'}
                            {mode === 'collision_pro' && 'Va Chạm Đàn Hồi Pro 3D'}
                            {mode === 'astronomy' && 'Hệ Mặt Trời & Thiên Văn Học'}
                        </h2>
                        <p className="text-[10px] text-slate-500 font-mono font-bold leading-tight hidden md:block">PHYSICAL LAB — VẬT LÝ PHỔ THÔNG VIỆT NAM</p>
                    </div>
                    <div className="ml-auto flex items-center gap-3 shrink-0">
                        {onNavigate && (
                            <button
                                onClick={() => onNavigate('home')}
                                className="btn-3d btn-3d-white text-xs py-1.5 px-3"
                                title="Quay về Trang Chủ (Phím tắt: Esc)"
                            >
                                <Home size={14} className="text-[#C83000]" />
                                <span className="hidden sm:inline">Trang Chủ</span>
                            </button>
                        )}
                        <div className="badge-stamp text-[10px] text-[#263D5B] bg-emerald-50 border-[#263D5B] hidden md:flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="font-mono">TRẠNG THÁI: TRỰC TUYẾN</span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 relative overflow-hidden bg-[#FAF7F0]">
                    {/* Bọc Suspense độc lập cho từng lab để tránh ảnh hưởng chéo và giật màn hình */}
                    {mode === 'projectile' && <Suspense fallback={<LabLoading />}><ProjectileSim /></Suspense>}
                    {mode === 'wave' && <Suspense fallback={<LabLoading />}><WaveSim /></Suspense>}
                    {mode === 'capacitor' && <Suspense fallback={<LabLoading />}><CapacitorLabPro /></Suspense>}
                    {mode === 'optics' && <Suspense fallback={<LabLoading />}><OpticsLab /></Suspense>}
                    {mode === 'pendulum' && <Suspense fallback={<LabLoading />}><DoublePendulumSim /></Suspense>}
                    {mode === 'lab' && <Suspense fallback={<LabLoading />}><PendulumLab /></Suspense>}
                    {mode === 'faraday' && <Suspense fallback={<LabLoading />}><FaradayLab /></Suspense>}
                    {mode === 'interference' && <Suspense fallback={<LabLoading />}><InterferenceLab /></Suspense>}
                    {mode === 'builder' && <Suspense fallback={<LabLoading />}><CustomScenarioBuilder /></Suspense>}
                    {mode === 'circuit' && <Suspense fallback={<LabLoading />}><CircuitSimulator /></Suspense>}
                    {mode === 'thermo' && <Suspense fallback={<LabLoading />}><GasLab2D /></Suspense>}
                    {mode === 'static' && <Suspense fallback={<LabLoading />}><Electro3D /></Suspense>}
                    {mode === 'astronomy' && <Suspense fallback={<LabLoading />}><AstronomyLab /></Suspense>}
                    {mode === 'collision_pro' && <Suspense fallback={<LabLoading />}><CollisionScene /></Suspense>}
                </div>
            </div>
            <EquipmentChest onSelectModule={(target) => setMode(target as any)} />
        </div>
    );
};

export default SimulationsView;

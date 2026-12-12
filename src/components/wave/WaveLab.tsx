import React, { useState, Suspense } from 'react';
import { Waves, Activity, Layers } from 'lucide-react';
import RippleTank3D from './RippleTank3D';
import StandingWave3D from './StandingWave3D';

const WaterSlitLab3D = React.lazy(() => import('./WaterSlitLab3D'));

const WaveLab: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'ripple' | 'standing' | 'slit'>('ripple');

    return (
        <div className="flex flex-col h-full w-full bg-[#050808] relative">
            {/* Sub-nav for Wave Lab */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[60] flex gap-2 p-1.5 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.8)]">
                <button
                    onClick={() => setActiveTab('ripple')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        activeTab === 'ripple' 
                            ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <Waves size={16} /> Giao thoa sóng nước (2 nguồn)
                </button>
                <button
                    onClick={() => setActiveTab('standing')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        activeTab === 'standing' 
                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <Activity size={16} /> Sóng dừng & Họa âm
                </button>
                <button
                    onClick={() => setActiveTab('slit')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        activeTab === 'slit' 
                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <Layers size={16} /> Sóng nước qua khe chắn 2D/3D
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 w-full h-full relative">
                <div style={{ display: activeTab === 'ripple' ? 'block' : 'none', position: 'absolute', inset: 0 }}>
                    <RippleTank3D />
                </div>
                <div style={{ display: activeTab === 'standing' ? 'block' : 'none', position: 'absolute', inset: 0 }}>
                    <StandingWave3D />
                </div>
                <div style={{ display: activeTab === 'slit' ? 'block' : 'none', position: 'absolute', inset: 0 }}>
                    <Suspense fallback={<div className="flex h-full items-center justify-center text-slate-400">Đang tải mô phỏng sóng nước...</div>}>
                        <WaterSlitLab3D />
                    </Suspense>
                </div>
            </div>
        </div>
    );
};

export default WaveLab;

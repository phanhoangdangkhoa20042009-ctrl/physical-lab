import React, { useState, createRef } from 'react';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';
import { RefreshCw, Play, Pause, ChevronLeft, ChevronRight, Activity, Trash2, Plus, Zap } from 'lucide-react';

const Slider = ({ label, value, min, max, onChange, unit, step }: any) => (
    <div className="mb-3">
        <div className="flex justify-between text-[11px] text-[#475569] mb-1 font-mono">
            <span className="font-bold text-[#263D5B]">{label}</span>
            <span className="text-[#C83000] font-black">{value.toFixed(step && step < 0.1 ? 2 : 1)} {unit}</span>
        </div>
        <input
            type="range"
            aria-label={label}
            min={min}
            max={max}
            step={step || (max - min) / 100}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full accent-[#C83000] cursor-pointer"
        />
    </div>
);

const BallCard = ({ ball, onUpdate, onDelete, canDelete }: any) => {
    const constantSize = useCollisionStore(s => s.constantSize);

    const speed = Math.sqrt(ball.velocity[0] ** 2 + ball.velocity[2] ** 2);
    const ke = 0.5 * ball.mass * speed * speed;
    const p = ball.mass * speed;

    const handleNumChange = (field: string, val: number) => {
        if (isNaN(val)) return;

        let newPos = [...ball.position];
        let newVel = [...ball.velocity];
        let newMass = ball.mass;
        let newRadius = ball.radius;

        if (field === 'x') newPos[0] = val;
        if (field === 'z') newPos[2] = val;
        if (field === 'vx') newVel[0] = val;
        if (field === 'vz') newVel[2] = val;
        if (field === 'mass') {
            if (val <= 0.05) return;
            newMass = val;
            if (!constantSize) {
                newRadius = Math.max(0.2, 0.45 * Math.pow(newMass / 1.0, 1 / 3));
            }
        }

        onUpdate(ball.id, newPos, newVel, newMass, newRadius);
    };

    return (
        <div className="bg-white border-2 border-[#263D5B] rounded-xl p-3 space-y-2.5 relative overflow-hidden shadow-[0_2px_0_#263D5B]">
            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-[#263D5B]/20 pb-2">
                <div className="flex items-center gap-2">
                    <div 
                        className="w-4 h-4 rounded-full border-2 border-[#263D5B] shadow-sm" 
                        style={{ backgroundColor: ball.color }} 
                    />
                    <span className="font-black text-xs text-[#263D5B]">Vật Thể #{ball.id}</span>
                    <span className="text-[10px] text-[#475569] font-mono font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-[#263D5B]/20">r = {ball.radius.toFixed(2)}m</span>
                </div>
                {canDelete && (
                    <button 
                        onClick={() => onDelete(ball.id)}
                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Xóa bóng này"
                    >
                        <Trash2 size={13} />
                    </button>
                )}
            </div>
            
            {/* Live Metrics */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-[#FAF7F0] p-1.5 rounded-lg border border-[#263D5B]/20">
                <div className="text-[#475569]">
                    Động năng: <span className="text-[#C83000] font-black">{ke.toFixed(2)} J</span>
                </div>
                <div className="text-[#475569]">
                    Động lượng: <span className="text-[#263D5B] font-black">{p.toFixed(2)} Ns</span>
                </div>
            </div>

            {/* Mass Input */}
            <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#475569] font-mono">
                    <span className="font-bold text-[#263D5B]">Khối lượng (m):</span>
                    <span className="text-[#C83000] font-black">{ball.mass.toFixed(1)} kg</span>
                </div>
                <input 
                    type="range"
                    min={0.2}
                    max={5.0}
                    step={0.1}
                    value={ball.mass}
                    onChange={(e) => handleNumChange('mass', parseFloat(e.target.value))}
                    className="w-full accent-[#C83000] cursor-pointer"
                />
            </div>

            {/* Position and Velocity Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#263D5B]/20">
                <div>
                    <span className="text-[9px] text-[#475569] font-bold block mb-1 uppercase font-mono">TỌA ĐỘ (X, Z)</span>
                    <div className="grid grid-cols-2 gap-1">
                        <input 
                            type="number" 
                            step="0.2"
                            aria-label={`Tọa độ X bóng ${ball.id}`}
                            className="bg-white border border-[#263D5B] rounded px-1.5 py-0.5 text-center text-xs text-[#263D5B] font-mono font-bold focus:border-[#C83000] outline-none shadow-sm"
                            value={ball.position[0].toFixed(1)} 
                            onChange={(e) => handleNumChange('x', parseFloat(e.target.value))} 
                        />
                        <input 
                            type="number" 
                            step="0.2"
                            aria-label={`Tọa độ Z bóng ${ball.id}`}
                            className="bg-white border border-[#263D5B] rounded px-1.5 py-0.5 text-center text-xs text-[#263D5B] font-mono font-bold focus:border-[#C83000] outline-none shadow-sm"
                            value={ball.position[2].toFixed(1)} 
                            onChange={(e) => handleNumChange('z', parseFloat(e.target.value))} 
                        />
                    </div>
                </div>

                <div>
                    <span className="text-[9px] text-[#475569] font-bold block mb-1 uppercase font-mono">VẬN TỐC (Vx, Vz)</span>
                    <div className="grid grid-cols-2 gap-1">
                        <input 
                            type="number" 
                            step="0.5"
                            aria-label={`Vận tốc Vx bóng ${ball.id}`}
                            className="bg-white border border-[#263D5B] rounded px-1.5 py-0.5 text-center text-xs text-[#C83000] font-mono font-bold focus:border-[#C83000] outline-none shadow-sm"
                            value={ball.velocity[0].toFixed(1)} 
                            onChange={(e) => handleNumChange('vx', parseFloat(e.target.value))} 
                        />
                        <input 
                            type="number" 
                            step="0.5"
                            aria-label={`Vận tốc Vz bóng ${ball.id}`}
                            className="bg-white border border-[#263D5B] rounded px-1.5 py-0.5 text-center text-xs text-[#C83000] font-mono font-bold focus:border-[#C83000] outline-none shadow-sm"
                            value={ball.velocity[2].toFixed(1)} 
                            onChange={(e) => handleNumChange('vz', parseFloat(e.target.value))} 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export const liveDataRef = createRef<HTMLDivElement>();

export const CollisionBottomDock = () => {
    const {
        elasticity, timeScale, showVectors, showTrails, showCom,
        showPrediction, showEnergyGraph, showMomentum, showValues,
        showForceWeight, showForceDrag, showForceNormal,
        gravity, airResistance, friction, wallSize,
        balls, isPaused, activePreset,
        setElasticity, setTimeScale, toggleOption,
        setGravity, setAirResistance, setFriction, setWallSize,
        setPreset, addBall, updateBall, setIsPaused, reset, triggerStep
    } = useCollisionStore();

    const [isCollapsed, setIsCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState<'system' | 'display' | 'data'>('system');

    const deleteBall = (id: number) => {
        useCollisionStore.setState(state => ({
            balls: state.balls.filter(b => b.id !== id)
        }));
    };

    return (
        <>
            <div 
                className={`shrink-0 h-full bg-[#FAF7F0]/95 backdrop-blur-2xl border-r-[2.5px] border-[#263D5B] shadow-[4px_0_0_#263D5B] flex flex-col z-40 relative transition-all duration-300 pointer-events-auto
                    ${isCollapsed ? 'w-0 overflow-hidden border-r-0' : 'w-[320px]'}`}
            >
                {/* DOCK HEADER */}
                <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#263D5B] bg-white shrink-0">
                    <span className="text-[#263D5B] font-black text-xs tracking-wider uppercase flex items-center gap-1.5 font-mono">
                        <Zap size={14} className="text-[#C83000]" /> BẢNG ĐIỀU KHIỂN VA CHẠM
                    </span>
                    <button 
                        onClick={() => setIsCollapsed(true)} 
                        className="p-1 hover:bg-amber-100 rounded-lg transition-colors text-[#263D5B] border border-transparent hover:border-[#263D5B] cursor-pointer"
                        title="Thu gọn"
                    >
                        <ChevronLeft size={18} />
                    </button>
                </div>

                {/* PHYSICS CONTROL BUTTONS */}
                <div className="p-3 border-b-2 border-[#263D5B] flex gap-2 bg-white/70 shrink-0">
                    <button 
                        onClick={() => setIsPaused(!isPaused)} 
                        className={`flex-1 py-2 text-xs font-black flex items-center justify-center gap-1.5 btn-3d cursor-pointer ${
                            isPaused 
                                ? 'btn-3d-orange' 
                                : 'btn-3d-white text-[#C83000] border-[#C83000]'
                        }`}
                    >
                        {isPaused ? <><Play size={14} /> TIẾP TỤC</> : <><Pause size={14} /> TẠM DỪNG</>}
                    </button>
                    {isPaused && (
                        <button 
                            onClick={triggerStep} 
                            className="px-2.5 py-2 btn-3d btn-3d-white text-[#263D5B] text-xs font-black cursor-pointer"
                            title="Bước tiếp theo (Step)"
                        >
                            ▶|
                        </button>
                    )}
                    <button 
                        onClick={reset} 
                        className="px-3 py-2 btn-3d btn-3d-white text-[#263D5B] text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                        <RefreshCw size={14} /> ĐẶT LẠI
                    </button>
                </div>

                {/* TABS SELECTOR */}
                <div className="flex border-b-2 border-[#263D5B] bg-[#F4EEDF] p-1 gap-1 shrink-0">
                    <button 
                        onClick={() => setActiveTab('system')} 
                        className={`flex-1 py-2 text-center text-[10px] font-black tracking-wider transition-all rounded-lg cursor-pointer ${
                            activeTab === 'system' 
                                ? 'bg-white text-[#C83000] shadow-[0_2px_0_#263D5B] border border-[#263D5B]' 
                                : 'text-[#475569] hover:text-[#263D5B]'
                        }`}
                    >
                        HỆ THỐNG
                    </button>
                    <button 
                        onClick={() => setActiveTab('display')} 
                        className={`flex-1 py-2 text-center text-[10px] font-black tracking-wider transition-all rounded-lg cursor-pointer ${
                            activeTab === 'display' 
                                ? 'bg-white text-[#C83000] shadow-[0_2px_0_#263D5B] border border-[#263D5B]' 
                                : 'text-[#475569] hover:text-[#263D5B]'
                        }`}
                    >
                        HIỂN THỊ
                    </button>
                    <button 
                        onClick={() => setActiveTab('data')} 
                        className={`flex-1 py-2 text-center text-[10px] font-black tracking-wider transition-all rounded-lg cursor-pointer ${
                            activeTab === 'data' 
                                ? 'bg-white text-[#C83000] shadow-[0_2px_0_#263D5B] border border-[#263D5B]' 
                                : 'text-[#475569] hover:text-[#263D5B]'
                        }`}
                    >
                        BÓNG ({balls.length})
                    </button>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 p-4 overflow-y-auto text-[#263D5B] space-y-4 custom-scroll">
                    
                    {/* TAB: SYSTEM */}
                    {activeTab === 'system' && (
                        <>
                            <div>
                                <h4 className="text-[11px] text-[#263D5B] font-black mb-2 tracking-wider uppercase flex items-center gap-1.5 border-b-2 border-[#263D5B]/20 pb-1 font-mono">
                                    <Activity size={12} className="text-[#C83000]" /> BẢN MẪU THÍ NGHIỆM
                                </h4>
                                <div className="flex flex-col gap-1.5">
                                    {[
                                        { key: 'newton_cradle', label: 'Newton Cradle 1D (e=1)', icon: '⚙', color: 'text-[#263D5B]' },
                                        { key: 'heat_dissipation', label: 'Va chạm dính & Tỏa nhiệt', icon: '🔥', color: 'text-[#C83000]' },
                                        { key: 'billiard_split', label: 'Bida phân tách 2D (90°)', icon: '🎱', color: 'text-amber-600' },
                                        { key: 'magnus_effect', label: 'Quỹ đạo Magnus xoáy cong', icon: '🌀', color: 'text-emerald-600' },
                                        { key: 'gravity_chaos', label: 'Hộp hỗn loạn 3D (Trọng lực)', icon: '📦', color: 'text-indigo-600' },
                                    ].map(presetItem => {
                                        const isActive = activePreset === presetItem.key;
                                        return (
                                            <button 
                                                key={presetItem.key}
                                                onClick={() => setPreset(presetItem.key as any)} 
                                                className={`py-2 px-3 text-[11px] text-left rounded-xl border-2 transition-all flex items-center justify-between w-full cursor-pointer
                                                    ${isActive 
                                                        ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B] font-black' 
                                                        : 'bg-white border-[#263D5B]/30 text-[#263D5B] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm font-bold'}`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className={presetItem.color}>{presetItem.icon}</span>
                                                    <span>{presetItem.label}</span>
                                                </div>
                                                {isActive && (
                                                    <span className="w-2 h-2 rounded-full bg-[#C83000] border border-[#263D5B] animate-pulse" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-[11px] text-[#263D5B] font-black mb-2 tracking-wider uppercase border-b-2 border-[#263D5B]/20 pb-1 font-mono">
                                    TÍNH CHẤT VA CHẠM
                                </h4>
                                <div className="flex gap-1.5 mb-3">
                                    <button 
                                        onClick={() => setElasticity(1.0)} 
                                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg border-2 transition-all cursor-pointer ${
                                            elasticity === 1.0 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        Đàn Hồi
                                    </button>
                                    <button 
                                        onClick={() => setElasticity(0.5)} 
                                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg border-2 transition-all cursor-pointer ${
                                            elasticity === 0.5 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        Mềm
                                    </button>
                                    <button 
                                        onClick={() => setElasticity(0.0)} 
                                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg border-2 transition-all cursor-pointer ${
                                            elasticity === 0.0 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        Dính
                                    </button>
                                </div>
                                <Slider label="Hệ Số Đàn Hồi (e)" value={elasticity} min={0.0} max={1.0} unit="" onChange={setElasticity} />
                            </div>

                            <div>
                                <h4 className="text-[11px] text-[#263D5B] font-black mb-2 tracking-wider uppercase border-b-2 border-[#263D5B]/20 pb-1 font-mono">
                                    MÔI TRƯỜNG VẬT LÝ
                                </h4>
                                <div className="space-y-2">
                                    <Slider label="Trọng Lực Y (g)" value={gravity} min={-20} max={20} unit="m/s²" onChange={setGravity} />
                                    <Slider label="Ma Sát Sàn (μ)" value={friction} min={0.0} max={1.0} unit="" onChange={setFriction} />
                                    <Slider label="Lực Cản Không Khí" value={airResistance} min={0.0} max={0.1} step={0.005} unit="" onChange={setAirResistance} />
                                    <Slider label="Kích Thước Sàn Đấu" value={wallSize} min={2} max={10} unit="m" onChange={setWallSize} />
                                </div>
                            </div>
                        </>
                    )}

                    {/* TAB: DISPLAY */}
                    {activeTab === 'display' && (
                        <div className="space-y-4">
                            <div>
                                <h4 className="text-[11px] text-[#263D5B] font-black mb-2 tracking-wider uppercase border-b-2 border-[#263D5B]/20 pb-1 font-mono">
                                    VECTOR ĐẠI LƯỢNG VẬT LÝ
                                </h4>
                                <div className="grid grid-cols-2 gap-2">
                                    <button 
                                        onClick={() => toggleOption('showVectors')} 
                                        className={`p-2.5 rounded-xl border-2 text-[11px] font-black flex flex-col items-center gap-1 transition-all cursor-pointer ${
                                            showVectors 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        <span className="text-sm">→</span> Vận Tốc (v)
                                    </button>
                                    <button 
                                        onClick={() => toggleOption('showMomentum')} 
                                        className={`p-2.5 rounded-xl border-2 text-[11px] font-black flex flex-col items-center gap-1 transition-all cursor-pointer ${
                                            showMomentum 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        <span className="text-sm">⇒</span> Động Lượng (p)
                                    </button>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-[11px] text-[#263D5B] font-black mb-2 tracking-wider uppercase border-b-2 border-[#263D5B]/20 pb-1 font-mono">
                                    CÁC LỰC TÁC DỤNG
                                </h4>
                                <div className="grid grid-cols-3 gap-1.5">
                                    <button 
                                        onClick={() => toggleOption('showForceWeight')} 
                                        className={`p-2 rounded-lg border-2 text-[10px] font-black transition-all text-center cursor-pointer ${
                                            showForceWeight 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        Trọng Lực P
                                    </button>
                                    <button 
                                        onClick={() => toggleOption('showForceDrag')} 
                                        className={`p-2 rounded-lg border-2 text-[10px] font-black transition-all text-center cursor-pointer ${
                                            showForceDrag 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        Lực Cản Fc
                                    </button>
                                    <button 
                                        onClick={() => toggleOption('showForceNormal')} 
                                        className={`p-2 rounded-lg border-2 text-[10px] font-black transition-all text-center cursor-pointer ${
                                            showForceNormal 
                                                ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                        }`}
                                    >
                                        Phản Lực N
                                    </button>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-[11px] text-[#263D5B] font-black mb-2 tracking-wider uppercase border-b-2 border-[#263D5B]/20 pb-1 font-mono">
                                    CÔNG CỤ PHÂN TÍCH
                                </h4>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { key: 'showValues', label: 'Thông Số Trực Quan', active: showValues },
                                        { key: 'showTrails', label: 'Vệt Quỹ Đạo', active: showTrails },
                                        { key: 'showCom', label: 'Tâm Khối (COM)', active: showCom },
                                        { key: 'showPrediction', label: 'Dự Đoán Quỹ Đạo', active: showPrediction },
                                        { key: 'showEnergyGraph', label: 'Đồ Thị Động Năng', active: showEnergyGraph },
                                    ].map(({ key, label, active }) => (
                                        <button 
                                            key={key} 
                                            onClick={() => toggleOption(key as any)} 
                                            className={`py-2 rounded-xl border-2 text-[11px] font-black transition-all text-center cursor-pointer ${
                                                active 
                                                    ? 'bg-amber-100 border-[#263D5B] text-[#C83000] shadow-[0_2px_0_#263D5B]' 
                                                    : 'bg-white border-[#263D5B]/30 text-[#475569] hover:border-[#263D5B] hover:bg-amber-50 shadow-sm'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: DATA */}
                    {activeTab === 'data' && (
                        <div className="space-y-4">
                            <button 
                                onClick={() => {
                                    const newId = balls.length > 0 ? Math.max(...balls.map(b => b.id)) + 1 : 1;
                                    const colors = ['#ef4444', '#06b6d4', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#3b82f6'];
                                    addBall({
                                        id: newId, 
                                        position: [(Math.random() - 0.5) * 3, 0.5, (Math.random() - 0.5) * 3],
                                        velocity: [(Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4],
                                        mass: 1.0, 
                                        radius: 0.45, 
                                        color: colors[newId % colors.length]
                                    });
                                }} 
                                className="w-full py-2.5 btn-3d btn-3d-orange text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                <Plus size={14} /> THÊM BÓNG MỚI
                            </button>
                            
                            <div className="space-y-3">
                                {balls.map(b => (
                                    <BallCard 
                                        key={b.id} 
                                        ball={b} 
                                        onUpdate={updateBall} 
                                        onDelete={deleteBall}
                                        canDelete={balls.length > 1}
                                    />
                                ))}
                            </div>

                            {/* Live Physics Telemetry */}
                            <div className="pt-2 border-t-2 border-[#263D5B]/20">
                                <span className="text-[10px] text-[#263D5B] font-black block mb-1.5 uppercase font-mono">
                                    BÁO CÁO THỜI GIAN THỰC
                                </span>
                                <div ref={liveDataRef} className="text-[10px] font-mono text-[#263D5B] bg-white border-2 border-[#263D5B] p-2.5 rounded-xl shadow-[0_2px_0_#263D5B] overflow-x-auto" />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Collapsed floating open button */}
            {isCollapsed && (
                <button
                    onClick={() => setIsCollapsed(false)}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-50 p-2.5 bg-white border-y-2 border-r-2 border-[#263D5B] rounded-r-xl text-[#C83000] hover:bg-amber-50 transition-all shadow-[4px_0_0_#263D5B] pointer-events-auto cursor-pointer"
                    title="Mở bảng điều khiển"
                >
                    <ChevronRight size={20} className="animate-pulse" />
                </button>
            )}
        </>
    );
};

import React, { useState } from 'react';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import InteractiveSlider from './core/InteractiveSlider';
import PhysicsSwitch from './core/PhysicsSwitch';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Power, Settings2, SlidersHorizontal, Camera, BarChart2 } from 'lucide-react';

const MotionDiv = motion.div as any;

export const ControlPanel = () => {
    const {
        waterFlow, setWaterFlow,
        magnetStrength, setMagnetStrength, polarity,
        loopArea, loopCount, setLoopCount,
        showFieldLines, showCompass, showFieldMeter, showElectrons, toggleView,
        turbineRadius, omega, emf, flux, gateOpen, setGateOpen
    } = useGeneratorStore();

    const [collapsed, setCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState<'controls' | 'data'>('controls');

    // Calculate derived values for experimental data
    const rpm = Math.abs(omega) * (60 / (2 * Math.PI));
    const voltage = Math.abs(emf);
    const power = (voltage * voltage) / 100; // Simplified power calculation (V²/R)
    const efficiency = Math.min((power / (Math.max(1, waterFlow) * 10)) * 100, 100);

    const DataDisplay = ({ label, value, unit, color = "text-cyan-300" }: any) => (
        <div className="flex justify-between items-center py-2.5 border-b border-white/5 group hover:bg-white/5 px-2 rounded transition-colors">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
            <span className={`text-sm font-bold ${color} font-mono tracking-wider drop-shadow-[0_0_8px_currentColor]`}>{value} <span className="text-[10px] text-slate-500">{unit}</span></span>
        </div>
    );

    return (
        <MotionDiv 
            layout
            className={`absolute bottom-6 right-6 bg-[#0c0f17]/80 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)] transition-all overflow-hidden ${collapsed ? 'w-[72px] h-[72px] rounded-full flex items-center justify-center cursor-pointer hover:bg-white/10' : 'w-[400px] max-h-[85vh]'}`}
            onClick={() => collapsed && setCollapsed(false)}
        >
            {collapsed ? (
                <Settings2 size={28} className="text-cyan-400 animate-spin-slow" />
            ) : (
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="p-5 flex justify-between items-center cursor-pointer border-b border-white/5 bg-gradient-to-r from-white/5 to-transparent relative overflow-hidden" onClick={() => setCollapsed(true)}>
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/5 pointer-events-none"></div>
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="p-2 bg-cyan-500/20 rounded-xl border border-cyan-500/30">
                                <Power size={20} className="text-cyan-400" />
                            </div>
                            <div>
                                <h2 className="font-black text-white text-sm tracking-widest uppercase drop-shadow-md">Tua-bin Thủy Điện</h2>
                                <p className="text-[10px] text-cyan-400/80 font-bold tracking-widest uppercase mt-0.5">Control Center</p>
                            </div>
                        </div>
                        <button className="text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors relative z-10">
                            ➖
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex p-2 gap-2 bg-black/40 border-b border-white/5">
                        <button
                            onClick={() => setActiveTab('controls')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'controls' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
                        >
                            <SlidersHorizontal size={14} /> Điều Khiển
                        </button>
                        <button
                            onClick={() => setActiveTab('data')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'data' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
                        >
                            <BarChart2 size={14} /> Dữ Liệu
                        </button>
                    </div>

                    <div className="p-5 overflow-y-auto custom-scroll flex-1">
                        <AnimatePresence mode="wait">
                            {activeTab === 'controls' ? (
                                <MotionDiv 
                                    key="controls"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-6"
                                >
                                    {/* Hydro Parameters */}
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none group-hover:bg-cyan-500/20 transition-colors duration-500"></div>
                                        <h3 className="text-cyan-400 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2 drop-shadow-md">
                                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span> THÔNG SỐ THỦY LỰC
                                        </h3>
                                        <InteractiveSlider label="Mực Nước Hồ Chứa" value={waterFlow} min={0} max={100} step={1} onChange={setWaterFlow} unit="%" glowColor="cyan" />
                                        <InteractiveSlider label="Độ Mở Cổng Xả" value={gateOpen} min={0} max={100} step={1} onChange={setGateOpen} unit="%" glowColor="cyan" />
                                    </div>

                                    {/* Generator Parameters */}
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none group-hover:bg-orange-500/20 transition-colors duration-500"></div>
                                        <h3 className="text-orange-400 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2 drop-shadow-md">
                                            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shadow-[0_0_8px_#fb923c]"></span> THÔNG SỐ MÁY PHÁT
                                        </h3>
                                        <InteractiveSlider label="Cường Độ Nam Châm" value={magnetStrength} min={0} max={2} step={0.1} onChange={setMagnetStrength} unit="T" glowColor="orange" />

                                        <div className="mt-5">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Số Vòng Dây (Cuộn Thu)</span>
                                            <div className="flex gap-2 bg-black/40 p-1.5 rounded-xl border border-white/5">
                                                {[1, 2, 3].map(n => (
                                                    <button
                                                        key={n}
                                                        onClick={() => setLoopCount(n * 50)}
                                                        className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${loopCount === n * 50 ? 'bg-orange-500 text-white shadow-[0_0_15px_rgba(249,115,22,0.4)]' : 'text-slate-500 hover:text-slate-300 hover:bg-white/10'}`}
                                                    >
                                                        {n * 50} Vòng
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Display Tools */}
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                        <h4 className="text-emerald-400 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2 drop-shadow-md">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></span> CÔNG CỤ HIỂN THỊ
                                        </h4>
                                        <div className="space-y-2">
                                            <PhysicsSwitch label="Đường Sức Từ" checked={showFieldLines} onChange={() => toggleView('fieldLines')} glowColor="emerald" />
                                            <PhysicsSwitch label="La Bàn Từ Trường" checked={showCompass} onChange={() => toggleView('compass')} glowColor="emerald" />
                                            <PhysicsSwitch label="Đồng Hồ Flux" checked={showFieldMeter} onChange={() => toggleView('meter')} glowColor="emerald" />
                                            <PhysicsSwitch label="Dòng Electron" checked={showElectrons} onChange={() => toggleView('electrons')} glowColor="emerald" />
                                        </div>
                                    </div>

                                    {/* Camera Views */}
                                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                                        <h4 className="text-slate-300 font-bold text-[10px] uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <Camera size={12} /> GÓC NHÌN CAMERA
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {[
                                                { id: 'overview', label: 'Toàn Cảnh' },
                                                { id: 'generator', label: 'Sàn Máy' },
                                                { id: 'turbine', label: 'Hầm Tua-bin' },
                                                { id: 'transformer', label: 'Trạm Biến Áp' }
                                            ].map(cam => (
                                                <button 
                                                    key={cam.id}
                                                    onClick={() => useGeneratorStore.getState().setCameraView(cam.id as any)} 
                                                    className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] text-slate-300 hover:text-white font-bold uppercase tracking-wider border border-white/5 hover:border-white/20 transition-all hover:scale-[1.02] active:scale-95"
                                                >
                                                    {cam.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </MotionDiv>
                            ) : (
                                <MotionDiv 
                                    key="data"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-6"
                                >
                                    {/* Real-time Measurements */}
                                    <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/20 p-5 rounded-2xl border border-cyan-500/20 relative overflow-hidden shadow-lg">
                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
                                        <h3 className="text-cyan-400 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <Activity size={14} className="animate-pulse" /> SỐ LIỆU THỰC NGHIỆM
                                        </h3>
                                        <div className="space-y-1 relative z-10">
                                            <DataDisplay label="Tốc Độ Tua-bin" value={rpm.toFixed(1)} unit="RPM" color="text-green-400" />
                                            <DataDisplay label="Tần Số Góc (ω)" value={omega.toFixed(2)} unit="rad/s" />
                                            <DataDisplay label="Điện Áp (EMF)" value={voltage.toFixed(1)} unit="V" color="text-yellow-400" />
                                            <DataDisplay label="Từ Thông (Φ)" value={flux.toFixed(3)} unit="Wb" />
                                            <DataDisplay label="Công Suất" value={power.toFixed(1)} unit="W" color="text-orange-400" />
                                            <DataDisplay label="Hiệu Suất" value={efficiency.toFixed(1)} unit="%" color={efficiency > 70 ? "text-green-400" : "text-red-400"} />
                                        </div>
                                    </div>

                                    {/* Hydraulic Data */}
                                    <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                                        <h3 className="text-blue-400 font-bold text-[10px] uppercase tracking-widest mb-4">THÔNG SỐ THỦY LỰC</h3>
                                        <div className="space-y-1">
                                            <DataDisplay label="Mực Nước Hồ" value={waterFlow.toFixed(0)} unit="%" />
                                            <DataDisplay label="Độ Mở Cổng" value={gateOpen.toFixed(0)} unit="%" />
                                            <DataDisplay label="Lưu Lượng" value={(waterFlow * gateOpen / 100).toFixed(1)} unit="%" color="text-cyan-400" />
                                        </div>
                                    </div>

                                    {/* Generator Info */}
                                    <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                                        <h3 className="text-orange-400 font-bold text-[10px] uppercase tracking-widest mb-4">THÔNG TIN MÁY PHÁT</h3>
                                        <div className="space-y-1">
                                            <DataDisplay label="Cường Độ Từ Trường" value={magnetStrength.toFixed(2)} unit="T" />
                                            <DataDisplay label="Số Vòng Dây" value={loopCount} unit="vòng" />
                                            <DataDisplay label="Diện Tích Cuộn" value={loopArea.toFixed(2)} unit="m²" />
                                            <DataDisplay label="Cực Từ" value={polarity > 0 ? "Bắc ↑" : "Nam ↓"} unit="" color="text-purple-400" />
                                        </div>
                                    </div>
                                </MotionDiv>
                            )}
                        </AnimatePresence>
                        
                        {/* Master Control */}
                        <div className="mt-6">
                            <button
                                onClick={() => {
                                    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
                                    if (AudioContext) new AudioContext().resume();
                                }}
                                className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 rounded-xl text-emerald-400 font-bold text-[10px] uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2 group"
                            >
                                <span className="group-hover:scale-110 transition-transform">🔊</span> Bật Âm Thanh Môi Trường
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </MotionDiv>
    );
};

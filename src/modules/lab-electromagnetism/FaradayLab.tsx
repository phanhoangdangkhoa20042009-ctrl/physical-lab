import React, { useState, useEffect, useRef } from 'react';
import { Magnet, Zap, Activity, Repeat, MoveLeft } from 'lucide-react';
import { useFaradayPhysics } from '@/src/core/hooks/useFaradayPhysics';
import { FaradayScene3D } from './FaradayScene3D';
import { useFaradayStore } from '@/src/modules/lab-electromagnetism/model/faradayStore';
import { ReportGenerator } from '@/src/core/services/ReportGenerator';
import { LabShell } from '@/src/components/ui/core/LabShell';
import { SideConsole, ConsoleModule, ConsoleSlider, LEDScreen, ConsoleButton } from '@/src/components/ui/core/SideConsole';

const FaradayLab: React.FC = () => {
    const [scenario, setScenario] = useState(0);

    // Physics State
    // Physics State (Low Frequency)
    const [numLoops, setNumLoops] = useState(5);
    const [loopArea, setLoopArea] = useState(50);
    const [polarity, setPolarity] = useState<'NS' | 'SN'>('NS');
    const [autoMove, setAutoMove] = useState(false);

    // Transformer State
    const [primaryVolts, setPrimaryVolts] = useState(10);
    const [primaryFreq, setPrimaryFreq] = useState(1);
    const [hasIronCore, setHasIronCore] = useState(false);

    // Visualization Options
    const [showFieldLines, setShowFieldLines] = useState(true);
    const [showLenzVector, setShowLenzVector] = useState(true);

    // Interaction
    const isDragging = useRef(false);
    const lastTime = useRef(0);

    // History for Graph
    const historyRef = useRef<{t: number, v: number, vel: number, x: number}[]>([]);

    const canvasRef = useRef<HTMLDivElement>(null);
    const graphRef = useRef<HTMLCanvasElement>(null);
    
    const fluxDisplayRef = useRef<HTMLSpanElement>(null);
    const emfDisplayRef = useRef<HTMLSpanElement>(null);
    const fluxBarRef = useRef<HTMLDivElement>(null);

    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        return () => {
            useFaradayStore.getState().reset();
        };
    }, []);

    useEffect(() => {
        // Faraday Lab không cần dùng Web Worker nữa vì phép tính Flux cực kỳ nhẹ (~10μs).
        // Chuyển sang tính toán đồng bộ trên Main Thread giúp triệt tiêu lag 60FPS và sửa lỗi load ở production.
        workerRef.current = null;
        return () => {};
    }, []);

    const SCENARIOS = [
        "Thí nghiệm cơ bản",
        "Định luật Lenz (Chiều dòng điện)",
        "Máy phát điện xoay chiều (AC)",
        "Máy biến áp (Transformer)",
        "Phanh Foucault (Eddy Current)",
        "Thanh Ray Dẫn Điện (Motional EMF)"
    ];

    // Eddy Brake State (Low Frequency config)
    const [tubeMaterial, setTubeMaterial] = useState<'Copper' | 'Plastic'>('Copper');
    const [railR, setRailR] = useState(5); // Resistance

    useEffect(() => {
        let interval: any;
        if (autoMove || scenario === 2 || scenario === 3) {
            let t = 0;
            interval = setInterval(() => {
                t += 0.05;
                const store = useFaradayStore.getState();

                if (scenario === 2) {
                    store.setMagnetAngle(store.magnetAngle + 0.1);
                } else if (scenario === 3) {
                    // Transformer logic
                } else {
                    const newX = 200 + Math.sin(t * 5) * 180;
                    store.setMagnetX(newX);
                }
            }, 16);
        }
        return () => clearInterval(interval);
    }, [autoMove, scenario]);

    // Physics Engine
    const physics = useFaradayPhysics();

    // Unified 60FPS Simulation and Rendering Loop
    useEffect(() => {
        let animationFrameId: number;
        let frameCount = 0;

        const loop = () => {
            frameCount++;
            const now = performance.now();
            const dt = Math.min((now - lastTime.current) / 1000, 0.1);
            lastTime.current = now;

            let currentFlux = 0;
            let currentEmf = 0;

            const store = useFaradayStore.getState();
            const { magnetX, magnetAngle, magnetY, magnetVy, railX, railV, flux } = store;

            // --- SETUP DIPOLE ---
            const dipole = {
                x: magnetX,
                y: scenario === 4 ? magnetY : 300,
                moment: scenario === 2 ? 200 : 500,
                angle: scenario === 2 ? magnetAngle : (polarity === 'NS' ? 0 : Math.PI)
            };
            
            if (scenario === 4) {
                dipole.angle = Math.PI / 2;
                dipole.moment = 800;
            }

            // --- LOCAL PHYSICS ---
            if (scenario === 3) {
                const k = hasIronCore ? 5 : 1;
                const w = primaryFreq * 5;
                // * 0.005: Time normalization factor (Chuyển đổi thời gian milliseconds sang chu kỳ pha biểu diễn)
                const I1 = primaryVolts * Math.sin(now * 0.005 * w);
                currentFlux = k * I1 * (loopArea / 50);
                // * 0.05: Time normalization derivative factor (Hệ số đạo hàm của time normalization)
                currentEmf = -numLoops * k * primaryVolts * w * Math.cos(now * 0.005 * w) * 0.05;
            } else if (scenario === 5) {
                const B = 0.5;
                const l = 10;
                currentEmf = B * l * railV;

                // * 50: UI scaling factor (Quy đổi vận tốc m/s sang tốc độ dịch chuyển pixel)
                let newX = railX + railV * dt * 50;
                if (newX > 600) newX = 100;
                if (newX < 50) newX = 550;
                store.setRailX(newX);
                currentFlux = B * l * newX;
            } else {
                if (scenario === 4) {
                    const g = 98;
                    const tubeRadius = 50;
                    const centerX = 400;
                    const wallPoint = { x: centerX + tubeRadius, y: magnetY };

                    const B_wall = physics.getBField(wallPoint, dipole);
                    const B_mag = Math.sqrt(B_wall.x ** 2 + B_wall.y ** 2);

                    const sigma = tubeMaterial === 'Copper' ? 0.05 : 0;
                    const dragCoeff = sigma * (B_mag * 1000) ** 2;
                    const k = Math.min(dragCoeff, 20);

                    const acc = g - k * magnetVy;

                    let newV = magnetVy + acc * dt;
                    let newY = magnetY + newV * dt;
                    if (newY > 500) { newY = -50; newV = 0; }

                    store.setMagnetVy(newV);
                    store.setMagnetY(newY);
                    dipole.y = newY;
                    
                    store.setEmf(k * magnetVy * 10);
                }
            }

            if (scenario === 3 || scenario === 5) {
                store.setFlux(currentFlux);
                store.setEmf(currentEmf);
            } else if (scenario === 0 || scenario === 1 || scenario === 2 || scenario === 4) {
                // Tính toán trực tiếp đồng bộ trên Main Thread cực nhanh, tránh overhead postMessage gây lag
                const calculatedFlux = physics.calculateFlux(dipole, {
                    width: 800,
                    height: 600,
                    coilX: 400,
                    coilY: 300,
                    loopArea,
                    numLoops,
                    coilAreas: []
                });
                
                const dFlux = calculatedFlux - flux;
                const calculatedEmf = -Math.max(-24, Math.min(24, (dFlux / Math.max(0.01, dt)) * 5.0));
                
                store.setFlux(calculatedFlux);
                store.setEmf(calculatedEmf);
            }

            // --- GRAPH RENDER (FL2 FIX) ---
            const finalEmf = scenario === 3 || scenario === 5 ? currentEmf : store.emf;
            
            // Calc current velocity for graph
            let vel = 0;
            if (scenario === 4) vel = magnetVy * 2;
            else if (scenario === 5) vel = railV * 20;
            else if (scenario === 3) vel = currentFlux * 5; // For transformer, plot flux vs EMF
            else vel = (magnetX - (historyRef.current.length > 0 ? historyRef.current[historyRef.current.length - 1].x : magnetX)) / dt;
            
            // Clamp velocity visualization
            if (vel > 200) vel = 200;
            if (vel < -200) vel = -200;

            const newH = [...historyRef.current, { t: now, v: finalEmf, vel, x: magnetX }];
            if (newH.length > 300) newH.shift();
            historyRef.current = newH;

            if (graphRef.current) {
                const w = graphRef.current.clientWidth;
                const h = graphRef.current.clientHeight;
                if (w > 0 && h > 0) {
                    const ctx = graphRef.current.getContext('2d');
                    if (ctx) {
                        graphRef.current.width = w;
                        graphRef.current.height = h;

                        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
                        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1; ctx.beginPath();
                        ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
                        for (let x = 0; x < w; x += 50) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
                        ctx.stroke();

                        if (historyRef.current.length > 1) {
                            const t0 = historyRef.current[0].t;
                            const dur = historyRef.current[historyRef.current.length - 1].t - t0 || 1;

                            // Draw Velocity / Flux Curve
                            ctx.beginPath();
                            ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'; // Cyan
                            ctx.lineWidth = 1.5;
                            historyRef.current.forEach((pt, i) => {
                                const x = (pt.t - t0) / dur * w;
                                const y = h / 2 - pt.vel * 0.5;
                                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                            });
                            ctx.stroke();

                            // Draw EMF Curve
                            ctx.beginPath();
                            ctx.strokeStyle = '#fbbf24'; // Amber
                            ctx.lineWidth = 2;
                            historyRef.current.forEach((pt, i) => {
                                const x = (pt.t - t0) / dur * w;
                                const y = h / 2 - pt.v * 1;
                                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                            });
                            ctx.stroke();
                            
                            // Draw Legend
                            ctx.fillStyle = '#fbbf24'; ctx.font = '10px sans-serif';
                            ctx.fillText('EMF', 10, 15);
                            ctx.fillStyle = '#38bdf8';
                            ctx.fillText(scenario === 3 ? 'FLUX' : 'VELOCITY', 10, 30);
                        }
                    }
                }
            }

            animationFrameId = requestAnimationFrame(loop);
        };
        loop();

        return () => cancelAnimationFrame(animationFrameId);
    }, [loopArea, numLoops, polarity, scenario, primaryVolts, primaryFreq, hasIronCore, showFieldLines, tubeMaterial]);

    const exportCSV = () => {
        ReportGenerator.exportCSV(
            historyRef.current,
            [
                { key: 't', label: 'Time (ms)' },
                { key: 'v', label: 'EMF (V)' },
                { key: 'vel', label: 'Velocity/Flux' },
                { key: 'x', label: 'Position' }
            ],
            'faraday_telemetry.csv'
        );
    };

    useEffect(() => {
        const unsubscribe = useFaradayStore.subscribe((state) => {
            if (fluxDisplayRef.current) fluxDisplayRef.current.innerText = `${state.flux.toFixed(2)} Wb`;
            if (emfDisplayRef.current) emfDisplayRef.current.innerText = `${state.emf.toFixed(2)} V`;
            if (fluxBarRef.current) {
                fluxBarRef.current.style.width = `${Math.min(100, Math.abs(state.flux) / 10 * 100)}%`;
                fluxBarRef.current.style.left = '50%';
                fluxBarRef.current.style.transform = state.flux > 0 ? 'none' : 'translateX(-100%)';
            }
        });
        return unsubscribe;
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        if (scenario === 2) return; // Generator is auto-rotate usually

        if (e.clientX - rect.left < useFaradayStore.getState().magnetX + 70 && e.clientX - rect.left > useFaradayStore.getState().magnetX - 70) {
            isDragging.current = true;
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging.current && canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            useFaradayStore.getState().setMagnetX(x);
        }
    };

    const handleMouseUp = () => {
        isDragging.current = false;
    };

    return (
        <LabShell
            title="Mô phỏng Cảm ứng Điện từ"
            icon={<Magnet className="text-cyan-400" size={20} />}
            onReset={() => {
                historyRef.current = [];
                useFaradayStore.getState().reset();
                setNumLoops(5);
                setLoopArea(50);
                setPolarity('NS');
                setAutoMove(false);
                setPrimaryVolts(10);
                setPrimaryFreq(1);
                setHasIronCore(false);
                setShowFieldLines(true);
                setShowLenzVector(true);
            }}
            sidebar={
                <SideConsole>
                    <ConsoleModule title="Kịch bản thí nghiệm">
                        <div className="space-y-2">
                            <label htmlFor="faraday-scenario-select" className="text-xs text-slate-400 font-medium">Chọn kịch bản</label>
                            <select
                                id="faraday-scenario-select"
                                value={scenario}
                                onChange={(e) => setScenario(Number(e.target.value))}
                                className="w-full bg-slate-950 border border-slate-700/50 text-cyan-300 text-xs rounded-lg p-2.5 outline-none cursor-pointer focus:ring-1 focus:ring-cyan-500 font-bold"
                            >
                                {SCENARIOS.map((name, i) => (
                                    <option key={i} value={i} className="bg-slate-950">
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Thông số đầu vào">
                        <div className="space-y-5">
                            {scenario === 3 ? (
                                <>
                                    {/* Sơ cấp (Primary) */}
                                    <ConsoleSlider
                                        label="Điện áp sơ cấp (U1)"
                                        value={primaryVolts}
                                        min={0}
                                        max={220}
                                        step={5}
                                        unit=" V"
                                        onChange={setPrimaryVolts}
                                    />
                                    <ConsoleSlider
                                        label="Tần số nguồn (f)"
                                        value={primaryFreq}
                                        min={0}
                                        max={50}
                                        step={1}
                                        unit=" Hz"
                                        onChange={setPrimaryFreq}
                                    />
                                    <div className="flex items-center justify-between border-t border-slate-700/30 pt-3">
                                        <span className="text-xs text-slate-300 font-medium">Lõi Sắt Từ</span>
                                        <button
                                            onClick={() => setHasIronCore(!hasIronCore)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                                                hasIronCore 
                                                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]' 
                                                    : 'bg-slate-800/40 text-slate-400 border-slate-700/30 hover:bg-slate-800/80 hover:text-white'
                                            }`}
                                        >
                                            {hasIronCore ? 'Đang Lắp' : 'Chưa Lắp'}
                                        </button>
                                    </div>
                                </>
                            ) : scenario === 4 ? (
                                <>
                                    {/* Eddy Brake */}
                                    <div className="flex flex-col gap-2">
                                        <span className="text-xs text-slate-400 font-medium">Vật liệu ống rơi</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setTubeMaterial('Copper')}
                                                className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                                                    tubeMaterial === 'Copper'
                                                        ? 'bg-orange-500/20 text-orange-300 border-orange-500/40 shadow-[0_0_8px_rgba(249,115,22,0.3)]'
                                                        : 'bg-slate-800/40 text-slate-400 border-slate-700/30 hover:bg-slate-800/80 hover:text-white'
                                                }`}
                                            >
                                                Ống Đồng (Dẫn điện)
                                            </button>
                                            <button
                                                onClick={() => setTubeMaterial('Plastic')}
                                                className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                                                    tubeMaterial === 'Plastic'
                                                        ? 'bg-slate-600/20 text-slate-400 border-slate-600/40'
                                                        : 'bg-slate-800/40 text-slate-400 border-slate-700/30 hover:bg-slate-800/80 hover:text-white'
                                                }`}
                                            >
                                                Ống Nhựa (Cách điện)
                                            </button>
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t border-slate-700/30">
                                        <ConsoleButton
                                            variant="action"
                                            onClick={() => {
                                                useFaradayStore.getState().setMagnetY(50);
                                                useFaradayStore.getState().setMagnetVy(0);
                                            }}
                                            ariaLabel="Thả lại nam châm rơi tự do trong ống"
                                        >
                                            Thả Lại Nam Châm
                                        </ConsoleButton>
                                    </div>
                                </>
                            ) : scenario === 5 ? (
                                <>
                                    {/* Motional EMF */}
                                    <ConsoleSlider
                                        label="Vận tốc kéo thanh ray (v)"
                                        value={useFaradayStore.getState().railV * 10}
                                        min={-10}
                                        max={10}
                                        step={0.5}
                                        unit=" m/s"
                                        onChange={(val) => useFaradayStore.getState().setRailV(val / 10)}
                                    />
                                    <div className="pt-2 border-t border-slate-700/30">
                                        <ConsoleButton
                                            variant="action"
                                            onClick={() => {
                                                useFaradayStore.getState().setRailX(100);
                                                useFaradayStore.getState().setRailV(0);
                                            }}
                                            ariaLabel="Đặt lại vị trí của thanh ray"
                                        >
                                            Reset vị trí thanh
                                        </ConsoleButton>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Basic & AC Generator */}
                                    <ConsoleSlider
                                        label="Số vòng dây cuộn (N)"
                                        value={numLoops}
                                        min={1}
                                        max={100}
                                        step={1}
                                        onChange={setNumLoops}
                                    />
                                    <ConsoleSlider
                                        label="Diện tích vòng dây (S)"
                                        value={loopArea}
                                        min={20}
                                        max={100}
                                        step={5}
                                        unit="%"
                                        onChange={setLoopArea}
                                    />
                                    {scenario !== 2 && (
                                        <div className="grid grid-cols-2 gap-2 border-t border-slate-700/30 pt-3">
                                            <button
                                                onClick={() => setPolarity(p => p === 'NS' ? 'SN' : 'NS')}
                                                className="py-2 bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 rounded-lg text-xs font-bold border border-slate-700/40 transition flex items-center justify-center gap-1.5"
                                            >
                                                <Repeat size={14} /> Cực: {polarity}
                                            </button>
                                            <button
                                                onClick={() => setAutoMove(!autoMove)}
                                                className={`py-2 rounded-lg text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                                                    autoMove 
                                                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]' 
                                                        : 'bg-slate-800/40 text-slate-400 border-slate-700/30 hover:bg-slate-800/80 hover:text-white'
                                                }`}
                                            >
                                                <Activity size={14} /> Tự động
                                            </button>
                                        </div>
                                    )}
                                    <div className="flex flex-col gap-2 border-t border-slate-700/30 pt-3">
                                        <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                            <span>Hiển thị đường sức từ</span>
                                            <input
                                                type="checkbox"
                                                checked={showFieldLines}
                                                onChange={(e) => setShowFieldLines(e.target.checked)}
                                                className="w-4 h-4 rounded border-slate-700 text-cyan-500 bg-slate-950 focus:ring-cyan-500"
                                            />
                                        </label>
                                        <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                            <span>Hiển thị lực Lenz</span>
                                            <input
                                                type="checkbox"
                                                checked={showLenzVector}
                                                onChange={(e) => setShowLenzVector(e.target.checked)}
                                                className="w-4 h-4 rounded border-slate-700 text-cyan-500 bg-slate-950 focus:ring-cyan-500"
                                            />
                                        </label>
                                    </div>
                                </>
                            )}
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Máy đo điện tử">
                        <div className="space-y-1">
                            <div className="flex justify-between items-center py-2 border-b border-slate-700/50 last:border-0">
                                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Từ thông (Φ)</span>
                                <div className="flex items-baseline space-x-1">
                                    <span 
                                        ref={fluxDisplayRef}
                                        className="text-xl font-mono text-amber-500 font-bold tracking-widest drop-shadow-[0_0_5px_rgba(245,158,11,0.8)] transition-all duration-200" 
                                        style={{ fontVariantNumeric: 'tabular-nums' }}
                                    >
                                        0.00 Wb
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-700/50 last:border-0">
                                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Suất điện động (e)</span>
                                <div className="flex items-baseline space-x-1">
                                    <span 
                                        ref={emfDisplayRef}
                                        className="text-xl font-mono text-cyan-400 font-bold tracking-widest drop-shadow-[0_0_5px_rgba(6,182,212,0.8)] transition-all duration-200" 
                                        style={{ fontVariantNumeric: 'tabular-nums' }}
                                    >
                                        0.00 V
                                    </span>
                                </div>
                            </div>
                            <div className="py-2 space-y-1">
                                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider block font-sans">Thanh đo mức độ từ thông</span>
                                <div className="h-2 bg-slate-950 rounded-full overflow-hidden flex items-center justify-center relative border border-slate-800">
                                    <div ref={fluxBarRef} className="absolute h-full bg-cyan-500 transition-all duration-75"></div>
                                </div>
                            </div>
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Đồ thị Telemetry">
                        <div className="relative w-full h-32 rounded bg-slate-950 border border-slate-800 p-1 overflow-hidden">
                            <canvas ref={graphRef} className="w-full h-full bg-transparent" />
                        </div>
                        <div className="flex justify-between items-center mt-2">
                            <span className="text-[9px] text-slate-500 italic">Vàng: EMF | Xanh: Vận tốc/Từ thông</span>
                            <button 
                                onClick={exportCSV} 
                                className="px-2 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 rounded text-[9px] font-bold transition-all"
                            >
                                Xuất CSV
                            </button>
                        </div>
                    </ConsoleModule>
                </SideConsole>
            }
            canvas={
                <div 
                    ref={canvasRef}
                    className="flex-1 relative h-full w-full bg-gradient-to-b from-[#0f172a] via-[#090d16] to-[#020617]"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    <div className="absolute inset-0 z-0">
                        <FaradayScene3D 
                            numLoops={numLoops} 
                            loopArea={loopArea} 
                            polarity={polarity} 
                            scenario={scenario} 
                            hasIronCore={hasIronCore} 
                            tubeMaterial={tubeMaterial}
                            showFieldLines={showFieldLines}
                            showLenzVector={showLenzVector}
                        />
                    </div>

                    {scenario !== 2 && scenario !== 3 && (
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#050508]/50 px-4 py-2 rounded-full text-[10px] text-slate-300 backdrop-blur pointer-events-none flex items-center gap-2 border border-white/10 z-10 uppercase tracking-wider font-bold">
                            <MoveLeft size={14} /> Kéo Nam châm qua lại <MoveLeft size={14} className="rotate-180" />
                        </div>
                    )}
                </div>
            }
        />
    );
};

export default FaradayLab;

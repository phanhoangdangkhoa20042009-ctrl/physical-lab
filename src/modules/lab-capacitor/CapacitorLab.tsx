
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Battery, Activity, Settings2, Maximize2, Hand } from 'lucide-react';
import { useCapacitorPhysics, MATERIALS } from '@/src/core/hooks/useCapacitorPhysics';

const CapacitorLab: React.FC = () => {
    // === STATE ===
    const [plateArea, setPlateArea] = useState(100); // mm^2 (100-400)
    const [separation, setSeparation] = useState(10); // mm (5-50)
    const [voltage, setVoltage] = useState(0); // V (-1.5 to 1.5)

    // Dielectric
    const [dielectricType, setDielectricType] = useState<'Vacuum' | 'Glass' | 'Teflon' | 'Paper'>('Vacuum');
    const [dielectricOffset, setDielectricOffset] = useState(0); // 0 = Out, 1 = Fully In

    // Circuit
    const [circuitMode, setCircuitMode] = useState<'Battery' | 'Bulb'>('Battery');
    const [isSwitchClosed, setIsSwitchClosed] = useState(true);

    // Physics calculated values
    const [capacitance, setCapacitance] = useState(0);
    const [storedCharge, setStoredCharge] = useState(0); // Q
    const [storedEnergy, setStoredEnergy] = useState(0); // U
    const [plateVoltage, setPlateVoltage] = useState(0); // Actual voltage across plates

    // Bulb Animation
    const [bulbBrightness, setBulbBrightness] = useState(0);

    // Circuit Topology (Phase 2 Upgrade)
    const [topology, setTopology] = useState<'Single' | 'Series' | 'Parallel'>('Single');
    const [c2Fixed, setC2Fixed] = useState(0.5); // Fixed value for C2 (relative to max C1)

    // Graph History
    const [history, setHistory] = useState<{ t: number, v: number, i: number }[]>([]);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const graphRef = useRef<HTMLCanvasElement>(null);
    const lastTime = useRef(0);

    // Touch & Audio
    const [touchMode, setTouchMode] = useState(false);
    const [isTouching, setIsTouching] = useState(false);
    const audioCtxForZap = useRef<AudioContext | null>(null);

    const playZap = useCallback(() => {
        if (!audioCtxForZap.current) audioCtxForZap.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = audioCtxForZap.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    }, []);

    const [isBreakdown, setIsBreakdown] = useState(false);

    // Physics Hook
    const physics = useCapacitorPhysics();

    // === PHYSICS LOOP ===
    useEffect(() => {
        const physicsLoop = () => {
            const now = performance.now();
            const dt = Math.min((now - lastTime.current) / 1000, 0.1);
            lastTime.current = now;

            const state = physics.update(dt, {
                area: plateArea,
                separation: separation,
                voltage: voltage,
                dielectric: dielectricType,
                dielectricOffset: dielectricOffset,
                mode: circuitMode,
                switchClosed: isSwitchClosed,
                topology: topology,
                touchActive: isTouching
            });

            setCapacitance(state.capacitance);
            setStoredCharge(state.totalCharge);
            setStoredEnergy(state.storedEnergy);
            setPlateVoltage(state.plateVoltage);

            if (state.breakdown && !isBreakdown) {
                setIsBreakdown(true);
                playZap();
            }
            if (!state.breakdown && isBreakdown) setIsBreakdown(false);

            // Bulb Brightness Logic (Power = V^2 / R)
            if (circuitMode === 'Bulb' && isSwitchClosed) {
                const power = (state.plateVoltage ** 2) / 50; // R=50
                setBulbBrightness(Math.min(1, power * 5));
            } else {
                setBulbBrightness(0);
            }

            // Update Graph History
            if (history.length > 300) history.shift();
            history.push({
                t: now,
                v: state.plateVoltage,
                i: circuitMode === 'Bulb' ? (state.plateVoltage / 50) : (voltage - state.plateVoltage) // Mock I
            });
            setHistory([...history]); // Force update? actually ref-based graph might be better perf
            // But we need re-render for Values updates.

            requestAnimationFrame(physicsLoop);
        };

        const frameId = requestAnimationFrame(physicsLoop);
        return () => cancelAnimationFrame(frameId);
    }, [plateArea, separation, dielectricType, dielectricOffset, circuitMode, isSwitchClosed, voltage, topology, isBreakdown]);

    // === RENDER ===
    useEffect(() => {
        const cvs = canvasRef.current; if (!cvs) return;
        const ctx = cvs.getContext('2d'); if (!ctx) return;
        const w = cvs.width = cvs.clientWidth;
        const h = cvs.height = cvs.clientHeight;

        const cx = w / 2;
        const cy = h / 2;

        ctx.clearRect(0, 0, w, h);

        // --- 1. Circuit Wires ---
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
        ctx.beginPath();
        // Top Plate connection
        ctx.moveTo(cx, cy - separation * 2);
        ctx.lineTo(cx, cy - 150);
        ctx.lineTo(cx + 200, cy - 150); // To Switch/Source

        // Bottom Plate connection
        ctx.moveTo(cx, cy + separation * 2);
        ctx.lineTo(cx, cy + 150);
        ctx.lineTo(cx + 200, cy + 150);
        ctx.stroke();

        // --- 2. Battery / Bulb / Switch Area ---
        const circuitX = cx + 200;

        // Switch Logic (Visual gap)
        ctx.beginPath();
        ctx.moveTo(circuitX, cy - 150);
        if (isSwitchClosed) ctx.lineTo(circuitX, cy - 50); // Connected
        else ctx.lineTo(circuitX + 30, cy - 80); // Open
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(circuitX, cy + 150); ctx.lineTo(circuitX, cy + 50);
        ctx.stroke();

        if (circuitMode === 'Battery') {
            // Draw Battery
            const batY = cy;
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(circuitX - 20, batY - 50, 40, 100);

            // Terminals
            ctx.fillStyle = '#ef4444'; ctx.font = '20px sans-serif';
            ctx.fillText('+', circuitX + 25, batY - 30);
            ctx.fillText('-', circuitX + 25, batY + 40);

            // Voltage Level Indicator (Green Bar)
            const vHeight = (voltage / 1.5) * 40;
            ctx.fillStyle = voltage > 0 ? '#22c55e' : '#ef4444';
            ctx.fillRect(circuitX - 10, batY, 20, -vHeight);
        } else {
            // Draw Bulb
            const bulbY = cy;
            ctx.beginPath(); ctx.arc(circuitX, bulbY, 30, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 0, ${0.1 + bulbBrightness})`;
            ctx.shadowBlur = bulbBrightness * 100; ctx.shadowColor = 'yellow';
            ctx.fill(); ctx.shadowBlur = 0;
            ctx.strokeStyle = '#fff'; ctx.stroke();

            // Filament
            ctx.beginPath(); ctx.moveTo(circuitX - 10, bulbY + 20);
            ctx.lineTo(circuitX - 5, bulbY - 5); ctx.lineTo(circuitX + 5, bulbY - 5); ctx.lineTo(circuitX + 10, bulbY + 20);
            ctx.stroke();
        }

        // --- 3. Capacitor Plates (Logic adjusted for Topology) ---
        const plateW = plateArea * 1.5; // Visual scale
        const plateH = 20; // Thickness
        const plateY_top = cy - separation * 3; // Visual scale separation
        const plateY_bot = cy + separation * 3;

        const drawCapacitor = (x: number, scale: number = 1, label: string = 'C1') => {
            const w = plateW * scale;
            const y1 = cy - separation * 3;
            const y2 = cy + separation * 3;

            // Top Plate
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x - w / 2, y1, w, plateH);
            // Bottom Plate
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x - w / 2, y2, w, plateH);

            // Dielectric (Only for C1)
            if (label === 'C1' && dielectricOffset > 0) {
                ctx.fillStyle = dielectricType === 'Glass' ? 'rgba(148, 163, 184, 0.5)' : 'rgba(253, 186, 116, 0.5)';
                const dW = w * dielectricOffset;
                ctx.fillRect(x - w / 2 + (w - dW), y1 + plateH, dW, y2 - (y1 + plateH));
            }

            ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(label, x, cy);

            // Charges (Approx visual)
            const qCount = Math.min(10, Math.floor(Math.abs(storedCharge) * 3));
            ctx.fillStyle = storedCharge > 0 ? '#ef4444' : '#3b82f6';
            ctx.font = '16px sans-serif';
            for (let i = 0; i < qCount; i++) {
                const qx = x - w / 2 + (w / (qCount + 1)) * (i + 1);
                ctx.fillText('+', qx, y1 + 10);
                ctx.fillText('-', qx, y2 + 10);
            }
        };

        if (topology === 'Single') {
            drawCapacitor(cx);
        } else if (topology === 'Series') {
            // Draw C1 Left, C2 Right
            drawCapacitor(cx - 100, 1, 'C1');
            drawCapacitor(cx + 100, 0.8, 'C2 (Fixed)');
            // Connection Wire
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx - 100 + plateW / 2, cy); // Not quite right, need to connect Plates
            // Series: Top C1 to Source+, Bot C1 to Top C2, Bot C2 to Source-
            // Re-draw wires override?
            // VISUAL SIMPLIFICATION: just showing 2 caps side-by-side
            ctx.beginPath();
            ctx.moveTo(cx - 100, cy + separation * 3 + plateH); // Bot C1
            ctx.lineTo(cx - 100, cy + 80); ctx.lineTo(cx + 100, cy - 80);
            ctx.lineTo(cx + 100, cy - separation * 3); // Top C2
            ctx.stroke();
        } else if (topology === 'Parallel') {
            drawCapacitor(cx - 100, 1, 'C1');
            drawCapacitor(cx + 100, 0.8, 'C2 (Fixed)');
            // Parallel: Top C1 to Top C2, Bot C1 to Bot C2
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
            ctx.beginPath();
            // Tops
            ctx.moveTo(cx - 100, cy - separation * 3); ctx.lineTo(cx - 100, cy - 100); ctx.lineTo(cx + 100, cy - 100); ctx.lineTo(cx + 100, cy - separation * 3);
            // Bots
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx - 100, cy + separation * 3 + plateH); ctx.lineTo(cx - 100, cy + 100); ctx.lineTo(cx + 100, cy + 100); ctx.lineTo(cx + 100, cy + separation * 3 + plateH);
            ctx.stroke();
        }

        // --- 4. Charges on Plates --- (Handled in drawCapacitor)
        /*
        const qCount = Math.min(20, Math.floor(Math.abs(storedCharge) * 5));
        
        ctx.fillStyle = storedCharge > 0 ? '#ef4444' : '#3b82f6';
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

        for (let i = 0; i < qCount; i++) {
            const x = cx - plateW / 2 + (plateW / (qCount + 1)) * (i + 1);
            // Top Plate Charge
            ctx.fillText('+', x, plateY_top + 10);
            // Bottom Plate Charge (Opposite)
             ctx.fillStyle = storedCharge > 0 ? '#3b82f6' : '#ef4444';
            ctx.fillText('-', x, plateY_bot + 10);
        }
        */    // Reset fill for next loop or use loop logic


        // --- 5. Dielectric ---
        const dW = plateW;
        const dH = (plateY_bot - plateY_top - plateH); // Space between

        if (dielectricType !== 'Vacuum') {
            const dX = cx - plateW / 2 + (1 - dielectricOffset) * 200; // Slide from right?
            // Actually offset 1 = fully in (cx). 0 = fully out (cx + something)
            const dVisualX = cx - plateW / 2 + (1 - dielectricOffset) * (plateW + 50);

            ctx.fillStyle = getDielectricColor(dielectricType);
            // Draw Dielectric Block
            ctx.fillRect(dVisualX, plateY_top + plateH, plateW, dH);

            // Label
            ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '12px sans-serif';
            ctx.fillText(dielectricType, dVisualX + plateW / 2, cy);

            // Dipoles (If zoom enabled? Just draw simple ones)
            // Recalculate K for visualization
            const kVal = MATERIALS[dielectricType].k;
            const effectiveK = 1 + (kVal - 1) * dielectricOffset;

            if (effectiveK > 1 && dielectricOffset > 0.1) {
                // Draw random dipoles alignment
            }
        }

        // --- BREAKDOWN SPARK ---
        if (isBreakdown) {
            ctx.strokeStyle = '#ffff00';
            ctx.lineWidth = 4;
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'orange';
            ctx.beginPath();
            ctx.moveTo(cx, plateY_top + plateH);
            // Draw jagged line
            let currY = plateY_top + plateH;
            const targetY = plateY_bot;
            const steps = 10;
            const dy = (targetY - currY) / steps;

            for (let i = 0; i < steps; i++) {
                currY += dy;
                const offset = (Math.random() - 0.5) * 40;
                ctx.lineTo(cx + offset, currY);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Flash screen
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(0, 0, w, h);

            // Text
            ctx.fillStyle = 'red';
            ctx.font = 'bold 30px sans-serif';
            ctx.fillText("⚡ BREAKDOWN ⚡", cx, cy);
        }

        // --- 6. E-Field Vectors ---
        // V = E*d. Visually field lines from + to -.
        const fieldStrength = Math.abs(plateVoltage) / separation;
        if (fieldStrength > 0.05) {
            const numLines = Math.min(10, Math.floor(fieldStrength * 5));
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)'; // Red field
            ctx.lineWidth = 2;

            // Arrow def
            const drawArrow = (x: number, y1: number, y2: number) => {
                ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
                // Head
                const dir = y2 > y1 ? 1 : -1;
                ctx.beginPath(); ctx.moveTo(x, y2); ctx.lineTo(x - 3, y2 - 5 * dir); ctx.lineTo(x + 3, y2 - 5 * dir); ctx.fill();
            }

            for (let i = 0; i < numLines; i++) {
                const x = cx - plateW / 2 + (plateW / (numLines + 1)) * (i + 1);
                // Direction depends on V
                if (plateVoltage > 0) drawArrow(x, plateY_top + plateH, plateY_bot);
                else drawArrow(x, plateY_bot, plateY_top + plateH);
            }
        }


    }, [plateArea, separation, voltage, dielectricType, dielectricOffset, circuitMode, isSwitchClosed, plateVoltage, storedCharge, bulbBrightness]);


    // === GRAPH RENDER ===
    useEffect(() => {
        const cvs = graphRef.current; if (!cvs) return;
        const ctx = cvs.getContext('2d'); if (!ctx) return;
        const w = cvs.width = cvs.clientWidth;
        const h = cvs.height = cvs.clientHeight;

        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);

        // Grid
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1; ctx.beginPath();
        for (let x = 0; x < w; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
        ctx.stroke();

        if (history.length < 2) return;

        // Draw Voltage (Green)
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.beginPath();
        const tEnd = history[history.length - 1].t;
        const tStart = tEnd - 5000; // 5 seconds window

        history.forEach((pt, i) => {
            const x = w - (tEnd - pt.t) * (w / 5000);
            const y = h / 2 - pt.v * (h / 4); // Scale 1.5V to fit
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw Current (Yellow) - Experimental
        // i is roughly calculated in physics loop
        /*
        ctx.strokeStyle = '#facc15'; ctx.beginPath();
        history.forEach((pt, i) => {
            const x = w - (tEnd - pt.t) * (w / 5000);
            const y = h/2 - pt.i * (h/10); 
            if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        });
        ctx.stroke();
        */

    }, [history]);


    const getDielectricColor = (type: string) => {
        switch (type) {
            case 'Glass': return 'rgba(100, 200, 255, 0.5)';
            case 'Teflon': return 'rgba(200, 200, 200, 0.5)';
            case 'Paper': return 'rgba(240, 230, 200, 0.5)';
            default: return 'transparent';
        }
    };

    return (
        <div className="flex h-full w-full bg-[#050508] font-sans text-slate-200">
            {/* Sidebar */}
            <div className="w-80 shrink-0 bg-[#0a0f18] border-r border-white/10 flex flex-col h-full z-20 shadow-2xl p-6 overflow-y-auto space-y-8">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Battery className="text-green-500" /> Capacitor Lab
                </h2>

                {/* Control Group: Battery */}
                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Settings2 size={12} /> Battery</h3>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold w-12 text-slate-400">Voltage</span>
                        <input type="range" min="-1.5" max="1.5" step="0.1" value={voltage} onChange={e => setVoltage(Number(e.target.value))} className="neon-slider flex-1" />
                        <span className="text-xs font-mono w-12 text-right">{voltage}V</span>
                    </div>
                </div>

                {/* Control Group: Dimensions */}
                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Maximize2 size={12} /> Plate Geometry</h3>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs"><span>Area (A)</span> <span>{plateArea} mm²</span></div>
                        <input type="range" min="100" max="400" value={plateArea} onChange={e => setPlateArea(Number(e.target.value))} className="neon-slider w-full" />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs"><span>Separation (d)</span> <span>{separation} mm</span></div>
                        <input type="range" min="2" max="50" value={separation} onChange={e => setSeparation(Number(e.target.value))} className="neon-slider w-full" />
                    </div>
                </div>

                {/* Control Group: Dielectric */}
                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Settings2 size={12} /> Dielectric</h3>
                    <select value={dielectricType} onChange={(e: any) => setDielectricType(e.target.value)} className="w-full bg-[#1e293b] border border-white/10 rounded p-2 text-xs text-white outline-none">
                        <option value="Vacuum">Vacuum (k=1.0)</option>
                        <option value="Teflon">Teflon (k=2.1)</option>
                        <option value="Paper">Paper (k=3.7)</option>
                        <option value="Glass">Glass (k=5.0)</option>
                    </select>
                    {dielectricType !== 'Vacuum' && (
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs"><span>Insertion</span> <span>{(dielectricOffset * 100).toFixed(0)}%</span></div>
                            <input type="range" min="0" max="1" step="0.01" value={dielectricOffset} onChange={e => setDielectricOffset(Number(e.target.value))} className="neon-slider w-full" />
                        </div>
                    )}
                </div>

                {/* Control Group: Circuit */}
                <div className="space-y-4 border-t border-white/10 pt-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2"><Activity size={12} /> Circuit</h3>
                    <div className="flex bg-[#1e293b] rounded-lg p-1">
                        <button onClick={() => setCircuitMode('Battery')} className={`flex-1 py-1.5 text-xs font-bold rounded ${circuitMode === 'Battery' ? 'bg-green-600/50 text-white' : 'text-slate-400'}`}>Battery</button>
                        <button onClick={() => setCircuitMode('Bulb')} className={`flex-1 py-1.5 text-xs font-bold rounded ${circuitMode === 'Bulb' ? 'bg-yellow-600/50 text-white' : 'text-slate-400'}`}>Bulb</button>
                    </div>
                    <button onClick={() => setIsSwitchClosed(!isSwitchClosed)} className={`w-full py-2 rounded border border-white/10 text-xs font-bold transition-all ${isSwitchClosed ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-400'}`}>
                        {isSwitchClosed ? 'Switch: CLOSED' : 'Switch: OPEN'}
                    </button>

                    <button onClick={() => setTouchMode(!touchMode)} className={`w-full py-2 rounded border border-white/10 text-xs font-bold transition-all flex items-center justify-center gap-2 ${touchMode ? 'bg-pink-600 text-white' : 'bg-white/5 text-slate-400'}`}>
                        <Hand size={14} /> {touchMode ? 'Touch Sensor: ON' : 'Touch Sensor: OFF'}
                    </button>
                </div>

                {/* Meters */}
                <div className="bg-black/30 rounded-xl p-4 space-y-2 border border-white/5">
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Capacitance</span>
                        <span className="text-white font-mono">{capacitance.toFixed(2)} pF</span>
                    </div>
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Plate Charge</span>
                        <span className="text-red-400 font-mono">{storedCharge.toFixed(2)} pC</span>
                    </div>
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Stored Energy</span>
                        <span className="text-yellow-400 font-mono">{storedEnergy.toFixed(2)} pJ</span>
                    </div>
                </div>

            </div>

            {/* Main View */}
            <div className="flex-1 flex flex-col relative"
                onMouseMove={(e) => {
                    if (!touchMode) { setIsTouching(false); return; }
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    // Center roughly 
                    const cx = rect.width / 2;
                    const cy = rect.height / 2;
                    // Plates area approx
                    if (Math.abs(x - cx) < 150 && Math.abs(y - cy) < 100) {
                        if (!isTouching) setIsTouching(true);
                    } else {
                        if (isTouching) setIsTouching(false);
                    }
                }}
                onMouseLeave={() => setIsTouching(false)}
            >
                <canvas ref={canvasRef} className="flex-1 w-full bg-[#050508]" />

                {/* Touch Feedback */}
                {isTouching && touchMode && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
                        <div className="w-32 h-32 rounded-full border-4 border-pink-500/50 bg-pink-500/10 animate-pulse flex items-center justify-center">
                            <Hand className="text-pink-400 w-12 h-12" />
                        </div>
                        <div className="text-pink-400 text-xs font-bold text-center mt-2 bg-black/80 px-2 py-1 rounded">+2pF Body Cap</div>
                    </div>
                )}

                {/* Oscilloscope Graph */}
                <div className="h-48 bg-[#0f172a] border-t border-white/10 relative flex">
                    <div className="absolute top-2 left-2 text-[10px] bg-black/50 px-2 py-0.5 rounded text-green-400 font-mono z-10">OSCILLOSCOPE (V vs t)</div>
                    <canvas ref={graphRef} className="w-full h-full block" />
                </div>
            </div>
        </div>
    );
};

export default CapacitorLab;

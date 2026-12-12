import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Activity, Move, Timer, Ruler as RulerIcon, ArrowDown, Sliders, Zap, BarChart2 } from 'lucide-react';
import { usePendulumPhysics, PendulumMode, DampingType } from '@/src/core/hooks/usePendulumPhysics';
import { LabShell } from '@/src/components/ui/core/LabShell';
import { SideConsole, ConsoleModule, ConsoleSlider, ConsoleButton } from '@/src/components/ui/core/SideConsole';
import { ReportGenerator } from '@/src/core/services/ReportGenerator';

// Vẽ lò xo zic-zắc 2D chất lượng cao
const drawSpring = (
    ctx: CanvasRenderingContext2D,
    x1: number, y1: number,
    x2: number, y2: number,
    coils: number = 16,
    width: number = 12
) => {
    ctx.beginPath();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    
    const startOffset = 15;
    const endOffset = 15;
    
    if (len < startOffset + endOffset) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return;
    }

    const uX = dx / len;
    const uY = dy / len;
    
    // Vectơ pháp tuyến vuông góc
    const pX = -uY;
    const pY = uX;
    
    const sX = x1 + uX * startOffset;
    const sY = y1 + uY * startOffset;
    
    ctx.moveTo(x1, y1);
    ctx.lineTo(sX, sY);
    
    const activeLen = len - startOffset - endOffset;
    const step = activeLen / coils;
    
    for (let i = 0; i <= coils; i++) {
        const factor = i / coils;
        const currentCenter = startOffset + activeLen * factor;
        const cX = x1 + uX * currentCenter;
        const cY = y1 + uY * currentCenter;
        
        if (i === 0 || i === coils) {
            ctx.lineTo(cX, cY);
        } else {
            const side = (i % 2 === 0 ? 1 : -1);
            const wX = cX + pX * width * side;
            const wY = cY + pY * width * side;
            ctx.lineTo(wX, wY);
        }
    }
    
    ctx.lineTo(x2, y2);
    ctx.stroke();
};

// Vẽ mũi tên vectơ kèm nhãn
const drawArrow = (
    ctx: CanvasRenderingContext2D,
    x: number, y: number,
    vx: number, vy: number,
    color: string,
    label: string,
    width: number = 2.5
) => {
    const len = Math.sqrt(vx * vx + vy * vy);
    if (len < 6) return; // Quá nhỏ không vẽ

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + vx, y + vy);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();

    // Vẽ đầu mũi tên
    const angle = Math.atan2(vy, vx);
    const arrowSize = 7;
    ctx.beginPath();
    ctx.moveTo(x + vx, y + vy);
    ctx.lineTo(x + vx - arrowSize * Math.cos(angle - Math.PI / 6), y + vy - arrowSize * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x + vx - arrowSize * Math.cos(angle + Math.PI / 6), y + vy - arrowSize * Math.sin(angle + Math.PI / 6));
    ctx.fillStyle = color;
    ctx.fill();

    // Nhãn chữ
    ctx.fillStyle = color;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + vx + 4, y + vy + 4);
};

export const PendulumLab: React.FC = () => {
    const [labMode, setLabMode] = useState<PendulumMode>('Simple');
    const [isPlaying, setIsPlaying] = useState(false);
    const [simSpeed, setSimSpeed] = useState(1.0);

    // Thông số vật lý chung
    const [g, setG] = useState(9.81);
    const [mass1, setMass1] = useState(2.0);
    const [mass2, setMass2] = useState(2.0);
    const [length1, setLength1] = useState(150); // đơn vị pixel
    const [length2, setLength2] = useState(120); // Dùng cho kép/Blackburn
    const [k, setK] = useState(0.8); // Độ cứng lò xo / xoắn
    const [couplingK, setCouplingK] = useState(0.25); // Lò xo liên kết / từ tính
    const [damping, setDamping] = useState(0.01);
    const [dampingType, setDampingType] = useState<DampingType>('Air');
    const [aElev, setAElev] = useState(3.0); // Gia tốc thang máy

    // Ngoại lực cưỡng bức
    const [driveAmp, setDriveAmp] = useState(0.0);
    const [driveFreq, setDriveFreq] = useState(1.5);

    // Options hiển thị
    const [showTrace, setShowTrace] = useState(true);
    const [showStrobe, setShowStrobe] = useState(false);
    const [showVectors, setShowVectors] = useState(true);
    const [showEnergyGraph, setShowEnergyGraph] = useState(true);
    const [showForceGraph, setShowForceGraph] = useState(true); // Đồ thị lực
    const [showPhaseSpace, setShowPhaseSpace] = useState(false);
    const [showTimeGraph, setShowTimeGraph] = useState(false);
    const [graphScale, setGraphScale] = useState(1.3); // Tỉ lệ phóng to đồ thị
    
    // Tools
    const [rulerVisible, setRulerVisible] = useState(false);
    const [stopwatchRunning, setStopwatchRunning] = useState(false);
    const [stopwatchTime, setStopwatchTime] = useState(0.0);

    // Refs
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef<'none' | 'mass1' | 'mass2' | 'ruler'>('none');
    
    const rulerPos = useRef({ x: 50, y: 120 });
    const dragOffset = useRef({ x: 0, y: 0 });

    // Trạng thái động lực học (60FPS loop)
    const stateRef = useRef({
        theta1: 0.8, // Góc lệch hoặc li độ x
        omega1: 0.0,
        theta2: 0.0, // Góc lệch 2, hoặc li độ y
        omega2: 0.0,
        time: 0.0
    });

    const initialEnergyRef = useRef(0.0);
    const thermalEnergyRef = useRef(0.0);
    const physics = usePendulumPhysics();
    const lastTimeRef = useRef(0);

    // Dữ liệu telemetry vẽ đồ thị
    const traceHistory = useRef<{x: number, y: number, life: number}[]>([]);
    const phaseHistory = useRef<{theta: number, omega: number}[]>([]);
    const energyHistory = useRef<{ke: number, pe: number, thermal: number, total: number}[]>([]);
    const forceHistory = useRef<{t: number, restoring: number, damping: number, extra: number}[]>([]);
    const timeHistory = useRef<{t: number, x1: number, x2: number}[]>([]);
    const strobeBuffer = useRef<{x1: number, y1: number, x2: number, y2: number, alpha: number}[]>([]);

    // Reset physics
    const resetPhysics = () => {
        setIsPlaying(false);
        setStopwatchRunning(false);
        setStopwatchTime(0.0);
        
        const isSpring = labMode === 'SpringVertical' || labMode === 'SpringHorizontal';
        const isMag = labMode === 'Magnetic';
        
        stateRef.current = {
            theta1: isSpring ? 0.5 : (isMag ? 0.3 : 0.8),
            omega1: 0.0,
            theta2: isMag ? -0.3 : (labMode === 'Double' ? 0.8 : 0.0),
            omega2: 0.0,
            time: 0.0
        };

        traceHistory.current = [];
        phaseHistory.current = [];
        energyHistory.current = [];
        forceHistory.current = [];
        timeHistory.current = [];
        strobeBuffer.current = [];
        
        initialEnergyRef.current = 0.0;
        thermalEnergyRef.current = 0.0;
    };

    // Reset khi đổi chế độ
    useEffect(() => {
        resetPhysics();
    }, [labMode]);

    // Dọn dẹp unmount
    useEffect(() => {
        return () => {
            setIsPlaying(false);
            traceHistory.current = [];
            phaseHistory.current = [];
            energyHistory.current = [];
            forceHistory.current = [];
            timeHistory.current = [];
            strobeBuffer.current = [];
        };
    }, []);

    // Loop mô phỏng và render chính
    useEffect(() => {
        const cvs = canvasRef.current; if (!cvs) return;
        const ctx = cvs.getContext('2d'); if (!ctx) return;
        let animationFrameId: number;

        const loop = (now: number) => {
            if (!lastTimeRef.current) lastTimeRef.current = now;
            const dtReal = (now - lastTimeRef.current) / 1000;
            lastTimeRef.current = now;

            const w = cvs.width = containerRef.current?.clientWidth || 800;
            const h = cvs.height = containerRef.current?.clientHeight || 600;

            const cx = w / 2;
            const cy = h / 4.5;
            const dampFactor = labMode === 'Damped' && dampingType === 'Liquid' ? damping * 5 : damping;

            // 1. CẬP NHẬT TRẠNG THÁI VẬT LÝ
            if (isPlaying && isDragging.current === 'none') {
                const dt = Math.min(dtReal, 0.02) * simSpeed;
                const steps = 5;

                const params = {
                    mode: labMode,
                    g,
                    mass1,
                    mass2,
                    length1,
                    length2,
                    k,
                    couplingK,
                    damping,
                    dampingType,
                    driveAmp,
                    driveFreq,
                    time: stateRef.current.time,
                    aElev: labMode === 'Elevator' ? aElev : 0
                };

                for (let i = 0; i < steps; i++) {
                    const nextState = physics.update(dt / steps, stateRef.current, params);
                    stateRef.current = nextState;
                }

                if (stopwatchRunning) {
                    setStopwatchTime(t => t + dt);
                }

                // Cập nhật telemetry buffers
                let curX1 = cx, curY1 = cy;
                let curX2 = cx, curY2 = cy;

                if (labMode === 'Simple' || labMode === 'Damped' || labMode === 'Elevator') {
                    curX1 = cx + length1 * Math.sin(stateRef.current.theta1);
                    curY1 = cy + length1 * Math.cos(stateRef.current.theta1);
                } else if (labMode === 'Double') {
                    curX1 = cx + length1 * Math.sin(stateRef.current.theta1);
                    curY1 = cy + length1 * Math.cos(stateRef.current.theta1);
                    curX2 = curX1 + length2 * Math.sin(stateRef.current.theta2);
                    curY2 = curY1 + length2 * Math.cos(stateRef.current.theta2);
                } else if (labMode === 'SpringVertical') {
                    curX1 = cx;
                    curY1 = cy + length1 + stateRef.current.theta1 * 100;
                } else if (labMode === 'SpringHorizontal') {
                    curX1 = cx + stateRef.current.theta1 * 100;
                    curY1 = cy + 60;
                } else if (labMode === 'Coupled') {
                    const d = 160;
                    curX1 = cx - d / 2 + length1 * Math.sin(stateRef.current.theta1);
                    curY1 = cy + length1 * Math.cos(stateRef.current.theta1);
                    curX2 = cx + d / 2 + length1 * Math.sin(stateRef.current.theta2);
                    curY2 = cy + length1 * Math.cos(stateRef.current.theta2);
                } else if (labMode === 'Physical') {
                    curX1 = cx + length1 * Math.sin(stateRef.current.theta1);
                    curY1 = cy + length1 * Math.cos(stateRef.current.theta1);
                } else if (labMode === 'Conical') {
                    const r = length1 * Math.sin(stateRef.current.theta1);
                    curX1 = cx + r * Math.sin(stateRef.current.theta2);
                    curY1 = cy + length1 * Math.cos(stateRef.current.theta1) + r * Math.cos(stateRef.current.theta2) * 0.3;
                } else if (labMode === 'Torsional') {
                    curX1 = cx;
                    curY1 = cy + length1;
                } else if (labMode === 'Blackburn') {
                    curX1 = cx + length1 * Math.sin(stateRef.current.theta1);
                    curY1 = cy + 60 + length2 * Math.cos(stateRef.current.theta2);
                } else if (labMode === 'Magnetic') {
                    curX1 = cx + stateRef.current.theta1 * 100;
                    curY1 = cy + length1 + stateRef.current.theta2 * 100;
                }

                // Lưu vết quỹ đạo
                const traceX = labMode === 'Double' ? curX2 : curX1;
                const traceY = labMode === 'Double' ? curY2 : curY1;
                traceHistory.current.push({ x: traceX, y: traceY, life: 1.0 });
                if (traceHistory.current.length > 250) traceHistory.current.shift();

                // Lưu không gian pha
                phaseHistory.current.push({ theta: stateRef.current.theta1, omega: stateRef.current.omega1 });
                if (phaseHistory.current.length > 200) phaseHistory.current.shift();

                // Lưu li độ thời gian
                timeHistory.current.push({ t: stateRef.current.time, x1: stateRef.current.theta1, x2: stateRef.current.theta2 });
                if (timeHistory.current.length > 200) timeHistory.current.shift();

                // Hoạt nghiệm
                if (showStrobe && Math.random() < 0.05) {
                    strobeBuffer.current.push({ x1: curX1, y1: curY1, x2: curX2, y2: curY2, alpha: 0.8 });
                }

                // TÍNH NĂNG LƯỢNG (SI Units)
                const L1_m = length1 / 100;
                const L2_m = length2 / 100;
                let ke = 0, pe = 0;
                
                // TÍNH LỰC ĐỘNG LỰC HỌC (Force Telemetry)
                let fRestore = 0, fDamp = 0, fExtra = 0;
                const th = stateRef.current.theta1;
                const w1 = stateRef.current.omega1;
                const gEff = labMode === 'Elevator' ? (g + aElev) : g;

                if (labMode === 'Simple' || labMode === 'Damped' || labMode === 'Elevator') {
                    ke = 0.5 * mass1 * Math.pow(w1 * L1_m, 2);
                    pe = mass1 * gEff * L1_m * (1 - Math.cos(th));

                    fRestore = -mass1 * gEff * Math.sin(th);
                    fDamp = -dampFactor * w1 * L1_m * 2;
                    fExtra = mass1 * (gEff * Math.cos(th) + L1_m * w1 * w1); // Tension T
                } else if (labMode === 'Double') {
                    const th2 = stateRef.current.theta2;
                    const w2 = stateRef.current.omega2;
                    ke = 0.5 * mass1 * Math.pow(w1 * L1_m, 2) + 0.5 * mass2 * (Math.pow(w1 * L1_m, 2) + Math.pow(w2 * L2_m, 2) + 2 * w1 * w2 * L1_m * L2_m * Math.cos(th - th2));
                    pe = -mass1 * g * L1_m * Math.cos(th) - mass2 * g * (L1_m * Math.cos(th) + L2_m * Math.cos(th2)) + (mass1 * g * L1_m + mass2 * g * (L1_m + L2_m));
                    
                    fRestore = -mass1 * g * Math.sin(th);
                    fDamp = -damping * w1 * L1_m;
                    fExtra = -mass2 * g * Math.sin(th2);
                } else if (labMode.startsWith('Spring')) {
                    ke = 0.5 * mass1 * Math.pow(w1 * 1.5, 2);
                    pe = 0.5 * (k * 40) * Math.pow(th, 2);

                    fRestore = -(k * 40) * th; // Lực hồi phục lò xo
                    fDamp = -damping * w1 * 15;
                    fExtra = fRestore; // Elastic Force
                } else if (labMode === 'Coupled') {
                    const th2 = stateRef.current.theta2;
                    ke = 0.5 * mass1 * Math.pow(w1 * L1_m, 2) + 0.5 * mass2 * Math.pow(stateRef.current.omega2 * L1_m, 2);
                    const pe1 = mass1 * g * L1_m * (1 - Math.cos(th));
                    const pe2 = mass2 * g * L1_m * (1 - Math.cos(th2));
                    const dxSpring = L1_m * (Math.sin(th2) - Math.sin(th));
                    const peSpring = 0.5 * (couplingK * 40) * Math.pow(dxSpring, 2);
                    pe = pe1 + pe2 + peSpring;

                    fRestore = -mass1 * g * Math.sin(th);
                    fDamp = -damping * w1 * L1_m;
                    fExtra = -(couplingK * 40) * dxSpring; // Lực liên kết lò xo
                } else if (labMode === 'Physical') {
                    const I = (1/3) * mass1 * L1_m * L1_m;
                    ke = 0.5 * I * w1 * w1;
                    pe = mass1 * g * (L1_m / 2) * (1 - Math.cos(th));

                    fRestore = -mass1 * g * Math.sin(th) * 0.5;
                    fDamp = -damping * w1 * L1_m;
                } else if (labMode === 'Conical') {
                    const spinOmega = driveFreq;
                    const r = L1_m * Math.sin(th);
                    ke = 0.5 * mass1 * (Math.pow(w1 * L1_m, 2) + Math.pow(r * spinOmega, 2));
                    pe = mass1 * g * L1_m * (1 - Math.cos(th));

                    fRestore = -mass1 * g * Math.sin(th);
                    fDamp = mass1 * r * spinOmega * spinOmega; // Lực ly tâm đóng vai extra
                } else if (labMode === 'Torsional') {
                    const I = 0.5 * mass1 * 0.4 * 0.4;
                    ke = 0.5 * I * w1 * w1;
                    pe = 0.5 * (k * 20) * th * th;

                    fRestore = -(k * 20) * th; // Mô-men phục hồi
                    fDamp = -damping * w1 * 2;
                } else if (labMode === 'Blackburn') {
                    ke = 0.5 * mass1 * (Math.pow(w1 * L1_m, 2) + Math.pow(stateRef.current.omega2 * L2_m, 2));
                    pe = mass1 * g * L1_m * (1 - Math.cos(th)) + mass1 * g * L2_m * (1 - Math.cos(stateRef.current.theta2));
                    
                    fRestore = -mass1 * g * Math.sin(th);
                    fDamp = -damping * w1 * L1_m;
                    fExtra = -mass1 * g * Math.sin(stateRef.current.theta2); // Lực hồi phục phương y
                } else if (labMode === 'Magnetic') {
                    ke = 0.5 * mass1 * (Math.pow(w1 * 1.5, 2) + Math.pow(stateRef.current.omega2 * 1.5, 2));
                    const peGrav = mass1 * g * L1_m * (1 - Math.cos(Math.sqrt(th**2 + stateRef.current.theta2**2)));
                    let peMag = 0;
                    const magnets = [{ x: 0.0, y: 1.0 }, { x: -0.86, y: -0.5 }, { x: 0.86, y: -0.5 }];
                    const C_mag = couplingK * 4.0;
                    const d = 0.25;
                    for (let i = 0; i < 3; i++) {
                        const dist = Math.sqrt(Math.pow(magnets[i].x - th, 2) + Math.pow(magnets[i].y - stateRef.current.theta2, 2) + d*d);
                        peMag -= C_mag / dist;
                    }
                    pe = peGrav + peMag + C_mag * 12;

                    fRestore = -mass1 * g * th / L1_m;
                    fDamp = -damping * w1 * 2;
                }

                // Lưu lịch sử năng lượng
                const currentMechEnergy = ke + pe;
                if (initialEnergyRef.current === 0.0) {
                    initialEnergyRef.current = currentMechEnergy;
                }
                if (damping > 0) {
                    const diff = initialEnergyRef.current - currentMechEnergy - thermalEnergyRef.current;
                    if (diff > 0) thermalEnergyRef.current += diff * 0.08;
                }
                
                energyHistory.current.push({ 
                    ke, 
                    pe: Math.max(0, pe), 
                    thermal: thermalEnergyRef.current, 
                    total: initialEnergyRef.current 
                });
                if (energyHistory.current.length > 200) energyHistory.current.shift();

                // Lưu lịch sử lực
                forceHistory.current.push({
                    t: stateRef.current.time,
                    restoring: fRestore,
                    damping: fDamp,
                    extra: fExtra
                });
                if (forceHistory.current.length > 200) forceHistory.current.shift();
            }

            // 2. VẼ GRAPHICS NỀN & THIẾT BỊ
            ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, w, h);

            if (labMode === 'Damped') {
                ctx.fillStyle = dampingType === 'Liquid' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(249, 115, 22, 0.08)';
                ctx.fillRect(cx - 150, cy + length1 * 0.4, 300, length1 * 1.2);
                ctx.strokeStyle = dampingType === 'Liquid' ? 'rgba(56, 189, 248, 0.3)' : 'rgba(249, 115, 22, 0.2)';
                ctx.lineWidth = 1.5; ctx.strokeRect(cx - 150, cy + length1 * 0.4, 300, length1 * 1.2);
                ctx.fillStyle = dampingType === 'Liquid' ? '#38bdf8' : '#f97316';
                ctx.font = 'bold 9px monospace'; ctx.textAlign = 'right';
                ctx.fillText(dampingType === 'Liquid' ? 'MÔI TRƯỜNG: NƯỚC' : 'MÔI TRƯỜNG: DẦU MÁY', cx + 140, cy + length1 * 0.4 + 14);
            }

            if (labMode === 'Elevator') {
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.strokeRect(cx - 160, cy - 25, 320, length1 + 100);
                ctx.beginPath(); ctx.moveTo(cx, cy - 25); ctx.lineTo(cx, 0);
                ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.stroke();
                if (aElev !== 0) {
                    const arrowY = cy + 20; const arrowLen = aElev * 4;
                    drawArrow(ctx, cx - 140, arrowY + (aElev > 0 ? 30 : 0), 0, -arrowLen, '#a855f7', `a_elev = ${aElev.toFixed(1)}m/s²`, 3);
                }
            }

            // Trần treo
            ctx.fillStyle = '#1e293b'; ctx.fillRect(cx - 200, cy - 6, 400, 12);
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.strokeRect(cx - 200, cy - 6, 400, 12);

            // Hoạt nghiệm
            strobeBuffer.current.forEach(s => {
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(s.x1, s.y1);
                if (labMode === 'Double') ctx.lineTo(s.x2, s.y2);
                ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha * 0.08})`;
                ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha * 0.12})`;
                ctx.beginPath(); ctx.arc(s.x1, s.y1, 5, 0, Math.PI*2); ctx.fill();
                if (labMode === 'Double') {
                    ctx.beginPath(); ctx.arc(s.x2, s.y2, 5, 0, Math.PI*2); ctx.fill();
                }
                s.alpha -= 0.002;
            });
            strobeBuffer.current = strobeBuffer.current.filter(s => s.alpha > 0);

            // Quỹ đạo
            if (showTrace && traceHistory.current.length > 1) {
                traceHistory.current.forEach(p => p.life -= 0.001);
                traceHistory.current = traceHistory.current.filter(p => p.life > 0);
                ctx.beginPath(); ctx.lineWidth = 2.5;
                for (let i = 0; i < traceHistory.current.length - 1; i++) {
                    const p1 = traceHistory.current[i]; const p2 = traceHistory.current[i + 1];
                    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(6, 182, 212, ${p1.life * 0.4})`; ctx.stroke();
                }
            }

            let x1 = cx, y1 = cy;
            let x2 = cx, y2 = cy;

            if (labMode === 'Simple' || labMode === 'Damped' || labMode === 'Elevator') {
                x1 = cx + length1 * Math.sin(stateRef.current.theta1);
                y1 = cy + length1 * Math.cos(stateRef.current.theta1);

                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1);
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke();

                const r1 = Math.max(12, Math.pow(mass1, 1/3) * 14);
                const grad = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad.addColorStop(0, '#f59e0b'); grad.addColorStop(1, '#b45309');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();

                ctx.fillStyle = '#fef08a'; ctx.font = '10px monospace'; ctx.textAlign = 'center';
                ctx.fillText(`${mass1.toFixed(1)}kg`, x1, y1 + r1 + 12);

                if (showVectors) {
                    const thVal = stateRef.current.theta1;
                    const wVal = stateRef.current.omega1;
                    const L_m = length1 / 100;
                    const gEffVal = labMode === 'Elevator' ? (g + aElev) : g;

                    drawArrow(ctx, x1, y1, 0, mass1 * gEffVal * 4, '#ef4444', 'Fg');
                    const Tension = mass1 * (gEffVal * Math.cos(thVal) + L_m * wVal * wVal);
                    drawArrow(ctx, x1, y1, -Tension * Math.sin(thVal) * 4, -Tension * Math.cos(thVal) * 4, '#fbbf24', 'T');
                    
                    const velLength = wVal * length1 * 0.15;
                    drawArrow(ctx, x1, y1, velLength * Math.cos(thVal), -velLength * Math.sin(thVal), '#10b981', 'v');

                    const Fd_val = -dampFactor * wVal * length1 * 2;
                    if (Math.abs(Fd_val) > 0.5) {
                        drawArrow(ctx, x1, y1, Fd_val * Math.cos(thVal), -Fd_val * Math.sin(thVal), '#64748b', 'Fd');
                    }
                }

            } else if (labMode === 'Double') {
                x1 = cx + length1 * Math.sin(stateRef.current.theta1);
                y1 = cy + length1 * Math.cos(stateRef.current.theta1);
                x2 = x1 + length2 * Math.sin(stateRef.current.theta2);
                y2 = y1 + length2 * Math.cos(stateRef.current.theta2);

                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5; ctx.stroke();
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.0; ctx.stroke();

                const r1 = Math.max(10, Math.pow(mass1, 1/3) * 12);
                const grad1 = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad1.addColorStop(0, '#f59e0b'); grad1.addColorStop(1, '#b45309');
                ctx.fillStyle = grad1; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();

                const r2 = Math.max(10, Math.pow(mass2, 1/3) * 12);
                const grad2 = ctx.createRadialGradient(x2 - r2/3, y2 - r2/3, r2/10, x2, y2, r2);
                grad2.addColorStop(0, '#3b82f6'); grad2.addColorStop(1, '#1d4ed8');
                ctx.fillStyle = grad2; ctx.beginPath(); ctx.arc(x2, y2, r2, 0, Math.PI*2); ctx.fill();

            } else if (labMode === 'SpringVertical') {
                const equilibruimY = cy + length1;
                y1 = equilibruimY + stateRef.current.theta1 * 100; x1 = cx;
                drawSpring(ctx, cx, cy, x1, y1, 18, 14);

                const r1 = Math.max(14, Math.pow(mass1, 1/3) * 15);
                const grad = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad.addColorStop(0, '#ec4899'); grad.addColorStop(1, '#be185d');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();

                ctx.fillStyle = '#fdf2f8'; ctx.font = '10px monospace'; ctx.textAlign = 'center';
                ctx.fillText(`${mass1.toFixed(1)}kg`, x1, y1 + r1 + 12);

                if (showVectors) {
                    drawArrow(ctx, x1, y1, 0, -k * stateRef.current.theta1 * 80, '#fbbf24', 'F_đh');
                    drawArrow(ctx, x1, y1, 0, mass1 * g * 3, '#ef4444', 'Fg');
                }

            } else if (labMode === 'SpringHorizontal') {
                const floorY = cy + 120;
                x1 = cx + stateRef.current.theta1 * 100; y1 = floorY - 15;

                ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.moveTo(cx - 200, floorY); ctx.lineTo(cx + 200, floorY); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(cx - 200, cy); ctx.lineTo(cx - 200, floorY); ctx.stroke();

                drawSpring(ctx, cx - 200, y1, x1, y1, 18, 12);

                const r1 = 16;
                const grad = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad.addColorStop(0, '#14b8a6'); grad.addColorStop(1, '#0f766e');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();

                if (showVectors) {
                    drawArrow(ctx, x1, y1, -k * stateRef.current.theta1 * 80, 0, '#fbbf24', 'F_đh');
                    drawArrow(ctx, x1, y1, stateRef.current.omega1 * 40, 0, '#10b981', 'v');
                }

            } else if (labMode === 'Coupled') {
                const d = 160; const pivotLeftX = cx - d / 2; const pivotRightX = cx + d / 2;
                const lx1 = pivotLeftX + length1 * Math.sin(stateRef.current.theta1);
                const ly1 = cy + length1 * Math.cos(stateRef.current.theta1);
                const rx2 = pivotRightX + length1 * Math.sin(stateRef.current.theta2);
                const ly2 = cy + length1 * Math.cos(stateRef.current.theta2);

                ctx.beginPath(); ctx.moveTo(pivotLeftX, cy); ctx.lineTo(lx1, ly1); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2; ctx.stroke();
                ctx.beginPath(); ctx.moveTo(pivotRightX, cy); ctx.lineTo(rx2, ly2); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2; ctx.stroke();

                const springLeftX = pivotLeftX + (lx1 - pivotLeftX) * 0.7;
                const springLeftY = cy + (ly1 - cy) * 0.7;
                const springRightX = pivotRightX + (rx2 - pivotRightX) * 0.7;
                const springRightY = cy + (ly2 - cy) * 0.7;
                drawSpring(ctx, springLeftX, springLeftY, springRightX, springRightY, 12, 8);

                const r1 = Math.max(11, Math.pow(mass1, 1/3) * 13);
                const grad1 = ctx.createRadialGradient(lx1 - r1/3, ly1 - r1/3, r1/10, lx1, ly1, r1);
                grad1.addColorStop(0, '#f59e0b'); grad1.addColorStop(1, '#b45309');
                ctx.fillStyle = grad1; ctx.beginPath(); ctx.arc(lx1, ly1, r1, 0, Math.PI*2); ctx.fill();

                const r2 = Math.max(11, Math.pow(mass2, 1/3) * 13);
                const grad2 = ctx.createRadialGradient(rx2 - r2/3, ly2 - r2/3, r2/10, rx2, ly2, r2);
                grad2.addColorStop(0, '#10b981'); grad2.addColorStop(1, '#047857');
                ctx.fillStyle = grad2; ctx.beginPath(); ctx.arc(rx2, ly2, r2, 0, Math.PI*2); ctx.fill();

            } else if (labMode === 'Physical') {
                const thVal = stateRef.current.theta1;
                x1 = cx + length1 * Math.sin(thVal); y1 = cy + length1 * Math.cos(thVal);

                ctx.save(); ctx.translate(cx, cy); ctx.rotate(-thVal);
                ctx.fillStyle = '#64748b'; ctx.fillRect(-6, 0, 12, length1);
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.strokeRect(-6, 0, 12, length1);
                ctx.restore();

                const r1 = 12;
                const grad = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad.addColorStop(0, '#a855f7'); grad.addColorStop(1, '#701a75');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();

            } else if (labMode === 'Conical') {
                const thVal = stateRef.current.theta1; const phi = stateRef.current.theta2;
                const r = length1 * Math.sin(thVal); const px = cx; const py = cy + length1 * Math.cos(thVal);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.3, 0, 0, Math.PI*2); ctx.stroke();

                x1 = px + r * Math.sin(phi); y1 = py + r * Math.cos(phi) * 0.3;

                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1);
                ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.0; ctx.stroke();

                const rBob = 14;
                const grad = ctx.createRadialGradient(x1 - rBob/3, y1 - rBob/3, rBob/10, x1, y1, rBob);
                grad.addColorStop(0, '#f59e0b'); grad.addColorStop(1, '#d97706');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, rBob, 0, Math.PI*2); ctx.fill();

            } else if (labMode === 'Torsional') {
                x1 = cx; y1 = cy + length1;
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, y1);
                ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.stroke();

                const rx = 65, ry = 18;
                ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.ellipse(x1, y1, rx, ry, 0, 0, Math.PI*2); ctx.fill();
                ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x1, y1, rx, ry, 0, 0, Math.PI*2); ctx.stroke();

                const thVal = stateRef.current.theta1;
                const lineX = x1 + rx * Math.sin(thVal); const lineY = y1 + ry * Math.cos(thVal) * 0.5;
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lineX, lineY);
                ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5; ctx.stroke();
                ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(lineX, lineY, 4, 0, Math.PI*2); ctx.fill();

            } else if (labMode === 'Blackburn') {
                const px1 = cx - 40, py1 = cy; const px2 = cx + 40, py2 = cy;
                const joinX = cx; const joinY = cy + 50;

                ctx.beginPath(); ctx.moveTo(px1, py1); ctx.lineTo(joinX, joinY); ctx.lineTo(px2, py2);
                ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

                x1 = cx + length1 * Math.sin(stateRef.current.theta1);
                y1 = joinY + length2 * Math.cos(stateRef.current.theta2);

                ctx.beginPath(); ctx.moveTo(joinX, joinY); ctx.lineTo(x1, y1);
                ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();

                const r1 = 13;
                const grad = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad.addColorStop(0, '#f43f5e'); grad.addColorStop(1, '#be123c');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();

            } else if (labMode === 'Magnetic') {
                const magnets = [
                    { x: cx, y: cy + length1 + 100, color: '#ef4444', label: 'N1' },
                    { x: cx - 86, y: cy + length1 - 50, color: '#3b82f6', label: 'N2' },
                    { x: cx + 86, y: cy + length1 - 50, color: '#10b981', label: 'N3' }
                ];
                magnets.forEach(m => {
                    ctx.fillStyle = m.color + '40'; ctx.beginPath(); ctx.arc(m.x, m.y, 25, 0, Math.PI*2); ctx.fill();
                    ctx.strokeStyle = m.color; ctx.lineWidth = 2; ctx.stroke();
                    ctx.fillStyle = m.color; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m.label, m.x, m.y + 4);
                });

                x1 = cx + stateRef.current.theta1 * 100;
                y1 = cy + length1 + stateRef.current.theta2 * 100;

                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1);
                ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.8; ctx.stroke();

                const r1 = 12;
                const grad = ctx.createRadialGradient(x1 - r1/3, y1 - r1/3, r1/10, x1, y1, r1);
                grad.addColorStop(0, '#fbbf24'); grad.addColorStop(1, '#d97706');
                ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI*2); ctx.fill();
            }

            // Chốt treo
            ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI*2); ctx.fill();
            if (labMode === 'Coupled') {
                const d = 160;
                ctx.beginPath(); ctx.arc(cx - d/2, cy, 4, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(cx + d/2, cy, 4, 0, Math.PI*2); ctx.fill();
            }

            // Hàm trợ giúp vẽ trục tọa độ Oxy có mũi tên
            const drawAxis = (x1: number, y1: number, x2: number, y2: number) => {
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)'; ctx.lineWidth = 1.0; ctx.stroke();

                const angle = Math.atan2(y2 - y1, x2 - x1);
                const size = 4.5;
                ctx.beginPath(); ctx.moveTo(x2, y2);
                ctx.lineTo(x2 - size * Math.cos(angle - Math.PI/6), y2 - size * Math.sin(angle - Math.PI/6));
                ctx.lineTo(x2 - size * Math.cos(angle + Math.PI/6), y2 - size * Math.sin(angle + Math.PI/6));
                ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'; ctx.fill();
            };

            // 3. ĐỒ THỊ NĂNG LƯỢNG DẠNG OXY (Top-Left)
            if (showEnergyGraph && energyHistory.current.length > 1) {
                const graphW = 240 * graphScale;
                const graphH = 135 * graphScale;
                const gx = 20, gy = cy - 20;

                // Vẽ tiêu đề đồ thị
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.font = 'bold 9.5px sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText('ĐỒ THỊ NĂNG LƯỢNG (E - t)', gx, gy - 6);

                ctx.fillStyle = 'rgba(10, 15, 24, 0.78)'; ctx.fillRect(gx, gy, graphW, graphH);
                ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.strokeRect(gx, gy, graphW, graphH);

                const axisX = gx + 22;
                const bottomY = gy + graphH - 12;

                // Trục tung Oy (E) và Trục hoành Ox (t)
                drawAxis(axisX, gy + graphH - 4, axisX, gy + 8);
                drawAxis(axisX, bottomY, gx + graphW - 8, bottomY);

                // Nhãn gốc O
                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'; ctx.font = '7px monospace'; ctx.textAlign = 'right';
                ctx.fillText('O', axisX - 3, bottomY + 8);

                // Nhãn các trục
                ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'left';
                ctx.fillText('E(J)', axisX + 5, gy + 12);
                ctx.textAlign = 'right';
                ctx.fillText('t(s)', gx + graphW - 10, bottomY - 6);

                const maxE = Math.max(1.0, ...energyHistory.current.map(e => e.total));

                // Vẽ vạch chia trên trục tung
                ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.8;
                const tickY1 = gy + 20;
                ctx.beginPath(); ctx.moveTo(axisX - 3, tickY1); ctx.lineTo(axisX + 3, tickY1); ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.textAlign = 'right';
                ctx.fillText(maxE.toFixed(1), axisX - 5, tickY1 + 3);

                const drawEnergyLine = (key: 'ke' | 'pe' | 'thermal' | 'total', color: string) => {
                    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.6;
                    energyHistory.current.forEach((e, idx) => {
                        const lx = axisX + (idx / 200) * (graphW - 35);
                        const ly = bottomY - (e[key] / maxE) * (graphH - 30);
                        if (lx >= axisX && lx <= gx + graphW - 10 && ly >= gy && ly <= gy + graphH) {
                            if (idx === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
                        }
                    });
                    ctx.stroke();
                };

                drawEnergyLine('ke', '#10b981'); // Động năng (Xanh lá)
                drawEnergyLine('pe', '#3b82f6'); // Thế năng (Xanh dương)
                drawEnergyLine('thermal', '#ef4444'); // Nhiệt năng (Đỏ)
                drawEnergyLine('total', '#fbbf24'); // Cơ năng (Vàng)
            }

            // 3.5 ĐỒ THỊ LỰC THEO THỜI GIAN DẠNG OXY (Top-Right)
            if (showForceGraph && forceHistory.current.length > 1) {
                const graphW = 240 * graphScale;
                const graphH = 135 * graphScale;
                // Vị trí nằm bên phải màn hình lùi vào cạnh Console
                const gx = w - graphW - 20;
                const gy = cy - 20;

                // Vẽ tiêu đề đồ thị
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.font = 'bold 9.5px sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText('ĐỒ THỊ LỰC TÁC DỤNG (F - t)', gx, gy - 6);

                ctx.fillStyle = 'rgba(10, 15, 24, 0.78)'; ctx.fillRect(gx, gy, graphW, graphH);
                ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.strokeRect(gx, gy, graphW, graphH);

                const axisX = gx + 22;
                const centerY = gy + graphH / 2;

                // Trục tung Oy (F) và Trục hoành Ox (t)
                drawAxis(axisX, gy + graphH - 6, axisX, gy + 8);
                drawAxis(axisX, centerY, gx + graphW - 8, centerY);

                // Nhãn gốc O
                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'; ctx.font = '7px monospace'; ctx.textAlign = 'right';
                ctx.fillText('O', axisX - 3, centerY + 8);

                // Nhãn các trục
                ctx.fillStyle = '#ec4899'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'left';
                ctx.fillText('F(N)', axisX + 5, gy + 12);
                ctx.textAlign = 'right';
                ctx.fillText('t(s)', gx + graphW - 10, centerY - 6);

                const maxF = Math.max(1.0, ...forceHistory.current.map(f => Math.max(Math.abs(f.restoring), Math.abs(f.damping), Math.abs(f.extra))));

                // Vẽ vạch chia lực
                ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.8;
                const tickY1 = centerY - (graphH / 2 - 15);
                const tickY2 = centerY + (graphH / 2 - 15);
                ctx.beginPath(); ctx.moveTo(axisX - 3, tickY1); ctx.lineTo(axisX + 3, tickY1); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(axisX - 3, tickY2); ctx.lineTo(axisX + 3, tickY2); ctx.stroke();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.textAlign = 'right';
                ctx.fillText('+' + maxF.toFixed(1), axisX - 5, tickY1 + 3);
                ctx.fillText('-' + maxF.toFixed(1), axisX - 5, tickY2 + 3);

                const drawForceLine = (key: 'restoring' | 'damping' | 'extra', color: string) => {
                    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.6;
                    forceHistory.current.forEach((f, idx) => {
                        const lx = axisX + (idx / 200) * (graphW - 35);
                        const ly = centerY - (f[key] / maxF) * (graphH / 2 - 15);
                        if (lx >= axisX && lx <= gx + graphW - 10 && ly >= gy && ly <= gy + graphH) {
                            if (idx === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
                        }
                    });
                    ctx.stroke();
                };

                drawForceLine('restoring', '#f59e0b'); // Lực hồi phục (Cam)
                drawForceLine('damping', '#64748b'); // Lực cản (Xám)
                if (labMode.startsWith('Spring') || labMode === 'Simple' || labMode === 'Damped' || labMode === 'Elevator') {
                    drawForceLine('extra', '#ec4899'); // Lực căng dây / Lực đàn hồi (Hồng)
                }
            }

            // 4. ĐỒ THỊ KHÔNG GIAN PHA (Bottom-Left)
            if (showPhaseSpace && phaseHistory.current.length > 1) {
                const graphW = 200 * graphScale;
                const graphH = 150 * graphScale;
                const gx = 20, gy = h - graphH - 20;

                // Vẽ tiêu đề đồ thị
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.font = 'bold 9.5px sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText('ĐỒ THỊ KHÔNG GIAN PHA (θ - ω)', gx, gy - 6);

                ctx.fillStyle = 'rgba(10, 15, 24, 0.78)'; ctx.fillRect(gx, gy, graphW, graphH);
                ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.strokeRect(gx, gy, graphW, graphH);

                const centerX = gx + graphW / 2;
                const centerY = gy + graphH / 2;

                drawAxis(centerX, gy + graphH - 8, centerX, gy + 8);
                drawAxis(gx + 8, centerY, gx + graphW - 8, centerY);

                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'; ctx.font = '8px monospace'; ctx.textAlign = 'right';
                ctx.fillText('O', centerX - 3, centerY + 10);

                ctx.fillStyle = '#a855f7'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'left';
                ctx.fillText('ω(rad/s)', centerX + 5, gy + 12);
                ctx.textAlign = 'right';
                ctx.fillText('θ(rad)', gx + graphW - 10, centerY - 6);

                ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.8;
                const tickX1 = centerX + 40 * graphScale;
                const tickX2 = centerX - 40 * graphScale;
                ctx.beginPath(); ctx.moveTo(tickX1, centerY - 3); ctx.lineTo(tickX1, centerY + 3); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(tickX2, centerY - 3); ctx.lineTo(tickX2, centerY + 3); ctx.stroke();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.textAlign = 'center';
                ctx.fillText('+1', tickX1, centerY + 11);
                ctx.fillText('-1', tickX2, centerY + 11);

                const tickY1 = centerY - 30 * graphScale;
                const tickY2 = centerY + 30 * graphScale;
                ctx.beginPath(); ctx.moveTo(centerX - 3, tickY1); ctx.lineTo(centerX + 3, tickY1); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(centerX - 3, tickY2); ctx.lineTo(centerX + 3, tickY2); ctx.stroke();
                ctx.textAlign = 'left';
                ctx.fillText('+2', centerX + 6, tickY1 + 3);
                ctx.fillText('-2', centerX + 6, tickY2 + 3);

                ctx.beginPath();
                ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 1.6;
                phaseHistory.current.forEach((pt, idx) => {
                    const lx = centerX + pt.theta * 40 * graphScale;
                    const ly = centerY - pt.omega * 15 * graphScale;
                    if (lx >= gx && lx <= gx + graphW && ly >= gy && ly <= gy + graphH) {
                        if (idx === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
                    }
                });
                ctx.stroke();
            }

            // 5. ĐỒ THỊ LI ĐỘ / THỜI GIAN (Bottom-Right)
            if (showTimeGraph && timeHistory.current.length > 1) {
                const graphW = 260 * graphScale;
                const graphH = 130 * graphScale;
                const gx = w - graphW - 20, gy = h - graphH - 20;

                // Vẽ tiêu đề đồ thị
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.font = 'bold 9.5px sans-serif';
                ctx.textAlign = 'left';
                const isSpring = labMode.startsWith('Spring') || labMode === 'Magnetic';
                ctx.fillText(isSpring ? 'ĐỒ THỊ LI ĐỘ THEO THỜI GIAN (x - t)' : 'ĐỒ THỊ LI ĐỘ GÓC (θ - t)', gx, gy - 6);

                ctx.fillStyle = 'rgba(10, 15, 24, 0.78)'; ctx.fillRect(gx, gy, graphW, graphH);
                ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.strokeRect(gx, gy, graphW, graphH);

                const axisX = gx + 22;
                const centerY = gy + graphH / 2;

                drawAxis(axisX, gy + graphH - 8, axisX, gy + 8);
                drawAxis(axisX, centerY, gx + graphW - 8, centerY);

                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'; ctx.font = '8px monospace'; ctx.textAlign = 'right';
                ctx.fillText('O', axisX - 3, centerY + 10);

                ctx.fillStyle = '#f59e0b'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'left';
                ctx.fillText(labMode.startsWith('Spring') ? 'x(m)' : 'x(rad)', axisX + 5, gy + 12);
                ctx.textAlign = 'right';
                ctx.fillText('t(s)', gx + graphW - 10, centerY - 6);

                const tickY1 = centerY - 25 * graphScale;
                const tickY2 = centerY + 25 * graphScale;
                ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.8;
                ctx.beginPath(); ctx.moveTo(axisX - 3, tickY1); ctx.lineTo(axisX + 3, tickY1); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(axisX - 3, tickY2); ctx.lineTo(axisX + 3, tickY2); ctx.stroke();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.textAlign = 'right';
                ctx.fillText('+1.0', axisX - 5, tickY1 + 3);
                ctx.fillText('-1.0', axisX - 5, tickY2 + 3);

                const drawTimeLine = (key: 'x1' | 'x2', color: string) => {
                    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.6;
                    timeHistory.current.forEach((pt, idx) => {
                        const lx = axisX + (idx / 200) * (graphW - 35);
                        const ly = centerY - pt[key] * 25 * graphScale;
                        if (lx >= axisX && lx <= gx + graphW - 10 && ly >= gy && ly <= gy + graphH) {
                            if (idx === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
                        }
                    });
                    ctx.stroke();
                };

                drawTimeLine('x1', '#f59e0b');
                if (labMode === 'Double' || labMode === 'Coupled' || labMode === 'Blackburn' || labMode === 'Magnetic') {
                    drawTimeLine('x2', '#3b82f6');
                }
            }

            // 6. THƯỚC ĐO RULER
            if (rulerVisible) {
                const rx = rulerPos.current.x; const ry = rulerPos.current.y;
                const rW = 320, rH = 20;
                ctx.fillStyle = 'rgba(234, 179, 8, 0.82)'; ctx.fillRect(rx, ry, rW, rH);
                ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.5; ctx.strokeRect(rx, ry, rW, rH);
                ctx.fillStyle = '#000000'; ctx.font = '8px monospace'; ctx.textAlign = 'center';
                for (let i = 0; i <= 40; i++) {
                    const vx = rx + (i / 40) * rW; let vH = 5;
                    if (i % 10 === 0) {
                        vH = 10; ctx.fillText(`${i / 10}m`, vx, ry + rH - 2);
                    } else if (i % 5 === 0) {
                        vH = 7;
                    }
                    ctx.beginPath(); ctx.moveTo(vx, ry); ctx.lineTo(vx, ry + vH); ctx.stroke();
                }
            }

            animationFrameId = requestAnimationFrame(loop);
        };
        animationFrameId = requestAnimationFrame(loop);

        return () => cancelAnimationFrame(animationFrameId);
    }, [isPlaying, simSpeed, labMode, g, mass1, mass2, length1, length2, k, couplingK, damping, dampingType, driveAmp, driveFreq, showTrace, showStrobe, showVectors, showEnergyGraph, showForceGraph, showPhaseSpace, showTimeGraph, graphScale, rulerVisible, stopwatchRunning, aElev]);

    const getDistance = (x1: number, y1: number, x2: number, y2: number) => {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const cvs = canvasRef.current; if (!cvs) return;
        const rect = cvs.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        const w = cvs.width;
        const cx = w / 2;
        const cy = rect.height / 4.5;

        // Kéo thước
        if (rulerVisible) {
            const rx = rulerPos.current.x; const ry = rulerPos.current.y;
            if (mx >= rx && mx <= rx + 320 && my >= ry && my <= ry + 20) {
                isDragging.current = 'ruler';
                dragOffset.current = { x: mx - rx, y: my - ry };
                return;
            }
        }

        // Kéo quả cầu
        if (!isPlaying) {
            const x1 = cx + length1 * Math.sin(stateRef.current.theta1);
            const y1 = cy + length1 * Math.cos(stateRef.current.theta1);
            const r1 = Math.max(12, Math.pow(mass1, 1/3) * 14);

            if (labMode === 'SpringVertical') {
                const equilibruimY = cy + length1;
                const springY = equilibruimY + stateRef.current.theta1 * 100;
                if (getDistance(mx, my, cx, springY) < r1 + 10) {
                    isDragging.current = 'mass1';
                    dragOffset.current.y = my - springY;
                    return;
                }
            } else if (labMode === 'SpringHorizontal') {
                const springX = cx + stateRef.current.theta1 * 100;
                const springY = cy + 120 - 15;
                if (getDistance(mx, my, springX, springY) < r1 + 10) {
                    isDragging.current = 'mass1';
                    dragOffset.current.x = mx - springX;
                    return;
                }
            } else if (getDistance(mx, my, x1, y1) < r1 + 10) {
                isDragging.current = 'mass1';
                return;
            }

            if (labMode === 'Double') {
                const x2 = x1 + length2 * Math.sin(stateRef.current.theta2);
                const y2 = y1 + length2 * Math.cos(stateRef.current.theta2);
                const r2 = Math.max(10, Math.pow(mass2, 1/3) * 12);
                if (getDistance(mx, my, x2, y2) < r2 + 10) {
                    isDragging.current = 'mass2';
                    return;
                }
            }
        }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const cvs = canvasRef.current; if (!cvs) return;
        const rect = cvs.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        const w = cvs.width;
        const cx = w / 2;
        const cy = rect.height / 4.5;

        if (isDragging.current === 'ruler') {
            rulerPos.current = { x: mx - dragOffset.current.x, y: my - dragOffset.current.y };
        } else if (isDragging.current === 'mass1') {
            if (labMode === 'SpringVertical') {
                const equilibruimY = cy + length1;
                const dy = (my - dragOffset.current.y - equilibruimY) / 100;
                stateRef.current.theta1 = Math.max(-1.2, Math.min(1.8, dy));
            } else if (labMode === 'SpringHorizontal') {
                const dx = (mx - dragOffset.current.x - cx) / 100;
                stateRef.current.theta1 = Math.max(-1.8, Math.min(1.8, dx));
            } else {
                const angle = Math.atan2(mx - cx, my - cy);
                stateRef.current.theta1 = angle;
            }
            traceHistory.current = [];
            initialEnergyRef.current = 0.0;
            thermalEnergyRef.current = 0.0;
        } else if (isDragging.current === 'mass2' && labMode === 'Double') {
            const x1 = cx + length1 * Math.sin(stateRef.current.theta1);
            const y1 = cy + length1 * Math.cos(stateRef.current.theta1);
            const angle = Math.atan2(mx - x1, my - y1);
            stateRef.current.theta2 = angle;
            traceHistory.current = [];
            initialEnergyRef.current = 0.0;
            thermalEnergyRef.current = 0.0;
        }
    };

    const handleMouseUp = () => {
        isDragging.current = 'none';
    };

    const handleExport = () => {
        const data = timeHistory.current.map(pt => ({
            t: pt.t.toFixed(3),
            theta1_deg: (pt.x1 * 180 / Math.PI).toFixed(1),
            theta2_deg: (pt.x2 * 180 / Math.PI).toFixed(1)
        }));
        ReportGenerator.exportCSV(
            data,
            [
                { key: 't', label: 'Thời gian (s)' },
                { key: 'theta1_deg', label: 'Li độ / Góc lệch 1' },
                { key: 'theta2_deg', label: 'Li độ / Góc lệch 2' }
            ],
            'pendulum_telemetry.csv'
        );
    };

    return (
        <LabShell
            title="Thí Nghiệm Dao Động Cơ Học Nâng Cao"
            icon={<Activity className="text-cyan-400 animate-pulse" size={20} />}
            onReset={resetPhysics}
            sidebar={
                <SideConsole>
                    <ConsoleModule title="Chế Độ Mô Phỏng">
                        <div className="space-y-2">
                            <label htmlFor="lab-mode-select" className="text-xs text-slate-400 font-medium block">Hệ dao động con lắc</label>
                            <select
                                id="lab-mode-select"
                                value={labMode}
                                onChange={(e) => setLabMode(e.target.value as PendulumMode)}
                                className="w-full bg-slate-950 border border-slate-700/50 text-cyan-300 text-xs rounded-lg p-2.5 outline-none cursor-pointer focus:ring-1 focus:ring-cyan-500 font-bold"
                            >
                                <option value="Simple">1. Con Lắc Đơn (2D)</option>
                                <option value="Double">2. Con Lắc Kép (Chaos)</option>
                                <option value="SpringVertical">3. Con Lắc Lò Xo (Treo Dọc)</option>
                                <option value="SpringHorizontal">4. Con Lắc Lò Xo (Nằm Ngang)</option>
                                <option value="Coupled">5. Con Lắc Liên Kết (Song Song)</option>
                                <option value="Physical">6. Con Lắc Vật Lý (Thanh Đồng Chất)</option>
                                <option value="Conical">7. Con Lắc Nón (Quay Tròn)</option>
                                <option value="Torsional">8. Con Lắc Xoắn (Đĩa Tròn)</option>
                                <option value="Damped">9. Con Lắc Tắt Dần</option>
                                <option value="Elevator">10. Con Lắc Thang Máy Gia Tốc</option>
                                <option value="Blackburn">11. Con Lắc Blackburn (Lissajous)</option>
                                <option value="Magnetic">12. Con Lắc Từ Tính Hỗn Loạn</option>
                            </select>
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Điều Khiển Vật Lý">
                        <div className="space-y-4">
                            <ConsoleSlider
                                label={labMode.startsWith('Spring') ? "Độ dài lò xo VTCB" : "Chiều dài dây 1 (L1)"}
                                value={length1}
                                min={50}
                                max={250}
                                step={10}
                                unit="px"
                                onChange={setLength1}
                            />

                            {(labMode === 'Double' || labMode === 'Blackburn') && (
                                <ConsoleSlider
                                    label="Chiều dài dây 2 (L2)"
                                    value={length2}
                                    min={50}
                                    max={200}
                                    step={10}
                                    unit="px"
                                    onChange={setLength2}
                                />
                            )}

                            <ConsoleSlider
                                label="Khối lượng vật 1 (m1)"
                                value={mass1}
                                min={0.2}
                                max={8.0}
                                step={0.1}
                                unit=" kg"
                                onChange={setMass1}
                            />

                            {(labMode === 'Double' || labMode === 'Coupled') && (
                                <ConsoleSlider
                                    label="Khối lượng vật 2 (m2)"
                                    value={mass2}
                                    min={0.2}
                                    max={8.0}
                                    step={0.1}
                                    unit=" kg"
                                    onChange={setMass2}
                                />
                            )}

                            {(labMode.startsWith('Spring') || labMode === 'Torsional') && (
                                <ConsoleSlider
                                    label={labMode === 'Torsional' ? "Hệ số xoắn dây (k)" : "Độ cứng lò xo (k)"}
                                    value={k}
                                    min={0.2}
                                    max={3.0}
                                    step={0.1}
                                    unit=" N/m"
                                    onChange={setK}
                                />
                            )}

                            {(labMode === 'Coupled' || labMode === 'Magnetic') && (
                                <ConsoleSlider
                                    label={labMode === 'Magnetic' ? "Độ mạnh nam châm" : "Độ cứng liên kết (kc)"}
                                    value={couplingK}
                                    min={0.05}
                                    max={1.2}
                                    step={0.05}
                                    unit=" N/m"
                                    onChange={setCouplingK}
                                />
                            )}

                            {labMode === 'Elevator' && (
                                <ConsoleSlider
                                    label="Gia tốc thang máy (a)"
                                    value={aElev}
                                    min={-8.0}
                                    max={15.0}
                                    step={0.5}
                                    unit=" m/s²"
                                    onChange={setAElev}
                                />
                            )}

                            {(!labMode.startsWith('Spring') && labMode !== 'Torsional') && (
                                <ConsoleSlider
                                    label="Trọng trường (g)"
                                    value={g}
                                    min={0.0}
                                    max={25.0}
                                    step={0.1}
                                    unit=" m/s²"
                                    onChange={setG}
                                />
                            )}

                            <ConsoleSlider
                                label="Lực cản (Damping)"
                                value={damping}
                                min={0.0}
                                max={0.15}
                                step={0.005}
                                onChange={setDamping}
                            />

                            {labMode === 'Damped' && (
                                <div className="space-y-1">
                                    <label htmlFor="damped-env" className="text-xs text-slate-400 block font-medium">Chọn môi trường cản</label>
                                    <select
                                        id="damped-env"
                                        value={dampingType}
                                        onChange={(e) => setDampingType(e.target.value as DampingType)}
                                        className="w-full bg-slate-900 border border-slate-800 text-white text-xs rounded p-2 outline-none font-bold"
                                    >
                                        <option value="Air">1. Khí quyển (Cản nhỏ)</option>
                                        <option value="Liquid">2. Nước / Dầu (Cản lớn)</option>
                                    </select>
                                </div>
                            )}

                            {(labMode === 'Simple' || labMode.startsWith('Spring') || labMode === 'Conical') && (
                                <>
                                    <div className="border-t border-slate-800/40 pt-3">
                                        <ConsoleSlider
                                            label={labMode === 'Conical' ? "Độ nghiêng nón" : "Biên độ Ngoại lực (F0)"}
                                            value={driveAmp}
                                            min={0.0}
                                            max={2.0}
                                            step={0.1}
                                            onChange={setDriveAmp}
                                        />
                                    </div>
                                    <ConsoleSlider
                                        label={labMode === 'Conical' ? "Tốc độ trục quay (w)" : "Tần số ngoại lực (fd)"}
                                        value={driveFreq}
                                        min={0.2}
                                        max={4.5}
                                        step={0.1}
                                        unit={labMode === 'Conical' ? " rad/s" : " Hz"}
                                        onChange={setDriveFreq}
                                    />
                                </>
                            )}
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Hiển Thị & Đồ Thị">
                        <div className="flex flex-col gap-2.5">
                            {/* Thanh kéo tỉ lệ đồ thị */}
                            <ConsoleSlider
                                label="Kích thước đồ thị"
                                value={Math.round(graphScale * 100)}
                                min={80}
                                max={250}
                                step={10}
                                unit="%"
                                onChange={(val) => setGraphScale(val / 100)}
                            />

                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Hiện các vectơ lực</span>
                                <input type="checkbox" checked={showVectors} onChange={(e) => setShowVectors(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Hiện vết quỹ đạo</span>
                                <input type="checkbox" checked={showTrace} onChange={(e) => setShowTrace(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Ảnh hoạt nghiệm (Strobe)</span>
                                <input type="checkbox" checked={showStrobe} onChange={(e) => setShowStrobe(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Hiện đồ thị năng lượng Oxy</span>
                                <input type="checkbox" checked={showEnergyGraph} onChange={(e) => setShowEnergyGraph(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Hiện đồ thị lực Oxy</span>
                                <input type="checkbox" checked={showForceGraph} onChange={(e) => setShowForceGraph(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Hiện đồ thị Không gian pha</span>
                                <input type="checkbox" checked={showPhaseSpace} onChange={(e) => setShowPhaseSpace(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer text-xs text-slate-300 select-none">
                                <span>Đồ thị li độ theo thời gian</span>
                                <input type="checkbox" checked={showTimeGraph} onChange={(e) => setShowTimeGraph(e.target.checked)} className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950" />
                            </label>
                        </div>
                    </ConsoleModule>
                </SideConsole>
            }
            canvas={
                <div ref={containerRef} className="flex-1 relative h-full w-full bg-[#050508]">
                    <canvas
                        ref={canvasRef}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        className="w-full h-full block cursor-crosshair"
                    />

                    {/* Tiêu đề góc trái */}
                    <div className="absolute top-4 left-4 bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800/80 backdrop-blur pointer-events-none z-10">
                        <span className="text-[9px] text-cyan-400 uppercase tracking-widest block font-bold">Thí nghiệm dao động cơ</span>
                        <h3 className="text-white text-xs font-bold font-display uppercase tracking-wider mt-0.5">
                            {labMode === 'Simple' && '1. Con lắc đơn 2D'}
                            {labMode === 'Double' && '2. Con lắc kép (Lagrangian)'}
                            {labMode === 'SpringVertical' && '3. Con lắc lò xo treo dọc'}
                            {labMode === 'SpringHorizontal' && '4. Con lắc lò xo nằm ngang'}
                            {labMode === 'Coupled' && '5. Hệ con lắc liên kết song song'}
                            {labMode === 'Physical' && '6. Con lắc vật lý (Thanh đồng chất)'}
                            {labMode === 'Conical' && '7. Con lắc nón (Quay tròn)'}
                            {labMode === 'Torsional' && '8. Con lắc xoắn (Mô-men hồi phục)'}
                            {labMode === 'Damped' && '9. Con lắc tắt dần trong chất lưu'}
                            {labMode === 'Elevator' && '10. Con lắc thang máy gia tốc'}
                            {labMode === 'Blackburn' && '11. Con lắc Blackburn (Lissajous)'}
                            {labMode === 'Magnetic' && '12. Con lắc từ tính hỗn loạn'}
                        </h3>
                    </div>

                    {!isPlaying && (
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-950/80 border border-slate-850 px-4 py-1.5 rounded-full text-[9px] text-slate-400 font-bold pointer-events-none uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                            <Move size={11} /> Kéo thả quả cầu để đặt góc lệch ban đầu
                        </div>
                    )}

                    {/* Controls dưới đáy */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-950/80 border border-slate-850 p-3 rounded-2xl backdrop-blur flex items-center gap-3 shadow-2xl z-20">
                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
                                isPlaying 
                                    ? 'bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                                    : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                            }`}
                        >
                            {isPlaying ? <><Pause size={13} /> Tạm Dừng</> : <><Play size={13} /> Mô Phỏng</>}
                        </button>
                        
                        <button onClick={resetPhysics} className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-all" title="Reset"><RotateCcw size={13} /></button>

                        <div className="h-6 w-px bg-slate-800"></div>

                        <div className="flex items-center gap-2">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Tốc độ:</span>
                            <select
                                value={simSpeed}
                                onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                                className="bg-slate-900 border border-slate-800 text-white text-[10px] rounded p-1 outline-none font-bold cursor-pointer"
                            >
                                <option value="0.2">0.2x</option>
                                <option value="0.5">0.5x</option>
                                <option value="1.0">1.0x</option>
                                <option value="1.5">1.5x</option>
                                <option value="2.0">2.0x</option>
                            </select>
                        </div>

                        <div className="h-6 w-px bg-slate-800"></div>

                        <button
                            onClick={() => setRulerVisible(!rulerVisible)}
                            className={`p-2 rounded-xl border transition-all ${rulerVisible ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50 shadow-[0_0_8px_rgba(234,179,8,0.2)]' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                            title="Thước đo mét"
                        >
                            <RulerIcon size={13} />
                        </button>

                        <button
                            onClick={() => {
                                if (stopwatchRunning) {
                                    setStopwatchRunning(false);
                                } else {
                                    setStopwatchRunning(true);
                                    if (stopwatchTime === 0) setStopwatchTime(0);
                                }
                            }}
                            className={`p-2 rounded-xl border transition-all ${stopwatchRunning ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                            title="Đồng hồ bấm giờ"
                        >
                            <Timer size={13} />
                        </button>
                        
                        {stopwatchTime > 0 && (
                            <span className="text-xs font-mono text-[#10b981] font-bold px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-900/50">
                                {stopwatchTime.toFixed(2)}s
                            </span>
                        )}

                        <div className="h-6 w-px bg-slate-800"></div>

                        <button 
                            onClick={handleExport}
                            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-all"
                            title="Xuất dữ liệu CSV"
                        >
                            <BarChart2 size={13} />
                        </button>
                    </div>
                </div>
            }
        />
    );
};

export default PendulumLab;

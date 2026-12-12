import React, { useState, useRef, useEffect } from 'react';
import { useGasPhysics } from '@/src/core/hooks/useGasPhysics';
import { LabShell } from '@/src/components/ui/core/LabShell';
import { SideConsole, ConsoleModule, ConsoleSlider, LEDScreen, ConsoleButton } from '@/src/components/ui/core/SideConsole';


export type ExperimentMode = 
  | 'isothermal'    // Đẳng Nhiệt — Boyle
  | 'isochoric'     // Đẳng Tích — Gay-Lussac
  | 'isobaric'      // Đẳng Áp — Charles
  | 'adiabatic'     // Đoạn Nhiệt
  | 'carnot'        // Chu Trình Carnot
  | 'kinetic'       // Động Năng Phân Tử
  | 'free'          // Nén Khí Thực Nghiệm
  | 'heatengine'    // Máy Nhiệt
  | 'pvt'           // Khí Lý Tưởng PVT
  | 'diffusion';    // Khuếch Tán Graham

export const EXPERIMENT_CONFIG: Record<ExperimentMode, {
  label: string;
  icon: string;
  color: string;
  description: string;
  lockT: boolean;
  lockV: boolean;
  lockP: boolean;
}> = {
  isothermal: { label: 'Đẳng Nhiệt (Boyle)', icon: '🔵', color: '#3b82f6', lockT: true, lockV: false, lockP: false, description: 'P·V = const khi T không đổi' },
  isochoric:  { label: 'Đẳng Tích (Gay-Lussac)', icon: '🟠', color: '#f97316', lockT: false, lockV: true, lockP: false, description: 'P/T = const khi V không đổi' },
  isobaric:   { label: 'Đẳng Áp (Charles)', icon: '🟢', color: '#22c55e', lockT: false, lockV: false, lockP: true, description: 'V/T = const khi P không đổi' },
  adiabatic:  { label: 'Đoạn Nhiệt', icon: '⚡', color: '#eab308', lockT: false, lockV: false, lockP: false, description: 'Q=0, PV^γ = const' },
  carnot:     { label: 'Chu Trình Carnot', icon: '♻', color: '#8b5cf6', lockT: false, lockV: false, lockP: false, description: 'η = 1 - T_cold/T_hot' },
  kinetic:    { label: 'Động Năng Phân Tử', icon: '⚛', color: '#06b6d4', lockT: false, lockV: false, lockP: false, description: 'Maxwell-Boltzmann distribution' },
  free:       { label: 'Nén Khí Thực Nghiệm', icon: '🔧', color: '#94a3b8', lockT: false, lockV: false, lockP: false, description: 'Kéo piston tự do, ghi P-V' },
  heatengine: { label: 'Máy Nhiệt', icon: '🏭', color: '#ef4444', lockT: false, lockV: false, lockP: false, description: 'Hiệu suất nhiệt động' },
  pvt:        { label: 'Khí Lý Tưởng PVT', icon: '📐', color: '#a78bfa', lockT: false, lockV: false, lockP: false, description: 'P·V = n·R·T tự do' },
  diffusion:  { label: 'Khuếch Tán Graham', icon: '💨', color: '#2dd4bf', lockT: false, lockV: false, lockP: false, description: 'v_A/v_B = √(M_B/M_A)' },
};

// --- HELPERS ---
const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
};

const drawCylinder = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    pistonX: number,
    temperature: number,
    pressure: number,
    volumeL: number
) => {
    const cylX = 60, cylY = h * 0.22;
    const cylW = w - 140, cylH = h * 0.48;
    
    // 1. Chân đế máy thí nghiệm & Đèn cồn / Bộ làm lạnh bên dưới
    const burnerX = cylX + 120;
    const burnerY = cylY + cylH + 12;
    
    if (temperature > 320) {
        // Đèn cồn gia nhiệt (Heating Burner)
        ctx.fillStyle = '#334155';
        ctx.fillRect(burnerX - 25, burnerY + 20, 50, 24); // Thân đèn
        // Ngọn lửa đang cháy
        const flameHeight = Math.min(35, (temperature - 300) * 0.08 + 12);
        const flameGrad = ctx.createRadialGradient(burnerX, burnerY + 15, 2, burnerX, burnerY + 5, 20);
        flameGrad.addColorStop(0, '#fef08a');
        flameGrad.addColorStop(0.4, '#f97316');
        flameGrad.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(burnerX - 14, burnerY + 20);
        ctx.quadraticCurveTo(burnerX, burnerY + 20 - flameHeight, burnerX + 14, burnerY + 20);
        ctx.fill();
    } else if (temperature < 270) {
        // Khối làm lạnh băng tuyết (Ice Cooler Block)
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(burnerX - 30, burnerY + 15, 60, 25);
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '10px sans-serif';
        ctx.fillText('❄ LÀM LẠNH', burnerX - 26, burnerY + 32);
    }

    // 2. Thân Xi Lanh Thủy Tinh Borosilicate Trong Suốt (Glass Cylinder)
    const glassGrad = ctx.createLinearGradient(0, cylY, 0, cylY + cylH);
    glassGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
    glassGrad.addColorStop(0.15, 'rgba(255, 255, 255, 0.08)');
    glassGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.4)');
    glassGrad.addColorStop(0.85, 'rgba(255, 255, 255, 0.08)');
    glassGrad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
    
    ctx.fillStyle = glassGrad;
    ctx.fillRect(cylX, cylY, cylW, cylH);

    // Thành xi lanh dày phản xạ ánh sáng
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Đáy xi lanh (bên trái)
    ctx.moveTo(cylX, cylY);
    ctx.lineTo(cylX, cylY + cylH);
    // Thành trên và thành dưới
    ctx.moveTo(cylX, cylY);
    ctx.lineTo(cylX + cylW, cylY);
    ctx.moveTo(cylX, cylY + cylH);
    ctx.lineTo(cylX + cylW, cylY + cylH);
    ctx.stroke();

    // 3. Thước Đo Thể Tích Chia Vạch (Volume Graduation Marks: 1L, 2L, ... 20L)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '9px monospace';
    ctx.lineWidth = 1;

    for (let v = 2; v <= 20; v += 2) {
        const markX = cylX + v * 40;
        if (markX < cylX + cylW) {
            ctx.beginPath();
            ctx.moveTo(markX, cylY + cylH - 12);
            ctx.lineTo(markX, cylY + cylH);
            ctx.stroke();
            ctx.fillText(`${v}L`, markX - 6, cylY + cylH - 16);
        }
    }

    // 4. Đồng Hồ Áp Kế & Nhiệt Kế Gắn Trực Tiếp Trên Nắp Xi Lanh
    // Áp kế P
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cylX + 40, cylY - 24, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`${pressure.toFixed(1)}a`, cylX + 27, cylY - 21);

    // Nhiệt kế T
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cylX + 90, cylY - 24, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`${temperature.toFixed(0)}K`, cylX + 76, cylY - 21);

    // 5. Piston Kim Loại Mạ Crom & Gioăng Cao Su Áp Suất
    const pistonActualX = cylX + pistonX;
    
    // Thân Piston kim loại phay xước
    const pistonGrad = ctx.createLinearGradient(pistonActualX - 16, 0, pistonActualX + 4, 0);
    pistonGrad.addColorStop(0, '#475569');
    pistonGrad.addColorStop(0.4, '#94a3b8');
    pistonGrad.addColorStop(0.7, '#cbd5e1');
    pistonGrad.addColorStop(1, '#334155');
    
    ctx.fillStyle = pistonGrad;
    ctx.fillRect(pistonActualX - 16, cylY + 2, 22, cylH - 4);

    // Gioăng cao su áp suất (O-ring seals) màu xanh
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(pistonActualX - 15, cylY + 6, 4, cylH - 12);
    ctx.fillRect(pistonActualX - 3, cylY + 6, 4, cylH - 12);
    
    // Cần đẩy Piston (Heavy Connecting Rod)
    const rodGrad = ctx.createLinearGradient(0, cylY + cylH / 2 - 8, 0, cylY + cylH / 2 + 8);
    rodGrad.addColorStop(0, '#64748b');
    rodGrad.addColorStop(0.5, '#f1f5f9');
    rodGrad.addColorStop(1, '#334155');
    ctx.fillStyle = rodGrad;
    ctx.fillRect(pistonActualX + 6, cylY + cylH / 2 - 7, w - pistonActualX, 14);

    // Tay cầm nắm kéo Piston
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(pistonActualX + 16, cylY + cylH / 2 - 22, 10, 44);
};

const drawParticles = (
    ctx: CanvasRenderingContext2D,
    pos: Float32Array, vel: Float32Array,
    count: number, temp: number, cylX: number, cylY: number
) => {
    const PARTICLE_RADIUS = 3;
    for (let i = 0; i < count; i++) {
        const x = cylX + pos[i*2], y = cylY + pos[i*2+1];
        const vx = vel[i*2], vy = vel[i*2+1];
        const speed = Math.sqrt(vx*vx + vy*vy);
        
        const t = Math.min(speed / (temp * 0.02), 1);
        const r = Math.round(t * 255);
        const g = Math.round(Math.max(0, 0.6 - Math.abs(t - 0.5)) * 200);
        const b = Math.round((1-t) * 255);
        
        ctx.shadowColor = `rgb(${r},${g},${b})`;
        ctx.shadowBlur = 4;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.beginPath();
        ctx.arc(x, y, PARTICLE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.shadowBlur = 0;
};

const drawMaxwellHistogram = (
    ctx: CanvasRenderingContext2D,
    vel: Float32Array, count: number,
    temperature: number,
    canvasW: number, canvasH: number
) => {
    const chartX = 20, chartY = canvasH - 200;
    const chartW = 220, chartH = 150;
    const bins = 20;
    const maxSpeed = Math.sqrt(temperature) * 0.06;
    const binWidth = maxSpeed / bins;
    const hist = new Array(bins).fill(0);

    for (let i = 0; i < count; i++) {
        const vx = vel[i*2], vy = vel[i*2+1];
        const speed = Math.sqrt(vx*vx + vy*vy);
        const bin = Math.min(Math.floor(speed / binWidth), bins - 1);
        if (bin >= 0) hist[bin]++;
    }

    const maxCount = Math.max(...hist, 1);

    ctx.fillStyle = 'rgba(10,15,30,0.85)';
    ctx.strokeStyle = 'rgba(76,215,246,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(chartX - 4, chartY - 4, chartW + 8, chartH + 28, 6);
    ctx.fill(); ctx.stroke();

    ctx.font = '9px JetBrains Mono, monospace';
    ctx.fillStyle = '#4cd7f6';
    ctx.fillText('Maxwell-Boltzmann', chartX, chartY - 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Tốc độ (v)', chartX + chartW - 50, chartY + chartH + 18);
    ctx.fillText('N', chartX - 14, chartY + 4);

    // Axes
    ctx.strokeStyle = '#3d494c'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(chartX, chartY); ctx.lineTo(chartX, chartY + chartH);
    ctx.moveTo(chartX, chartY + chartH); ctx.lineTo(chartX + chartW, chartY + chartH);
    ctx.stroke();

    const bw = chartW / bins;
    hist.forEach((n, i) => {
        const h = (n / maxCount) * chartH;
        const t = i / bins;
        const r = Math.round(t * 255);
        const b = Math.round((1 - t) * 255);
        ctx.fillStyle = `rgba(${r},100,${b},0.8)`;
        ctx.fillRect(chartX + i * bw + 1, chartY + chartH - h, bw - 2, h);
    });

    // Theoretical Maxwell-Boltzmann curve
    const m = 4e-26; const kB = 1.38e-23;
    const T = temperature;
    ctx.beginPath();
    ctx.strokeStyle = '#4cd7f6';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#4cd7f6'; ctx.shadowBlur = 4;
    for (let i = 0; i < bins; i++) {
        const v = (i + 0.5) * binWidth;
        const fv = (m / (kB * T)) * v * Math.exp(-m * v * v / (2 * kB * T));
        const normFv = fv * count * binWidth * 4e24;
        const px = chartX + i * bw + bw / 2;
        const py = chartY + chartH - Math.min(normFv / maxCount, 1) * chartH;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
};

const drawCarnotOverlay = (
    ctx: CanvasRenderingContext2D,
    cylX: number, cylY: number, cylH: number, cylW: number,
    tHot: number, tCold: number
) => {
    const grad = ctx.createLinearGradient(0, cylY, 0, cylY + cylH);
    grad.addColorStop(0, 'rgba(239,68,68,0.12)');
    grad.addColorStop(1, 'rgba(59,130,246,0.12)');
    ctx.fillStyle = grad;
    ctx.fillRect(cylX, cylY, cylW, cylH);

    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 4;
    ctx.fillText(`T_H = ${tHot} K`, cylX + 8, cylY + 16);
    ctx.fillStyle = '#3b82f6';
    ctx.shadowColor = '#3b82f6';
    ctx.fillText(`T_C = ${tCold} K`, cylX + 8, cylY + cylH - 8);
    ctx.shadowBlur = 0;
};

// --- BỘ 3 ĐỒ THỊ NHIỆT ĐỘNG LỰC HỌC HIỂN THỊ ĐỒNG THỜI: (p-V), (p-T), (V-T) ---
const drawSingleDiagramBox = (
    ctx: CanvasRenderingContext2D,
    type: 'pv' | 'pt' | 'vt',
    title: string,
    xLabel: string,
    yLabel: string,
    history: { p: number; v: number; t: number }[],
    mode: ExperimentMode,
    curP: number,
    curV: number,
    curT: number,
    nMoles: number,
    chartX: number,
    chartY: number,
    chartW: number,
    chartH: number
) => {
    // 1. Nền Card đồ thị mờ cao cấp
    ctx.fillStyle = 'rgba(8, 13, 26, 0.92)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(chartX, chartY, chartW, chartH, 8);
    ctx.fill();
    ctx.stroke();

    const padL = 24, padR = 10, padT = 18, padB = 16;
    const plotX = chartX + padL;
    const plotY = chartY + padT;
    const plotW = Math.max(20, chartW - padL - padR);
    const plotH = Math.max(20, chartH - padT - padB);

    // 2. Trục tọa độ
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotX, plotY);
    ctx.lineTo(plotX, plotY + plotH);
    ctx.lineTo(plotX + plotW, plotY + plotH);
    ctx.stroke();

    // 3. Tiêu đề đồ thị
    ctx.font = 'bold 9px JetBrains Mono, monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(title, chartX + 6, chartY + 12);

    ctx.font = '7.5px monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText(xLabel, plotX + plotW - 20, plotY + plotH + 11);
    ctx.fillText(yLabel, chartX + 2, plotY - 3);

    const maxV = 22, maxP = 25, maxT = 1600;
    const maxX = type === 'pv' ? maxV : maxT;
    const maxY = type === 'pv' ? maxP : type === 'pt' ? maxP : maxV;

    // 4. Đường lý thuyết theo đẳng quá trình
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.5;

    if (type === 'pv') {
        if (mode === 'isothermal') {
            for (let v = 2; v <= 20; v += 0.5) {
                const p = (nMoles * 0.0821 * curT) / v;
                const px = plotX + (v / maxX) * plotW;
                const py = plotY + plotH - (p / maxY) * plotH;
                if (v === 2) ctx.moveTo(px, Math.max(plotY, py));
                else ctx.lineTo(px, Math.max(plotY, py));
            }
        } else if (mode === 'isochoric') {
            const px = plotX + (curV / maxX) * plotW;
            ctx.moveTo(px, plotY + plotH);
            ctx.lineTo(px, plotY);
        } else if (mode === 'isobaric') {
            const py = plotY + plotH - (curP / maxY) * plotH;
            ctx.moveTo(plotX, py);
            ctx.lineTo(plotX + plotW, py);
        }
    } else if (type === 'pt') {
        if (mode === 'isochoric') {
            const slope = (nMoles * 0.0821) / Math.max(0.1, curV);
            ctx.moveTo(plotX, plotY + plotH);
            const pEnd = slope * 1500;
            const pxEnd = plotX + plotW;
            const pyEnd = plotY + plotH - (pEnd / maxY) * plotH;
            ctx.lineTo(pxEnd, Math.max(plotY, pyEnd));
        } else if (mode === 'isothermal') {
            const px = plotX + (curT / maxX) * plotW;
            ctx.moveTo(px, plotY + plotH);
            ctx.lineTo(px, plotY);
        } else if (mode === 'isobaric') {
            const py = plotY + plotH - (curP / maxY) * plotH;
            ctx.moveTo(plotX, py);
            ctx.lineTo(plotX + plotW, py);
        }
    } else if (type === 'vt') {
        if (mode === 'isobaric') {
            const slope = (nMoles * 0.0821) / Math.max(0.1, curP);
            ctx.moveTo(plotX, plotY + plotH);
            const vEnd = slope * 1500;
            const pxEnd = plotX + plotW;
            const pyEnd = plotY + plotH - (vEnd / maxY) * plotH;
            ctx.lineTo(pxEnd, Math.max(plotY, pyEnd));
        } else if (mode === 'isothermal') {
            const px = plotX + (curT / maxX) * plotW;
            ctx.moveTo(px, plotY + plotH);
            ctx.lineTo(px, plotY);
        } else if (mode === 'isochoric') {
            const py = plotY + plotH - (curV / maxY) * plotH;
            ctx.moveTo(plotX, py);
            ctx.lineTo(plotX + plotW, py);
        }
    }
    ctx.stroke();

    // 5. Vết lịch sử thực nghiệm
    if (history.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.2;
        history.forEach((pt, i) => {
            const curXVal = type === 'pv' ? pt.v : pt.t;
            const curYVal = type === 'pv' ? pt.p : type === 'pt' ? pt.p : pt.v;
            const px = plotX + (curXVal / maxX) * plotW;
            const py = plotY + plotH - (curYVal / maxY) * plotH;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        });
        ctx.stroke();
    }

    // 6. Điểm trạng thái tức thời phát sáng
    const curXVal = type === 'pv' ? curV : curT;
    const curYVal = type === 'pv' ? curP : type === 'pt' ? curP : curV;
    const ptX = plotX + (curXVal / maxX) * plotW;
    const ptY = plotY + plotH - (curYVal / maxY) * plotH;

    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(ptX, ptY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
};

const drawTripleThermoDiagrams = (
    ctx: CanvasRenderingContext2D,
    history: { p: number; v: number; t: number }[],
    mode: ExperimentMode,
    curP: number,
    curV: number,
    curT: number,
    nMoles: number,
    canvasW: number,
    canvasH: number
) => {
    const gap = 8;
    const totalW = Math.min(620, Math.max(300, canvasW - 40));
    const boxW = (totalW - gap * 2) / 3;
    const boxH = Math.min(135, canvasH * 0.27);
    const startX = canvasW - totalW - 16;
    const startY = canvasH - boxH - 12;

    drawSingleDiagramBox(ctx, 'pv', 'ĐỒ THỊ p - V', 'V(L)', 'p(atm)', history, mode, curP, curV, curT, nMoles, startX, startY, boxW, boxH);
    drawSingleDiagramBox(ctx, 'pt', 'ĐỒ THỊ p - T', 'T(K)', 'p(atm)', history, mode, curP, curV, curT, nMoles, startX + boxW + gap, startY, boxW, boxH);
    drawSingleDiagramBox(ctx, 'vt', 'ĐỒ THỊ V - T', 'T(K)', 'V(L)', history, mode, curP, curV, curT, nMoles, startX + (boxW + gap) * 2, startY, boxW, boxH);
};

// --- MAIN COMPONENT ---
export const GasLab2D: React.FC = () => {
    // STATE
    const [experimentMode, setExperimentMode] = useState<ExperimentMode>('isothermal');
    const [isPlaying, setIsPlaying] = useState(true);
    const [speedMult, setSpeedMult] = useState(1);
    
    // PHYSICS PARAMS
    const [temperature, setTemperature] = useState(300); // K
    const [volume, setVolume] = useState(5); // L -> mapped to pistonX
    const [particleCount, setParticleCount] = useState(500);
    const [pressure, setPressure] = useState(1.013); // atm
    const [nMoles, setNMoles] = useState(1); // mol
    const [gamma, setGamma] = useState(1.4);
    const [tHot, setTHot] = useState(800);
    const [tCold, setTCold] = useState(300);

    // CONSTRAINT FLAGS
    const [tConst, setTConst] = useState(EXPERIMENT_CONFIG['isothermal'].lockT);
    const [vConst, setVConst] = useState(EXPERIMENT_CONFIG['isothermal'].lockV);
    const [pConst, setPConst] = useState(EXPERIMENT_CONFIG['isothermal'].lockP);

    // INTERACTION STATE
    const [isDraggingPiston, setIsDraggingPiston] = useState(false);
    
    // REFS FOR RENDER LOOP
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const physics = useGasPhysics();
    const pvHistory = useRef<{ p: number; v: number; t: number }[]>([]);
    
    const isPlayingRef = useRef(isPlaying);
    const speedMultRef = useRef(speedMult);
    const temperatureRef = useRef(temperature);
    const volumeRef = useRef(volume);
    const prevVolumeRef = useRef(volume);
    const prevTemperatureRef = useRef(temperature);
    const nMolesRef = useRef(nMoles);
    const experimentModeRef = useRef(experimentMode);
    const tConstRef = useRef(tConst);
    const vConstRef = useRef(vConst);
    const pConstRef = useRef(pConst);
    const tHotRef = useRef(tHot);
    const tColdRef = useRef(tCold);

    // Sync refs
    useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
    useEffect(() => { speedMultRef.current = speedMult; }, [speedMult]);
    useEffect(() => { temperatureRef.current = temperature; }, [temperature]);
    useEffect(() => { volumeRef.current = volume; }, [volume]);
    useEffect(() => { nMolesRef.current = nMoles; }, [nMoles]);
    useEffect(() => { experimentModeRef.current = experimentMode; }, [experimentMode]);
    useEffect(() => { tConstRef.current = tConst; }, [tConst]);
    useEffect(() => { vConstRef.current = vConst; }, [vConst]);
    useEffect(() => { pConstRef.current = pConst; }, [pConst]);
    useEffect(() => { tHotRef.current = tHot; }, [tHot]);
    useEffect(() => { tColdRef.current = tCold; }, [tCold]);

    // Isolated resize handler on containerRef to avoid height feedback loop
    useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const updateSize = () => {
            const rect = container.getBoundingClientRect();
            if (rect.width > 50 && rect.height > 50) {
                canvas.width = Math.floor(rect.width);
                canvas.height = Math.floor(rect.height);
            }
        };

        updateSize();
        const observer = new ResizeObserver(updateSize);
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    // Sync constraints when experiment mode changes
    useEffect(() => {
        const cfg = EXPERIMENT_CONFIG[experimentMode];
        setTConst(cfg.lockT);
        setVConst(cfg.lockV);
        setPConst(cfg.lockP);
        tConstRef.current = cfg.lockT;
        vConstRef.current = cfg.lockV;
        pConstRef.current = cfg.lockP;
        prevVolumeRef.current = volumeRef.current;
        prevTemperatureRef.current = temperatureRef.current;
    }, [experimentMode]);

    // Sync particle count with physics engine
    useEffect(() => {
        const pArr = [];
        for (let i = 0; i < particleCount; i++) {
            pArr.push({
                x: Math.random() * (volumeRef.current * 40 - 20) + 10,
                y: Math.random() * 200 + 10,
                vx: (Math.random() - 0.5) * Math.sqrt(temperatureRef.current),
                vy: (Math.random() - 0.5) * Math.sqrt(temperatureRef.current),
                r: 3,
                mass: 1
            });
        }
        physics.setParticles(pArr);
    }, [particleCount]);

    // Animation & Physics Loop
    useEffect(() => {
        let frameId: number;
        let lastTime = performance.now();

        const render = (time: number) => {
            const dt = Math.min((time - lastTime) / 1000, 0.1);
            lastTime = time;

            const canvas = canvasRef.current;
            if (!canvas) {
                frameId = requestAnimationFrame(render);
                return;
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                frameId = requestAnimationFrame(render);
                return;
            }

            const canvasW = canvas.width;
            const canvasH = canvas.height;

            ctx.clearRect(0, 0, canvasW, canvasH);
            drawGrid(ctx, canvasW, canvasH);

            // Handle Isoprocess constraints
            if (experimentModeRef.current === 'isothermal') {
                // T = const
            } else if (experimentModeRef.current === 'isochoric') {
                // V = const
            } else if (experimentModeRef.current === 'isobaric') {
                // p = const -> V proportional to T
                const newV = Math.max(2, Math.min(20, (nMolesRef.current * 0.0821 * temperatureRef.current) / 1.013));
                volumeRef.current = newV;
                if (Math.abs(newV - prevVolumeRef.current) > 0.05) {
                    setVolume(newV);
                }
                prevVolumeRef.current = newV;
            }

            const cylX = 60, cylY = canvasH * 0.22;
            const cylH = canvasH * 0.48;
            const pistonX = volumeRef.current * 40;

            // Physics update
            if (isPlayingRef.current) {
                physics.updateBounds(pistonX, cylH);

                physics.update(dt * speedMultRef.current, {
                    width: pistonX,
                    height: cylH,
                    temperature: temperatureRef.current,
                    gravity: 0,
                    damping: 1,
                    wallRestitution: 1,
                }, true);

                const R_const = 0.0821; // L atm / (K mol)
                const P_computed = (nMolesRef.current * R_const * temperatureRef.current) / Math.max(0.1, volumeRef.current);

                if (Math.random() < 0.1) {
                    setPressure(P_computed);
                }

                if (Math.random() < 0.1) {
                    pvHistory.current.push({ p: P_computed, v: volumeRef.current, t: temperatureRef.current });
                    if (pvHistory.current.length > 200) pvHistory.current.shift();
                }
            }

            // 1. Draw Piston & Cylinder
            const P_current = (nMolesRef.current * 0.0821 * temperatureRef.current) / Math.max(0.1, volumeRef.current);
            drawCylinder(ctx, canvasW, canvasH, volumeRef.current * 40, temperatureRef.current, P_current, volumeRef.current);

            // 2. Draw Particles
            if (experimentModeRef.current === 'kinetic') {
                const { vel: kVel, count: kCount } = physics.getRenderData();
                drawMaxwellHistogram(ctx, kVel, kCount, temperatureRef.current, canvasW, canvasH);
            } else if (experimentModeRef.current === 'carnot' || experimentModeRef.current === 'heatengine') {
                const { pos, vel, count } = physics.getRenderData();
                drawCarnotOverlay(ctx, cylX, cylY, cylH, volumeRef.current * 40, tHotRef.current, tColdRef.current);
                drawParticles(ctx, pos, vel, count, temperatureRef.current, cylX, cylY);
            } else {
                const { pos, vel, count } = physics.getRenderData();
                drawParticles(ctx, pos, vel, count, temperatureRef.current, cylX, cylY);
            }

            // 3. Draw Concurrent Triple Diagrams (p-V, p-T, V-T all together)
            drawTripleThermoDiagrams(
                ctx,
                pvHistory.current,
                experimentModeRef.current,
                P_current,
                volumeRef.current,
                temperatureRef.current,
                nMolesRef.current,
                canvasW,
                canvasH
            );

            frameId = requestAnimationFrame(render);
        };

        frameId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(frameId);
    }, []);

    // CSV Export logic
    const exportCSV = () => {
        let csv = 'Volume (L),Pressure (atm),Temperature (K)\n';
        pvHistory.current.forEach(pt => {
            csv += `${pt.v.toFixed(3)},${pt.p.toFixed(3)},${pt.t.toFixed(1)}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `thermo_data_${experimentMode}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Mode indicator color
    const modeColor = EXPERIMENT_CONFIG[experimentMode].color;

    // Thermodynamic Calculations: Internal energy U, Work A, Heat Q
    const internalEnergy_J = 1.5 * nMoles * 8.314 * temperature;
    const deltaV = volume - 5.0; // Biến thiên thể tích so với ban đầu
    const workA_J = -(pressure * 101325) * (deltaV * 0.001); // A = -p*DeltaV
    const heatQ_J = internalEnergy_J - workA_J;

    return (
        <LabShell
            title="Mô phỏng Chất khí & Nhiệt động lực học 2D"
            icon={<span className="text-xl">💨</span>}
            onReset={() => {
                pvHistory.current = [];
                setVolume(5);
                setTemperature(300);
                setNMoles(1);
            }}
            sidebar={
                <SideConsole>
                    <ConsoleModule title="Chế độ mô phỏng">
                        <div className="space-y-2">
                            <label htmlFor="experiment-mode-select" className="text-xs text-slate-400 font-medium">Chọn đẳng quá trình</label>
                            <select
                                id="experiment-mode-select"
                                value={experimentMode}
                                onChange={(e) => setExperimentMode(e.target.value as ExperimentMode)}
                                className="w-full bg-slate-950 border border-slate-700/50 text-cyan-300 text-xs rounded-lg p-2.5 outline-none cursor-pointer focus:ring-1 focus:ring-cyan-500 font-bold"
                                style={{ color: modeColor }}
                            >
                                {(Object.keys(EXPERIMENT_CONFIG) as ExperimentMode[]).map((mode) => (
                                    <option key={mode} value={mode} className="bg-slate-950" style={{ color: EXPERIMENT_CONFIG[mode].color }}>
                                        {EXPERIMENT_CONFIG[mode].icon} {EXPERIMENT_CONFIG[mode].label}
                                    </option>
                                ))}
                            </select>
                            <p className="text-[11px] text-slate-400 italic mt-1 leading-relaxed">
                                {EXPERIMENT_CONFIG[experimentMode].description}
                            </p>
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Thông số đầu vào">
                        <div className="space-y-5">
                            <ConsoleSlider
                                label="Thể tích buồng (V)"
                                value={volume}
                                min={2}
                                max={20}
                                step={0.1}
                                unit=" L"
                                disabled={vConst}
                                onChange={(val) => {
                                    setVolume(val);
                                    volumeRef.current = val;
                                }}
                            />

                            <ConsoleSlider
                                label="Nhiệt độ (T)"
                                value={temperature}
                                min={50}
                                max={1500}
                                step={10}
                                unit=" K"
                                disabled={tConst}
                                onChange={(val) => {
                                    setTemperature(val);
                                    temperatureRef.current = val;
                                }}
                            />

                            <ConsoleSlider
                                label="Số mol khí (n)"
                                value={nMoles}
                                min={0.1}
                                max={5}
                                step={0.1}
                                unit=" mol"
                                onChange={setNMoles}
                            />

                            <ConsoleSlider
                                label="Số hạt khí (N)"
                                value={particleCount}
                                min={50}
                                max={800}
                                step={50}
                                onChange={setParticleCount}
                            />

                            {experimentMode === 'adiabatic' && (
                                <ConsoleSlider
                                    label="Hệ số đoạn nhiệt γ (Adiabatic)"
                                    value={gamma}
                                    min={1.1}
                                    max={1.7}
                                    step={0.01}
                                    unit=""
                                    onChange={setGamma}
                                />
                            )}
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Đo lường & Năng lượng">
                        <div className="space-y-1">
                            <LEDScreen label="Áp suất (p)" value={pressure.toFixed(3)} unit="atm" />
                            <LEDScreen label="Nhiệt độ (T)" value={temperature.toFixed(0)} unit="K" />
                            <LEDScreen label="Nội năng (U)" value={(internalEnergy_J / 1000).toFixed(2)} unit="kJ" />
                            <LEDScreen label="Công chất khí (A)" value={(workA_J / 1000).toFixed(2)} unit="kJ" />
                            {(experimentMode === 'carnot' || experimentMode === 'heatengine') && (
                                <LEDScreen label="Hiệu suất η" value={((1 - tCold / tHot) * 100).toFixed(1)} unit="%" />
                            )}
                        </div>
                    </ConsoleModule>

                    <ConsoleModule title="Điều khiển & Dữ liệu">
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <ConsoleButton
                                    variant={isPlaying ? 'stop' : 'start'}
                                    onClick={() => setIsPlaying(!isPlaying)}
                                    ariaLabel={isPlaying ? "Tạm dừng mô phỏng" : "Bắt đầu mô phỏng"}
                                >
                                    {isPlaying ? 'Tạm Dừng' : 'Bắt Đầu'}
                                </ConsoleButton>
                                <ConsoleButton
                                    variant="reset"
                                    onClick={() => {
                                        pvHistory.current = [];
                                        setVolume(5);
                                        setTemperature(300);
                                        setNMoles(1);
                                    }}
                                    ariaLabel="Đặt lại mô phỏng"
                                >
                                    Đặt Lại
                                </ConsoleButton>
                            </div>

                            <div className="space-y-1">
                                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Tốc độ mô phỏng</span>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {[0.5, 1.0, 2.0, 5.0].map((speed) => (
                                        <button
                                            key={speed}
                                            onClick={() => setSpeedMult(speed)}
                                            className={`text-[10px] font-mono py-1 rounded border transition ${
                                                speedMult === speed
                                                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)] font-bold'
                                                    : 'bg-slate-800/40 text-slate-400 border-slate-700/30 hover:bg-slate-800/80 hover:text-white'
                                            }`}
                                        >
                                            {speed.toFixed(1)}x
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <ConsoleButton variant="action" onClick={exportCSV} ariaLabel="Xuất dữ liệu nhiệt động ra CSV">
                                ⬇ Xuất CSV Đồ Thị
                            </ConsoleButton>
                        </div>
                    </ConsoleModule>
                </SideConsole>
            }
            canvas={
                <div className="flex-1 flex flex-col relative h-full w-full overflow-hidden">
                    {/* Header bar indicating state and description (Safe padding to prevent overlap with LabShell top overlays) */}
                    <div className="h-12 shrink-0 flex items-center px-4 pl-[360px] pr-36 gap-3 border-b border-white/5 bg-[#0a0f18]/80 backdrop-blur z-10">
                        <span className="text-base">{EXPERIMENT_CONFIG[experimentMode].icon}</span>
                        <span className="font-bold text-sm" style={{ color: modeColor }}>{EXPERIMENT_CONFIG[experimentMode].label}</span>
                        <span className="text-[10px] text-slate-400 ml-1 truncate">— {EXPERIMENT_CONFIG[experimentMode].description}</span>
                        
                        <div className="ml-auto flex items-center gap-2">
                            <span 
                                className={`w-2 h-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`} 
                                style={{
                                    background: isPlaying ? modeColor : '#475569', 
                                    boxShadow: isPlaying ? `0 0 8px ${modeColor}` : 'none'
                                }}
                            />
                            <span className="text-[10px] font-mono" style={{ color: isPlaying ? modeColor : '#475569' }}>
                                {isPlaying ? 'RUNNING' : 'PAUSED'}
                            </span>
                        </div>
                    </div>
                    <div ref={containerRef} className="flex-1 relative w-full h-full min-h-0 overflow-hidden">
                        <canvas 
                            ref={canvasRef} 
                            className="absolute inset-0 w-full h-full cursor-crosshair block" 
                            onMouseDown={(e) => {
                                const canvas = canvasRef.current;
                                if (!canvas || vConst) return;
                                const rect = canvas.getBoundingClientRect();
                                const x = e.clientX - rect.left;
                                const y = e.clientY - rect.top;
                                
                                const pistonX = volumeRef.current * 40;
                                const cylX = 60;
                                const cylY = rect.height * 0.22;
                                const cylH = rect.height * 0.48;

                                if (Math.abs(x - (cylX + pistonX)) < 40 && y >= cylY && y <= cylY + cylH) {
                                    setIsDraggingPiston(true);
                                }
                            }}
                            onMouseMove={(e) => {
                                if (isDraggingPiston && !vConst) {
                                    const canvas = canvasRef.current;
                                    if (!canvas) return;
                                    const rect = canvas.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const newVolume = Math.max(2, Math.min(20, (x - 60) / 40));
                                    volumeRef.current = newVolume;
                                    setVolume(newVolume);
                                }
                            }}
                            onMouseUp={() => {
                                if (isDraggingPiston) {
                                    setIsDraggingPiston(false);
                                    setVolume(volumeRef.current);
                                }
                            }}
                            onMouseLeave={() => {
                                if (isDraggingPiston) {
                                    setIsDraggingPiston(false);
                                    setVolume(volumeRef.current); // Sync React state only on drop
                                }
                            }}
                        />
                    </div>
                </div>
            }
        />
    );
};

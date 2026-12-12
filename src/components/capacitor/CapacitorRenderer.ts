import { CAPACITOR_TEXT } from './CapacitorLocales';

// Types derived from usage
interface RenderParams {
    ctx: CanvasRenderingContext2D;
    width: number;
    height: number;
    // State / Props
    plateArea: number;
    separation: number;
    voltage: number;
    dielectricType: string;
    dielectricOffset: number;
    circuitMode: 'Battery' | 'Bulb';
    sourceType: 'DC' | 'AC';
    frequency: number;
    isSwitchClosed: boolean;
    isLDRMode: boolean;
    lightIntensity: number;
    ledBandgap: number;
    resistorValue: number;

    // Physics State
    plateVoltage: number;
    storedCharge: number;
    wireTemperature: number;
    isBreakdown: boolean;
    isSparking: boolean;
    isFuseBlown: boolean;
    isExploded: boolean;

    // Refs
    electrons: { offset: number, radialOffset: number, pathId: 'top' | 'bot' }[];
    tLineV: number[];

    // UI Flags
    showElectrons: boolean;
    showHeatMap: boolean;
    showEField: boolean;
    showPhasor: boolean;
    showSkinEffect: boolean;
    showWaterAnalogy: boolean;
    showSparkGap: boolean;
    showImpedance: boolean;
    showChemicalBattery: boolean;
    showTransistorAnalogy: boolean;
    showDiode: boolean;
    show555: boolean;
    showOpAmp: boolean;
    showBodePlot: boolean;
    showKirchhoff: boolean;
    isRectifierMode: boolean;
    showTransmissionLine: boolean;
    showBreadboard: boolean;
    showLogicGate: boolean;

    // Extras
    logicInputs: { A: boolean, B: boolean };
    history: { t: number, v: number, vSrc: number, i: number, p: number }[];
    probeLoc: { x: number, y: number };
    probeReading: number;
}

export const renderCapacitorScene = (params: RenderParams) => {
    const { ctx, width: w, height: h } = params;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);

    // --- 14. Breadboard Visual [A.5.1] ---
    if (params.showBreadboard) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#451a03';
        for (let gx = 20; gx < w; gx += 20) {
            for (let gy = 20; gy < h; gy += 20) {
                ctx.beginPath(); ctx.arc(gx, gy, 2, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'; ctx.fillRect(0, 40, w, 20);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.2)'; ctx.fillRect(0, h - 60, w, 20);
        ctx.restore();
    }

    // Calculate Heat Color
    let wireColor = '#94a3b8';
    let wireWidth = 4;

    if (params.showHeatMap) {
        const heatRatio = Math.min(1, params.wireTemperature / 100);
        let r, g, b;
        if (heatRatio < 0.5) {
            const t = heatRatio * 2;
            r = 148 + (249 - 148) * t;
            g = 163 + (115 - 163) * t;
            b = 184 + (22 - 184) * t;
        } else {
            const t = (heatRatio - 0.5) * 2;
            r = 249 + (255 - 249) * t;
            g = 115 + (100 - 115) * t;
            b = 22 + (0 - 22) * t;
        }
        wireColor = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
        wireWidth = 4 + heatRatio * 3;
        if (heatRatio > 0.1) {
            ctx.shadowBlur = heatRatio * 20;
            ctx.shadowColor = wireColor;
        } else ctx.shadowBlur = 0;
    } else ctx.shadowBlur = 0;

    // Define Paths
    const topPath = [
        { x: cx + 200, y: cy - 150 },
        { x: cx, y: cy - 150 },
        { x: cx, y: cy - params.separation * 2 }
    ];
    const botPath = [
        { x: cx, y: cy + params.separation * 2 },
        { x: cx, y: cy + 150 },
        { x: cx + 200, y: cy + 150 }
    ];

    const getPointAndNormal = (path: { x: number, y: number }[], t: number) => {
        let p1, p2, localT: number;
        if (t < 0.5) { localT = t * 2; p1 = path[0]; p2 = path[1]; }
        else { localT = (t - 0.5) * 2; p1 = path[1]; p2 = path[2]; }

        const x = p1.x + (p2.x - p1.x) * localT;
        const y = p1.y + (p2.y - p1.y) * localT;
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        return { x, y, nx: -dy / len, ny: dx / len };
    };

    // Draw Wires
    ctx.strokeStyle = wireColor; ctx.lineWidth = wireWidth;
    ctx.beginPath(); ctx.moveTo(topPath[0].x, topPath[0].y); ctx.lineTo(topPath[1].x, topPath[1].y); ctx.lineTo(topPath[2].x, topPath[2].y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(botPath[0].x, botPath[0].y); ctx.lineTo(botPath[1].x, botPath[1].y); ctx.lineTo(botPath[2].x, botPath[2].y); ctx.stroke();

    // Electrons
    if (params.showElectrons) {
        ctx.fillStyle = '#facc15';
        params.electrons.forEach(p => {
            const path = p.pathId === 'top' ? topPath : botPath;
            let renderT = p.offset;
            // Flow logic visual hack
            if (params.plateVoltage > 0) { renderT = 1 - renderT; } // Simplified visual flow

            const pn = getPointAndNormal(path, renderT);
            let rOffset = p.radialOffset;
            if (params.showSkinEffect && params.sourceType === 'AC') {
                const push = Math.min(1.0, params.frequency * 0.8);
                rOffset = rOffset > 0 ? rOffset * (1 - push) + push : rOffset * (1 - push) - push;
            }
            const px = pn.x + pn.nx * rOffset * 3;
            const py = pn.y + pn.ny * rOffset * 3;
            ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
        });
    }

    const circuitX = cx + 200;
    // Switch
    ctx.beginPath(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
    ctx.moveTo(circuitX, cy - 150);
    if (params.isSwitchClosed) ctx.lineTo(circuitX, cy - 50);
    else ctx.lineTo(circuitX + 30, cy - 80);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(circuitX, cy + 150); ctx.lineTo(circuitX, cy + 50); ctx.stroke();

    // Source / Bulb
    if (params.circuitMode === 'Battery') {
        const batY = cy;
        if (params.sourceType === 'DC') {
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(circuitX - 20, batY - 50, 40, 100);
            ctx.fillStyle = '#ef4444'; ctx.font = '20px sans-serif'; ctx.fillText('+', circuitX + 25, batY - 30); ctx.fillText('-', circuitX + 25, batY + 40);
            const vHeight = (params.voltage / 1.5) * 40;
            ctx.fillStyle = params.voltage > 0 ? '#22c55e' : '#ef4444'; ctx.fillRect(circuitX - 10, batY, 20, -vHeight);
        } else {
            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(circuitX, batY, 40, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
            ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(circuitX - 20, batY); ctx.quadraticCurveTo(circuitX - 10, batY - 20, circuitX, batY); ctx.quadraticCurveTo(circuitX + 10, batY + 20, circuitX + 20, batY); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${params.frequency}Hz`, circuitX, batY + 55);
        }
    } else {
        // Bulb
        const bulbY = cy;
        // Estimate brightness from power history
        const latestP = params.history.length > 0 ? Math.abs(params.history[params.history.length - 1].p) : 0;
        const brightness = Math.min(1, latestP * 0.1);

        ctx.beginPath(); ctx.arc(circuitX, bulbY, 30, 0, Math.PI * 2);
        let bulbColor = `rgba(255, 255, 0, ${0.1 + brightness})`;
        ctx.fillStyle = bulbColor; ctx.shadowBlur = brightness * 100; ctx.shadowColor = 'yellow';
        ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.stroke();
        // Filament
        ctx.beginPath(); ctx.moveTo(circuitX - 10, bulbY + 20);
        ctx.lineTo(circuitX - 5, bulbY - 5); ctx.lineTo(circuitX + 5, bulbY - 5); ctx.lineTo(circuitX + 10, bulbY + 20);
        ctx.stroke();
    }

    // Capacitor
    const plateW = params.plateArea * 1.5;
    const plateH = 20;
    const plateY_top = cy - params.separation * 2;
    const plateY_bot = cy + params.separation * 2;

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - plateW / 2, plateY_top, plateW, plateH);
    ctx.fillRect(cx - plateW / 2, plateY_bot, plateW, plateH);

    // Charges
    const qCount = Math.min(20, Math.floor(Math.abs(params.storedCharge) * 5));
    for (let i = 0; i < qCount; i++) {
        const x = cx - plateW / 2 + (plateW / (qCount + 1)) * (i + 1);
        ctx.fillStyle = params.storedCharge > 0 ? '#ef4444' : '#3b82f6';
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(params.storedCharge > 0 ? '+' : '-', x, plateY_top + 10);
        ctx.fillStyle = params.storedCharge > 0 ? '#3b82f6' : '#ef4444';
        ctx.fillText(params.storedCharge > 0 ? '-' : '+', x, plateY_bot + 10);
    }

    // Dielectric
    if (params.dielectricType !== 'Vacuum') {
        const dH = (plateY_bot - plateY_top - plateH);
        const dVisualX = cx - plateW / 2 + (1 - params.dielectricOffset) * (plateW + 50);

        let dColor = 'rgba(200,200,200,0.5)';
        if (params.dielectricType === 'Glass') dColor = 'rgba(100, 200, 255, 0.5)';
        else if (params.dielectricType === 'Paper') dColor = 'rgba(240, 230, 200, 0.5)';

        ctx.fillStyle = dColor;
        ctx.fillRect(dVisualX, plateY_top + plateH, plateW, dH);
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '12px sans-serif';
        ctx.fillText(params.dielectricType, dVisualX + plateW / 2, cy);
    }

    // Spark
    if (params.isBreakdown && params.showSparkGap) {
        ctx.strokeStyle = '#ffff00'; ctx.lineWidth = 4; ctx.shadowBlur = 20; ctx.shadowColor = 'orange';
        ctx.beginPath(); ctx.moveTo(cx, plateY_top + plateH);
        let currY = plateY_top + plateH;
        const dy = (plateY_bot - currY) / 15;
        for (let i = 0; i < 15; i++) {
            currY += dy; ctx.lineTo(cx + (Math.random() - 0.5) * 60, currY);
        }
        ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'red'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText("⚡ ARC FLASH ⚡", cx, cy);
    }

    // E-Field
    if ((Math.abs(params.plateVoltage) / params.separation) > 0.05 && params.showEField) {
        const numLines = Math.min(10, Math.floor(Math.abs(params.plateVoltage) / params.separation * 5));
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)'; ctx.lineWidth = 2;
        for (let i = 0; i < numLines; i++) {
            const x = cx - plateW / 2 + (plateW / (numLines + 1)) * (i + 1);
            ctx.beginPath();
            if (params.plateVoltage > 0) { ctx.moveTo(x, plateY_top + plateH); ctx.lineTo(x, plateY_bot); }
            else { ctx.moveTo(x, plateY_bot); ctx.lineTo(x, plateY_top + plateH); }
            ctx.stroke();
            // Arrow heads omitted for brevity
        }
    }

    // Probe
    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(params.probeLoc.x - 15, params.probeLoc.y - 40, 30, 80, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(params.probeLoc.x, params.probeLoc.y + 40); ctx.lineTo(params.probeLoc.x, params.probeLoc.y + 60); ctx.stroke();

    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.roundRect(params.probeLoc.x + 20, params.probeLoc.y - 50, 80, 40, 5); ctx.fill();
    ctx.fillStyle = '#22d3ee'; ctx.font = 'bold 16px monospace';
    ctx.fillText(`${params.probeReading.toFixed(2)} V`, params.probeLoc.x + 60, params.probeLoc.y - 25);

    // Explosion
    if (params.isExploded) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ef4444'; ctx.font = 'bold 80px sans-serif'; ctx.textAlign = 'center';
        ctx.shadowColor = 'orange'; ctx.shadowBlur = 50; ctx.fillText(CAPACITOR_TEXT.canvas.boom, cx, cy);
    }
};

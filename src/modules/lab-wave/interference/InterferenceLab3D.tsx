/**
 * InterferenceLab3D.tsx
 * Giao thoa Ánh Sáng — Thí Nghiệm Young (Khe Đôi)
 *
 * Công thức (SGK Vật Lý 12, tr.24):
 *   Hiệu quang trình: Δ = d·sin(θ) ≈ d·y/L
 *   Vân sáng: Δ = k·λ → y_k = k·λ·L/d
 *   Vân tối:  Δ = (k+1/2)·λ → y_k = (k+1/2)·λ·L/d
 *   Khoảng vân: i = λ·L/d
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { RotateCcw, ZoomIn, ZoomOut, Info } from 'lucide-react';

// ─── Constants & Helpers ──────────────────────────────────────────────────────

const NM_TO_M = 1e-9;

/** Chuyển bước sóng (nm) → màu CSS RGB */
function wavelengthToRGB(nm: number, alpha: number = 1): string {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; g = 0; b = 1; }
  else if (nm >= 440 && nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
  else if (nm >= 490 && nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
  else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
  else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
  else if (nm >= 645 && nm <= 780) { r = 1; g = 0; b = 0; }
  // Intensity correction for human eye response at edges
  let factor = 1;
  if (nm >= 380 && nm < 420) factor = 0.3 + 0.7 * (nm - 380) / 40;
  else if (nm > 700 && nm <= 780) factor = 0.3 + 0.7 * (780 - nm) / 80;
  r = Math.pow(r * factor, 0.8);
  g = Math.pow(g * factor, 0.8);
  b = Math.pow(b * factor, 0.8);
  return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${alpha})`;
}

// ─── Panel: Sơ đồ thí nghiệm Young ──────────────────────────────────────────

interface YoungSetupDiagramProps {
  lambda_nm: number;
  d_mm: number;
  L_m: number;
}

const YoungSetupDiagram: React.FC<YoungSetupDiagramProps> = ({ lambda_nm, d_mm, L_m }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#040810';
    ctx.fillRect(0, 0, W, H);

    const slitX = 120;
    const screenX = W - 60;
    const midY = H / 2;
    const slitGap = 30; // px representing d

    const lightColor = wavelengthToRGB(lambda_nm, 0.9);
    const dimColor = wavelengthToRGB(lambda_nm, 0.2);

    // Source → Slit
    for (let ray = -2; ray <= 2; ray++) {
      const alpha = 1 - Math.abs(ray) * 0.25;
      ctx.beginPath();
      ctx.strokeStyle = wavelengthToRGB(lambda_nm, alpha * 0.7);
      ctx.lineWidth = 1;
      ctx.moveTo(20, midY);
      ctx.lineTo(slitX, midY + ray * slitGap * 0.4);
      ctx.stroke();
    }

    // Slit barrier
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(slitX - 4, 0, 8, midY - slitGap);
    ctx.fillRect(slitX - 4, midY + slitGap, 8, H - midY - slitGap);

    // Khe hở
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(slitX, midY - slitGap);
    ctx.lineTo(slitX, midY + slitGap);
    ctx.stroke();
    ctx.setLineDash([]);

    // Slit labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('S₁', slitX + 6, midY - slitGap - 4);
    ctx.fillText('S₂', slitX + 6, midY + slitGap + 14);
    ctx.fillStyle = '#64748b';
    ctx.fillText(`d=${d_mm}mm`, slitX - 20, H - 8);

    // Interference rays (from both slits to screen)
    const numRays = 9;
    for (let r = 0; r < numRays; r++) {
      const screenY = midY + (r - Math.floor(numRays / 2)) * (H / (numRays + 2));
      const y = screenY - midY; // metres equivalent (scaled)

      // Path diff for coloring
      const yScale = 0.05; // px → fringe unit
      const delta1 = Math.sqrt((screenX - slitX) ** 2 + (screenY - (midY - slitGap)) ** 2);
      const delta2 = Math.sqrt((screenX - slitX) ** 2 + (screenY - (midY + slitGap)) ** 2);
      const pathDiff = Math.abs(delta1 - delta2);
      const lambda_px = 10;
      const phase = (pathDiff / lambda_px) % 1;
      const intensity = Math.cos(Math.PI * phase) ** 2;

      // From S1
      ctx.beginPath();
      ctx.strokeStyle = wavelengthToRGB(lambda_nm, intensity * 0.5);
      ctx.lineWidth = 0.8;
      ctx.moveTo(slitX, midY - slitGap);
      ctx.lineTo(screenX, screenY);
      ctx.stroke();

      // From S2
      ctx.beginPath();
      ctx.strokeStyle = wavelengthToRGB(lambda_nm, intensity * 0.5);
      ctx.lineWidth = 0.8;
      ctx.moveTo(slitX, midY + slitGap);
      ctx.lineTo(screenX, screenY);
      ctx.stroke();
    }

    // Screen
    const screenGrad = ctx.createLinearGradient(screenX, 0, screenX, H);
    const i_px = 40; // khoảng vân px đại diện
    for (let y = 0; y <= H; y++) {
      const delta_norm = (y - midY) / i_px;
      const intens = Math.cos(Math.PI * delta_norm) ** 2;
      const color = wavelengthToRGB(lambda_nm, intens * 0.9);
      ctx.fillStyle = color;
      ctx.fillRect(screenX, y, 12, 1);
    }
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(screenX, 0);
    ctx.lineTo(screenX, H);
    ctx.stroke();

    // Distance L label
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.fillText(`L = ${L_m}m`, (slitX + screenX) / 2 - 20, H - 8);

    // Source label
    ctx.fillStyle = '#f59e0b';
    ctx.font = '11px monospace';
    ctx.fillText('S₀', 8, midY + 4);
    ctx.beginPath();
    ctx.arc(20, midY, 6, 0, Math.PI * 2);
    ctx.fillStyle = wavelengthToRGB(lambda_nm, 1);
    ctx.fill();

  }, [lambda_nm, d_mm, L_m]);

  return (
    <canvas
      ref={canvasRef}
      width={480}
      height={200}
      className="w-full rounded-lg border border-white/8"
    />
  );
};

// ─── Panel: Vân giao thoa (fringe pattern) ───────────────────────────────────

interface FringePatternProps {
  lambda_nm: number;
  d_mm: number;
  L_m: number;
  zoom: number;
}

const FringePattern: React.FC<FringePatternProps> = ({ lambda_nm, d_mm, L_m, zoom }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020408';
    ctx.fillRect(0, 0, W, H);

    // Khoảng vân (mm)
    const lambda_m = lambda_nm * NM_TO_M;
    const d_m = d_mm * 1e-3;
    const i_m = (lambda_m * L_m) / d_m;         // i = λ·L/d (m)
    const i_mm = i_m * 1000;                     // mm
    const pxPerMm = (H / 2) / (3 * i_mm) * zoom; // scale: 3 vân = nửa màn hình

    // Draw fringe pattern (vertical strip)
    const imageData = ctx.createImageData(W, H);
    const centerY = H / 2;

    for (let py = 0; py < H; py++) {
      const y_mm = (py - centerY) / pxPerMm;
      const y_m = y_mm * 1e-3;
      const delta = d_m * y_m / L_m; // Δ = d·y/L
      const phase = (2 * Math.PI * delta) / lambda_m;
      const intensity = Math.cos(phase / 2) ** 2; // I = I₀·cos²(δ/2)

      // Color from wavelength
      const [rr, gg, bb] = parseRGB(wavelengthToRGB(lambda_nm, intensity));
      for (let px = 0; px < W; px++) {
        const idx = (py * W + px) * 4;
        imageData.data[idx]     = rr;
        imageData.data[idx + 1] = gg;
        imageData.data[idx + 2] = bb;
        imageData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // Overlay: vân sáng markers
    ctx.font = 'bold 10px monospace';
    for (let k = -6; k <= 6; k++) {
      const y_m = k * i_m;
      const py = centerY + y_m * 1000 * pxPerMm;
      if (py < 4 || py > H - 4) continue;

      // Vân sáng: đường trắng nhỏ
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(W - 60, py);
      ctx.lineTo(W, py);
      ctx.stroke();

      // Label
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(k === 0 ? 'k=0' : `k=${k}`, W - 52, py + 4);
    }

    // Center line
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(W, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Scale bar
    if (i_mm < 100) {
      const barPx = pxPerMm * i_mm;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, H - 20);
      ctx.lineTo(8 + barPx, H - 20);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(`i=${i_mm.toFixed(2)}mm`, 8, H - 6);
    }

  }, [lambda_nm, d_mm, L_m, zoom]);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={400}
      className="h-full rounded-lg border border-white/8"
      style={{ maxHeight: '100%' }}
    />
  );
};

/** Trích xuất RGB từ rgba string */
function parseRGB(css: string): [number, number, number] {
  const m = css.match(/rgba?\((\d+),(\d+),(\d+)/);
  if (!m) return [255, 255, 255];
  return [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])];
}

// ─── Panel: Bảng số liệu ─────────────────────────────────────────────────────

interface DataTableProps {
  lambda_nm: number;
  d_mm: number;
  L_m: number;
}

const DataTable: React.FC<DataTableProps> = ({ lambda_nm, d_mm, L_m }) => {
  const lambda_m = lambda_nm * NM_TO_M;
  const d_m = d_mm * 1e-3;
  const i_m = (lambda_m * L_m) / d_m;
  const i_mm = i_m * 1000;

  const rows = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <div className="overflow-auto">
      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Vị trí Vân Sáng</div>
      <table className="w-full text-xs font-mono border-collapse">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-1 pr-3 text-slate-500 font-bold">k</th>
            <th className="text-right py-1 px-2 text-slate-500 font-bold">y_k (mm)</th>
            <th className="text-right py-1 pl-2 text-slate-500 font-bold">Δ (nm)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(k => {
            const y_mm = k * i_mm;
            const delta_nm = k * lambda_nm;
            return (
              <tr key={k} className={`border-b border-white/5 ${k === 0 ? 'bg-white/5' : ''}`}>
                <td className="py-1 pr-3 text-cyan-400 font-bold">{k}</td>
                <td className="py-1 px-2 text-right text-emerald-300">{y_mm.toFixed(2)}</td>
                <td className="py-1 pl-2 text-right text-amber-300">{delta_nm.toFixed(0)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-3 p-2 bg-white/3 rounded-lg border border-white/8 space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-400">Khoảng vân i</span>
          <span className="text-green-300 font-mono">{i_mm.toFixed(3)} mm</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-400">λ·L/d</span>
          <span className="text-green-300 font-mono">{((lambda_m * L_m / d_m) * 1000).toFixed(3)} mm</span>
        </div>
      </div>
    </div>
  );
};

import { YoungSlit3D } from './YoungSlit3D';

// ─── Main Component ───────────────────────────────────────────────────────────

const PRESETS = [
  { label: '🔴 Đỏ 650nm',   lambda: 650, d: 0.5, L: 1.0 },
  { label: '🟢 Xanh 550nm', lambda: 550, d: 0.5, L: 1.0 },
  { label: '🟣 Tím 430nm',  lambda: 430, d: 0.5, L: 1.0 },
  { label: '⚡ SGK chuẩn',  lambda: 589, d: 1.0, L: 2.0 },
];

const InterferenceLab3D: React.FC = () => {
  const [lambda_nm, setLambda] = useState(589);
  const [d_mm, setD] = useState(0.5);
  const [L_m, setL] = useState(1.5);
  const [showInfo, setShowInfo] = useState(false);

  const lambda_m = lambda_nm * NM_TO_M;
  const d_m = d_mm * 1e-3;
  const i_mm = (lambda_m * L_m / d_m) * 1000;

  const handleReset = useCallback(() => {
    setLambda(589); setD(0.5); setL(1.5);
  }, []);

  return (
    <div className="flex flex-col h-full w-full bg-[#040810] font-mono text-slate-300 overflow-hidden">

      {/* HEADER */}
      <div className="shrink-0 flex items-center gap-3 px-4 py-2.5 bg-[#060c18] border-b border-white/10 z-20">
        <span className="text-base">🌊</span>
        <span className="font-bold text-white text-sm tracking-widest uppercase">Giao Thoa Khe Young 3D</span>
        <span className="text-[10px] text-slate-500 font-normal ml-1">SGK Vật Lý 12 – tr.24</span>

        {/* Presets */}
        <div className="flex items-center gap-1 ml-4">
          {PRESETS.map((p, idx) => (
            <button key={idx}
              onClick={() => { setLambda(p.lambda); setD(p.d); setL(p.L); }}
              className="px-2.5 py-1 rounded text-[10px] font-bold border border-white/8 text-slate-400 hover:text-white hover:border-white/20 transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setShowInfo(v => !v)}
            className={`p-1.5 rounded border text-xs transition-all ${showInfo ? 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10' : 'border-white/10 text-slate-500 hover:text-slate-300'}`}>
            <Info size={14} />
          </button>
          <button onClick={handleReset}
            className="p-1.5 rounded border border-white/10 text-slate-500 hover:text-slate-300"
            title="Đặt lại">
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* INFO PANEL */}
      {showInfo && (
        <div className="shrink-0 px-4 py-3 bg-cyan-950/30 border-b border-cyan-500/20 text-[11px] leading-relaxed text-slate-300">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-cyan-400 font-bold mb-1">Công thức cốt lõi</div>
              <div className="space-y-0.5 font-mono text-slate-400">
                <div>• Khoảng vân: <span className="text-white">i = λ·L/d</span></div>
                <div>• Vân sáng k: <span className="text-white">y_k = k·λ·L/d = k·i</span></div>
                <div>• Vân tối k: <span className="text-white">y_k = (k+½)·λ·L/d</span></div>
                <div>• Hiệu quang trình: <span className="text-white">Δ = d·y/L</span></div>
              </div>
            </div>
            <div>
              <div className="text-cyan-400 font-bold mb-1">Điều kiện giao thoa</div>
              <div className="space-y-0.5 font-mono text-slate-400">
                <div>• Vân sáng: Δ = k·λ (k ∈ ℤ)</div>
                <div>• Vân tối: Δ = (k+½)·λ</div>
                <div>• λ ánh sáng nhìn thấy: 380–780 nm</div>
                <div>• Điều kiện: d {'<<'} L</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT: 3D Viewport on Left/Center + Controls on Right */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* 3D WebGL Scene */}
        <div className="flex-1 relative h-full">
          <YoungSlit3D lambda_nm={lambda_nm} d_mm={d_mm} L_m={L_m} />

          {/* Quick HUD Overlay */}
          <div className="absolute top-4 left-4 p-3 bg-black/70 backdrop-blur-md rounded-xl border border-white/10 text-xs space-y-1 pointer-events-none shadow-xl">
            <div className="text-cyan-400 font-bold uppercase text-[10px] tracking-widest">Thông số Giao Thoa 3D</div>
            <div>Khoảng vân: <span className="text-emerald-300 font-bold">{i_mm.toFixed(3)} mm</span></div>
            <div>Bước sóng: <span style={{ color: wavelengthToRGB(lambda_nm, 1) }}>{lambda_nm} nm</span></div>
            <div>Khoảng cách khe d: <span className="text-amber-300">{d_mm.toFixed(2)} mm</span></div>
            <div>Khoảng cách màn L: <span className="text-purple-300">{L_m.toFixed(2)} m</span></div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Controls & Data Table */}
        <div className="w-80 shrink-0 flex flex-col gap-4 p-4 border-l border-white/10 bg-[#060c18]/90 backdrop-blur-xl overflow-y-auto custom-scroll">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Bảng Điều Khiển</div>

          {/* Lambda */}
          <div className="space-y-1.5 bg-white/3 p-3 rounded-xl border border-white/8">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold">
                Bước sóng λ
                <span className="ml-1 text-[10px] text-slate-500">
                  ({lambda_nm < 450 ? 'Tím' : lambda_nm < 490 ? 'Lam' : lambda_nm < 570 ? 'Lục' : lambda_nm < 625 ? 'Vàng' : 'Đỏ'})
                </span>
              </label>
              <span className="font-mono text-xs font-bold" style={{ color: wavelengthToRGB(lambda_nm, 1) }}>
                {lambda_nm} nm
              </span>
            </div>
            <div className="relative h-5 flex items-center">
              <div className="absolute inset-0 rounded-full" style={{
                background: 'linear-gradient(to right, #8b00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff7f00, #ff0000)',
                height: '6px', top: '50%', transform: 'translateY(-50%)'
              }} />
              <input type="range" min={380} max={780} step={1} value={lambda_nm}
                onChange={e => setLambda(Number(e.target.value))}
                className="w-full relative cursor-pointer opacity-0 h-5 z-10"
              />
            </div>
          </div>

          {/* d */}
          <div className="space-y-1.5 bg-white/3 p-3 rounded-xl border border-white/8">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-300">Khoảng cách khe d</span>
              <span className="font-mono text-amber-300 font-bold">{d_mm.toFixed(2)} mm</span>
            </div>
            <input type="range" min={0.1} max={2.0} step={0.05} value={d_mm}
              onChange={e => setD(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer h-1.5" />
          </div>

          {/* L */}
          <div className="space-y-1.5 bg-white/3 p-3 rounded-xl border border-white/8">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-300">Khoảng cách màn L</span>
              <span className="font-mono text-emerald-300 font-bold">{L_m.toFixed(1)} m</span>
            </div>
            <input type="range" min={0.5} max={3.0} step={0.1} value={L_m}
              onChange={e => setL(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer h-1.5" />
          </div>

          {/* Bảng số liệu vân sáng */}
          <div className="bg-white/3 rounded-xl border border-white/8 p-3">
            <DataTable lambda_nm={lambda_nm} d_mm={d_mm} L_m={L_m} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterferenceLab3D;

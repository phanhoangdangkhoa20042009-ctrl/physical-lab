import React, { useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import type { DeviceType } from './types';

// ─── Pre-built circuit scene ───────────────────────────────────────────────────
// Components on canvas (mock positions for a series RC circuit)
const MOCK_COMPONENTS = [
  {
    id: 'bat-1', type: 'battery', x: 140, y: 220,
    label: 'Pin 9V', params: { voltage: 9 },
  },
  {
    id: 'sw-1', type: 'switch', x: 320, y: 140,
    label: 'Công tắc', params: { closed: true },
  },
  {
    id: 'res-1', type: 'resistor', x: 520, y: 140,
    label: 'Điện trở', params: { resistance: 10 },
  },
  {
    id: 'amp-1', type: 'ammeter', x: 680, y: 220,
    label: 'Ampe kế', params: { current: 0.9 },
  },
  {
    id: 'bulb-1', type: 'bulb', x: 520, y: 300,
    label: 'Bóng đèn 1', params: { voltage: 9, power: 8.1, brightness: 0.9 },
    selected: true,
  },
];

// Wire paths (simplified polylines)
const MOCK_WIRES = [
  // Battery(+) → Switch
  { id: 'w1', points: [{ x: 175, y: 195 }, { x: 175, y: 140 }, { x: 320, y: 140 }], current: 0.9 },
  // Switch → Resistor
  { id: 'w2', points: [{ x: 380, y: 140 }, { x: 520, y: 140 }], current: 0.9 },
  // Resistor → Bulb (top)
  { id: 'w3', points: [{ x: 580, y: 140 }, { x: 680, y: 140 }, { x: 680, y: 195 }], current: 0.9 },
  // Ammeter → Bulb right
  { id: 'w4', points: [{ x: 680, y: 245 }, { x: 680, y: 300 }, { x: 580, y: 300 }], current: 0.9 },
  // Bulb → Battery (-)
  { id: 'w5', points: [{ x: 460, y: 300 }, { x: 175, y: 300 }, { x: 175, y: 245 }], current: 0.9 },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function wireColor(current: number, overload = false) {
  if (overload) return '#f43f5e';
  if (current > 2) return '#f97316';
  if (current > 0.5) return '#06b6d4';
  return '#94a3b8';
}

// ─── Sub-renderers ─────────────────────────────────────────────────────────────
const BatteryComp: React.FC<{ x: number; y: number; voltage: number; selected: boolean }> = ({ x, y, voltage, selected }) => (
  <g transform={`translate(${x},${y})`}>
    {/* Body */}
    <rect x={-38} y={-28} width={76} height={56} rx={6}
      fill="url(#batGrad)" stroke={selected ? '#06b6d4' : '#64748b'} strokeWidth={selected ? 2 : 1.5}
      style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.18))' }} />
    {/* Thickness illusion */}
    <rect x={-34} y={28} width={68} height={5} rx={3} fill="#334155" opacity={0.6} />
    {/* Terminals */}
    <circle cx={-38} cy={0} r={6} fill="#ef4444" stroke="#991b1b" strokeWidth={1.5} />
    <text x={-38} y={4} textAnchor="middle" fontSize={8} fontWeight="bold" fill="white">−</text>
    <circle cx={38} cy={0} r={6} fill="#22c55e" stroke="#166534" strokeWidth={1.5} />
    <text x={38} y={4} textAnchor="middle" fontSize={8} fontWeight="bold" fill="white">+</text>
    {/* Label plates */}
    <rect x={-22} y={-9} width={44} height={18} rx={3} fill="#1e293b" />
    <text x={0} y={4} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#fbbf24">
      {voltage}V
    </text>
    {/* Floating label */}
    <text x={0} y={-38} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={600}>Pin 9V</text>
    {selected && <rect x={-44} y={-34} width={88} height={72} rx={8} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="4 3" />}
  </g>
);

const SwitchComp: React.FC<{ x: number; y: number; closed: boolean; selected: boolean }> = ({ x, y, closed, selected }) => (
  <g transform={`translate(${x},${y})`}>
    <circle cx={-28} cy={0} r={5} fill="#475569" />
    <circle cx={28} cy={0} r={5} fill="#475569" />
    {/* Lever */}
    <line
      x1={-23} y1={0}
      x2={closed ? 23 : 18} y2={closed ? 0 : -18}
      stroke="#1e293b" strokeWidth={3.5} strokeLinecap="round"
      style={{ filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.2))' }} />
    {/* Hinge */}
    <circle cx={-23} cy={0} r={4} fill="#94a3b8" stroke="#475569" strokeWidth={1} />
    <text x={0} y={-24} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={600}>
      {closed ? 'Đóng' : 'Hở'}
    </text>
    {selected && <rect x={-38} y={-30} width={76} height={50} rx={6} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="4 3" />}
  </g>
);

const ResistorComp: React.FC<{ x: number; y: number; resistance: number; selected: boolean }> = ({ x, y, resistance, selected }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-32} y={-12} width={64} height={24} rx={4}
      fill="url(#resGrad)" stroke="#92400e" strokeWidth={1.5}
      style={{ filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.15))' }} />
    {/* Color bands */}
    {[[-18, '#2563eb'], [-8, '#fbbf24'], [2, '#dc2626'], [12, '#f59e0b']].map(([bx, col]) => (
      <rect key={String(bx)} x={Number(bx)} y={-12} width={4} height={24} fill={String(col)} opacity={0.85} />
    ))}
    {/* Thickness */}
    <rect x={-28} y={12} width={56} height={4} rx={2} fill="#78350f" opacity={0.5} />
    {/* Lead wires */}
    <line x1={-42} y1={0} x2={-32} y2={0} stroke="#475569" strokeWidth={2} />
    <line x1={32} y1={0} x2={42} y2={0} stroke="#475569" strokeWidth={2} />
    <text x={0} y={-22} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={600}>{resistance}Ω</text>
    {selected && <rect x={-46} y={-26} width={92} height={52} rx={6} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="4 3" />}
  </g>
);

const AmmeterComp: React.FC<{ x: number; y: number; current: number; selected: boolean; running: boolean }> = ({ x, y, current, selected, running }) => {
  const angle = -60 + (current / 2) * 120; // scale 0–2A to -60° to +60°
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Case */}
      <circle r={32} fill="url(#meterGrad)" stroke="#64748b" strokeWidth={1.5}
        style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.2))' }} />
      <circle r={28} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={1} />
      {/* Dial arc */}
      <path d="M -20 14 A 24 24 0 0 1 20 14" fill="none" stroke="#e2e8f0" strokeWidth={8} />
      <path d={`M -20 14 A 24 24 0 0 1 ${20 * Math.min(current / 2, 1)} ${14 - Math.abs(20 * Math.min(current / 2, 1) - 0) * 0.5}`}
        fill="none" stroke="#06b6d4" strokeWidth={4} />
      {/* Needle */}
      <line
        x1={0} y1={10}
        x2={Math.sin((angle * Math.PI) / 180) * 18}
        y2={10 - Math.cos((angle * Math.PI) / 180) * 18}
        stroke="#ef4444" strokeWidth={2} strokeLinecap="round"
        style={{ transformOrigin: '0 10px', transition: running ? 'all 0.3s ease' : 'none' }} />
      <circle cx={0} cy={10} r={3} fill="#1e293b" />
      {/* Digital readout */}
      <rect x={-18} y={14} width={36} height={12} rx={2} fill="#0f172a" />
      <text x={0} y={23} textAnchor="middle" fontSize={8} fill="#06b6d4" fontFamily="monospace" fontWeight={700}>
        {current.toFixed(2)}A
      </text>
      <text x={0} y={-22} textAnchor="middle" fontSize={10} fill="#1e293b" fontWeight={700}>A</text>
      {selected && <circle r={36} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="4 3" />}
    </g>
  );
};

const BulbComp: React.FC<{ x: number; y: number; brightness: number; selected: boolean; running: boolean }> = ({ x, y, brightness, selected, running }) => {
  const glow = brightness * 30;
  const innerColor = brightness > 0.3 ? `rgba(251,191,36,${brightness})` : 'rgba(200,200,200,0.2)';
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Glow halo */}
      {running && brightness > 0 && (
        <circle r={40} fill={`rgba(251,191,36,${brightness * 0.25})`} />
      )}
      {/* Glass bulb */}
      <ellipse cx={0} cy={-10} rx={24} ry={28}
        fill="url(#glassGrad)" stroke={selected ? '#06b6d4' : '#94a3b8'} strokeWidth={selected ? 2 : 1.5}
        style={{ filter: running ? `drop-shadow(0 0 ${glow}px rgba(251,191,36,0.9))` : 'none' }} />
      {/* Filament glow fill */}
      <ellipse cx={0} cy={-10} rx={18} ry={22} fill={innerColor} />
      {/* Filament */}
      <path d="M -6 5 Q 0 -20 6 5" fill="none" stroke={running && brightness > 0.3 ? '#fbbf24' : '#9ca3af'} strokeWidth={1.5} />
      {/* Base */}
      <rect x={-14} y={18} width={28} height={12} rx={2} fill="url(#baseGrad)" stroke="#64748b" strokeWidth={1} />
      <rect x={-10} y={30} width={20} height={6} rx={1} fill="#475569" />
      {/* Terminals */}
      <circle cx={-8} cy={36} r={3} fill="#94a3b8" />
      <circle cx={8} cy={36} r={3} fill="#94a3b8" />
      {/* Label */}
      <text x={0} y={-46} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={700}>Bóng đèn</text>
      {/* Selected box */}
      {selected && (
        <>
          <rect x={-32} y={-44} width={64} height={96} rx={8} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="4 3" />
          {/* Resize handles */}
          {[[-32,-44],[32,-44],[-32,52],[32,52]].map(([hx, hy]) => (
            <rect key={`${hx}-${hy}`} x={hx - 4} y={hy - 4} width={8} height={8} rx={2}
              fill="white" stroke="#06b6d4" strokeWidth={1.5} />
          ))}
        </>
      )}
    </g>
  );
};

// ─── Animated wire with electron particles ─────────────────────────────────────
let _wireId = 0;
const AnimatedWire: React.FC<{
  points: { x: number; y: number }[];
  current: number;
  running: boolean;
}> = ({ points, current, running }) => {
  const id = useRef(`wire-${_wireId++}`).current;
  if (points.length < 2) return null;

  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const col = wireColor(current);
  const dashLen = 200;
  const speed = running ? Math.max(0.4, current * 0.5) : 0;

  return (
    <g>
      {/* Shadow */}
      <path d={d} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {/* Base wire */}
      <path d={d} fill="none" stroke="#334155" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {/* Highlight */}
      <path d={d} fill="none" stroke="#64748b" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      {/* Active flow */}
      {running && current > 0 && (
        <path d={d} fill="none"
          stroke={col} strokeWidth={2.5} strokeLinecap="round"
          strokeDasharray={`8 ${dashLen}`}
          strokeLinejoin="round"
          style={{ animation: `flowAnim ${2 / speed}s linear infinite` }} />
      )}
      {/* Connection nodes */}
      {[points[0], points[points.length - 1]].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={5}
          fill={running ? col : '#94a3b8'} stroke="white" strokeWidth={1.5}
          style={{ filter: running ? `drop-shadow(0 0 4px ${col})` : 'none' }} />
      ))}
    </g>
  );
};

// ─── Main Canvas Component ─────────────────────────────────────────────────────
export const CircuitCanvas: React.FC<{
  isRunning: boolean;
  zoom: number; setZoom: (v: number) => void;
  selectedId: string | null; setSelectedId: (v: string | null) => void;
  showElectronFlow: boolean;
  showLabels: boolean;
  draggingType: React.MutableRefObject<DeviceType | null>;
}> = ({ isRunning, zoom, setZoom, selectedId, setSelectedId, showElectronFlow }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const scale = zoom / 100;

  const handleZoom = (delta: number) => setZoom(Math.min(200, Math.max(40, zoom + delta)));

  return (
    <div className="flex-1 relative overflow-hidden"
      style={{ background: '#FAFAF9' }}
      onDrop={e => { e.preventDefault(); }}
      onDragOver={e => e.preventDefault()}>

      {/* Dot grid */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          opacity: 0.7,
        }} />

      {/* SVG canvas */}
      <svg ref={svgRef} className="absolute inset-0 w-full h-full" style={{ cursor: 'default' }}>
        <defs>
          {/* Gradients */}
          <linearGradient id="batGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <radialGradient id="glassGrad" cx="35%" cy="30%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="60%" stopColor="rgba(226,232,240,0.6)" />
            <stop offset="100%" stopColor="rgba(148,163,184,0.4)" />
          </radialGradient>
          <linearGradient id="meterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          {/* Flow animation */}
          <style>{`
            @keyframes flowAnim {
              from { stroke-dashoffset: 216; }
              to   { stroke-dashoffset: 0; }
            }
          `}</style>
        </defs>

        <g transform={`translate(${pan.x},${pan.y}) scale(${scale})`}>
          {/* Wires (under components) */}
          {MOCK_WIRES.map(w => (
            <AnimatedWire key={w.id} points={w.points} current={w.current} running={isRunning} />
          ))}

          {/* Components */}
          <BatteryComp x={175} y={220} voltage={9} selected={selectedId === 'bat-1'} />
          <SwitchComp x={350} y={140} closed={true} selected={selectedId === 'sw-1'} />
          <ResistorComp x={520} y={140} resistance={10} selected={selectedId === 'res-1'} />
          <AmmeterComp x={680} y={220} current={0.9} selected={selectedId === 'amp-1'} running={isRunning} />
          <BulbComp x={520} y={300} brightness={isRunning ? 0.85 : 0} selected={selectedId === 'bulb-1'} running={isRunning} />

          {/* Click targets (invisible) */}
          {MOCK_COMPONENTS.map(c => (
            <rect key={c.id}
              x={c.x - 50} y={c.y - 50} width={100} height={100}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedId(selectedId === c.id ? null : c.id)} />
          ))}
        </g>
      </svg>

      {/* ── Zoom controls ── */}
      <div className="absolute bottom-6 right-4 flex flex-col gap-1.5 z-10">
        {[
          { icon: <ZoomIn size={14}/>,  label: 'Phóng to',    action: () => handleZoom(10)  },
          { icon: <ZoomOut size={14}/>, label: 'Thu nhỏ',     action: () => handleZoom(-10) },
          { icon: <Maximize2 size={14}/>, label: 'Vừa khung', action: () => setZoom(100)    },
        ].map(({ icon, label, action }) => (
          <button key={label} onClick={action} title={label}
            className="w-9 h-9 flex items-center justify-center bg-white rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-cyan-400 shadow-sm transition-all active:scale-95"
            style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
            {icon}
          </button>
        ))}
        <div className="w-9 h-7 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-500 tabular-nums">
          {zoom}%
        </div>
      </div>

      {/* ── Mini-map ── */}
      <div className="absolute bottom-6 left-4 w-28 h-20 bg-white/90 border border-slate-200 rounded-xl overflow-hidden z-10"
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div className="absolute inset-0 flex items-center justify-center text-[10px] text-slate-400 font-medium">Bản đồ nhỏ</div>
        <svg className="w-full h-full opacity-40">
          {MOCK_WIRES.map(w => {
            const d = w.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x * 0.13} ${p.y * 0.12}`).join(' ');
            return <path key={w.id} d={d} fill="none" stroke="#06b6d4" strokeWidth={1} />;
          })}
        </svg>
      </div>

      {/* ── Running banner ── */}
      {isRunning && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-semibold text-emerald-700 z-10"
          style={{ boxShadow: '0 2px 8px rgba(16,185,129,0.15)' }}>
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          Mô phỏng đang chạy
        </div>
      )}
    </div>
  );
};

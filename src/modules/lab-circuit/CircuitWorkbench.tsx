import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Battery, Zap, Activity, Download, CircleDot, Database,
  RotateCcw, Play, Square, ChevronRight, Info, Cpu, Radio
} from 'lucide-react';
import { useDockCollapse } from '@/src/core/hooks/useDockCollapse';
import { DockCollapseHandle } from '@/src/components/ui/DockCollapseHandle';
import { ReportGenerator } from '@/src/core/services/ReportGenerator';
import {
  solveCircuitDC,
  solveTransient,
  calcTimeConstant,
  calcResonanceFreq,
  calcQFactor,
  CIRCUIT_PRESETS,
  CircuitComponent,
  TransientState,
  PresetId,
} from './KirchhoffSolver';

// ─── Constants ────────────────────────────────────────────────────────────────
const OSCILLOSCOPE_SAMPLES = 400;

// ─── Oscilloscope Canvas ─────────────────────────────────────────────────────

interface OscilloscopeProps {
  seriesV: number[];
  seriesI: number[];
  tau: number;
  V_in: number;
}

const OscilloscopeCanvas: React.FC<OscilloscopeProps> = ({ seriesV, seriesI, tau, V_in }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(0,255,150,0.08)';
    ctx.lineWidth = 1;
    const gridCols = 8, gridRows = 6;
    for (let c = 0; c <= gridCols; c++) {
      ctx.beginPath();
      ctx.moveTo((c / gridCols) * W, 0);
      ctx.lineTo((c / gridCols) * W, H);
      ctx.stroke();
    }
    for (let r = 0; r <= gridRows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, (r / gridRows) * H);
      ctx.lineTo(W, (r / gridRows) * H);
      ctx.stroke();
    }

    // Center line
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawSeries = (data: number[], color: string, maxVal: number) => {
      if (data.length < 2) return;
      const absMax = Math.max(Math.abs(maxVal), 0.001);
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      data.forEach((val, i) => {
        const x = (i / (OSCILLOSCOPE_SAMPLES - 1)) * W;
        const normalized = val / absMax;
        const y = H / 2 - normalized * (H / 2 - 8);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    const maxV = Math.max(V_in, 0.001);
    const maxI = Math.max(...seriesI.map(Math.abs), 0.001);

    drawSeries(seriesV, '#22d3ee', maxV);     // Cyan = Voltage
    drawSeries(seriesI.map(v => v * 1000), '#f59e0b', maxI * 1000); // Amber = Current (mA)

    // Labels
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(`V_C`, 6, 14);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`I (mA)`, 6, 26);

    // Tau marker
    if (tau > 0 && seriesV.length > 0) {
      const tauFraction = Math.min(1, (tau / (tau * 5)));
      const tauX = tauFraction * W;
      ctx.strokeStyle = 'rgba(255,100,100,0.5)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(tauX, 0);
      ctx.lineTo(tauX, H);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,100,100,0.9)';
      ctx.fillText('τ', tauX + 3, 14);
    }
  }, [seriesV, seriesI, tau, V_in]);

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={160}
      className="w-full rounded-lg border border-green-900/40"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

// ─── Circuit Schematic SVG Renderer ───────────────────────────────────────────

interface SchematicProps {
  presetId: PresetId;
  switchClosed: boolean;
  dcResult: ReturnType<typeof solveCircuitDC>;
  transientState: TransientState;
}

const SCHEMATIC_LAYOUTS: Record<PresetId, { viewBox: string; renderFn: (props: SchematicProps) => React.ReactNode }> = {
  RC: {
    viewBox: '0 0 500 280',
    renderFn: ({ switchClosed, transientState }) => {
      const { V_C, I_L: I } = transientState;
      const iMA = (I * 1000).toFixed(2);
      const vc = V_C.toFixed(2);
      const lineColor = switchClosed ? '#22d3ee' : '#475569';
      const glow = switchClosed ? 'drop-shadow(0 0 4px #22d3ee88)' : 'none';
      return (
        <g filter={glow}>
          {/* Wires */}
          <path d="M 60 60 L 200 60 L 200 40 L 250 40" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 250 40 L 300 40 L 300 60" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 300 60 L 440 60 L 440 200 L 300 200" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 300 200 L 60 200 L 60 60" stroke="#475569" strokeWidth="2.5" fill="none" />

          {/* Battery */}
          <line x1="50" y1="100" x2="70" y2="100" stroke="#10b981" strokeWidth="3" />
          <line x1="55" y1="110" x2="55" y2="90" stroke="#10b981" strokeWidth="4" />
          <line x1="65" y1="105" x2="65" y2="95" stroke="#10b981" strokeWidth="2" />
          <text x="55" y="130" fill="#10b981" fontSize="11" textAnchor="middle" fontFamily="monospace">5V</text>

          {/* Switch */}
          <circle cx="200" cy="60" r="4" fill={switchClosed ? '#22d3ee' : '#475569'} />
          <circle cx="250" cy="40" r="4" fill={switchClosed ? '#22d3ee' : '#475569'} />
          {switchClosed
            ? <line x1="200" y1="60" x2="250" y2="40" stroke="#22d3ee" strokeWidth="2.5" />
            : <line x1="200" y1="60" x2="240" y2="30" stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
          }
          <text x="225" y="25" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">K</text>

          {/* Resistor */}
          <rect x="300" y="48" width="40" height="24" rx="3" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
          <text x="320" y="64" fill="#a78bfa" fontSize="10" textAnchor="middle" fontFamily="monospace">1kΩ</text>

          {/* Capacitor */}
          <line x1="420" y1="170" x2="420" y2="190" stroke="#22d3ee" strokeWidth="3" />
          <line x1="405" y1="190" x2="435" y2="190" stroke="#22d3ee" strokeWidth="3" />
          <line x1="405" y1="198" x2="435" y2="198" stroke="#22d3ee" strokeWidth="3" />
          <line x1="420" y1="198" x2="420" y2="218" stroke="#22d3ee" strokeWidth="3" />
          <text x="445" y="194" fill="#22d3ee" fontSize="10" fontFamily="monospace">100µF</text>

          {/* Readouts */}
          <rect x="340" y="110" width="110" height="48" rx="6" fill="#0a0f18" stroke="#22d3ee44" strokeWidth="1" />
          <text x="395" y="128" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">PROBE</text>
          <text x="395" y="144" fill="#22d3ee" fontSize="13" textAnchor="middle" fontFamily="monospace" fontWeight="bold">{vc} V</text>
          <text x="395" y="156" fill="#f59e0b" fontSize="10" textAnchor="middle" fontFamily="monospace">{iMA} mA</text>
        </g>
      );
    }
  },
  RL: {
    viewBox: '0 0 500 280',
    renderFn: ({ switchClosed, transientState }) => {
      const { I_L } = transientState;
      const iMA = (I_L * 1000).toFixed(2);
      const lineColor = switchClosed ? '#f59e0b' : '#475569';
      return (
        <g>
          <path d="M 60 60 L 200 60 L 200 40 L 250 40" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 250 40 L 300 40 L 300 60" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 300 60 L 440 60 L 440 200 L 60 200 L 60 60" stroke="#475569" strokeWidth="2.5" fill="none" />

          {/* Battery */}
          <line x1="55" y1="110" x2="55" y2="90" stroke="#10b981" strokeWidth="4" />
          <line x1="65" y1="105" x2="65" y2="95" stroke="#10b981" strokeWidth="2" />
          <text x="55" y="130" fill="#10b981" fontSize="11" textAnchor="middle" fontFamily="monospace">5V</text>

          {/* Switch */}
          <circle cx="200" cy="60" r="4" fill={switchClosed ? '#f59e0b' : '#475569'} />
          <circle cx="250" cy="40" r="4" fill={switchClosed ? '#f59e0b' : '#475569'} />
          {switchClosed
            ? <line x1="200" y1="60" x2="250" y2="40" stroke="#f59e0b" strokeWidth="2.5" />
            : <line x1="200" y1="60" x2="240" y2="30" stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
          }
          <text x="225" y="25" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">K</text>

          {/* Resistor */}
          <rect x="300" y="48" width="40" height="24" rx="3" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
          <text x="320" y="64" fill="#a78bfa" fontSize="10" textAnchor="middle" fontFamily="monospace">100Ω</text>

          {/* Inductor (coils) */}
          {[0, 1, 2, 3].map(i => (
            <path key={i}
              d={`M ${390 + i * 14} 190 Q ${390 + i * 14 + 7} 178 ${390 + i * 14 + 14} 190`}
              stroke="#f59e0b" strokeWidth="2.5" fill="none"
            />
          ))}
          <text x="404" y="215" fill="#f59e0b" fontSize="10" textAnchor="middle" fontFamily="monospace">0.1H</text>

          {/* Readout */}
          <rect x="330" y="100" width="100" height="36" rx="6" fill="#0a0f18" stroke="#f59e0b44" strokeWidth="1" />
          <text x="380" y="118" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">I_L</text>
          <text x="380" y="130" fill="#f59e0b" fontSize="13" textAnchor="middle" fontFamily="monospace" fontWeight="bold">{iMA} mA</text>
        </g>
      );
    }
  },
  RLC: {
    viewBox: '0 0 540 280',
    renderFn: ({ switchClosed, transientState }) => {
      const { V_C, I_L } = transientState;
      const lineColor = switchClosed ? '#a78bfa' : '#475569';
      return (
        <g>
          <path d="M 40 60 L 180 60 L 180 40 L 240 40" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 240 40 L 300 40 L 300 60" stroke={lineColor} strokeWidth="2.5" fill="none" />
          <path d="M 300 60 L 480 60 L 480 210 L 40 210 L 40 60" stroke="#475569" strokeWidth="2.5" fill="none" />

          {/* Battery */}
          <line x1="35" y1="110" x2="35" y2="90" stroke="#10b981" strokeWidth="4" />
          <line x1="45" y1="105" x2="45" y2="95" stroke="#10b981" strokeWidth="2" />
          <text x="40" y="130" fill="#10b981" fontSize="10" textAnchor="middle" fontFamily="monospace">5V</text>

          {/* Switch */}
          {switchClosed
            ? <line x1="180" y1="60" x2="240" y2="40" stroke="#a78bfa" strokeWidth="2.5" />
            : <line x1="180" y1="60" x2="230" y2="30" stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
          }

          {/* R */}
          <rect x="300" y="48" width="36" height="22" rx="3" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
          <text x="318" y="63" fill="#a78bfa" fontSize="9" textAnchor="middle" fontFamily="monospace">10Ω</text>

          {/* L */}
          {[0, 1, 2, 3].map(i => (
            <path key={i}
              d={`M ${360 + i * 12} 60 Q ${360 + i * 12 + 6} 48 ${360 + i * 12 + 12} 60`}
              stroke="#f59e0b" strokeWidth="2" fill="none"
            />
          ))}

          {/* C */}
          <line x1="460" y1="170" x2="460" y2="188" stroke="#22d3ee" strokeWidth="3" />
          <line x1="447" y1="188" x2="473" y2="188" stroke="#22d3ee" strokeWidth="3" />
          <line x1="447" y1="196" x2="473" y2="196" stroke="#22d3ee" strokeWidth="3" />
          <line x1="460" y1="196" x2="460" y2="210" stroke="#22d3ee" strokeWidth="3" />

          {/* Readouts */}
          <rect x="180" y="100" width="130" height="60" rx="6" fill="#0a0f18" stroke="#a78bfa44" strokeWidth="1" />
          <text x="245" y="116" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">RLC PROBE</text>
          <text x="245" y="132" fill="#22d3ee" fontSize="12" textAnchor="middle" fontFamily="monospace">V_C: {V_C.toFixed(3)}V</text>
          <text x="245" y="148" fill="#f59e0b" fontSize="12" textAnchor="middle" fontFamily="monospace">I_L: {(I_L * 1000).toFixed(2)}mA</text>
        </g>
      );
    }
  },
  Wheatstone: {
    viewBox: '0 0 500 300',
    renderFn: ({ dcResult }) => {
      const vA = (dcResult.nodeVoltages['A'] ?? 0).toFixed(2);
      const vB = (dcResult.nodeVoltages['B'] ?? 0).toFixed(2);
      const vC = (dcResult.nodeVoltages['C'] ?? 0).toFixed(2);
      const ig = ((dcResult.branchCurrents['G1'] ?? 0) * 1000).toFixed(3);
      return (
        <g>
          {/* Diamond shape */}
          <line x1="250" y1="40"  x2="100" y2="150" stroke="#a78bfa" strokeWidth="2" />
          <line x1="250" y1="40"  x2="400" y2="150" stroke="#a78bfa" strokeWidth="2" />
          <line x1="100" y1="150" x2="250" y2="260" stroke="#a78bfa" strokeWidth="2" />
          <line x1="400" y1="150" x2="250" y2="260" stroke="#a78bfa" strokeWidth="2" />
          {/* Galvanometer bridge */}
          <line x1="100" y1="150" x2="400" y2="150" stroke={Math.abs(parseFloat(ig)) < 0.1 ? '#22c55e' : '#ef4444'} strokeWidth="2" strokeDasharray="6 3" />

          {/* Labels */}
          <text x="155" y="115" fill="#a78bfa" fontSize="11" fontFamily="monospace">R₁=100Ω</text>
          <text x="330" y="115" fill="#a78bfa" fontSize="11" fontFamily="monospace">R₂=200Ω</text>
          <text x="140" y="215" fill="#a78bfa" fontSize="11" fontFamily="monospace">R₃=200Ω</text>
          <text x="330" y="215" fill="#a78bfa" fontSize="11" fontFamily="monospace">R₄=400Ω</text>
          <text x="235" y="145" fill={Math.abs(parseFloat(ig)) < 0.1 ? '#22c55e' : '#ef4444'} fontSize="10" fontFamily="monospace">G</text>

          {/* Node voltages */}
          <circle cx="250" cy="40" r="6" fill="#10b981" />
          <text x="258" y="38" fill="#10b981" fontSize="10" fontFamily="monospace">A={vA}V</text>
          <circle cx="100" cy="150" r="5" fill="#22d3ee" />
          <text x="60" y="148" fill="#22d3ee" fontSize="10" fontFamily="monospace">B={vB}V</text>
          <circle cx="400" cy="150" r="5" fill="#f59e0b" />
          <text x="408" y="148" fill="#f59e0b" fontSize="10" fontFamily="monospace">C={vC}V</text>

          {/* I_G readout */}
          <rect x="190" y="158" width="120" height="24" rx="5" fill="#0a0f18" stroke="#ffffff20" strokeWidth="1" />
          <text x="250" y="174" fill={Math.abs(parseFloat(ig)) < 0.1 ? '#22c55e' : '#ef4444'} fontSize="11" textAnchor="middle" fontFamily="monospace">
            {Math.abs(parseFloat(ig)) < 0.1 ? '⚖ Cân bằng' : `I_G=${ig}mA`}
          </text>
        </g>
      );
    }
  },
  Parallel_R: {
    viewBox: '0 0 500 260',
    renderFn: ({ dcResult }) => {
      const vA = (dcResult.nodeVoltages['A'] ?? 0).toFixed(2);
      const i1 = ((dcResult.branchCurrents['R1'] ?? 0) * 1000).toFixed(1);
      const i2 = ((dcResult.branchCurrents['R2'] ?? 0) * 1000).toFixed(1);
      const i3 = ((dcResult.branchCurrents['R3'] ?? 0) * 1000).toFixed(1);
      const itotal = ((parseFloat(i1) + parseFloat(i2) + parseFloat(i3))).toFixed(1);
      const rtd = (12 / (parseFloat(itotal) / 1000)).toFixed(1);
      return (
        <g>
          {/* Vertical bus */}
          <line x1="100" y1="40"  x2="400" y2="40"  stroke="#10b981" strokeWidth="3" />
          <line x1="100" y1="220" x2="400" y2="220" stroke="#475569" strokeWidth="3" />

          {[
            { x: 160, r: 'R₁=100Ω', i: i1, color: '#a78bfa' },
            { x: 250, r: 'R₂=200Ω', i: i2, color: '#f59e0b' },
            { x: 340, r: 'R₃=300Ω', i: i3, color: '#22d3ee' },
          ].map(({ x, r, i, color }) => (
            <g key={x}>
              <line x1={x} y1="40" x2={x} y2="80" stroke={color} strokeWidth="2" />
              <rect x={x - 22} y="80" width="44" height="60" rx="4" fill="#0a0f18" stroke={color} strokeWidth="1.5" />
              <text x={x} y="112" fill={color} fontSize="9" textAnchor="middle" fontFamily="monospace">{r}</text>
              <text x={x} y="126" fill={color} fontSize="10" textAnchor="middle" fontFamily="monospace">{i}mA</text>
              <line x1={x} y1="140" x2={x} y2="220" stroke={color} strokeWidth="2" />
            </g>
          ))}

          {/* Readout */}
          <rect x="120" y="160" width="160" height="50" rx="8" fill="#0a0f18" stroke="#10b98133" strokeWidth="1" />
          <text x="200" y="178" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Rtd = {rtd} Ω</text>
          <text x="200" y="194" fill="#10b981" fontSize="12" textAnchor="middle" fontFamily="monospace">I_tổng = {itotal} mA</text>
          <text x="200" y="206" fill="#22d3ee" fontSize="10" textAnchor="middle" fontFamily="monospace">V_A = {vA} V</text>
        </g>
      );
    }
  },
};

// ─── Parameter Editor ─────────────────────────────────────────────────────────

interface ParamEditorProps {
  presetId: PresetId;
  R: number; L: number; C: number; V_in: number;
  onChange: (key: 'R' | 'L' | 'C' | 'V_in', value: number) => void;
}

const ParamEditor: React.FC<ParamEditorProps> = ({ presetId, R, L, C, V_in, onChange }) => {
  const showL = presetId === 'RL' || presetId === 'RLC';
  const showC = presetId === 'RC' || presetId === 'RLC';
  const showR = presetId !== 'Wheatstone' && presetId !== 'Parallel_R';

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Tham Số</div>

      {showR && (
        <div className="flex items-center gap-3">
          <div className="text-amber-400 font-mono text-xs w-6">R</div>
          <input type="range" min={1} max={10000} step={1} value={R}
            onChange={e => onChange('R', Number(e.target.value))}
            className="flex-1 accent-amber-400 h-1.5 cursor-pointer" />
          <div className="text-amber-300 font-mono text-xs w-16 text-right">
            {R >= 1000 ? `${(R / 1000).toFixed(1)}kΩ` : `${R}Ω`}
          </div>
        </div>
      )}

      {showL && (
        <div className="flex items-center gap-3">
          <div className="text-yellow-400 font-mono text-xs w-6">L</div>
          <input type="range" min={0.001} max={1} step={0.001} value={L}
            onChange={e => onChange('L', Number(e.target.value))}
            className="flex-1 accent-yellow-400 h-1.5 cursor-pointer" />
          <div className="text-yellow-300 font-mono text-xs w-16 text-right">{(L * 1000).toFixed(0)}mH</div>
        </div>
      )}

      {showC && (
        <div className="flex items-center gap-3">
          <div className="text-cyan-400 font-mono text-xs w-6">C</div>
          <input type="range" min={1e-6} max={1000e-6} step={1e-6} value={C}
            onChange={e => onChange('C', Number(e.target.value))}
            className="flex-1 accent-cyan-400 h-1.5 cursor-pointer" />
          <div className="text-cyan-300 font-mono text-xs w-16 text-right">{(C * 1e6).toFixed(0)}µF</div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="text-emerald-400 font-mono text-xs w-6">V</div>
        <input type="range" min={1} max={24} step={0.5} value={V_in}
          onChange={e => onChange('V_in', Number(e.target.value))}
          className="flex-1 accent-emerald-400 h-1.5 cursor-pointer" />
        <div className="text-emerald-300 font-mono text-xs w-16 text-right">{V_in.toFixed(1)}V</div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

interface CircuitWorkbenchProps {
  params: Record<string, number>;
  onParamChange: (k: string, v: number) => void;
}

export const CircuitWorkbench: React.FC<CircuitWorkbenchProps> = ({ params: _params, onParamChange: _onParamChange }) => {
  const [presetId, setPresetId] = useState<PresetId>('RC');
  const [switchClosed, setSwitchClosed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  // Tham số vật lý
  const [physR, setPhysR] = useState(1000);
  const [physL, setPhysL] = useState(0.1);
  const [physC, setPhysC] = useState(100e-6);
  const [physVin, setPhysVin] = useState(5);

  // Transient state (RK4)
  const transientRef = useRef<TransientState>({ t: 0, V_C: 0, I_L: 0 });
  const [transientDisplay, setTransientDisplay] = useState<TransientState>({ t: 0, V_C: 0, I_L: 0 });
  const rafRef = useRef<number>(0);

  // Oscilloscope buffers
  const seriesVRef = useRef<number[]>([]);
  const seriesIRef = useRef<number[]>([]);
  const [seriesV, setSeriesV] = useState<number[]>([]);
  const [seriesI, setSeriesI] = useState<number[]>([]);

  // Telemetry CSV
  const telemetryRef = useRef<{ time: number; v: number; i: number }[]>([]);
  const startTimeRef = useRef<number>(0);

  const { isCollapsed, toggleCollapse, resetIdleTimer } = useDockCollapse();

  const preset = useMemo(() => CIRCUIT_PRESETS.find(p => p.id === presetId)!, [presetId]);

  // DC solve (for static circuits: Wheatstone, Parallel)
  const isStaticCircuit = presetId === 'Wheatstone' || presetId === 'Parallel_R';
  const dcComponents = useMemo<CircuitComponent[]>(() => {
    if (!isStaticCircuit) return [];
    return preset.components.map(c => ({
      ...c,
      value: c.type === 'V' ? physVin : c.value,
    }));
  }, [preset, isStaticCircuit, physVin]);

  const dcResult = useMemo(() => {
    if (!isStaticCircuit) return { nodeVoltages: { gnd: 0 }, branchCurrents: {}, power: {} };
    return solveCircuitDC(dcComponents);
  }, [isStaticCircuit, dcComponents]);

  // Physics constants
  const tau = useMemo(() => calcTimeConstant(physR, physL, physC), [physR, physL, physC]);
  const omega0 = useMemo(() => calcResonanceFreq(physL, physC), [physL, physC]);
  const qFactor = useMemo(() => calcQFactor(physR, physL, physC), [physR, physL, physC]);

  // Reset khi đổi preset hoặc tham số
  const handleReset = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    setIsRunning(false);
    setIsRecording(false);
    transientRef.current = { t: 0, V_C: 0, I_L: 0 };
    setTransientDisplay({ t: 0, V_C: 0, I_L: 0 });
    seriesVRef.current = [];
    seriesIRef.current = [];
    setSeriesV([]);
    setSeriesI([]);
    telemetryRef.current = [];
  }, []);

  useEffect(() => { handleReset(); }, [presetId, physR, physL, physC, physVin, handleReset]);

  // Simulation loop (RAF)
  useEffect(() => {
    if (!isRunning || isStaticCircuit) return;

    const DT = 0.0002; // 0.2ms — bước thời gian RK4
    const DISP_INTERVAL = 16; // ~60fps
    let lastDispatch = 0;

    const tick = (timestamp: number) => {
      // Run multiple physics steps per frame
      for (let i = 0; i < 8; i++) {
        transientRef.current = solveTransient(
          { V_in: physVin, R: physR, L: physL, C: physC, dt: DT, switchClosed },
          transientRef.current
        );
      }

      // Push to oscilloscope buffer
      const { V_C, I_L } = transientRef.current;
      seriesVRef.current.push(V_C);
      seriesIRef.current.push(I_L);
      if (seriesVRef.current.length > OSCILLOSCOPE_SAMPLES) {
        seriesVRef.current.shift();
        seriesIRef.current.shift();
      }

      // Record telemetry
      if (isRecording) {
        telemetryRef.current.push({
          time: transientRef.current.t,
          v: V_C,
          i: I_L,
        });
      }

      if (timestamp - lastDispatch > DISP_INTERVAL) {
        lastDispatch = timestamp;
        setTransientDisplay({ ...transientRef.current });
        setSeriesV([...seriesVRef.current]);
        setSeriesI([...seriesIRef.current]);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRunning, isStaticCircuit, switchClosed, physVin, physR, physL, physC, isRecording]);

  const handleParamChange = (key: 'R' | 'L' | 'C' | 'V_in', value: number) => {
    if (key === 'R') setPhysR(value);
    else if (key === 'L') setPhysL(value);
    else if (key === 'C') setPhysC(value);
    else if (key === 'V_in') setPhysVin(value);
    handleReset();
  };

  const handleExportCSV = () => {
    ReportGenerator.exportCSV(
      telemetryRef.current,
      [
        { key: 'time', label: 'Thời gian (s)' },
        { key: 'v', label: 'Điện áp V_C (V)' },
        { key: 'i', label: 'Dòng điện (A)' },
      ],
      `circuit_${presetId}_telemetry.csv`
    );
  };

  const schematicLayout = SCHEMATIC_LAYOUTS[presetId];
  const SchematicContent = schematicLayout.renderFn;

  return (
    <div
      className="w-full h-full bg-[#050508] relative flex flex-col font-mono text-slate-300 overflow-hidden"
      onMouseMove={resetIdleTimer}
      onMouseEnter={resetIdleTimer}
    >
      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <div className="shrink-0 flex items-center gap-3 px-4 py-2.5 bg-[#080c14] border-b border-white/10 z-20">
        <Cpu size={18} className="text-amber-400" />
        <span className="font-bold text-white text-sm tracking-widest uppercase">Mạch Điện</span>

        {/* Preset selector */}
        <div className="flex items-center gap-1 ml-4 overflow-x-auto">
          {CIRCUIT_PRESETS.map(p => (
            <button
              key={p.id}
              onClick={() => setPresetId(p.id)}
              className={`px-3 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-all border ${
                presetId === p.id
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                  : 'text-slate-500 border-transparent hover:text-slate-300 hover:border-white/10'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── MAIN AREA ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0">

        {/* LEFT: Schematic + Oscilloscope */}
        <div className="flex-1 flex flex-col gap-3 p-4 overflow-hidden min-w-0">

          {/* Schematic SVG */}
          <div className="flex-1 bg-[#080c14] rounded-xl border border-white/8 overflow-hidden flex items-center justify-center min-h-0"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff0a 1px, transparent 1px)', backgroundSize: '20px 20px' }}
          >
            <svg
              viewBox={schematicLayout.viewBox}
              className="w-full h-full"
              style={{ maxHeight: '280px' }}
            >
              <SchematicContent
                presetId={presetId}
                switchClosed={switchClosed}
                dcResult={dcResult}
                transientState={transientDisplay}
              />
            </svg>
          </div>

          {/* Oscilloscope */}
          {!isStaticCircuit && (
            <div className="shrink-0">
              <div className="flex items-center gap-2 mb-1.5">
                <Radio size={12} className="text-green-400" />
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Oscilloscope</span>
                <span className="text-[10px] text-cyan-500 ml-1">■ V_C</span>
                <span className="text-[10px] text-amber-500 ml-1">■ I(mA)</span>
              </div>
              <OscilloscopeCanvas
                seriesV={seriesV}
                seriesI={seriesI}
                tau={tau}
                V_in={physVin}
              />
            </div>
          )}
        </div>

        {/* RIGHT: Controls Panel */}
        <div className="w-[220px] shrink-0 flex flex-col gap-3 p-3 border-l border-white/8 overflow-y-auto bg-[#060a10]">

          {/* Preset info */}
          <div className="bg-amber-500/5 border border-amber-500/15 rounded-lg p-3">
            <div className="text-amber-300 font-bold text-xs mb-1">{preset.label}</div>
            <div className="text-slate-500 text-[10px] leading-tight">{preset.description}</div>
            <div className="mt-2 px-2 py-1 bg-black/40 rounded text-[10px] font-mono text-cyan-300 leading-tight">
              {preset.formula}
            </div>
          </div>

          {/* Params */}
          <div className="bg-white/3 border border-white/8 rounded-lg p-3">
            <ParamEditor
              presetId={presetId}
              R={physR} L={physL} C={physC} V_in={physVin}
              onChange={handleParamChange}
            />
          </div>

          {/* Derived values */}
          {!isStaticCircuit && (
            <div className="bg-white/3 border border-white/8 rounded-lg p-3 space-y-1.5">
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Phân Tích</div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">τ =</span>
                <span className="text-green-300 font-mono">{tau < 0.001 ? `${(tau * 1e6).toFixed(0)}µs` : tau < 1 ? `${(tau * 1000).toFixed(1)}ms` : `${tau.toFixed(2)}s`}</span>
              </div>
              {omega0 > 0 && (
                <>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">ω₀ =</span>
                    <span className="text-purple-300 font-mono">{omega0.toFixed(0)} rad/s</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">f₀ =</span>
                    <span className="text-purple-300 font-mono">{(omega0 / (2 * Math.PI)).toFixed(1)} Hz</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Q =</span>
                    <span className="text-pink-300 font-mono">{qFactor.toFixed(2)}</span>
                  </div>
                </>
              )}
              <div className="pt-1 border-t border-white/5 mt-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">V_C</span>
                  <span className="text-cyan-300 font-mono">{transientDisplay.V_C.toFixed(3)} V</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">I</span>
                  <span className="text-amber-300 font-mono">{(transientDisplay.I_L * 1000).toFixed(2)} mA</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">t</span>
                  <span className="text-slate-300 font-mono">{transientDisplay.t.toFixed(3)} s</span>
                </div>
              </div>
            </div>
          )}

          {/* Controls */}
          {!isStaticCircuit && (
            <div className="space-y-2">
              {/* Switch */}
              <button
                onClick={() => setSwitchClosed(v => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-bold transition-all ${
                  switchClosed
                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                    : 'bg-white/5 text-slate-400 border-white/10'
                }`}
              >
                <span>Công tắc K</span>
                <span className={`w-8 h-4 rounded-full flex items-center transition-all ${switchClosed ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'} px-0.5`}>
                  <span className="w-3 h-3 rounded-full bg-white shadow-sm" />
                </span>
              </button>

              {/* Run / Stop */}
              <button
                onClick={() => setIsRunning(v => !v)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold transition-all ${
                  isRunning
                    ? 'bg-red-500/15 text-red-400 border-red-500/40'
                    : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                }`}
              >
                {isRunning ? <Square size={14} /> : <Play size={14} />}
                {isRunning ? 'Dừng' : 'Chạy mô phỏng'}
              </button>

              {/* Record */}
              <button
                onClick={() => setIsRecording(v => !v)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold transition-all ${
                  isRecording
                    ? 'bg-red-500/20 text-red-500 border-red-500/50'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/8'
                }`}
              >
                <CircleDot size={14} className={isRecording ? 'animate-pulse' : ''} />
                {isRecording ? `Ghi... (${telemetryRef.current.length})` : 'Ghi dữ liệu'}
              </button>

              {/* Reset */}
              <button
                onClick={handleReset}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-white/8 text-slate-500 hover:text-slate-300 text-xs font-bold transition-all hover:bg-white/5"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── DOCK HANDLE ───────────────────────────────────────────────────── */}
      <DockCollapseHandle
        isCollapsed={isCollapsed}
        onToggle={toggleCollapse}
        moduleLabel="MẠCH ĐIỆN"
        onExport={handleExportCSV}
        exportLabel={`Xuất CSV (${telemetryRef.current.length})`}
        summaryContent={
          <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1"><Zap size={12} className="text-amber-400" /> {preset.label}</span>
            {!isStaticCircuit && (
              <>
                <span className="text-cyan-400">{transientDisplay.V_C.toFixed(2)}V</span>
                <span className="text-amber-400">{(transientDisplay.I_L * 1000).toFixed(1)}mA</span>
              </>
            )}
            <Database size={12} className={isRecording ? 'text-red-400 animate-pulse' : 'text-slate-600'} />
          </div>
        }
      />
    </div>
  );
};

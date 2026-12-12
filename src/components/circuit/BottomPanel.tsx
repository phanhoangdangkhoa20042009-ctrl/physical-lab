import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { PhysicsResult as CircuitState } from './types';

// ─── Sparkline for chart tab ───────────────────────────────────────────────────
const MiniChart: React.FC<{ label: string; data: number[]; color: string; unit: string }> = ({ label, data, color, unit }) => {
  const w = 280, h = 50;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 0.01;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 6) - 3}`).join(' ');
  return (
    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
      <div className="flex justify-between mb-1">
        <span className="text-xs font-semibold text-slate-600">{label}</span>
        <span className="text-xs font-bold tabular-nums" style={{ color }}>{data[data.length - 1]?.toFixed(2)}{unit}</span>
      </div>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <polygon points={`0,${h} ${pts} ${w},${h}`} fill={color} opacity={0.12} />
        <polyline points={pts} fill="none" stroke={color} strokeWidth={2} />
      </svg>
    </div>
  );
};

// ─── Data table ───────────────────────────────────────────────────────────────
const MOCK_TABLE_ROWS = [
  { name: 'Pin 9V',       v: '9.00', a: '0.90', ohm: '—',     w: '8.10', status: 'active',   statusLabel: 'Đang cấp điện' },
  { name: 'Công tắc',    v: '0.01', a: '0.90', ohm: '0.01',  w: '0.01', status: 'active',   statusLabel: 'Đóng' },
  { name: 'Điện trở',    v: '9.00', a: '0.90', ohm: '10',    w: '8.10', status: 'active',   statusLabel: 'Bình thường' },
  { name: 'Ampe kế',     v: '0.00', a: '0.90', ohm: '0.00',  w: '0.00', status: 'active',   statusLabel: 'Đo: 0.90 A' },
  { name: 'Bóng đèn 1',  v: '9.00', a: '0.90', ohm: '10.0',  w: '8.10', status: 'active',   statusLabel: 'Sáng 85%' },
];

const statusColor: Record<string, string> = {
  active:  '#10b981',
  warning: '#f59e0b',
  error:   '#f43f5e',
  off:     '#94a3b8',
};

// ─── Bottom Panel ─────────────────────────────────────────────────────────────
export const BottomPanel: React.FC<{
  tab: 'data' | 'chart' | 'events' | 'errors';
  setTab: (t: 'data' | 'chart' | 'events' | 'errors') => void;
  circuit: CircuitState;
  isRunning: boolean;
}> = ({ tab, setTab, circuit, isRunning }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [rows, setRows] = useState(MOCK_TABLE_ROWS);
  const [history, setHistory] = useState<{ v: number[]; a: number[]; w: number[] }>({
    v: Array(20).fill(9),
    a: Array(20).fill(0.9),
    w: Array(20).fill(8.1),
  });

  // Simulate live updates
  useEffect(() => {
    if (!isRunning) return;
    const t = setInterval(() => {
      const noise = () => +(Math.random() * 0.04 - 0.02).toFixed(3);
      setHistory(h => ({
        v: [...h.v.slice(-19), +(9 + noise())],
        a: [...h.a.slice(-19), +(0.9 + noise())],
        w: [...h.w.slice(-19), +(8.1 + noise() * 5)],
      }));
      setRows(prev => prev.map(r => r.status === 'active'
        ? { ...r, a: (0.9 + noise()).toFixed(2), w: (8.1 + noise() * 5).toFixed(2) }
        : r
      ));
    }, 800);
    return () => clearInterval(t);
  }, [isRunning]);

  const TABS = [
    { id: 'data' as const,   label: 'Dữ liệu' },
    { id: 'chart' as const,  label: 'Đồ thị' },
    { id: 'events' as const, label: 'Hiện tượng' },
    { id: 'errors' as const, label: 'Lỗi mạch' },
  ];

  return (
    <div className="shrink-0 border-t border-slate-200 bg-white z-20 flex flex-col"
      style={{
        height: collapsed ? 40 : 160,
        transition: 'height 0.2s ease',
        boxShadow: '0 -4px 6px -1px rgba(0,0,0,0.05)',
      }}>

      {/* Tab bar */}
      <div className="flex items-center border-b border-slate-100 shrink-0" style={{ height: 40 }}>
        <div className="flex items-center flex-1 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setCollapsed(false); }}
              className={`px-4 h-10 text-xs font-semibold whitespace-nowrap transition-all border-b-2 ${
                tab === t.id
                  ? 'text-cyan-600 border-cyan-500'
                  : 'text-slate-500 border-transparent hover:text-slate-700'
              }`}>
              {t.label}
              {t.id === 'errors' && <span className="ml-1.5 px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px]">0</span>}
            </button>
          ))}
        </div>
        <button onClick={() => setCollapsed(!collapsed)}
          className="px-3 h-10 text-slate-400 hover:text-slate-600 transition-colors"
          title={collapsed ? 'Mở rộng' : 'Thu gọn'}>
          {collapsed ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
        </button>
      </div>

      {/* Content */}
      {!collapsed && (
        <div className="flex-1 overflow-hidden">
          {tab === 'data' && (
            <div className="h-full overflow-auto" style={{ scrollbarWidth: 'thin' }}>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 sticky top-0">
                    {['Thiết bị', 'V', 'A', 'Ω', 'W', 'Trạng thái'].map(h => (
                      <th key={h} className="px-3 py-2 text-left font-bold text-slate-500 border-b border-slate-100 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                      <td className="px-3 py-1.5 font-semibold text-slate-700">{row.name}</td>
                      <td className="px-3 py-1.5 tabular-nums text-cyan-700">{row.v}</td>
                      <td className="px-3 py-1.5 tabular-nums text-emerald-700">{row.a}</td>
                      <td className="px-3 py-1.5 tabular-nums text-purple-700">{row.ohm}</td>
                      <td className="px-3 py-1.5 tabular-nums text-amber-700">{row.w}</td>
                      <td className="px-3 py-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                          style={{
                            background: `${statusColor[row.status]}20`,
                            color: statusColor[row.status],
                          }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor[row.status] }} />
                          {row.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'chart' && (
            <div className="h-full overflow-x-auto flex gap-3 p-3">
              <MiniChart label="Điện áp (V)" data={history.v} color="#06b6d4" unit="V" />
              <MiniChart label="Cường độ (A)" data={history.a} color="#10b981" unit="A" />
              <MiniChart label="Công suất (W)" data={history.w} color="#f59e0b" unit="W" />
            </div>
          )}

          {tab === 'events' && (
            <div className="h-full overflow-y-auto p-3 space-y-1.5" style={{ scrollbarWidth: 'thin' }}>
              {[
                { time: '00:03', icon: '💡', text: 'Bóng đèn 1 đang sáng ổn định ở mức 85% công suất.' },
                { time: '00:02', icon: '⚡', text: 'Dòng điện 0.90 A chạy qua mạch nối tiếp.' },
                { time: '00:01', icon: '✅', text: 'Mạch kín – công tắc đóng, tất cả thiết bị hoạt động bình thường.' },
                { time: '00:00', icon: '▶', text: 'Bắt đầu mô phỏng. Điện áp nguồn: 9V.' },
              ].map((ev, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                  <span className="text-slate-400 tabular-nums shrink-0">{ev.time}</span>
                  <span>{ev.icon}</span>
                  <span>{ev.text}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'errors' && (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              <span>✅ Không có lỗi mạch nào được phát hiện.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

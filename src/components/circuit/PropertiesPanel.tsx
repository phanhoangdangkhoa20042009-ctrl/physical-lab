import React, { useState, useEffect } from 'react';
import { PlacedComponent, isSource, getResistance } from './types';
import { Sliders } from 'lucide-react';

const Row: React.FC<{ label: string; value: string; accent?: string }> = ({ label, value, accent }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
    <span style={{ color: '#64748b' }}>{label}</span>
    <span style={{ fontWeight: 700, fontFamily: 'monospace', color: accent ?? '#1e293b' }}>{value}</span>
  </div>
);

const Slider: React.FC<{
  label: string; value: number; min: number; max: number; step?: number;
  unit?: string; color?: string; onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, unit = '', color = '#06b6d4', onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
      <span style={{ color: '#475569', fontWeight: 600 }}>{label}</span>
      <span style={{ fontWeight: 800, fontFamily: 'monospace', color }}>{value}{unit}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={e => onChange(Number(e.target.value))}
      style={{ width: '100%', accentColor: color, cursor: 'pointer' }} />
  </div>
);

const Sparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  if (data.length < 2) return null;
  const w = 260, h = 44;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 0.001;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`).join(' ');
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={color} opacity={0.15} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} />
    </svg>
  );
};

export const PropertiesPanel: React.FC<{
  comp: PlacedComponent | null;
  isRunning: boolean;
  onParamChange: (id: string, key: string, value: number | boolean | string) => void;
  onToggleSwitch: (id: string) => void;
}> = ({ comp, isRunning, onParamChange, onToggleSwitch }) => {
  const [history, setHistory] = useState<number[]>(Array(20).fill(0));

  useEffect(() => {
    if (!isRunning || !comp) return;
    const t = setInterval(() => {
      setHistory(h => [...h.slice(-19), comp.power ?? 0]);
    }, 600);
    return () => clearInterval(t);
  }, [isRunning, comp]);

  useEffect(() => { setHistory(Array(20).fill(0)); }, [comp?.id]);

  const panelStyle: React.CSSProperties = {
    width: 300, flexShrink: 0, background: '#fff', borderLeft: '1px solid #e2e8f0',
    display: 'flex', flexDirection: 'column', overflow: 'hidden', zIndex: 10,
  };

  if (!comp) {
    return (
      <div style={panelStyle}>
        <div style={{ padding: 16, borderBottom: '1px solid #f1f5f9' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>Tổng quan mạch</p>
          <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Chọn một thiết bị để chỉnh thông số</p>
        </div>
        <div style={{ padding: '0 16px', marginTop: 8 }}>
          <div style={{ padding: '10px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 8, height: 8, background: '#10b981', borderRadius: '50%', animation: isRunning ? 'pulse 1.5s infinite' : 'none' }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#15803d' }}>
              {isRunning ? 'Mô phỏng đang chạy' : 'Đã tạm dừng'}
            </span>
          </div>
          <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 40 }}>
            Kéo thiết bị từ thư viện bên trái vào canvas để bắt đầu.<br /><br />
            Click vào thiết bị để xem và chỉnh thông số.
          </p>
        </div>
      </div>
    );
  }

  const source = isSource(comp.type);
  const icons: Record<string, string> = {
    battery: '🔋', battery_pack: '🪫', dc_source: '⚡', ac_source: '〜',
    solar_cell: '☀️', generator: '⚙️',
    bulb: '💡', led: '🔴', resistor: '▭', rheostat: '⊿', switch: '⏻', push_button: '🔘',
    photoresistor: '🌞', thermistor: '🌡️', heater: '♨️',
    fuse: '⊃⊂', capacitor: '⊣⊢', inductor: '∿∿', diode: '▷|',
    motor: '⚙', buzzer: '🔔', ammeter: '🅰', voltmeter: '🅥',
  };

  return (
    <div style={panelStyle}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#f0f9ff,#e0f2fe)', border: '1px solid #bae6fd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
          {icons[comp.type] ?? '⚙'}
        </div>
        <div style={{ flex: 1 }}>
          <input defaultValue={comp.label} key={comp.id}
            style={{ fontSize: 13, fontWeight: 700, border: 'none', outline: 'none', background: 'transparent', color: '#1e293b', width: '100%' }} />
          <p style={{ fontSize: 10, color: '#94a3b8', margin: 0 }}>{comp.type} · {comp.id}</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>

        {/* Live status */}
        {isRunning && (
          (comp.params.broken || comp.params.blown) ? (
            <div style={{ padding: '10px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <span style={{ width: 8, height: 8, background: '#ef4444', borderRadius: '50%', animation: 'pulse 1s infinite' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#b91c1c' }}>Đã hỏng (Quá tải)</span>
              </div>
              <button 
                onClick={() => {
                  if (comp.params.broken) onParamChange(comp.id, 'broken', false);
                  if (comp.params.blown) onParamChange(comp.id, 'blown', false);
                }}
                style={{ width: '100%', padding: '6px 0', background: '#ef4444', color: 'white', border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
              >
                Sửa chữa thiết bị
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', background: (comp.current ?? 0) > 0 ? '#f0fdf4' : '#f8fafc', border: `1px solid ${(comp.current ?? 0) > 0 ? '#bbf7d0' : '#e2e8f0'}`, borderRadius: 10, marginBottom: 12 }}>
              <span style={{ width: 7, height: 7, background: (comp.current ?? 0) > 0 ? '#10b981' : '#94a3b8', borderRadius: '50%' }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: (comp.current ?? 0) > 0 ? '#15803d' : '#64748b' }}>
                {(comp.current ?? 0) > 0 ? 'Đang hoạt động' : 'Không có dòng điện'}
              </span>
            </div>
          )
        )}

        {/* Real-time values */}
        <p style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Giá trị đo được</p>
        <Row label="Điện áp (V)" value={`${(comp.voltage ?? 0).toFixed(3)} V`} accent="#0891b2" />
        <Row label="Dòng điện (I)" value={`${(comp.current ?? 0).toFixed(4)} A`} accent="#059669" />
        {!source && <Row label="Điện trở (R)" value={getResistance(comp) === Infinity ? '∞ Ω' : `${getResistance(comp).toFixed(2)} Ω`} accent="#7c3aed" />}
        <Row label="Công suất (P)" value={`${(comp.power ?? 0).toFixed(3)} W`} accent="#d97706" />

        <div style={{ height: 1, background: '#f1f5f9', margin: '12px 0' }} />

        {/* Device-specific controls */}
        <p style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>
          <Sliders size={11} style={{ display: 'inline', marginRight: 4 }} />Thông số thiết bị
        </p>

        {/* Sources */}
        {source && !['solar_cell', 'generator'].includes(comp.type) && (
          <Slider label="Điện áp" value={Number(comp.params.voltage ?? 9)} min={0} max={comp.type === 'ac_source' ? 240 : 30} step={0.5} unit="V" color="#06b6d4"
            onChange={v => onParamChange(comp.id, 'voltage', v)} />
        )}
        {comp.type === 'ac_source' && (
          <Slider label="Tần số" value={Number(comp.params.frequency ?? 50)} min={10} max={1000} step={10} unit="Hz" color="#3b82f6"
            onChange={v => onParamChange(comp.id, 'frequency', v)} />
        )}
        
        {/* Solar Cell */}
        {comp.type === 'solar_cell' && (
          <Slider label="Cường độ ánh sáng" value={Number(comp.params.intensity ?? 50)} min={0} max={100} step={1} unit="%" color="#eab308"
            onChange={v => onParamChange(comp.id, 'intensity', v)} />
        )}

        {/* Generator */}
        {comp.type === 'generator' && (
          <Slider label="Tốc độ quay" value={Number(comp.params.rpm ?? 60)} min={0} max={1000} step={10} unit=" RPM" color="#f97316"
            onChange={v => onParamChange(comp.id, 'rpm', v)} />
        )}

        {/* Switch */}
        {comp.type === 'switch' && (
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Trạng thái công tắc</p>
            <button onClick={() => onToggleSwitch(comp.id)}
              style={{ width: '100%', padding: '10px 0', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                background: comp.params.closed ? '#10b981' : '#e2e8f0',
                color: comp.params.closed ? '#fff' : '#475569',
                boxShadow: comp.params.closed ? '0 0 12px rgba(16,185,129,0.4)' : 'none',
                transition: 'all 0.2s' }}>
              {comp.params.closed ? '🔵 Đang đóng (ON)' : '⚪ Đang hở (OFF)'}
            </button>
          </div>
        )}

        {/* Push Button */}
        {comp.type === 'push_button' && (
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Trạng thái nút nhấn</p>
            <button onMouseDown={() => onParamChange(comp.id, 'closed', true)}
                    onMouseUp={() => onParamChange(comp.id, 'closed', false)}
                    onMouseLeave={() => onParamChange(comp.id, 'closed', false)}
              style={{ width: '100%', padding: '10px 0', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                background: comp.params.closed ? '#10b981' : '#e2e8f0',
                color: comp.params.closed ? '#fff' : '#475569',
                boxShadow: comp.params.closed ? '0 0 12px rgba(16,185,129,0.4)' : 'none',
                transition: 'all 0.1s', userSelect: 'none' }}>
              {comp.params.closed ? '🔵 Đang nhấn giữ' : '⚪ Thả ra'}
            </button>
            <p style={{ fontSize: 10, color: '#94a3b8', marginTop: 4, textAlign: 'center' }}>(Nhấn giữ chuột để đóng mạch)</p>
          </div>
        )}

        {/* Resistor */}
        {comp.type === 'resistor' && (
          <Slider label="Điện trở" value={Number(comp.params.resistance ?? 100)} min={1} max={10000} step={1} unit="Ω" color="#d97706"
            onChange={v => onParamChange(comp.id, 'resistance', v)} />
        )}

        {/* Rheostat */}
        {comp.type === 'rheostat' && <>
          <Slider label="Điện trở hiện tại" value={Number(comp.params.resistance ?? 50)} min={0} max={Number(comp.params.maxResistance ?? 500)} step={5} unit="Ω" color="#d97706"
            onChange={v => onParamChange(comp.id, 'resistance', v)} />
          <Slider label="Điện trở tối đa" value={Number(comp.params.maxResistance ?? 500)} min={10} max={5000} step={10} unit="Ω" color="#92400e"
            onChange={v => onParamChange(comp.id, 'maxResistance', v)} />
        </>}

        {/* Photoresistor */}
        {comp.type === 'photoresistor' && <>
          <Slider label="Độ sáng môi trường" value={Number(comp.params.lightLevel ?? 50)} min={0} max={100} step={1} unit="%" color="#eab308"
            onChange={v => onParamChange(comp.id, 'lightLevel', v)} />
          <Row label="Điện trở hiện tại" value={`${getResistance(comp).toFixed(0)} Ω`} accent="#7c3aed" />
        </>}

        {/* Thermistor */}
        {comp.type === 'thermistor' && <>
          <Slider label="Nhiệt độ" value={Number(comp.params.temperature ?? 25)} min={-20} max={150} step={1} unit="°C" color="#ef4444"
            onChange={v => onParamChange(comp.id, 'temperature', v)} />
          <Row label="Điện trở hiện tại" value={`${getResistance(comp).toFixed(0)} Ω`} accent="#7c3aed" />
        </>}

        {/* Heater */}
        {comp.type === 'heater' && (
          <Slider label="Điện trở dây mayso" value={Number(comp.params.resistance ?? 50)} min={1} max={1000} step={1} unit="Ω" color="#ef4444"
            onChange={v => onParamChange(comp.id, 'resistance', v)} />
        )}

        {/* Bulb */}
        {comp.type === 'bulb' && <>
          <Slider label="Điện áp định mức" value={Number(comp.params.nominalV ?? 9)} min={1.5} max={24} step={0.5} unit="V" color="#06b6d4"
            onChange={v => { onParamChange(comp.id, 'nominalV', v); onParamChange(comp.id, 'resistance', +(v * v / Number(comp.params.nominalW ?? 10)).toFixed(2)); }} />
          <Slider label="Công suất định mức" value={Number(comp.params.nominalW ?? 10)} min={1} max={200} step={1} unit="W" color="#f59e0b"
            onChange={v => { onParamChange(comp.id, 'nominalW', v); onParamChange(comp.id, 'resistance', +(Number(comp.params.nominalV ?? 9) ** 2 / v).toFixed(2)); }} />
          <Row label="Điện trở dây tóc" value={`${Number(comp.params.resistance ?? 8.1).toFixed(1)} Ω`} accent="#7c3aed" />
          {isRunning && comp.current != null && (
            <div style={{ marginTop: 8 }}>
              <Row label="Độ sáng ước tính"
                value={`${Math.round(Math.min(100, (comp.current * Number(comp.params.resistance ?? 8.1)) / Number(comp.params.nominalV ?? 9) * 100))}%`}
                accent="#f59e0b" />
            </div>
          )}
        </>}

        {/* LED */}
        {comp.type === 'led' && <>
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>Màu LED</p>
            <div style={{ display: 'flex', gap: 8 }}>
              {['red','green','blue','yellow','white'].map(c => {
                const colorMap: Record<string, string> = { red:'#ef4444', green:'#22c55e', blue:'#3b82f6', yellow:'#eab308', white:'#e2e8f0' };
                return (
                  <button key={c} onClick={() => onParamChange(comp.id, 'color', c)}
                    style={{ width: 28, height: 28, borderRadius: '50%', border: comp.params.color === c ? '3px solid #1e293b' : '2px solid transparent', background: colorMap[c], cursor: 'pointer' }} />
                );
              })}
            </div>
          </div>
          <Slider label="Điện áp thuận" value={Number(comp.params.forwardV ?? 2)} min={1.2} max={3.6} step={0.1} unit="V" color="#10b981"
            onChange={v => onParamChange(comp.id, 'forwardV', v)} />
        </>}

        {/* Capacitor */}
        {comp.type === 'capacitor' && (
          <Slider label="Điện dung" value={Number(comp.params.capacitance ?? 100)} min={1} max={10000} step={1} unit="µF" color="#7c3aed"
            onChange={v => onParamChange(comp.id, 'capacitance', v)} />
        )}

        {/* Ammeter / Voltmeter range */}
        {(comp.type === 'ammeter' || comp.type === 'voltmeter') && (
          <Slider label={`Thang đo`} value={Number(comp.params.range ?? 10)} min={0.1} max={comp.type === 'voltmeter' ? 600 : 30} step={0.1}
            unit={comp.type === 'ammeter' ? 'A' : 'V'} color="#06b6d4"
            onChange={v => onParamChange(comp.id, 'range', v)} />
        )}

        {/* Motor */}
        {comp.type === 'motor' && (
          <Slider label="Điện áp danh định" value={Number(comp.params.voltage ?? 6)} min={1.5} max={24} step={0.5} unit="V" color="#10b981"
            onChange={v => onParamChange(comp.id, 'voltage', v)} />
        )}

        {/* Fuse */}
        {comp.type === 'fuse' && <>
          <Slider label="Dòng định mức" value={Number(comp.params.rating ?? 1)} min={0.1} max={30} step={0.1} unit="A" color="#f43f5e"
            onChange={v => onParamChange(comp.id, 'rating', v)} />
          <button onClick={() => onParamChange(comp.id, 'blown', false)}
            style={{ width: '100%', padding: '8px 0', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#475569', marginTop: 4 }}>
            🔧 Thay cầu chì mới
          </button>
        </>}

        {/* Sparkline */}
        {isRunning && (
          <div style={{ marginTop: 14 }}>
            <p style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Công suất theo thời gian</p>
            <div style={{ background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: 10, padding: '6px 8px' }}>
              <Sparkline data={history} color="#f59e0b" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { PlacedComponent } from './types';

const Label: React.FC<{ text: string; y?: number }> = ({ text, y = -52 }) => (
  <text x={0} y={y} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={600}
    style={{ userSelect: 'none', pointerEvents: 'none' }}>{text}</text>
);

const Terminal: React.FC<{ cx: number; cy: number; active: boolean }> = ({ cx, cy, active }) => (
  <circle cx={cx} cy={cy} r={4} fill={active ? '#06b6d4' : '#94a3b8'} stroke="white" strokeWidth={1.5}
    style={{ filter: active ? 'drop-shadow(0 0 4px #06b6d4)' : 'none' }} />
);

export const DeviceShape: React.FC<{
  comp: PlacedComponent;
  isRunning: boolean;
  selected: boolean;
}> = ({ comp, isRunning, selected }) => {
  const active = isRunning && (comp.current ?? 0) > 0;
  const sel = selected;

  const SelectionBox: React.FC<{ w?: number; h?: number }> = ({ w = 100, h = 80 }) => sel ? (
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8}
      fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 3" />
  ) : null;

  const W = 120, H = 110;

  return (
    <svg width={W} height={H} viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`}
      style={{ overflow: 'visible', display: 'block' }}>

      {/* ── Battery / power sources ── */}
      {(comp.type === 'battery' || comp.type === 'battery_pack' || comp.type === 'dc_source') && (() => {
        const v = Number(comp.params.voltage ?? 9);
        const maxI = Number(comp.params.maxCurrent ?? Infinity);
        const isOverloaded = isRunning && Math.abs(comp.current ?? 0) > maxI;

        return <>
          <defs>
            <linearGradient id={`bg${comp.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" /><stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          <rect x={-38} y={-24} width={76} height={48} rx={6}
            fill={`url(#bg${comp.id})`} stroke={isOverloaded ? '#ef4444' : (sel ? '#06b6d4' : '#64748b')} strokeWidth={isOverloaded ? 3 : (sel ? 2 : 1.5)}
            style={{ filter: isOverloaded ? 'drop-shadow(0 0 8px rgba(239,68,68,0.8))' : 'drop-shadow(0 3px 6px rgba(0,0,0,0.2))' }} />
          <rect x={-34} y={24} width={68} height={4} rx={2} fill="#1e293b" opacity={0.6} />
          <circle cx={-42} cy={0} r={6} fill="#ef4444" stroke="#991b1b" strokeWidth={1.5} />
          <text x={-42} y={4} textAnchor="middle" fontSize={8} fontWeight="bold" fill="white">−</text>
          <circle cx={42} cy={0} r={6} fill="#22c55e" stroke="#166534" strokeWidth={1.5} />
          <text x={42} y={4} textAnchor="middle" fontSize={8} fontWeight="bold" fill="white">+</text>
          <rect x={-20} y={-9} width={40} height={18} rx={3} fill="#0f172a" />
          <text x={0} y={5} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#fbbf24">{v}V</text>
          <Label text={comp.label} />
          <SelectionBox w={100} h={62} />
          {isOverloaded && (
            <text x={0} y={19} textAnchor="middle" fontSize={8} fontWeight="900" fill="#fca5a5"
              style={{ animation: 'pulse 0.5s infinite', textShadow: '0 0 4px #ef4444' }}>QUÁ TẢI</text>
          )}
        </>;
      })()}

      {/* ── Switch ── */}
      {comp.type === 'switch' && (() => {
        const closed = Boolean(comp.params.closed);
        return <>
          <circle cx={-30} cy={0} r={5} fill="#475569" stroke="#334155" strokeWidth={1} />
          <circle cx={30} cy={0} r={5} fill="#475569" stroke="#334155" strokeWidth={1} />
          <line x1={-25} y1={0} x2={closed ? 25 : 20} y2={closed ? 0 : -20}
            stroke="#1e293b" strokeWidth={4} strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.2))' }} />
          <circle cx={-25} cy={0} r={4} fill="#94a3b8" />
          <text x={0} y={-28} textAnchor="middle" fontSize={10} fill={closed ? '#10b981' : '#f59e0b'} fontWeight={700}>
            {closed ? 'Đóng' : 'Hở'}
          </text>
          <Label text={comp.label} y={-42} />
          <SelectionBox w={80} h={58} />
        </>;
      })()}

      {/* ── Resistor ── */}
      {comp.type === 'resistor' && (() => {
        const r = Number(comp.params.resistance ?? 100);
        const isBroken = Boolean(comp.params.broken);
        return <>
          <defs>
            <linearGradient id={`rg${comp.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isBroken ? "#334155" : "#d97706"} />
              <stop offset="100%" stopColor={isBroken ? "#0f172a" : "#92400e"} />
            </linearGradient>
          </defs>
          <rect x={-32} y={-12} width={64} height={24} rx={4}
            fill={`url(#rg${comp.id})`} stroke={isBroken ? "#1e293b" : "#92400e"} strokeWidth={1.5}
            style={{ filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.15))' }} />
          {!isBroken && [[-18,'#1d4ed8'],[-8,'#fbbf24'],[2,'#dc2626'],[12,'#f59e0b']].map(([bx,col]) => (
            <rect key={String(bx)} x={Number(bx)} y={-12} width={4} height={24} fill={String(col)} opacity={0.85} />
          ))}
          {isBroken && (
             <text x={0} y={4} textAnchor="middle" fontSize={10} fontWeight="900" fill="#ef4444"
              style={{ transform: 'rotate(-10deg)', textShadow: '1px 1px 0px white' }}>CHÁY</text>
          )}
          <rect x={-28} y={12} width={56} height={3} rx={1} fill="#78350f" opacity={0.5} />
          <line x1={-44} y1={0} x2={-32} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={32} y1={0} x2={44} y2={0} stroke="#475569" strokeWidth={2} />
          <text x={0} y={-22} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={700}>{r}Ω</text>
          <Label text={comp.label} y={-34} />
          <SelectionBox w={100} h={54} />
        </>;
      })()}

      {/* ── Rheostat ── */}
      {comp.type === 'rheostat' && (() => {
        const r = Number(comp.params.resistance ?? 50);
        const max = Number(comp.params.maxResistance ?? 500);
        const pct = r / max;
        return <>
          <rect x={-32} y={-10} width={64} height={20} rx={4} fill="#a16207" stroke="#713f12" strokeWidth={1.5} />
          <rect x={-28} y={10} width={56} height={3} rx={1} fill="#713f12" opacity={0.5} />
          <line x1={-44} y1={0} x2={-32} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={32} y1={0} x2={44} y2={0} stroke="#475569" strokeWidth={2} />
          {/* Arrow */}
          <line x1={-28 + pct * 56} y1={-20} x2={-28 + pct * 56} y2={-10} stroke="#06b6d4" strokeWidth={2} />
          <polygon points={`${-28+pct*56-4},-22 ${-28+pct*56+4},-22 ${-28+pct*56},-16`} fill="#06b6d4" />
          <text x={0} y={-28} textAnchor="middle" fontSize={10} fill="#06b6d4" fontWeight={700}>{r}Ω</text>
          <Label text={comp.label} y={-40} />
          <SelectionBox w={100} h={60} />
        </>;
      })()}

      {/* ── Bulb ── */}
      {comp.type === 'bulb' && (() => {
        const isBroken = Boolean(comp.params.broken);
        const brightness = (!isBroken && active) ? Math.min(1, (comp.current ?? 0) * Number(comp.params.resistance ?? 8.1) / Number(comp.params.nominalV ?? 9)) : 0;
        const glow = brightness * 28;
        return <>
          <defs>
            <radialGradient id={`gg${comp.id}`} cx="35%" cy="30%">
              <stop offset="0%" stopColor={isBroken ? "#475569" : "rgba(255,255,255,0.95)"} />
              <stop offset="60%" stopColor={isBroken ? "#1e293b" : "rgba(226,232,240,0.7)"} />
              <stop offset="100%" stopColor={isBroken ? "#0f172a" : "rgba(148,163,184,0.4)"} />
            </radialGradient>
          </defs>
          {active && brightness > 0.1 && !isBroken && <ellipse cx={0} cy={-8} rx={30} ry={34} fill={`rgba(251,191,36,${brightness * 0.22})`} />}
          <ellipse cx={0} cy={-8} rx={22} ry={26} fill={`url(#gg${comp.id})`}
            stroke={isBroken ? '#334155' : (sel ? '#06b6d4' : '#94a3b8')} strokeWidth={sel ? 2 : 1.5}
            style={{ filter: (!isBroken && active) ? `drop-shadow(0 0 ${glow}px rgba(251,191,36,0.95))` : 'none' }} />
          {!isBroken && <ellipse cx={0} cy={-8} rx={16} ry={20}
            fill={active ? `rgba(251,191,36,${brightness * 0.85})` : 'rgba(200,200,200,0.15)'} />}
          
          {/* Filament */}
          {!isBroken ? (
            <path d="M -5 6 Q 0 -18 5 6" fill="none"
              stroke={active && brightness > 0.3 ? '#fbbf24' : '#9ca3af'} strokeWidth={1.5} />
          ) : (
            <path d="M -5 6 L -2 -4 M 5 6 L 2 -4" fill="none" stroke="#64748b" strokeWidth={1.5} />
          )}

          <rect x={-12} y={18} width={24} height={10} rx={2} fill="#94a3b8" stroke="#64748b" strokeWidth={1} />
          <rect x={-8} y={28} width={16} height={5} rx={1} fill="#475569" />
          <Terminal cx={-6} cy={33} active={active} />
          <Terminal cx={6} cy={33} active={active} />
          <Label text={comp.label} y={-44} />
          <SelectionBox w={64} h={90} />
          
          {isBroken && (
            <text x={0} y={-4} textAnchor="middle" fontSize={10} fontWeight="900" fill="#ef4444"
              style={{ transform: 'rotate(-15deg)', textShadow: '1px 1px 0px white' }}>CHÁY</text>
          )}
        </>;
      })()}

      {/* ── LED ── */}
      {comp.type === 'led' && (() => {
        const isBroken = Boolean(comp.params.broken);
        const color = String(comp.params.color ?? 'red');
        const colorMap: Record<string, string> = { red:'#ef4444', green:'#22c55e', blue:'#3b82f6', yellow:'#eab308', white:'#f1f5f9' };
        const c = isBroken ? '#334155' : (colorMap[color] ?? '#ef4444');
        const lit = !isBroken && active && Math.abs(comp.current ?? 0) > 0.005;
        return <>
          <polygon points="-18,14 18,14 0,-20" fill={lit ? c : (isBroken ? '#1e293b' : '#e2e8f0')}
            stroke={isBroken ? '#334155' : (sel ? '#06b6d4' : '#64748b')} strokeWidth={1.5}
            style={{ filter: lit ? `drop-shadow(0 0 14px ${c})` : 'none' }} />
          {!isBroken ? (
            <line x1={18} y1={-20} x2={18} y2={14} stroke={sel ? '#06b6d4' : '#64748b'} strokeWidth={2} />
          ) : (
            <text x={0} y={0} textAnchor="middle" fontSize={9} fontWeight="900" fill="#ef4444"
              style={{ transform: 'rotate(-20deg)', textShadow: '1px 1px 0px white' }}>CHÁY</text>
          )}
          <line x1={-28} y1={-3} x2={-18} y2={-3} stroke="#475569" strokeWidth={2} />
          <line x1={18} y1={-3} x2={28} y2={-3} stroke="#475569" strokeWidth={2} />
          <Label text={comp.label} y={-30} />
          <SelectionBox w={72} h={62} />
        </>;
      })()}

      {/* ── Ammeter ── */}
      {comp.type === 'ammeter' && (() => {
        const reading = comp.current ?? 0;
        const absReading = Math.abs(reading);
        const range = Number(comp.params.range ?? 10);
        const angle = -70 + (Math.min(absReading, range) / range) * 140;
        return <>
          <circle r={30} fill="#f8fafc" stroke={sel ? '#06b6d4' : '#94a3b8'} strokeWidth={sel ? 2 : 1.5}
            style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.12))' }} />
          <circle r={26} fill="white" />
          <path d="M -18 12 A 22 22 0 0 1 18 12" fill="none" stroke="#e2e8f0" strokeWidth={6} />
          <path d={`M -18 12 A 22 22 0 0 1 ${Math.sin((angle*Math.PI)/180)*22} ${12-Math.cos((angle*Math.PI)/180)*22}`}
            fill="none" stroke="#06b6d4" strokeWidth={3.5} />
          <line x1={0} y1={8}
            x2={Math.sin((angle*Math.PI)/180)*18} y2={8-Math.cos((angle*Math.PI)/180)*18}
            stroke="#ef4444" strokeWidth={2} strokeLinecap="round"
            style={{ transition: 'all 0.4s ease' }} />
          <circle cx={0} cy={8} r={3} fill="#1e293b" />
          <rect x={-16} y={14} width={32} height={12} rx={2} fill="#0f172a" />
          <text x={0} y={23} textAnchor="middle" fontSize={8} fill="#06b6d4" fontFamily="monospace" fontWeight={700}>
            {reading.toFixed(2)}A
          </text>
          <text x={0} y={-20} textAnchor="middle" fontSize={10} fill="#1e293b" fontWeight={800}>A</text>
          <Terminal cx={-34} cy={0} active={active} />
          <Terminal cx={34} cy={0} active={active} />
          <Label text={comp.label} y={-38} />
          {sel && <circle r={34} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 3" />}
        </>;
      })()}

      {/* ── Voltmeter ── */}
      {comp.type === 'voltmeter' && (() => {
        const reading = comp.voltage ?? 0;
        const absReading = Math.abs(reading);
        const range = Number(comp.params.range ?? 30);
        const angle = -70 + (Math.min(absReading, range) / range) * 140;
        return <>
          <circle r={30} fill="#eff6ff" stroke={sel ? '#06b6d4' : '#3b82f6'} strokeWidth={sel ? 2 : 1.5}
            style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.12))' }} />
          <circle r={26} fill="white" />
          <path d="M -18 12 A 22 22 0 0 1 18 12" fill="none" stroke="#e2e8f0" strokeWidth={6} />
          <path d={`M -18 12 A 22 22 0 0 1 ${Math.sin((angle*Math.PI)/180)*22} ${12-Math.cos((angle*Math.PI)/180)*22}`}
            fill="none" stroke="#3b82f6" strokeWidth={3.5} />
          <line x1={0} y1={8}
            x2={Math.sin((angle*Math.PI)/180)*18} y2={8-Math.cos((angle*Math.PI)/180)*18}
            stroke="#1d4ed8" strokeWidth={2} strokeLinecap="round"
            style={{ transition: 'all 0.4s ease' }} />
          <circle cx={0} cy={8} r={3} fill="#1e293b" />
          <rect x={-16} y={14} width={32} height={12} rx={2} fill="#0f172a" />
          <text x={0} y={23} textAnchor="middle" fontSize={8} fill="#60a5fa" fontFamily="monospace" fontWeight={700}>
            {reading.toFixed(2)}V
          </text>
          <text x={0} y={-20} textAnchor="middle" fontSize={10} fill="#1d4ed8" fontWeight={800}>V</text>
          <Terminal cx={-34} cy={0} active={active} />
          <Terminal cx={34} cy={0} active={active} />
          <Label text={comp.label} y={-38} />
          {sel && <circle r={34} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 3" />}
        </>;
      })()}

      {/* ── Motor ── */}
      {comp.type === 'motor' && (() => {
        const spinning = active && Math.abs(comp.current ?? 0) > 0.1;
        return <>
          <circle r={28} fill="#f1f5f9" stroke={sel?'#06b6d4':'#475569'} strokeWidth={sel?2:1.5}
            style={{filter:'drop-shadow(0 2px 6px rgba(0,0,0,0.12))'}} />
          <circle r={10} fill="#64748b" />
          <text x={0} y={4} textAnchor="middle" fontSize={10} fill="white" fontWeight={800}>M</text>
          {spinning && <>
            <path d="M 0 -28 A 28 28 0 0 1 28 0" fill="none" stroke="#06b6d4" strokeWidth={3} strokeLinecap="round"
              style={{animation:'spin 0.6s linear infinite', transformOrigin:'0 0'}} />
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
          </>}
          <text x={0} y={40} textAnchor="middle" fontSize={9} fill={spinning?'#06b6d4':'#94a3b8'} fontWeight={700}>
            {spinning ? 'Đang quay' : 'Chờ'}
          </text>
          <Label text={comp.label} y={-38} />
          {sel && <circle r={32} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 3" />}
        </>;
      })()}

      {/* ── Fuse ── */}
      {comp.type === 'fuse' && (() => {
        const blown = Boolean(comp.params.blown);
        return <>
          <rect x={-28} y={-10} width={56} height={20} rx={4}
            fill={blown?'#fee2e2':'rgba(255,255,255,0.8)'} stroke={blown?'#ef4444':sel?'#06b6d4':'#94a3b8'} strokeWidth={1.5} />
          {!blown && <line x1={-20} y1={0} x2={20} y2={0} stroke="#94a3b8" strokeWidth={2} strokeLinecap="round" />}
          {blown && <>
            <line x1={-20} y1={-3} x2={-5} y2={3} stroke="#ef4444" strokeWidth={2} />
            <line x1={5} y1={-3} x2={20} y2={3} stroke="#ef4444" strokeWidth={2} />
          </>}
          <line x1={-38} y1={0} x2={-28} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={28} y1={0} x2={38} y2={0} stroke="#475569" strokeWidth={2} />
          <text x={0} y={-20} textAnchor="middle" fontSize={9} fill={blown?'#ef4444':'#475569'} fontWeight={700}>
            {blown?'ĐỨT':comp.params.rating+'A'}
          </text>
          <Label text={comp.label} y={-32} />
          <SelectionBox w={90} h={50} />
        </>;
      })()}

      {/* ── Capacitor ── */}
      {comp.type === 'capacitor' && (() => {
        return <>
          <line x1={-32} y1={0} x2={-8} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={8} y1={0} x2={32} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={-8} y1={-18} x2={-8} y2={18} stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
          <line x1={8} y1={-18} x2={8} y2={18} stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
          <text x={0} y={-28} textAnchor="middle" fontSize={10} fill="#7c3aed" fontWeight={700}>{comp.params.capacitance}µF</text>
          <Label text={comp.label} y={-40} />
          <SelectionBox w={80} h={56} />
        </>;
      })()}

      {/* ── Inductor ── */}
      {comp.type === 'inductor' && (() => {
        return <>
          <line x1={-42} y1={0} x2={-30} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={30} y1={0} x2={42} y2={0} stroke="#475569" strokeWidth={2} />
          {[-18,-6,6,18].map(cx => <path key={cx} d={`M${cx-12} 0 A 6 6 0 0 1 ${cx+12} 0`} fill="none" stroke="#1e293b" strokeWidth={2.5} />)}
          <Label text={comp.label} y={-22} />
          <SelectionBox w={100} h={40} />
        </>;
      })()}

      {/* ── Buzzer ── */}
      {comp.type === 'buzzer' && (() => {
        const on = active && Math.abs(comp.current ?? 0) > 0.05;
        return <>
          <circle r={22} fill="#fef3c7" stroke={sel?'#06b6d4':'#d97706'} strokeWidth={1.5} />
          <text x={0} y={6} textAnchor="middle" fontSize={20}>🔔</text>
          {on && <text x={0} y={-28} textAnchor="middle" fontSize={10} fill="#d97706" fontWeight={700}>♪♫</text>}
          <Label text={comp.label} y={-38} />
          {sel && <circle r={26} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 3" />}
        </>;
      })()}



      {/* ── AC source ── */}
      {comp.type === 'ac_source' && (() => {
        return <>
          <circle r={28} fill="#fff" stroke={sel?'#06b6d4':'#64748b'} strokeWidth={1.5}
            style={{filter:'drop-shadow(0 2px 6px rgba(0,0,0,0.12))'}} />
          <path d="M -16 0 Q -8 -16 0 0 Q 8 16 16 0" fill="none" stroke="#3b82f6" strokeWidth={2.5} />
          <text x={0} y={-34} textAnchor="middle" fontSize={10} fill="#475569" fontWeight={700}>
            {comp.params.voltage}V {comp.params.frequency}Hz
          </text>
          <circle cx={-32} cy={0} r={5} fill="#ef4444" stroke="#991b1b" strokeWidth={1.5} />
          <circle cx={32} cy={0} r={5} fill="#22c55e" stroke="#166534" strokeWidth={1.5} />
          <Label text={comp.label} y={-46} />
          {sel && <circle r={32} fill="none" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 3" />}
        </>;
      })()}

      {/* ── Solar Cell ── */}
      {comp.type === 'solar_cell' && (() => {
        const activeInt = Number(comp.params.intensity ?? 100);
        return <>
          <rect x={-28} y={-20} width={56} height={40} rx={2} fill="#1e3a8a" stroke="#1e40af" strokeWidth={2} />
          <line x1={-18} y1={-20} x2={-18} y2={20} stroke="#60a5fa" strokeWidth={1} opacity={0.5} />
          <line x1={0} y1={-20} x2={0} y2={20} stroke="#60a5fa" strokeWidth={1} opacity={0.5} />
          <line x1={18} y1={-20} x2={18} y2={20} stroke="#60a5fa" strokeWidth={1} opacity={0.5} />
          <line x1={-28} y1={0} x2={28} y2={0} stroke="#60a5fa" strokeWidth={1.5} opacity={0.8} />
          <circle cx={-32} cy={0} r={4} fill="#ef4444" />
          <circle cx={32} cy={0} r={4} fill="#22c55e" />
          <text x={0} y={-24} textAnchor="middle" fontSize={9} fill="#38bdf8" fontWeight={700}>{comp.params.voltage}V</text>
          <text x={0} y={32} textAnchor="middle" fontSize={10} fill="#f59e0b">☀️ {activeInt}%</text>
          <Label text={comp.label} y={-38} />
          <SelectionBox w={70} h={50} />
        </>;
      })()}

      {/* ── Generator ── */}
      {comp.type === 'generator' && (() => {
        const spinning = active;
        return <>
          <circle r={26} fill="#f8fafc" stroke={sel?'#06b6d4':'#475569'} strokeWidth={2} />
          <path d="M -12 -12 L 12 12 M -12 12 L 12 -12" stroke="#94a3b8" strokeWidth={3} />
          <circle r={8} fill="#e2e8f0" />
          <text x={0} y={3} textAnchor="middle" fontSize={9} fill="#334155" fontWeight={800}>G</text>
          {spinning && <>
            <path d="M 0 -24 A 24 24 0 0 1 24 0" fill="none" stroke="#fbbf24" strokeWidth={3} strokeLinecap="round"
              style={{animation:'spin 0.3s linear infinite', transformOrigin:'0 0'}} />
          </>}
          <line x1={-32} y1={0} x2={-26} y2={0} stroke="#ef4444" strokeWidth={2} />
          <line x1={26} y1={0} x2={32} y2={0} stroke="#22c55e" strokeWidth={2} />
          <text x={0} y={38} textAnchor="middle" fontSize={9} fill="#475569">{comp.params.rpm} RPM</text>
          <Label text={comp.label} y={-34} />
          <SelectionBox w={72} h={72} />
        </>;
      })()}

      {/* ── Push Button ── */}
      {comp.type === 'push_button' && (() => {
        const closed = Boolean(comp.params.closed);
        return <>
          <line x1={-30} y1={0} x2={-15} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={15} y1={0} x2={30} y2={0} stroke="#475569" strokeWidth={2} />
          <circle cx={-15} cy={0} r={3} fill="#475569" />
          <circle cx={15} cy={0} r={3} fill="#475569" />
          <line x1={-15} y1={closed ? 0 : -8} x2={15} y2={closed ? 0 : -8} stroke="#1e293b" strokeWidth={3} />
          <rect x={-8} y={closed ? -6 : -14} width={16} height={6} rx={2} fill="#ef4444" />
          <text x={0} y={16} textAnchor="middle" fontSize={9} fill={closed ? '#10b981' : '#f59e0b'} fontWeight={700}>
            {closed ? 'Đóng' : 'Nhả'}
          </text>
          <Label text={comp.label} y={-24} />
          <SelectionBox w={70} h={40} />
        </>;
      })()}

      {/* ── Photoresistor (LDR) ── */}
      {comp.type === 'photoresistor' && (() => {
        return <>
          <line x1={-36} y1={0} x2={-20} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={20} y1={0} x2={36} y2={0} stroke="#475569" strokeWidth={2} />
          <circle r={18} fill="rgba(255,255,255,0.9)" stroke="#d97706" strokeWidth={2} />
          <path d="M -10 6 L -5 -6 L 0 6 L 5 -6 L 10 6" fill="none" stroke="#d97706" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -16 -16 L -6 -8 M -8 -18 L 0 -10" fill="none" stroke="#f59e0b" strokeWidth={1.5} />
          <polygon points="-6,-8 -10,-10 -6,-12" fill="#f59e0b" />
          <polygon points="0,-10 -4,-12 0,-14" fill="#f59e0b" />
          <text x={0} y={30} textAnchor="middle" fontSize={9} fill="#475569">{comp.params.lightLevel}% sáng</text>
          <Label text={comp.label} y={-28} />
          <SelectionBox w={80} h={60} />
        </>;
      })()}

      {/* ── Thermistor (NTC) ── */}
      {comp.type === 'thermistor' && (() => {
        return <>
          <line x1={-36} y1={0} x2={-20} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={20} y1={0} x2={36} y2={0} stroke="#475569" strokeWidth={2} />
          <rect x={-18} y={-8} width={36} height={16} rx={2} fill="#f1f5f9" stroke="#059669" strokeWidth={2} />
          <line x1={-24} y1={12} x2={10} y2={12} stroke="#059669" strokeWidth={1.5} />
          <line x1={10} y1={12} x2={16} y2={6} stroke="#059669" strokeWidth={1.5} />
          <text x={0} y={24} textAnchor="middle" fontSize={9} fill="#059669" fontWeight={700}>-t°</text>
          <text x={0} y={36} textAnchor="middle" fontSize={9} fill="#475569">{comp.params.temperature}°C</text>
          <Label text={comp.label} y={-18} />
          <SelectionBox w={80} h={60} />
        </>;
      })()}

      {/* ── Diode ── */}
      {comp.type === 'diode' && (() => {
        return <>
          {/* Pins to device */}
          <line x1={-36} y1={0} x2={-15} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={15} y1={0} x2={36} y2={0} stroke="#475569" strokeWidth={2} />
          
          {/* Diode symbol */}
          <polygon points="-15,-12 -15,12 10,0" fill="#cbd5e1" stroke={sel ? '#0ea5e9' : '#334155'} strokeWidth={2} strokeLinejoin="round" />
          <line x1={10} y1={-12} x2={10} y2={12} stroke={sel ? '#0ea5e9' : '#334155'} strokeWidth={3} strokeLinecap="round" />
          <line x1={10} y1={0} x2={15} y2={0} stroke="#475569" strokeWidth={2} />

          <text x={0} y={24} textAnchor="middle" fontSize={9} fill="#64748b">{comp.params.forwardV}V</text>
          <Label text={comp.label} y={-24} />
          <SelectionBox w={80} h={40} />
        </>;
      })()}

      {/* ── Heater (Dây mayso) ── */}
      {comp.type === 'heater' && (() => {
        const heat = active ? Math.min(1, (comp.power ?? 0) / 50) : 0;
        return <>
          <line x1={-36} y1={0} x2={-24} y2={0} stroke="#475569" strokeWidth={2} />
          <line x1={24} y1={0} x2={36} y2={0} stroke="#475569" strokeWidth={2} />
          <path d="M -24 0 Q -18 -12 -12 0 T 0 0 T 12 0 T 24 0" fill="none" stroke={heat > 0.1 ? `rgba(239,68,68,${heat})` : '#64748b'} strokeWidth={3} strokeLinecap="round"
             style={{ filter: heat > 0.1 ? `drop-shadow(0 0 ${heat*10}px rgba(239,68,68,0.8))` : 'none' }} />
          {heat > 0.3 && <path d="M -8 -16 Q -4 -24 0 -16 T 8 -16" fill="none" stroke="rgba(252,165,165,0.7)" strokeWidth={2} strokeDasharray="4 4"
             style={{ animation: 'rise 1s linear infinite' }} />}
          <style>{`@keyframes rise{from{transform:translateY(0) opacity(1)}to{transform:translateY(-10px) opacity(0)}}`}</style>
          <text x={0} y={20} textAnchor="middle" fontSize={9} fill="#475569">{comp.params.resistance}Ω</text>
          <Label text={comp.label} y={-26} />
          <SelectionBox w={80} h={50} />
        </>;
      })()}

    </svg>
  );
};

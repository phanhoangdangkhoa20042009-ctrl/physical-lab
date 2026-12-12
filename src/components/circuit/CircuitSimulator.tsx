import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Play, Pause, Save, Plus, Settings, HelpCircle, Search, ChevronDown, ChevronRight, Trash2, RotateCw, ZoomIn, ZoomOut, Maximize2, ChevronUp } from 'lucide-react';
import { DEVICE_CATALOG, GROUPS, PlacedComponent, CanvasWire, DeviceType, getResistance, isSource } from './types';
import { DeviceShape } from './DeviceShape';
import { PropertiesPanel } from './PropertiesPanel';

import { solveCircuit } from './physics';

let _uid = 1;
const uid = () => `c${_uid++}`;
const wid = () => `w${_uid++}`;

function getPinAbs(c: PlacedComponent, px: number, py: number) {
  const rad = c.rotation * Math.PI / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: c.x + px * cos - py * sin,
    y: c.y + px * sin + py * cos
  };
}

// ── Sidebar item ──────────────────────────────────────────────────────────────
const SidebarCard: React.FC<{ type: DeviceType; icon: string; label: string; hint: string; onDragStart: () => void }> = ({ icon, label, hint, onDragStart }) => {
  const [hover, setHover] = useState(false);
  return (
    <div draggable
      onDragStart={onDragStart}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={hint}
      style={{
        display:'flex', flexDirection:'column', alignItems:'center', gap:4, padding:'8px 4px',
        borderRadius:10, cursor:'grab', userSelect:'none',
        background: hover ? '#f0fdff' : '#f8fafc',
        border: hover ? '1px solid #06b6d4' : '1px solid #e2e8f0',
        transform: hover ? 'translateY(-2px)' : 'none',
        boxShadow: hover ? '0 6px 16px rgba(6,182,212,0.18)' : '0 1px 3px rgba(0,0,0,0.07)',
        transition: 'all 0.14s ease',
      }}>
      <span style={{ fontSize:22, lineHeight:1 }}>{icon}</span>
      <span style={{ fontSize:10, fontWeight:700, color:'#475569', textAlign:'center', lineHeight:1.2 }}>{label}</span>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const CircuitSimulator: React.FC = () => {
  const [components, setComponents] = useState<PlacedComponent[]>(() => {
    try { const s = localStorage.getItem('pl_components'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [wires, setWires] = useState<CanvasWire[]>(() => {
    try { const s = localStorage.getItem('pl_wires'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(true);
  const [zoom, setZoom] = useState(() => {
    try { const s = localStorage.getItem('pl_zoom'); return s ? JSON.parse(s) : 100; } catch { return 100; }
  });
  const [search, setSearch] = useState('');
  const [openGroups, setOpenGroups] = useState(new Set(['power','basic','measure']));
  const [bottomTab, setBottomTab] = useState<'data'|'chart'|'events'>('data');
  const [bottomOpen, setBottomOpen] = useState(true);
  const [projectName, setProjectName] = useState('Mạch điện tự do');
  const [telemetryHistory, setTelemetryHistory] = useState<Record<string, Array<{t: number, v: number, i: number, p: number}>>>({});
  const dragTypeRef = useRef<DeviceType | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const latestComps = useRef(components);
  const latestWires = useRef(wires);
  const heatMap = useRef<Record<string, number>>({});
  const physicsState = useRef<PlacedComponent[]>(components);
  
  const [simulated, setSimulated] = useState<PlacedComponent[]>(components);
  const [simulatedWires, setSimulatedWires] = useState<CanvasWire[]>(wires);

  useEffect(() => {
    latestComps.current = components;
    latestWires.current = wires;
    // Đồng bộ physicsState với components mới (thêm/xoá vật) nhưng giữ lại current/voltage cũ nếu có
    physicsState.current = components.map(c => {
      const existing = physicsState.current.find(p => p.id === c.id);
      return existing ? { ...c, current: existing.current, voltage: existing.voltage, power: existing.power } : c;
    });
  }, [components, wires]);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('pl_components', JSON.stringify(components));
    localStorage.setItem('pl_wires', JSON.stringify(wires));
    localStorage.setItem('pl_zoom', JSON.stringify(zoom));
  }, [components, wires, zoom]);

  // Main Physics & Thermal Engine (Phase 2 & 3)
  useEffect(() => {
    if (!isRunning) {
      setSimulated(latestComps.current);
      return;
    }
    
    let lastTime = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      const dtMs = now - lastTime;
      lastTime = now;
      const safeDt = Math.min(dtMs / 1000, 0.1); // Giới hạn dt <= 0.1s

      const currentSim = solveCircuit(latestComps.current, latestWires.current, safeDt, physicsState.current);
      physicsState.current = currentSim.components;
      setSimulated(currentSim.components);
      setSimulatedWires(currentSim.wires);

      let compsNeedsUpdate = false;
      let wiresNeedsUpdate = false;
      const updatedComps = latestComps.current.map(c => {
        if (c.params.broken || c.params.blown) return c; // Already broken
        
        const simData = currentSim.components.find(s => s.id === c.id);
        if (!simData) return c;

        let overload = false;
        if (c.type === 'fuse') {
          if (Math.abs(simData.current ?? 0) > Number(c.params.rating ?? 1)) overload = true;
        } else if (c.type === 'bulb') {
          if ((simData.power ?? 0) > Number(c.params.nominalW ?? 10) * 1.5) overload = true;
        } else if (c.type === 'led') {
          if (Math.abs(simData.current ?? 0) > Number(c.params.maxI ?? 0.02) * 1.5) overload = true;
        } else if (c.type === 'resistor') {
          if ((simData.power ?? 0) > Number(c.params.maxW ?? 0.25) * 2) overload = true;
        } else if (c.type === 'motor') {
          if ((simData.power ?? 0) > 50) overload = true;
        }

        if (overload) {
          heatMap.current[c.id] = (heatMap.current[c.id] || 0) + safeDt;
          if (heatMap.current[c.id] > 1.5) { // 1.5 seconds of overload
            compsNeedsUpdate = true;
            return { ...c, params: { ...c.params, broken: true, blown: true } };
          }
        } else {
          if (heatMap.current[c.id] > 0) heatMap.current[c.id] -= safeDt;
        }
        
        return c;
      });

      const updatedWires = latestWires.current.map(w => {
        if (w.blown) return w;
        const simW = currentSim.wires.find(s => s.id === w.id);
        if (simW && Math.abs(simW.current ?? 0) > 15) { // 15A Wire Rating
          heatMap.current[w.id] = (heatMap.current[w.id] || 0) + safeDt;
          if (heatMap.current[w.id] > 1.0) { // Wire melts faster (1.0s)
            wiresNeedsUpdate = true;
            return { ...w, blown: true };
          }
        } else {
          if (heatMap.current[w.id] > 0) heatMap.current[w.id] -= safeDt;
        }
        return w;
      });

      if (compsNeedsUpdate) setComponents(updatedComps);
      if (wiresNeedsUpdate) setWires(updatedWires);

      // Record Telemetry
      setTelemetryHistory(prev => {
        const next = { ...prev };
        currentSim.components.forEach(c => {
          if (!next[c.id]) next[c.id] = [];
          next[c.id].push({ t: now / 1000, v: c.voltage || 0, i: c.current || 0, p: c.power || 0 });
          if (next[c.id].length > 50) next[c.id].shift(); // Keep last 50 samples
        });
        return next;
      });
    }, 50); // 20 FPS

    return () => clearInterval(interval);
  }, [isRunning]);

  const selectedComp = simulated.find(c => c.id === selectedId) ?? null;
  const selectedWire = wires.find(w => w.id === selectedId) ?? null;

  const updateParam = useCallback((id: string, key: string, value: number | boolean | string) => {
    setComponents(cs => cs.map(c => c.id === id ? { ...c, params: { ...c.params, [key]: value } } : c));
  }, []);

  const deleteSelected = useCallback(() => {
    setComponents(cs => cs.filter(c => c.id !== selectedId));
    setWires(ws => ws.filter(w => w.id !== selectedId && w.fromComp !== selectedId && w.toComp !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  const rotateSelected = useCallback(() => {
    setComponents(cs => cs.map(c => c.id === selectedId ? { ...c, rotation: (c.rotation + 90) % 360 } : c));
  }, [selectedId]);

  const duplicateSelected = useCallback(() => {
    const src = components.find(c => c.id === selectedId);
    if (!src) return;
    const newC: PlacedComponent = { ...src, id: uid(), x: src.x + 40, y: src.y + 40, label: src.label + ' (copy)' };
    setComponents(cs => [...cs, newC]);
    setSelectedId(newC.id);
  }, [selectedId, components]);

  // Phím tắt bàn phím
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Không chặn sự kiện nếu đang gõ chữ trong input (đổi tên, tìm kiếm)
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelected();
      } else if (e.key === 'd' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        duplicateSelected();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteSelected, duplicateSelected]);

  // drag from sidebar → drop on canvas
  const handleCanvasDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const type = dragTypeRef.current;
    if (!type) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const scale = zoom / 100;
    const x = Math.round((e.clientX - rect.left) / scale / 20) * 20;
    const y = Math.round((e.clientY - rect.top)  / scale / 20) * 20;
    const meta = DEVICE_CATALOG.find(d => d.type === type)!;
    const newC: PlacedComponent = { id: uid(), type, x, y, rotation: 0, label: meta.label, params: { ...meta.defaultParams } };
    setComponents(cs => [...cs, newC]);
    setSelectedId(newC.id);
    dragTypeRef.current = null;
  }, [zoom]);

  const dragCompRef = useRef<{ id: string; ox: number; oy: number; mx: number; my: number } | null>(null);
  const handleCompMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedId(id);
    const comp = components.find(c => c.id === id)!;
    dragCompRef.current = { id, ox: comp.x, oy: comp.y, mx: e.clientX, my: e.clientY };
  };

  // wire drawing state
  const [drawingWire, setDrawingWire] = useState<{ fromComp: string; fromPin: number; x1: number; y1: number; x2: number; y2: number } | null>(null);

  const handlePinMouseDown = (e: React.MouseEvent, compId: string, pinIdx: number) => {
    e.stopPropagation();
    const comp = components.find(c => c.id === compId)!;
    const meta = DEVICE_CATALOG.find(d => d.type === comp.type)!;
    const abs = getPinAbs(comp, meta.pins[pinIdx].x, meta.pins[pinIdx].y);
    setDrawingWire({ fromComp: compId, fromPin: pinIdx, x1: abs.x, y1: abs.y, x2: abs.x, y2: abs.y });
  };

  const handlePinMouseUp = (e: React.MouseEvent, compId: string, pinIdx: number) => {
    e.stopPropagation();
    if (drawingWire && (drawingWire.fromComp !== compId || drawingWire.fromPin !== pinIdx)) {
      setWires(ws => [...ws, {
        id: wid(),
        fromComp: drawingWire.fromComp, fromPin: drawingWire.fromPin,
        toComp: compId, toPin: pinIdx
      }]);
    }
    setDrawingWire(null);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    const scale = zoom / 100;
    const rect = canvasRef.current!.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / scale;
    const my = (e.clientY - rect.top) / scale;

    if (dragCompRef.current) {
      const dx = (e.clientX - dragCompRef.current.mx) / scale;
      const dy = (e.clientY - dragCompRef.current.my) / scale;
      const nx = Math.round((dragCompRef.current.ox + dx) / 20) * 20;
      const ny = Math.round((dragCompRef.current.oy + dy) / 20) * 20;
      setComponents(cs => cs.map(c => c.id === dragCompRef.current!.id ? { ...c, x: nx, y: ny } : c));
    } else if (drawingWire) {
      // Snap to nearest pin if within 25px
      let snapped = false;
      for (const c of components) {
        const meta = DEVICE_CATALOG.find(d => d.type === c.type);
        if (!meta) continue;
        for (let i = 0; i < meta.pins.length; i++) {
          const abs = getPinAbs(c, meta.pins[i].x, meta.pins[i].y);
          const dist = Math.hypot(abs.x - mx, abs.y - my);
          if (dist < 25 && (c.id !== drawingWire.fromComp || i !== drawingWire.fromPin)) {
            setDrawingWire(w => w ? { ...w, x2: abs.x, y2: abs.y } : null);
            snapped = true;
            break;
          }
        }
        if (snapped) break;
      }
      if (!snapped) {
        setDrawingWire(w => w ? { ...w, x2: mx, y2: my } : null);
      }
    }
  };
  const handleCanvasMouseUp = () => { 
    dragCompRef.current = null; 
    setDrawingWire(null);
  };

  const filteredCatalog = DEVICE_CATALOG.filter(d =>
    d.label.toLowerCase().includes(search.toLowerCase()) ||
    d.hint.toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = useCallback(() => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ components, wires, zoom }));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `${projectName || 'circuit'}.lab`);
    dlAnchorElem.click();
  }, [components, wires, zoom, projectName]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const { components: savedC, wires: savedW, zoom: savedZ } = JSON.parse(ev.target?.result as string);
        if (savedC) setComponents(savedC);
        if (savedW) setWires(savedW);
        if (savedZ) setZoom(savedZ);
      } catch (err) {
        alert("File không hợp lệ!");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // reset
  }, []);

  const handleClear = useCallback(() => {
    if (confirm("Bạn có chắc chắn muốn tạo mới? Toàn bộ mạch hiện tại sẽ bị xóa.")) {
      setComponents([]);
      setWires([]);
      setSelectedId(null);
    }
  }, []);

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%', width:'100%', overflow:'hidden', background:'#f1f5f9', fontFamily:'Inter,sans-serif', color:'#1e293b' }}>

      {/* ── TOP NAV ── */}
      <div style={{ height:60, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 12px', background:'#fff', borderBottom:'1px solid #e2e8f0', zIndex:20, gap:8, flexShrink:0, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        {/* Logo + name */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:9, background:'linear-gradient(135deg,#06b6d4,#0ea5e9)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:12, fontWeight:900, boxShadow:'0 2px 8px rgba(6,182,212,0.4)' }}>PL</div>
          <input value={projectName} onChange={e => setProjectName(e.target.value)}
            style={{ fontSize:13, fontWeight:700, border:'none', outline:'none', background:'transparent', color:'#334155', width:160 }} />
        </div>
        {/* Toolbar */}
        <div style={{ display:'flex', alignItems:'center', gap:4 }}>
          <button onClick={handleClear} title="Tạo mới" style={{ width:32, height:32, border:'1px solid #e2e8f0', borderRadius:8, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b' }}>
            <Plus size={15}/>
          </button>
          <label title="Mở file (.lab)" style={{ width:32, height:32, border:'1px solid #e2e8f0', borderRadius:8, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b', margin: 0 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>📂</span>
            <input type="file" accept=".lab" style={{ display: 'none' }} onChange={handleImport} />
          </label>
          <button onClick={handleExport} title="Lưu về máy (.lab)" style={{ width:32, height:32, border:'1px solid #e2e8f0', borderRadius:8, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b' }}>
            <Save size={15}/>
          </button>
          
          <div style={{ width:1, height:24, background:'#e2e8f0', margin:'0 4px' }} />
          <button onClick={() => setIsRunning(r => !r)} title={isRunning ? 'Tạm dừng' : 'Chạy'}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'0 14px', height:34, borderRadius:9, border:'none', cursor:'pointer', fontWeight:700, fontSize:13,
              background: isRunning ? '#10b981' : '#475569', color:'#fff',
              boxShadow: isRunning ? '0 0 14px rgba(16,185,129,0.45)' : 'none' }}>
            {isRunning ? <><Pause size={13}/>Đang chạy</> : <><Play size={13}/>Chạy</>}
          </button>
        </div>
        {/* Right */}
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div style={{ display:'flex', background:'#f1f5f9', borderRadius:8, padding:3, gap:2 }}>
            {(['Học tập','Tự do'] as const).map(m => (
              <button key={m} style={{ padding:'3px 10px', borderRadius:6, border:'none', cursor:'pointer', fontSize:11, fontWeight:700, background: m === 'Tự do' ? '#fff' : 'transparent', color: m === 'Tự do' ? '#1e293b' : '#94a3b8', boxShadow: m === 'Tự do' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>{m}</button>
            ))}
          </div>
          <button title="Cài đặt" style={{ width:32, height:32, border:'1px solid #e2e8f0', borderRadius:8, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b' }}><Settings size={15}/></button>
          <button title="Trợ giúp" style={{ width:32, height:32, border:'1px solid #e2e8f0', borderRadius:8, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b' }}><HelpCircle size={15}/></button>
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>

        {/* ── SIDEBAR ── */}
        <div style={{ width:240, flexShrink:0, background:'#fff', borderRight:'1px solid #e2e8f0', display:'flex', flexDirection:'column', overflow:'hidden', zIndex:10 }}>
          <div style={{ padding:'10px 10px 6px' }}>
            <div style={{ position:'relative' }}>
              <Search size={13} style={{ position:'absolute', left:8, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm thiết bị…"
                style={{ width:'100%', paddingLeft:28, paddingRight:8, paddingTop:7, paddingBottom:7, fontSize:12, border:'1px solid #e2e8f0', borderRadius:8, outline:'none', boxSizing:'border-box' }} />
            </div>
          </div>
          <div style={{ flex:1, overflowY:'auto' }}>
            {GROUPS.map(g => {
              const items = filteredCatalog.filter(d => d.group === g.id);
              if (!items.length) return null;
              const open = openGroups.has(g.id);
              return (
                <div key={g.id}>
                  <button onClick={() => setOpenGroups(s => { const n = new Set(s); n.has(g.id) ? n.delete(g.id) : n.add(g.id); return n; })}
                    style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 12px', fontSize:10, fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, border:'none', background:'transparent', cursor:'pointer', borderTop:'1px solid #f1f5f9' }}>
                    {g.label} {open ? <ChevronDown size={11}/> : <ChevronRight size={11}/>}
                  </button>
                  {open && (
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:6, padding:'0 8px 8px' }}>
                      {items.map(d => (
                        <SidebarCard key={d.type} type={d.type} icon={d.icon} label={d.label} hint={d.hint}
                          onDragStart={() => { dragTypeRef.current = d.type; }} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── CANVAS + BOTTOM ── */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', position:'relative' }}>

          {/* CANVAS */}
          <div ref={canvasRef} style={{ flex:1, position:'relative', overflow:'hidden', background:'#FAFAF9', cursor:'default' }}
            onDrop={handleCanvasDrop} onDragOver={e => e.preventDefault()}
            onMouseMove={handleCanvasMouseMove} onMouseUp={handleCanvasMouseUp}
            onClick={e => { if (e.target === e.currentTarget) setSelectedId(null); }}>

            {/* dot grid */}
            <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize:'20px 20px', opacity:0.65, pointerEvents:'none' }} />

            {/* running banner */}
            {isRunning && (
              <div style={{ position:'absolute', top:12, left:'50%', transform:'translateX(-50%)', display:'flex', alignItems:'center', gap:6, padding:'5px 14px', background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:999, fontSize:11, fontWeight:700, color:'#15803d', zIndex:5 }}>
                <span style={{ width:7, height:7, background:'#10b981', borderRadius:'50%', animation:'pulse 1.5s infinite' }} />
                Mô phỏng đang chạy
              </div>
            )}

            {/* SVG wires */}
            <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', overflow:'visible', pointerEvents:'none', zIndex: 1 }}>
              <defs>
                <style>{`@keyframes flow{from{stroke-dashoffset:216}to{stroke-dashoffset:0}}`}</style>
              </defs>
              {wires.map(w => {
                const c1 = components.find(c => c.id === w.fromComp);
                const c2 = components.find(c => c.id === w.toComp);
                if (!c1 || !c2) return null;
                const m1 = DEVICE_CATALOG.find(d => d.type === c1.type);
                const m2 = DEVICE_CATALOG.find(d => d.type === c2.type);
                if (!m1 || !m2) return null;
                
                const p1 = getPinAbs(c1, m1.pins[w.fromPin].x, m1.pins[w.fromPin].y);
                const p2 = getPinAbs(c2, m2.pins[w.toPin].x, m2.pins[w.toPin].y);
                
                // Determine if current flows using simulated wires
                const simW = simulatedWires.find(s => s.id === w.id);
                const i = Math.abs(simW?.current ?? 0);
                const isOverloaded = isRunning && i > 15 && !w.blown;
                const hasCurrent = isRunning && i > 0.0001 && !w.blown;
                
                // Simple Manhattan-ish path or direct line
                const d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
                const isSelected = selectedId === w.id;

                if (w.blown) {
                  return (
                    <g key={w.id} style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                      onClick={(e) => { e.stopPropagation(); setSelectedId(w.id); }}>
                      <path d={d} fill="none" stroke="transparent" strokeWidth={15} />
                      <path d={d} fill="none" stroke="#1e293b" strokeWidth={isSelected ? 5 : 4} strokeLinecap="round" strokeDasharray="4 8" />
                      {/* Broken mark in middle */}
                      <circle cx={(p1.x + p2.x)/2} cy={(p1.y + p2.y)/2} r={4} fill="#0f172a" />
                      <text x={(p1.x + p2.x)/2} y={(p1.y + p2.y)/2 - 8} fill="#ef4444" fontSize="10" fontWeight="bold" textAnchor="middle">ĐỨT</text>
                    </g>
                  );
                }

                return (
                  <g key={w.id} style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); setSelectedId(w.id); }}>
                    {/* Hit box */}
                    <path d={d} fill="none" stroke="transparent" strokeWidth={15} />
                    {/* Shadow */}
                    <path d={d} fill="none" stroke={isOverloaded ? "rgba(239,68,68,0.5)" : "rgba(0,0,0,0.10)"} strokeWidth={isSelected ? 8 : 6} strokeLinecap="round" transform="translate(0, 2)" style={isOverloaded ? {filter: 'drop-shadow(0 0 10px #ef4444)'} : {}} />
                    {/* Wire Base */}
                    <path d={d} fill="none" stroke={isOverloaded ? "#ef4444" : (isSelected ? "#0ea5e9" : "#334155")} strokeWidth={isSelected ? 5 : 4} strokeLinecap="round" />
                    {/* Highlight */}
                    <path d={d} fill="none" stroke={isOverloaded ? "#fca5a5" : (isSelected ? "#bae6fd" : "#64748b")} strokeWidth={1.5} strokeLinecap="round" />
                    {/* Current Flow Animation */}
                    {hasCurrent && <path d={d} fill="none" stroke={isOverloaded ? "#fff" : "#06b6d4"} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="8 20" style={{ animation: isOverloaded ? 'flow 0.2s linear infinite' : 'flow 1s linear infinite' }} pointerEvents="none" />}
                  </g>
                );
              })}
              
              {drawingWire && (
                <path d={`M ${drawingWire.x1} ${drawingWire.y1} L ${drawingWire.x2} ${drawingWire.y2}`} 
                  fill="none" stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" strokeDasharray="6 6" />
              )}
            </svg>

            {/* Components */}
            {simulated.map(comp => {
              const meta = DEVICE_CATALOG.find(d => d.type === comp.type);
              return (
                <div key={comp.id}
                  onMouseDown={e => handleCompMouseDown(e, comp.id)}
                  style={{ position:'absolute', left: comp.x - 60, top: comp.y - 55, width:120, height:110,
                    transform:`rotate(${comp.rotation}deg)`, cursor:'grab', zIndex: selectedId === comp.id ? 10 : 5 }}>
                  <DeviceShape comp={comp} isRunning={isRunning} selected={selectedId === comp.id} />
                  
                  {/* Terminals */}
                  {meta?.pins.map((pin, idx) => (
                    <div key={idx}
                      onMouseDown={(e) => handlePinMouseDown(e, comp.id, idx)}
                      onMouseUp={(e) => handlePinMouseUp(e, comp.id, idx)}
                      title={`Chân ${idx+1}`}
                      style={{
                        position: 'absolute',
                        left: 60 + pin.x - 16,
                        top: 55 + pin.y - 16,
                        width: 32, height: 32,
                        borderRadius: '50%',
                        background: 'transparent',
                        cursor: 'crosshair',
                        zIndex: 20,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                      <div style={{
                        width: 12, height: 12,
                        borderRadius: '50%',
                        background: '#fff',
                        border: '2px solid #06b6d4',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                        transition: 'transform 0.1s ease',
                        transform: (drawingWire && drawingWire.fromComp === comp.id && drawingWire.fromPin === idx) ? 'scale(1.3)' : 'scale(1)'
                      }} />
                    </div>
                  ))}
                </div>
              );
            })}

            {/* Selected toolbar */}
            {selectedComp && (
              <div style={{ position:'absolute', left: selectedComp.x - 60, top: selectedComp.y - 80, display:'flex', gap:4, zIndex:20 }}>
                {[
                  { icon:<RotateCw size={12}/>, tip:'Xoay', action: rotateSelected },
                  { icon:<span style={{fontSize:11}}>⧉</span>, tip:'Nhân bản', action: duplicateSelected },
                  { icon:<Trash2 size={12}/>, tip:'Xóa', action: deleteSelected },
                ].map(({icon, tip, action}) => (
                  <button key={tip} onClick={action} title={tip}
                    style={{ width:26, height:26, borderRadius:6, border:'1px solid #e2e8f0', background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 2px 6px rgba(0,0,0,0.1)', color:'#475569' }}>
                    {icon}
                  </button>
                ))}
              </div>
            )}

            {/* Zoom */}
            <div style={{ position:'absolute', bottom:16, right:12, display:'flex', flexDirection:'column', gap:4, zIndex:10 }}>
              {[{icon:<ZoomIn size={13}/>, act:()=>setZoom(z=>Math.min(200,z+10))},{icon:<ZoomOut size={13}/>, act:()=>setZoom(z=>Math.max(40,z-10))},{icon:<Maximize2 size={13}/>, act:()=>setZoom(100)}].map(({icon, act},i) => (
                <button key={i} onClick={act} style={{ width:34, height:34, border:'1px solid #e2e8f0', borderRadius:10, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#475569', boxShadow:'0 2px 6px rgba(0,0,0,0.08)' }}>{icon}</button>
              ))}
              <div style={{ width:34, height:26, background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'#64748b' }}>{zoom}%</div>
            </div>

            {/* Mini-map */}
            <div style={{ position:'absolute', bottom:16, left:12, width:100, height:70, background:'rgba(255,255,255,0.92)', border:'1px solid #e2e8f0', borderRadius:10, overflow:'hidden', zIndex:10, boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
              <svg width="100%" height="100%" viewBox="0 0 800 600" style={{opacity:0.5}}>
                {simulated.map(c => (
                  <circle key={c.id} cx={c.x} cy={c.y} r={12} fill={selectedId===c.id?'#06b6d4':'#94a3b8'} />
                ))}
              </svg>
            </div>
          </div>

          {/* ── BOTTOM PANEL ── */}
          <div style={{ background:'#fff', borderTop:'1px solid #e2e8f0', flexShrink:0, height: bottomOpen ? 156 : 40, transition:'height 0.2s ease', boxShadow:'0 -4px 6px rgba(0,0,0,0.04)' }}>
            <div style={{ height:40, display:'flex', alignItems:'center', borderBottom: bottomOpen ? '1px solid #f1f5f9' : 'none' }}>
              {(['data','chart','events'] as const).map(t => (
                <button key={t} onClick={() => { setBottomTab(t); setBottomOpen(true); }}
                  style={{ padding:'0 16px', height:40, fontSize:12, fontWeight:700, border:'none', background:'transparent', cursor:'pointer',
                    color: bottomTab===t ? '#06b6d4' : '#94a3b8', borderBottom: bottomTab===t ? '2px solid #06b6d4' : '2px solid transparent' }}>
                  {t==='data'?'Dữ liệu':t==='chart'?'Đồ thị':'Hiện tượng'}
                </button>
              ))}
              <div style={{ flex:1 }} />
              <button onClick={() => setBottomOpen(o => !o)} style={{ padding:'0 12px', height:40, border:'none', background:'transparent', cursor:'pointer', color:'#94a3b8' }}>
                {bottomOpen ? <ChevronDown size={14}/> : <ChevronUp size={14}/>}
              </button>
            </div>
            {bottomOpen && (
              <div style={{ height:116, overflowY:'auto' }}>
                {bottomTab === 'data' && (
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
                    <thead><tr style={{ background:'#f8fafc' }}>
                      {['Thiết bị','V (V)','I (A)','R (Ω)','P (W)','Trạng thái'].map(h => (
                        <th key={h} style={{ padding:'4px 10px', textAlign:'left', fontWeight:700, color:'#64748b', borderBottom:'1px solid #f1f5f9' }}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {simulated.map(c => (
                        <tr key={c.id} style={{ borderBottom:'1px solid #f8fafc', cursor:'pointer', background: selectedId===c.id?'#f0fdff':'transparent' }}
                          onClick={() => setSelectedId(c.id)}>
                          <td style={{ padding:'4px 10px', fontWeight:600 }}>{c.label}</td>
                          <td style={{ padding:'4px 10px', fontFamily:'monospace', color:'#0891b2' }}>{(c.voltage??0).toFixed(2)}</td>
                          <td style={{ padding:'4px 10px', fontFamily:'monospace', color:'#059669' }}>{(c.current??0).toFixed(3)}</td>
                          <td style={{ padding:'4px 10px', fontFamily:'monospace', color:'#7c3aed' }}>{isSource(c.type)?'—':getResistance(c)===Infinity?'∞':getResistance(c).toFixed(1)}</td>
                          <td style={{ padding:'4px 10px', fontFamily:'monospace', color:'#d97706' }}>{(c.power??0).toFixed(2)}</td>
                          <td style={{ padding:'4px 10px' }}>
                            <span style={{ padding:'2px 8px', borderRadius:999, fontSize:10, fontWeight:700,
                              background: isRunning&&(c.current??0)>0 ? '#dcfce7' : '#f1f5f9',
                              color: isRunning&&(c.current??0)>0 ? '#15803d' : '#64748b' }}>
                              {isRunning&&(c.current??0)>0 ? 'Hoạt động' : 'Chờ'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {bottomTab === 'chart' && (
                  <div style={{ padding: '8px 16px', display: 'flex', gap: '20px', height: '100%' }}>
                    {selectedComp ? (
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>
                          Đồ thị dòng điện (I) theo thời gian - {selectedComp.label}
                        </div>
                        <div style={{ flex: 1, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', position: 'relative' }}>
                          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                            {/* Grid lines */}
                            <line x1="0" y1="50" x2="100" y2="50" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2 2" />
                            {telemetryHistory[selectedComp.id] && telemetryHistory[selectedComp.id].length > 1 && (
                              <polyline
                                points={telemetryHistory[selectedComp.id].map((d, i, arr) => {
                                  const x = (i / (arr.length - 1)) * 100;
                                  // Scale current (e.g. max 5A to 100px height) -> 50 is center (0A)
                                  const maxScale = 5;
                                  const y = 50 - (Math.max(Math.min(d.i, maxScale), -maxScale) / maxScale) * 40;
                                  return `${x},${y}`;
                                }).join(' ')}
                                fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                              />
                            )}
                          </svg>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', color: '#94a3b8', fontSize: 12 }}>
                        Chọn một linh kiện trên bảng mạch để xem đồ thị.
                      </div>
                    )}
                  </div>
                )}
                {bottomTab === 'events' && (
                  <div style={{ padding:'8px 12px', fontSize:12, color:'#475569', lineHeight:1.8 }}>
                    {isRunning ? '✅ Mạch đang hoạt động bình thường. Dòng điện chạy qua các linh kiện.' : '⏸ Mô phỏng đã tạm dừng.'}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <PropertiesPanel
          comp={selectedComp}
          isRunning={isRunning}
          onParamChange={updateParam}
          onToggleSwitch={(id) => {
            setComponents(cs => cs.map(c => c.id === id ? { ...c, params: { ...c.params, closed: !c.params.closed } } : c));
          }}
        />
      </div>
    </div>
  );
};

export default CircuitSimulator;

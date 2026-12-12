import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
    Vector2, vecRot, vecAdd, vecScale, OpticalElement, ElementType
} from '@/src/core/lib/OpticalEngine';
import { useOpticsPhysics } from '@/src/core/hooks/useOpticsPhysics';
import {
    Zap, Sun, Circle, Minus, Triangle, Square, Maximize2, Slash,
    Trash2, RefreshCcw, RotateCw, ChevronRight, ChevronLeft, Settings, Aperture, Layers, ArrowUp
} from 'lucide-react';

// ─── Tool Palette Definition ───────────────────────────────────────────────────
const TOOL_DEFS = [
    { type: 'Laser',        icon: Zap,       label: 'Laser',     color: '#ef4444', shape: 'Rect', params: { width: 40, height: 20 } },
    { type: 'PointSource',  icon: Sun,       label: 'Điểm Sáng', color: '#fde68a', shape: 'Rect', params: { width: 18, height: 18 } },
    { type: 'ParallelBeam', icon: Layers,    label: 'Chùm SS',   color: '#60a5fa', shape: 'Rect', params: { width: 50, height: 80 } },
    { type: 'Lens',         icon: Circle,    label: 'Thấu Kính', color: 'rgba(147,197,253,0.3)', shape: 'Circle', params: { radius: 75, refractiveIndex: 1.5 } },
    { type: 'Prism',        icon: Triangle,  label: 'Lăng Kính', color: 'rgba(216,180,254,0.25)', shape: 'Rect', params: { width: 120, refractiveIndex: 1.5 } },
    { type: 'Mirror',       icon: Slash,     label: 'Gương Phẳng', color: '#94a3b8', shape: 'Line', params: { width: 100 } },
    { type: 'ConcaveMirror',icon: Aperture,  label: 'Gương Lõm',  color: '#94a3b8', shape: 'Arc',  params: { radius: 180, curvatureRadius: 200, startAngle: -0.7, endAngle: 0.7 } },
    { type: 'ConvexMirror', icon: Aperture,  label: 'Gương Lồi',  color: '#94a3b8', shape: 'Arc',  params: { radius: 180, curvatureRadius: 200, startAngle: -0.7, endAngle: 0.7 } },
    { type: 'Block',        icon: Square,    label: 'Khối Thuỷ Tinh', color: 'rgba(147,197,253,0.15)', shape: 'Rect', params: { width: 80, height: 60, refractiveIndex: 1.5 } },
    { type: 'Screen',       icon: Maximize2, label: 'Màn Chiếu',  color: '#f8fafc', shape: 'Line', params: { width: 130 } },
    { type: 'Slit',         icon: Minus,     label: 'Khe Hẹp',    color: '#cbd5e1', shape: 'Line', params: { width: 100, slitWidth: 20 } },
    { type: 'Arrow',        icon: ArrowUp,   label: 'Vật Sáng AB', color: '#fb7185', shape: 'Line', params: { height: 60 } },
] as const;

const PRESETS = [
    {
        label: 'Hội Tụ', elements: [
            { id: 'l1', type: 'Laser', shape: 'Rect', x: 80, y: 260, rotation: 0, params: { width: 40, height: 20 }, color: '#ef4444' },
            { id: 'l2', type: 'Laser', shape: 'Rect', x: 80, y: 310, rotation: 0, params: { width: 40, height: 20 }, color: '#ef4444' },
            { id: 'lens1', type: 'Lens', shape: 'Circle', x: 360, y: 285, rotation: 0, params: { radius: 75, refractiveIndex: 1.5 }, color: 'rgba(147,197,253,0.3)' },
            { id: 's1', type: 'Screen', shape: 'Line', x: 570, y: 285, rotation: Math.PI / 2, params: { width: 150 }, color: '#f8fafc' },
        ]
    },
    {
        label: 'Tán Sắc', elements: [
            { id: 'pb1', type: 'ParallelBeam', shape: 'Rect', x: 80, y: 270, rotation: 0, params: { width: 50, height: 80 }, color: '#ffffff' },
            { id: 'pr1', type: 'Prism', shape: 'Rect', x: 380, y: 275, rotation: 0.15, params: { width: 120, refractiveIndex: 1.5 }, color: 'rgba(216,180,254,0.25)' },
        ]
    },
    {
        label: 'Gương Cầu', elements: [
            { id: 'ps1', type: 'PointSource', shape: 'Rect', x: 200, y: 285, rotation: 0, params: { width: 18, height: 18 }, color: '#fde68a' },
            { id: 'cm1', type: 'ConcaveMirror', shape: 'Arc', x: 560, y: 285, rotation: Math.PI, params: { radius: 180, curvatureRadius: 200, startAngle: -0.7, endAngle: 0.7 }, color: '#94a3b8' },
        ]
    },
];

// ─── Wavelength → CSS color ────────────────────────────────────────────────────
const nmToCSS = (nm: number) => {
    if (nm < 420) return '#7b00d4';
    if (nm < 450) return '#a855f7';
    if (nm < 500) return '#3b82f6';
    if (nm < 530) return '#22c55e';
    if (nm < 590) return '#eab308';
    if (nm < 625) return '#f97316';
    return '#ef4444';
};

// ─── Main Component ────────────────────────────────────────────────────────────
const OpticsLab: React.FC = () => {
    const [elements, setElements] = useState<OpticalElement[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [rayCount, setRayCount] = useState(3);
    const [showNormals, setShowNormals] = useState(false);
    const [showDispersion, setShowDispersion] = useState(false);
    const [laserWavelength, setLaserWavelength] = useState(532);
    const [rotateMode, setRotateMode] = useState(false);
    const [propsPanelOpen, setPropsPanelOpen] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const animFrameRef = useRef<number>(0);
    const [dragInfo, setDragInfo] = useState<{
        target: 'element' | 'element-rotate';
        id: string;
        startX: number; startY: number;
        initX: number; initY: number;
        initRot?: number;
    } | null>(null);

    // ── Init with preset ──
    useEffect(() => {
        setElements(PRESETS[0].elements as OpticalElement[]);
    }, []);

    // ── Selection ──
    const selectedElement = useMemo(() => elements.find(e => e.id === selectedId) || null, [elements, selectedId]);

    const updateSelected = useCallback((patch: Partial<OpticalElement['params']>) => {
        setElements(prev => prev.map(e => e.id === selectedId ? { ...e, params: { ...e.params, ...patch } } : e));
    }, [selectedId]);

    // Keyboard listener for deleting selected elements
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                const active = document.activeElement;
                if (active && (active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA')) {
                    return;
                }
                if (selectedId) {
                    setElements(prev => prev.filter(el => el.id !== selectedId));
                    setSelectedId(null);
                    setPropsPanelOpen(false);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId]);

    // ── Add element ──
    const addItem = useCallback((toolDef: typeof TOOL_DEFS[number]) => {
        const canvas = canvasRef.current;
        const cx = canvas ? canvas.width / 2 : 400;
        const cy = canvas ? canvas.height / 2 : 300;
        const newEl: OpticalElement = {
            id: `el_${Date.now()}`,
            type: toolDef.type as ElementType,
            shape: toolDef.shape as OpticalElement['shape'],
            x: cx + (Math.random() - 0.5) * 80,
            y: cy + (Math.random() - 0.5) * 80,
            rotation: 0,
            params: { ...toolDef.params },
            color: toolDef.color,
        };
        setElements(prev => [...prev, newEl]);
        setSelectedId(newEl.id);
        setPropsPanelOpen(true);
    }, []);

    // ── Helpers ──
    const getVertices = useCallback((el: OpticalElement): Vector2[] => {
        const cx = el.x, cy = el.y;
        const w = el.params.width || 50;
        const rot = el.rotation;
        let points: Vector2[] = [];
        if (el.shape === 'Rect') {
            const h = el.params.height || 50;
            points = [{ x: -w/2, y: -h/2 }, { x: w/2, y: -h/2 }, { x: w/2, y: h/2 }, { x: -w/2, y: h/2 }];
        } else if (el.type === 'Prism') {
            const r = w / 2;
            points = [
                { x: r * Math.cos(-Math.PI / 2), y: r * Math.sin(-Math.PI / 2) },
                { x: r * Math.cos(Math.PI / 6), y: r * Math.sin(Math.PI / 6) },
                { x: r * Math.cos(5 * Math.PI / 6), y: r * Math.sin(5 * Math.PI / 6) },
            ];
        }
        return points.map(p => vecAdd(vecRot(p, rot), { x: cx, y: cy }));
    }, []);

    const hitTest = useCallback((mx: number, my: number): string | null => {
        for (let i = elements.length - 1; i >= 0; i--) {
            const el = elements[i];
            if (el.shape === 'Circle') {
                const r = el.params.radius || 50;
                if ((mx - el.x) ** 2 + (my - el.y) ** 2 < r * r) return el.id;
            } else if (el.shape === 'Line') {
                const isVertical = el.type === 'Slit' || el.type === 'Screen' || el.type === 'Arrow';
                const len = isVertical ? (el.params.height || el.params.width || 60) : (el.params.width || 100);
                const cos = Math.cos(-el.rotation);
                const sin = Math.sin(-el.rotation);
                const localX = (mx - el.x) * cos - (my - el.y) * sin;
                const localY = (mx - el.x) * sin + (my - el.y) * cos;
                if (isVertical) {
                    if (Math.abs(localX) < 15 && Math.abs(localY) <= len / 2 + 10) return el.id;
                } else {
                    if (Math.abs(localY) < 15 && Math.abs(localX) <= len / 2 + 10) return el.id;
                }
            } else if (el.shape === 'Arc') {
                const r = el.params.radius || 180;
                const start = el.params.startAngle ?? -0.7;
                const end = el.params.endAngle ?? 0.7;
                const cos = Math.cos(-el.rotation);
                const sin = Math.sin(-el.rotation);
                const localX = (mx - el.x) * cos - (my - el.y) * sin;
                const localY = (mx - el.x) * sin + (my - el.y) * cos;
                const dist = Math.sqrt(localX * localX + localY * localY);
                const angle = Math.atan2(localY, localX);
                if (Math.abs(dist - r) < 15 && angle >= start && angle <= end) return el.id;
            } else {
                const verts = getVertices(el);
                if (verts.length >= 3) {
                    // Simple AABB fallback
                    const xs = verts.map(v => v.x), ys = verts.map(v => v.y);
                    if (mx >= Math.min(...xs) - 5 && mx <= Math.max(...xs) + 5 &&
                        my >= Math.min(...ys) - 5 && my <= Math.max(...ys) + 5) return el.id;
                }
            }
        }
        return null;
    }, [elements, getVertices]);

    // ── Ray tracing ──
    const { segments: raySegments, events: rayEvents } = useOpticsPhysics(elements, rayCount, 12, showDispersion);

    // ── Canvas Rendering ──
    useEffect(() => {
        const cvs = canvasRef.current;
        if (!cvs) return;
        const ctx = cvs.getContext('2d', { alpha: false });
        if (!ctx) return;

        const drawFrame = () => {
            // Fix: use parent size with fallback
            const parent = cvs.parentElement;
            const W = (parent?.clientWidth) || 900;
            const H = (parent?.clientHeight) || 550;
            if (cvs.width !== W) cvs.width = W;
            if (cvs.height !== H) cvs.height = H;

            // Background
            ctx.fillStyle = '#04080f';
            ctx.fillRect(0, 0, W, H);

            // Fine grid
            ctx.strokeStyle = 'rgba(255,255,255,0.04)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = 0; x < W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
            for (let y = 0; y < H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
            ctx.stroke();

            // Draw ray segments
            raySegments.forEach(seg => {
                ctx.beginPath();
                ctx.moveTo(seg.p1.x, seg.p1.y);
                ctx.lineTo(seg.p2.x, seg.p2.y);
                ctx.strokeStyle = seg.color;
                ctx.lineWidth = seg.intensity * 2.5;
                ctx.shadowColor = seg.color;
                ctx.shadowBlur = 10;
                ctx.globalAlpha = 0.75 + seg.intensity * 0.25;
                ctx.stroke();
            });
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;

            // Draw normals
            if (showNormals) {
                ctx.strokeStyle = 'rgba(250,204,21,0.5)';
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                rayEvents.forEach(ev => {
                    ctx.beginPath();
                    ctx.moveTo(ev.p.x, ev.p.y);
                    ctx.lineTo(ev.p.x + ev.normal.x * 30, ev.p.y + ev.normal.y * 30);
                    ctx.stroke();
                });
                ctx.setLineDash([]);
            }

            // Draw optical elements
            elements.forEach(el => {
                ctx.save();
                ctx.translate(el.x, el.y);
                ctx.rotate(el.rotation);
                const isSelected = el.id === selectedId;
                ctx.strokeStyle = isSelected ? '#facc15' : 'rgba(255,255,255,0.2)';
                ctx.lineWidth = isSelected ? 2.5 : 1.5;

                if (el.shape === 'Rect') {
                    const w = el.params.width || 40, h = el.params.height || 20;
                    if (el.type === 'Block') {
                        const g = ctx.createLinearGradient(-w/2, -h/2, w/2, h/2);
                        g.addColorStop(0, 'rgba(255,255,255,0.5)');
                        g.addColorStop(0.4, 'rgba(147,197,253,0.08)');
                        g.addColorStop(1, 'rgba(147,197,253,0.45)');
                        ctx.fillStyle = g;
                        ctx.strokeStyle = 'rgba(147,197,253,0.9)';
                    } else if (el.type === 'Laser') {
                        ctx.fillStyle = el.color;
                        ctx.shadowColor = el.color;
                        ctx.shadowBlur = 16;
                    } else {
                        ctx.fillStyle = el.color || 'rgba(255,255,255,0.1)';
                    }
                    ctx.fillRect(-w/2, -h/2, w, h);
                    if (el.type !== 'Laser') ctx.strokeRect(-w/2, -h/2, w, h);
                    if (el.type === 'Laser') {
                        ctx.shadowBlur = 0;
                        ctx.fillStyle = '#991b1b'; ctx.fillRect(w/2, -h/4, 5, h/2);
                        ctx.fillStyle = '#ef4444';
                        ctx.beginPath(); ctx.arc(w/2 + 2, 0, 4, 0, Math.PI * 2); ctx.fill();
                    }
                } else if (el.shape === 'Circle') {
                    const r = el.params.radius || 50;
                    const g = ctx.createRadialGradient(-r/3, -r/3, r/10, 0, 0, r);
                    g.addColorStop(0, 'rgba(255,255,255,0.9)');
                    g.addColorStop(0.15, 'rgba(255,255,255,0.2)');
                    g.addColorStop(0.6, 'rgba(147,197,253,0.06)');
                    g.addColorStop(1, 'rgba(56,189,248,0.5)');
                    ctx.fillStyle = g;
                    ctx.strokeStyle = isSelected ? '#facc15' : 'rgba(186,230,253,0.9)';
                    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.shadowColor = 'rgba(56,189,248,0.3)'; ctx.shadowBlur = 12;
                    ctx.stroke();
                    ctx.shadowBlur = 0;
                } else if (el.shape === 'Line') {
                    const hw = (el.params.width || 100) / 2;
                    if (el.type === 'Slit') {
                        const sw = (el.params.slitWidth || 20) / 2;
                        ctx.lineWidth = 3;
                        ctx.beginPath(); ctx.moveTo(0, -hw); ctx.lineTo(0, -sw); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(0, sw); ctx.lineTo(0, hw); ctx.stroke();
                    } else if (el.type === 'Screen') {
                        ctx.lineWidth = 4; ctx.strokeStyle = isSelected ? '#facc15' : '#f8fafc';
                        ctx.beginPath(); ctx.moveTo(0, -hw); ctx.lineTo(0, hw); ctx.stroke();
                    } else if (el.type === 'Arrow') {
                        const h = el.params.height || 60;
                        ctx.lineWidth = 4;
                        ctx.strokeStyle = isSelected ? '#facc15' : '#fb7185';
                        ctx.fillStyle = isSelected ? '#facc15' : '#fb7185';
                        // Shaft
                        ctx.beginPath(); ctx.moveTo(0, h/2); ctx.lineTo(0, -h/2); ctx.stroke();
                        // Arrowhead
                        ctx.beginPath();
                        ctx.moveTo(0, -h/2);
                        ctx.lineTo(-6, -h/2 + 10);
                        ctx.lineTo(6, -h/2 + 10);
                        ctx.closePath();
                        ctx.fill();
                    } else {
                        ctx.lineWidth = 3; ctx.strokeStyle = isSelected ? '#facc15' : '#94a3b8';
                        ctx.beginPath(); ctx.moveTo(-hw, 0); ctx.lineTo(hw, 0); ctx.stroke();
                    }
                } else if (el.type === 'Prism') {
                    const r = (el.params.width || 80) / 2;
                    ctx.beginPath();
                    ctx.moveTo(r * Math.cos(-Math.PI/2), r * Math.sin(-Math.PI/2));
                    ctx.lineTo(r * Math.cos(Math.PI/6), r * Math.sin(Math.PI/6));
                    ctx.lineTo(r * Math.cos(5*Math.PI/6), r * Math.sin(5*Math.PI/6));
                    ctx.closePath();
                    const g = ctx.createLinearGradient(0, -r, 0, r);
                    g.addColorStop(0, 'rgba(255,255,255,0.65)');
                    g.addColorStop(0.5, 'rgba(216,180,254,0.08)');
                    g.addColorStop(1, 'rgba(147,197,253,0.4)');
                    ctx.fillStyle = g;
                    ctx.strokeStyle = isSelected ? '#facc15' : 'rgba(216,180,254,0.9)';
                    ctx.fill(); ctx.stroke();
                } else if (el.shape === 'Arc') {
                    const r = el.params.radius || 180;
                    const start = el.params.startAngle ?? -0.7;
                    const end = el.params.endAngle ?? 0.7;
                    ctx.beginPath(); ctx.arc(0, 0, r, start, end);
                    ctx.lineWidth = 3;
                    ctx.shadowColor = isSelected ? '#facc15' : 'rgba(148,163,184,0.5)';
                    ctx.shadowBlur = 6;
                    ctx.stroke(); ctx.shadowBlur = 0;
                }

                // Selection handle
                if (isSelected) {
                    ctx.setLineDash([3, 3]);
                    ctx.strokeStyle = 'rgba(250,204,21,0.5)';
                    ctx.lineWidth = 1;
                    const r = (el.shape === 'Circle' ? el.params.radius : 30) || 30;
                    ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
                    ctx.stroke(); ctx.setLineDash([]);
                    // Rotate handle
                    ctx.beginPath(); ctx.arc(0, -(r + 22), 6, 0, Math.PI * 2);
                    ctx.fillStyle = '#facc15'; ctx.fill();

                    // Draw Principal Optical Axis and Focal Points
                    if (el.type === 'Lens' || el.type === 'ConcaveMirror' || el.type === 'ConvexMirror') {
                        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
                        ctx.lineWidth = 1;
                        ctx.setLineDash([6, 4]);
                        ctx.beginPath();
                        ctx.moveTo(-1000, 0);
                        ctx.lineTo(1000, 0);
                        ctx.stroke();
                        ctx.setLineDash([]);

                        let f = 50;
                        if (el.type === 'Lens') {
                            const R = el.params.radius || 75;
                            const n = el.params.refractiveIndex || 1.5;
                            f = R / (2 * (n - 1));
                        } else {
                            f = (el.params.radius || 180) / 2;
                        }

                        const pointsToDraw: { x: number; label: string }[] = [];
                        if (el.type === 'Lens') {
                            pointsToDraw.push({ x: -f, label: 'F' });
                            pointsToDraw.push({ x: f, label: "F'" });
                            pointsToDraw.push({ x: -2 * f, label: '2F' });
                            pointsToDraw.push({ x: 2 * f, label: "2F'" });
                        } else if (el.type === 'ConcaveMirror') {
                            pointsToDraw.push({ x: -f, label: 'F' });
                            pointsToDraw.push({ x: -2 * f, label: 'C' });
                        } else if (el.type === 'ConvexMirror') {
                            pointsToDraw.push({ x: f, label: 'F' });
                            pointsToDraw.push({ x: 2 * f, label: 'C' });
                        }

                        pointsToDraw.forEach(pt => {
                            ctx.fillStyle = '#facc15';
                            ctx.strokeStyle = '#facc15';
                            ctx.lineWidth = 1.5;

                            ctx.beginPath();
                            ctx.arc(pt.x, 0, 3.5, 0, Math.PI * 2);
                            ctx.fill();

                            ctx.font = '10px JetBrains Mono, monospace';
                            ctx.fillText(pt.label, pt.x - 5, -8);
                        });
                    }
                }

                ctx.restore();
            });

            animFrameRef.current = requestAnimationFrame(drawFrame);
        };

        animFrameRef.current = requestAnimationFrame(drawFrame);
        return () => cancelAnimationFrame(animFrameRef.current);
    }, [elements, selectedId, raySegments, rayEvents, showNormals]);

    // ── Mouse handlers ──
    const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current!.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        const hit = hitTest(mx, my);

        if (!hit) { setSelectedId(null); setPropsPanelOpen(false); return; }

        const el = elements.find(x => x.id === hit)!;
        setSelectedId(hit);
        setPropsPanelOpen(true);

        if (rotateMode) {
            setDragInfo({ target: 'element-rotate', id: hit, startX: mx, startY: my, initX: el.x, initY: el.y, initRot: el.rotation });
        } else {
            setDragInfo({ target: 'element', id: hit, startX: mx, startY: my, initX: el.x, initY: el.y });
        }
    }, [hitTest, elements, rotateMode]);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!dragInfo) return;
        const rect = canvasRef.current!.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;

        if (dragInfo.target === 'element') {
            const dx = mx - dragInfo.startX, dy = my - dragInfo.startY;
            setElements(prev => prev.map(el =>
                el.id === dragInfo.id ? { ...el, x: dragInfo.initX + dx, y: dragInfo.initY + dy } : el
            ));
        } else if (dragInfo.target === 'element-rotate') {
            const dx = mx - dragInfo.initX, dy = my - dragInfo.initY;
            const angle = Math.atan2(dy, dx);
            setElements(prev => prev.map(el => el.id === dragInfo.id ? { ...el, rotation: angle } : el));
        }
    }, [dragInfo]);

    const handleMouseUp = useCallback(() => setDragInfo(null), []);

    // ── Layout ──
    const laserColor = nmToCSS(laserWavelength);

    return (
        <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-[#04080f] select-none" style={{ fontFamily: 'Geist, sans-serif' }}>

            {/* ── Canvas Area ── */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full block cursor-crosshair"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            />

            {selectedElement && (
                <button
                    onClick={() => {
                        setElements(prev => prev.filter(el => el.id !== selectedId));
                        setSelectedId(null);
                        setPropsPanelOpen(false);
                    }}
                    className="absolute z-40 p-1.5 bg-red-500/90 hover:bg-red-600 rounded-full border border-red-400/30 text-white shadow-[0_0_12px_rgba(239,68,68,0.5)] hover:scale-110 active:scale-95 transition-all flex items-center justify-center"
                    style={{
                        left: selectedElement.x,
                        top: Math.max(20, selectedElement.y - (selectedElement.shape === 'Circle' ? (selectedElement.params.radius || 50) + 25 : 45)),
                        transform: 'translate(-50%, -50%)',
                    }}
                    title="Xóa đối tượng"
                    aria-label="Xóa đối tượng"
                >
                    <Trash2 size={12} />
                </button>
            )}

            {/* ══════════════════════════════════════════════════
                FLOATING TOP TOOLBAR — Add Elements
            ══════════════════════════════════════════════════ */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 p-1.5 rounded-2xl"
                style={{ background: 'rgba(8,13,22,0.82)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)' }}>

                {/* Presets */}
                <div className="flex items-center gap-1 pr-2 mr-1 border-r border-white/10">
                    {PRESETS.map(p => (
                        <button key={p.label}
                            onClick={() => { setElements(p.elements as OpticalElement[]); setSelectedId(null); }}
                            title={`Cảnh mẫu: ${p.label}`}
                            className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white hover:bg-white/8 transition-all uppercase tracking-wide"
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                {/* Tool Buttons */}
                {TOOL_DEFS.map(def => {
                    const Icon = def.icon;
                    return (
                        <button
                            key={def.type}
                            onClick={() => addItem(def)}
                            title={`Thêm ${def.label}`}
                            className="group flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl hover:bg-white/8 transition-all"
                        >
                            <Icon size={14} className="text-slate-400 group-hover:text-white transition-colors" />
                            <span className="text-[8px] font-bold text-slate-600 group-hover:text-slate-300 transition-colors uppercase tracking-wide leading-none">{def.label}</span>
                        </button>
                    );
                })}

                <div className="w-px h-6 bg-white/10 mx-1" />

                {/* Rotate toggle */}
                <button
                    onClick={() => setRotateMode(r => !r)}
                    title={rotateMode ? 'Đang Xoay — Click để chuyển Di Chuyển' : 'Đang Di Chuyển — Click để chuyển Xoay'}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${rotateMode
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'text-slate-400 hover:text-white hover:bg-white/8'
                    }`}
                >
                    {rotateMode ? <RotateCw size={12} /> : <RefreshCcw size={12} />}
                    {rotateMode ? 'Xoay' : 'Di Chuyển'}
                </button>

                {/* Clear */}
                <button
                    onClick={() => { setElements([]); setSelectedId(null); setPropsPanelOpen(false); }}
                    title="Xóa toàn bộ"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 transition-all"
                >
                    <Trash2 size={12} />
                </button>
            </div>

            {/* ══════════════════════════════════════════════════
                FLOATING LEFT PANEL — Settings
            ══════════════════════════════════════════════════ */}
            <div className="absolute left-3 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3"
                style={{ background: 'rgba(8,13,22,0.82)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 10px' }}>

                <div className="text-[8px] font-mono text-slate-600 uppercase tracking-widest text-center">Cấu Hình</div>

                {/* Ray Count */}
                <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                        <span className="text-[9px] text-slate-500 font-mono">Tia sáng</span>
                        <span className="text-[10px] font-bold text-cyan-400 font-mono">{rayCount}</span>
                    </div>
                    <input type="range" min="1" max="15" value={rayCount}
                        onChange={e => setRayCount(Number(e.target.value))}
                        className="neon-slider w-28" title="Số tia sáng" />
                </div>

                {/* Wavelength */}
                <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                        <span className="text-[9px] text-slate-500 font-mono">λ Laser</span>
                        <span className="text-[10px] font-bold font-mono" style={{ color: laserColor }}>{laserWavelength}nm</span>
                    </div>
                    <input type="range" min="380" max="700" value={laserWavelength}
                        onChange={e => {
                            const nm = Number(e.target.value);
                            setLaserWavelength(nm);
                            const c = nmToCSS(nm);
                            setElements(prev => prev.map(el => el.type === 'Laser' ? { ...el, color: c } : el));
                        }}
                        className="neon-slider w-28"
                        style={{ accentColor: laserColor }}
                        title="Bước sóng Laser" />
                </div>

                <div className="h-px bg-white/8" />

                {/* Toggles */}
                {[
                    { label: 'Pháp tuyến', value: showNormals, set: setShowNormals },
                    { label: 'Tán sắc', value: showDispersion, set: setShowDispersion },
                ].map(t => (
                    <label key={t.label} className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-[9px] text-slate-500 font-mono uppercase">{t.label}</span>
                        <div onClick={() => t.set((v: boolean) => !v)}
                            className={`w-7 h-3.5 rounded-full relative transition-colors cursor-pointer ${t.value ? 'bg-cyan-500' : 'bg-slate-700'}`}>
                            <div className={`absolute top-0.5 w-2.5 h-2.5 bg-white rounded-full shadow transition-transform ${t.value ? 'left-3.5' : 'left-0.5'}`} />
                        </div>
                    </label>
                ))}
            </div>

            {/* ══════════════════════════════════════════════════
                FLOATING RIGHT PANEL — Element Properties
            ══════════════════════════════════════════════════ */}
            <div className={`absolute right-0 top-1/2 -translate-y-1/2 z-30 flex items-stretch transition-transform duration-300 ${propsPanelOpen && selectedElement ? 'translate-x-0' : 'translate-x-full'}`}>
                {/* Toggle tab */}
                <button
                    onClick={() => setPropsPanelOpen(v => !v)}
                    className="self-center w-5 h-14 rounded-l-xl bg-[rgba(8,13,22,0.82)] border border-r-0 border-white/8 flex items-center justify-center text-slate-500 hover:text-white"
                >
                    {propsPanelOpen ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
                </button>

                <div style={{ background: 'rgba(8,13,22,0.88)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px 0 0 12px', borderRight: 'none', width: 220, padding: 14 }}>
                    {selectedElement ? (
                        <div className="flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-wider">{selectedElement.type}</span>
                                <button onClick={() => { setElements(e => e.filter(x => x.id !== selectedId)); setSelectedId(null); setPropsPanelOpen(false); }}
                                    className="text-slate-600 hover:text-red-400 transition-colors"><Trash2 size={12} /></button>
                            </div>

                            {(selectedElement.type === 'Lens' || selectedElement.type === 'Block' || selectedElement.type === 'Prism') && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                                        <span>Chiết suất (n)</span>
                                        <span className="text-white">{selectedElement.params.refractiveIndex}</span>
                                    </div>
                                    <input type="range" min="1.0" max="3.0" step="0.05"
                                        value={selectedElement.params.refractiveIndex}
                                        onChange={e => updateSelected({ refractiveIndex: Number(e.target.value) })}
                                        className="neon-slider w-full" title="Chiết suất" />
                                </div>
                            )}

                            {selectedElement.type === 'Lens' && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                                        <span>Bán kính (R)</span>
                                        <span className="text-white">{selectedElement.params.radius}px</span>
                                    </div>
                                    <input type="range" min="20" max="160"
                                        value={selectedElement.params.radius}
                                        onChange={e => updateSelected({ radius: Number(e.target.value) })}
                                        className="neon-slider w-full" title="Bán kính thấu kính" />
                                </div>
                            )}

                            {selectedElement.type === 'Slit' && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                                        <span>Khe (w)</span>
                                        <span className="text-white">{selectedElement.params.slitWidth}px</span>
                                    </div>
                                    <input type="range" min="2" max="60"
                                        value={selectedElement.params.slitWidth}
                                        onChange={e => updateSelected({ slitWidth: Number(e.target.value) })}
                                        className="neon-slider w-full" title="Độ rộng khe" />
                                </div>
                            )}

                            {selectedElement.type === 'Arrow' && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                                        <span>Chiều cao (h)</span>
                                        <span className="text-white">{selectedElement.params.height ?? 60}px</span>
                                    </div>
                                    <input type="range" min="10" max="150"
                                        value={selectedElement.params.height ?? 60}
                                        onChange={e => updateSelected({ height: Number(e.target.value) })}
                                        className="neon-slider w-full" title="Chiều cao vật sáng" />
                                </div>
                            )}

                            <div className="space-y-1">
                                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                                    <span>Góc xoay</span>
                                    <span className="text-white">{Math.round(selectedElement.rotation * 180 / Math.PI)}°</span>
                                </div>
                                <input type="range" min="0" max="360"
                                    value={((selectedElement.rotation * 180 / Math.PI) % 360 + 360) % 360}
                                    onChange={e => setElements(prev => prev.map(el =>
                                        el.id === selectedId ? { ...el, rotation: Number(e.target.value) * Math.PI / 180 } : el
                                    ))}
                                    className="neon-slider w-full" title="Góc xoay" />
                            </div>

                            {/* Auto-Finder (Lens & Mirror formulas) */}
                            {(() => {
                                const source = elements.find(e => ['Laser', 'PointSource', 'ParallelBeam', 'Arrow'].includes(e.type));
                                const optElem = selectedElement;
                                if (!source || !optElem || !['Lens', 'ConcaveMirror', 'ConvexMirror'].includes(optElem.type)) return null;
                                const d = optElem.x - source.x;
                                if (d <= 0) return null;

                                let f = 50;
                                if (optElem.type === 'Lens') {
                                    const R = optElem.params.radius || 75;
                                    const n = optElem.params.refractiveIndex || 1.5;
                                    f = R / (2 * (n - 1));
                                } else if (optElem.type === 'ConcaveMirror') {
                                    f = (optElem.params.radius || 180) / 2;
                                } else if (optElem.type === 'ConvexMirror') {
                                    f = -(optElem.params.radius || 180) / 2;
                                }

                                const dp = d === f ? Infinity : (f * d) / (d - f);
                                const k = d === f ? Infinity : -dp / d;
                                return (
                                    <div className="bg-cyan-950/30 border border-cyan-800/40 p-2.5 rounded-lg mt-2">
                                        <div className="text-[8px] font-bold text-cyan-500 uppercase tracking-widest mb-2">Công Thức Tự Động</div>
                                        {[
                                            { l: 'Tiêu cự (f)', v: f.toFixed(1) + 'px' },
                                            { l: 'd (vật)', v: d.toFixed(0) + 'px' },
                                            { l: "d' (ảnh)", v: dp === Infinity ? '∞' : dp.toFixed(0) + 'px', highlight: true },
                                            { l: 'k (phóng đại)', v: k === Infinity ? '∞' : k.toFixed(2) + 'x' },
                                        ].map(row => (
                                            <div key={row.l} className="flex justify-between text-[9px] font-mono">
                                                <span className="text-slate-500">{row.l}</span>
                                                <span className={row.highlight ? (dp > 0 ? 'text-green-400' : 'text-amber-400') : 'text-white'}>{row.v}</span>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-[9px] text-slate-600 uppercase tracking-widest font-mono text-center">
                            Click vào<br />đối tượng<br />để chỉnh sửa
                        </div>
                    )}
                </div>
            </div>

            {/* ══════════════════════════════════════════════════
                FLOATING BOTTOM STATUS BAR
            ══════════════════════════════════════════════════ */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 rounded-full"
                style={{ background: 'rgba(8,13,22,0.82)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Aperture size={12} className="text-cyan-400" />
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Optics Lab Pro</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[9px] font-mono text-slate-500">{elements.length} objects · {raySegments.length} segments</span>
                <span className="text-[9px] font-mono" style={{ color: laserColor }}>λ {laserWavelength}nm</span>
            </div>
        </div>
    );
};

export default OpticsLab;

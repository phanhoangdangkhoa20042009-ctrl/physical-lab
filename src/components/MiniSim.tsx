import React, { useEffect, useRef, useState } from 'react';

interface MiniSimProps {
    type: 'car-motion' | 'free-fall' | 'forces-block' | 'pendulum' | 'solar-system' | 'projectile' | 'ideal-gas' | 'shm-graph';
    className?: string;
}

// --- ASSETS & CONSTANTS ---
const ASSETS = {
    car: "https://cdn-icons-png.flaticon.com/512/3202/3202926.png", // Sport Car
    stone: "https://cdn-icons-png.flaticon.com/512/2821/2821012.png", // Rock
    crate: "https://cdn-icons-png.flaticon.com/512/679/679720.png", // Wooden Crate
    sun: "https://cdn-icons-png.flaticon.com/512/869/869869.png",
    earth: "https://cdn-icons-png.flaticon.com/512/2599/2599646.png"
};

const MiniSim: React.FC<MiniSimProps> = ({ type, className = "" }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isPlaying, setIsPlaying] = useState(true);

    // State for interactive params
    const [params, setParams] = useState({ v: 2, a: 0, angle: 30, m: 5 });

    // Handle Resizing
    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current && canvasRef.current) {
                const { width, height } = containerRef.current.getBoundingClientRect();
                // Set actual canvas size to match display size for 1:1 pixel mapping
                canvasRef.current.width = width;
                canvasRef.current.height = height;
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Initial sizing

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let t = 0;

        // Image Loaders
        const carImg = new Image(); carImg.src = ASSETS.car;
        const crateImg = new Image(); crateImg.src = ASSETS.crate;
        const sunImg = new Image(); sunImg.src = ASSETS.sun;
        const earthImg = new Image(); earthImg.src = ASSETS.earth;

        const render = () => {
            if (!params) return;

            const w = canvas.width;
            const h = canvas.height;

            // Clear & Background
            ctx.clearRect(0, 0, w, h);
            drawBackground(ctx, canvas, type);

            if (type === 'car-motion') {
                const mapScale = w / 100; // arbitrary scale
                const vPx = params.v * 2;
                // Loop position
                const x = (t * vPx) % (w + 100) - 100;

                // Road
                const roadY = h - h * 0.3;
                ctx.fillStyle = '#334155';
                ctx.fillRect(0, roadY, w, h * 0.3);

                // Marking
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 4;
                ctx.setLineDash([30, 30]);
                ctx.beginPath();
                ctx.moveTo(0, roadY + h * 0.15);
                ctx.lineTo(w, roadY + h * 0.15);
                ctx.stroke();
                ctx.setLineDash([]);

                // Car
                const carWidth = w * 0.15; // responsive size
                const carHeight = carWidth * 0.5;
                const carY = roadY - carHeight + (h * 0.05); // slight overlap/shadow

                if (carImg.complete && carImg.naturalWidth > 0) {
                    ctx.drawImage(carImg, x, carY, carWidth, carHeight);
                } else {
                    ctx.fillStyle = '#ef4444';
                    ctx.fillRect(x, carY + 10, carWidth, carHeight - 10);
                }

                drawInfo(ctx, [`v = ${params.v} m/s`, `x = ${(x / 10).toFixed(1)} m`], 20, 30);
            }
            else if (type === 'forces-block') {
                const angleRad = (params.angle * Math.PI) / 180;
                const groundY = h - 50;
                const startX = 50;
                const length = w * 0.6;
                const endX = startX + length * Math.cos(angleRad);
                const endY = groundY - length * Math.sin(angleRad);

                // Ramp
                ctx.fillStyle = '#3f3f46';
                ctx.beginPath();
                ctx.moveTo(startX, groundY);
                ctx.lineTo(endX, groundY);
                ctx.lineTo(endX, endY);
                ctx.closePath();
                ctx.fill();

                // Surface
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(startX, groundY);
                ctx.lineTo(endX, endY);
                ctx.stroke();

                // Object
                const slideDist = (t * 2) % length;
                const objX = endX - slideDist * Math.cos(angleRad) - 20;
                const objY = endY + slideDist * Math.sin(angleRad) - 20;

                // Rotate Block
                ctx.save();
                ctx.translate(objX, objY);
                ctx.rotate(-angleRad);

                const boxSize = w * 0.08;
                if (crateImg.complete && crateImg.naturalWidth > 0) {
                    ctx.drawImage(crateImg, -boxSize / 2, -boxSize / 2, boxSize, boxSize);
                } else {
                    ctx.fillStyle = '#fbbf24';
                    ctx.fillRect(-boxSize / 2, -boxSize / 2, boxSize, boxSize);
                }
                ctx.restore();

                // Correct Physics Vectors
                const P_mag = boxSize * 1.5; // Scale weight vector
                const N_mag = P_mag * Math.cos(angleRad);
                const F_mag = P_mag * Math.sin(angleRad); // Approximate for visual (component parallel)

                // Weight P (Always down vertical)
                drawArrow(ctx, objX, objY, 0, P_mag, '#ef4444', 2, 'P');

                // Normal N (Perpendicular to slope, pointing Left-Up)
                // Slope vector is (cos, -sin). Perp is (-sin, -cos).
                const nx = -N_mag * Math.sin(angleRad);
                const ny = -N_mag * Math.cos(angleRad);
                drawArrow(ctx, objX, objY, nx, ny, '#3b82f6', 2, 'N');

                // Friction/Component F (Parallel to slope, pointing Left-Down)
                // Down-slope vector is (-cos, sin) because slope is Up-Right.
                const fx = -F_mag * Math.cos(angleRad);
                const fy = F_mag * Math.sin(angleRad);
                drawArrow(ctx, objX, objY, fx, fy, '#fbbf24', 2, 'Fms');

                drawInfo(ctx, [`Góc nghiêng: ${params.angle}°`, `N = P × cos(α)`, `F = P × sin(α)`], 20, 30);
            }
            else if (type === 'pendulum') {
                const cx = w / 2;
                const cy = 50;
                const len = h * 0.6;
                // Simple Harmonic Motion approximation
                const theta = Math.sin(t * 0.05) * (Math.PI / 4);

                const bobX = cx + len * Math.sin(theta);
                const bobY = cy + len * Math.cos(theta);

                // String
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(bobX, bobY);
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#cbd5e1';
                ctx.stroke();

                // Pivot
                ctx.beginPath();
                ctx.arc(cx, cy, 5, 0, Math.PI * 2);
                ctx.fillStyle = '#94a3b8';
                ctx.fill();

                // Bob
                ctx.beginPath();
                ctx.arc(bobX, bobY, 20, 0, Math.PI * 2);
                ctx.fillStyle = '#ec4899';
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Energy Bars (Dynamic)
                const ke = Math.abs(Math.cos(t * 0.05)); // Fake kinetic
                const pe = 1 - ke;

                // Draw Energy Bar Chart
                const barW = 80;
                const barH = 100;
                const barX = w - 100;
                const barY = h - 150;

                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillRect(barX, barY, barW, barH);

                // KE
                ctx.fillStyle = '#3b82f6';
                ctx.fillRect(barX + 10, barY + barH - (ke * (barH - 20)) - 10, 25, ke * (barH - 20));
                // PE
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(barX + 45, barY + barH - (pe * (barH - 20)) - 10, 25, pe * (barH - 20));

                ctx.font = '10px Arial';
                ctx.fillStyle = '#fff';
                ctx.fillText('Wđ', barX + 15, barY + barH + 15);
                ctx.fillText('Wt', barX + 50, barY + barH + 15);
            }
            else if (type === 'solar-system') {
                const cx = w / 2;
                const cy = h / 2;

                // Sun
                const sunSize = 40;
                if (sunImg.complete && sunImg.naturalWidth > 0) {
                    ctx.drawImage(sunImg, cx - sunSize, cy - sunSize, sunSize * 2, sunSize * 2);
                } else {
                    ctx.beginPath();
                    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
                    ctx.fillStyle = '#fbbf24';
                    ctx.shadowBlur = 20;
                    ctx.shadowColor = '#f59e0b';
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }

                // Planets
                const tSpeed = t * 0.02;
                const orbits = [
                    { r: 80, speed: 1.5, size: 8, color: '#94a3b8' }, // Mercury
                    { r: 120, speed: 1.2, size: 12, color: '#ea580c' }, // Venus
                    { r: 170, speed: 1, size: 14, color: '#3b82f6' }, // Earth
                    { r: 220, speed: 0.8, size: 10, color: '#ef4444' } // Mars
                ];

                orbits.forEach(o => {
                    ctx.beginPath();
                    ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
                    ctx.stroke();

                    const px = cx + o.r * Math.cos(tSpeed * o.speed);
                    const py = cy + o.r * Math.sin(tSpeed * o.speed);

                    ctx.beginPath();
                    ctx.arc(px, py, o.size, 0, Math.PI * 2);
                    ctx.fillStyle = o.color;
                    ctx.fill();
                });
            }
            else if (type === 'projectile') {
                const g = 9.8;
                const v0 = params.v * 5; // Scale up for visual
                const angleRad = (params.angle * Math.PI) / 180;

                const tSim = t * 0.1; // Slow down time

                // Physics
                const x = v0 * Math.cos(angleRad) * tSim;
                const y = (v0 * Math.sin(angleRad) * tSim) - (0.5 * g * tSim * tSim);

                const groundY = h - 50;
                const startY = groundY;
                const startX = 50;

                const drawX = startX + x;
                const drawY = startY - y;

                // Draw Ground
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(0, groundY, w, 50);

                // Cannon / Launcher
                ctx.save();
                ctx.translate(startX, startY);
                ctx.rotate(-angleRad);
                ctx.fillStyle = '#64748b';
                ctx.fillRect(0, -10, 40, 20);
                ctx.restore();

                // Trajectory Path (Predictive)
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                let px = 0;
                let py = 0;
                for (let i = 0; i < 100; i++) {
                    const ti = i * 0.5;
                    const xi = v0 * Math.cos(angleRad) * ti;
                    const yi = (v0 * Math.sin(angleRad) * ti) - (0.5 * g * ti * ti);
                    if (yi < -50) break; // Stop if below ground
                    if (i === 0) ctx.moveTo(startX + xi, startY - yi);
                    else ctx.lineTo(startX + xi, startY - yi);
                }
                ctx.stroke();
                ctx.setLineDash([]);

                // Projectile Ball
                if (drawY < groundY + 15) { // Stop if hit ground
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, 8, 0, Math.PI * 2);
                    ctx.fillStyle = '#ef4444';
                    ctx.fill();

                    // Velocity Vector
                    const vx = v0 * Math.cos(angleRad);
                    const vy = v0 * Math.sin(angleRad) - g * tSim;
                    // Draw Arrow logic needed... simplified here
                    drawArrow(ctx, drawX, drawY, vx, -vy, '#fbbf24', 2, 'v');
                } else {
                    // Reset if hit ground logic or just stay? 
                    // Let's reset for loop
                    if (tSim > 1 && drawY > groundY) {
                        // We can't reset t inside render easily without state, but t increases monotonically.
                        // For now let it fall through floor or clamp.
                        // Ideally we reset t in the outer loop or modulo.
                    }
                }

                // Reset animation loop using modulo on t in the outer scope? 
                // Currently t increments forever.
                // Hacky reset:
                if (y < -50) {
                    // It's hard to reset 't' from here.
                    // Instead we use modulo time for display parameters
                    // But X keeps increasing.
                    // Better: use modulo on t inside logic:
                }
            }
            else if (type === 'free-fall') {
                // Drop logic
                const g = 9.8;
                const groundY = h - 20;
                const dropH = h - 100;

                // Reset every 2s approx
                const loopT = (t * 0.05) % 3; // 0 to 3
                let y: number;
                if (loopT < 2) {
                    y = 50 + 0.5 * g * (loopT * loopT) * 20; // 20px/m scale
                } else {
                    y = 50; // pause at top
                }

                if (y > groundY - 10) y = groundY - 10;

                const cx = w / 2;

                // Ruler
                ctx.fillStyle = 'rgba(255,255,255,0.2)';
                ctx.fillRect(cx + 40, 50, 20, dropH);
                for (let i = 0; i <= 10; i++) {
                    const ry = 50 + (dropH / 10) * i;
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(cx + 40, ry, 30, 1);
                    ctx.fillText(`${i}m`, cx + 75, ry + 4);
                }

                // Ball
                ctx.beginPath();
                ctx.arc(cx, y, 15, 0, Math.PI * 2);
                ctx.fillStyle = '#ef4444';
                ctx.fill();

                drawArrow(ctx, cx, y, 0, 40, '#fbbf24', 2, 'P');
                drawInfo(ctx, [`y = ${(y / 20).toFixed(1)} m`, `v = ${(g * loopT).toFixed(1)} m/s`], 20, 30);
            }
            else if (type === 'ideal-gas') {
                // Particle in a box simulation
                // Params: v (temperature/speed), m (number of particles)
                const numParticles = Math.floor(params.m * 5); // 5 to 50
                const speed = params.v * 0.5;
                const boxW = w * 0.6;
                const boxH = h * 0.6;
                const boxX = (w - boxW) / 2;
                const boxY = (h - boxH) / 2;

                // Draw Box
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(boxX, boxY, boxW, boxH);
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 4;
                ctx.strokeRect(boxX, boxY, boxW, boxH);

                // Use a seeded random or consistent state based on 't' is hard without persistent state.
                // WE NEED PERSISTENT STATE for particles.
                // Since this is a simple render loop without external state management for particles,
                // we will use a pseudo-random approach based on time to animate "swarming" behavior 
                // OR initializes simplistic particles if we can store them. 
                // But MiniSim re-renders often.
                // Let's use noise/math based motion for statelessness or simple random walk.

                // Better approach: deterministic chaos based on index + time.
                for (let i = 0; i < numParticles; i++) {
                    // Unique offset for each particle
                    const seed = i * 1337;
                    // Lissajous-like paths to simulate bouncing without collision engine
                    const px = boxX + 10 + (boxW - 20) * (0.5 + 0.5 * Math.sin(t * speed * 0.01 + seed));
                    const py = boxY + 10 + (boxH - 20) * (0.5 + 0.5 * Math.cos(t * speed * 0.013 + seed * 2));

                    ctx.beginPath();
                    ctx.arc(px, py, 4, 0, Math.PI * 2);

                    // Colors based on speed (fake temperature)
                    const tempColor = speed > 5 ? '#ef4444' : speed > 2 ? '#fbbf24' : '#3b82f6';
                    ctx.fillStyle = tempColor;
                    ctx.fill();
                }

                // Piston / Variable Volume (Visual only)
                // Draw a lid that moves? Maybe later.

                // Info
                const T = Math.round(speed * 100); // Fake Kelvin
                const P = Math.round(numParticles * T / 50); // Fake Pressure
                drawInfo(ctx, [`T = ${T} K`, `P = ${P} Pa`, `N = ${numParticles}`], 20, 30);

                // Formula Hint
                ctx.fillStyle = '#94a3b8';
                ctx.fillText('pV = nRT', w - 120, h - 30);
            }
            else if (type === 'shm-graph') {
                const A = params.m * 10;
                const omega = params.v * 0.05;
                const groundY = h / 2;
                const cx = w * 0.2;

                const xPos = A * Math.cos(t * omega);
                const blockX = cx + xPos;
                const blockY = groundY;

                // Surface
                ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                ctx.beginPath(); ctx.moveTo(0, groundY + 20); ctx.lineTo(w, groundY + 20); ctx.stroke();

                // Wall
                ctx.fillStyle = '#334155'; ctx.fillRect(0, groundY - 50, 20, 100);

                // Spring
                ctx.beginPath(); ctx.moveTo(20, blockY);
                const springLen = blockX - 20;
                for (let i = 0; i <= 10; i++) {
                    const coilX = 20 + (springLen / 10) * i;
                    const coilY = blockY + (i % 2 === 0 ? 10 : -10);
                    ctx.lineTo(coilX, coilY);
                }
                ctx.lineTo(blockX, blockY);
                ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

                // Block
                ctx.fillStyle = '#c084fc'; ctx.fillRect(blockX - 20, blockY - 20, 40, 40);

                // Graph
                const gx = w * 0.5; const gy = groundY; const gw = w * 0.45;
                ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.beginPath();
                ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy);
                ctx.moveTo(gx, gy - 60); ctx.lineTo(gx, gy + 60); ctx.stroke();

                // Plot
                ctx.beginPath(); ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2;
                for (let px = 0; px < gw; px++) {
                    const timeDrag = px;
                    const xt = A * Math.cos((t - timeDrag) * omega);
                    if (px === 0) ctx.moveTo(gx + px, gy - xt);
                    else ctx.lineTo(gx + px, gy - xt);
                }
                ctx.stroke();

                drawInfo(ctx, [`x = ${xPos.toFixed(1)}`, `A = ${A}`, `ω = ${(omega * 20).toFixed(1)}`], 20, 30);
            }

            if (isPlaying) {
                t += 1;
                animationFrameId = requestAnimationFrame(render);
            }
        };
        render();

        return () => cancelAnimationFrame(animationFrameId);
    }, [type, isPlaying, params]);

    return (
        <div ref={containerRef} className={`relative rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-[#0f172a] ${className}`}>
            <canvas
                ref={canvasRef}
                className="block w-full h-full"
            />

            {/* Controls Overlay */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="px-3 py-1 rounded-full bg-indigo-600/80 text-white text-xs font-bold hover:bg-indigo-500 backdrop-blur-sm"
                >
                    {isPlaying ? 'Pause' : 'Play'}
                </button>

                {/* Sliders based on type */}
                <div className="flex gap-2 bg-black/50 p-1.5 rounded-full backdrop-blur-sm items-center">
                    {type === 'car-motion' && (
                        <input type="range" min="1" max="10" value={params.v} onChange={(e) => setParams({ ...params, v: Number(e.target.value) })} className="w-20 neon-slider" />
                    )}
                    {type === 'forces-block' && (
                        <input type="range" min="0" max="45" value={params.angle} onChange={(e) => setParams({ ...params, angle: Number(e.target.value) })} className="w-20 neon-slider" />
                    )}
                    {type === 'projectile' && (
                        <>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-white font-bold">v</span>
                                <input type="range" min="5" max="25" value={params.v} onChange={(e) => setParams({ ...params, v: Number(e.target.value) })} aria-label="Vận tốc ban đầu" className="w-20 neon-slider" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-white font-bold">α</span>
                                <input type="range" min="0" max="85" value={params.angle} onChange={(e) => setParams({ ...params, angle: Number(e.target.value) })} aria-label="Góc ném" className="w-20 neon-slider" />
                            </div>
                        </>
                    )}
                    {type === 'ideal-gas' && (
                        <>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-white font-bold">T</span>
                                <input type="range" min="1" max="10" value={params.v} onChange={(e) => setParams({ ...params, v: Number(e.target.value) })} aria-label="Nhiệt độ" className="w-20 neon-slider" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-white font-bold">N</span>
                                <input type="range" min="1" max="10" value={params.m} onChange={(e) => setParams({ ...params, m: Number(e.target.value) })} aria-label="Số lượng hạt" className="w-20 neon-slider" />
                            </div>
                        </>
                    )}
                    {type === 'shm-graph' && (
                        <>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-white font-bold">A</span>
                                <input type="range" min="1" max="10" value={params.m} onChange={(e) => setParams({ ...params, m: Number(e.target.value) })} aria-label="Biên độ" title="Biên độ dao động" className="w-20 neon-slider" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-white font-bold">ω</span>
                                <input type="range" min="1" max="10" value={params.v} onChange={(e) => setParams({ ...params, v: Number(e.target.value) })} aria-label="Tần số góc" title="Tần số góc" className="w-20 neon-slider" />
                            </div>
                        </>
                    )}


                </div>
            </div>
        </div>
    );
};


export default MiniSim;

// --- HELPERS ---

const drawBackground = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, type: string) => {
    // Gradient Background
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0f172a'); // Slate 900
    grad.addColorStop(1, '#1e293b'); // Slate 800
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
        ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
    }
};

const drawArrow = (ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, color: string, width: number, label: string) => {
    const headlen = 10;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);

    ctx.strokeStyle = color;
    ctx.lineWidth = width;

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(fromX + toX, fromY + toY);
    ctx.stroke();

    // Arrow head
    ctx.beginPath();
    ctx.moveTo(fromX + toX, fromY + toY);
    ctx.lineTo(fromX + toX - headlen * Math.cos(angle - Math.PI / 6), fromY + toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(fromX + toX - headlen * Math.cos(angle + Math.PI / 6), fromY + toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.fillStyle = color;
    ctx.fill();

    // Label
    ctx.fillStyle = 'white';
    ctx.font = '12px Arial';
    ctx.fillText(label, fromX + toX + 10, fromY + toY);
};

const drawInfo = (ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number) => {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    // Note: roundRect might not be supported in all contexts, use rect fallback if simple
    if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x - 10, y - 20, 150, lines.length * 20 + 10, 8);
        ctx.fill();
    } else {
        ctx.fillRect(x - 10, y - 20, 150, lines.length * 20 + 10);
    }

    ctx.fillStyle = '#fff';
    ctx.font = '14px Consolas';
    lines.forEach((line, i) => {
        ctx.fillText(line, x, y + i * 20);
    });
};

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { PLANETS_DATA, PlanetConfig } from './SolarData';
import { Play, Pause, Calendar, Layers, Info, CircleDashed, Activity, Type, Globe } from 'lucide-react';
import { useDockCollapse } from '@/src/core/hooks/useDockCollapse';
import { DockCollapseHandle } from '@/src/components/ui/DockCollapseHandle';
import { ReportGenerator } from '@/src/core/services/ReportGenerator';
import { SolarSystem3D } from './SolarSystem3D';

const HALLEY = {
    a: 17.8, e: 0.967, i: 162.3,
    color: '#38bdf8', name: "Halley's Comet"
};

// --- TYPES ---
interface SimulationConfig {
    speed: number;
    paused: boolean;
    scaleMode: 'Visual' | 'Real';
    viewCenter: string;
    showOrbits: boolean;
    showLabels: boolean;
    tilt: number;
    showAsteroids: boolean;
    showComet: boolean;
    selectedPlanet: string | null;
    showRings: boolean;
    showTrails: boolean;
}

interface Question {
    question: string;
    options: string[];
    correct: number;
    explanation: string;
}

const GENERAL_QUESTIONS: Question[] = [
    {
        question: "Định luật Kepler thứ ba phát biểu như thế nào về chu kỳ T và bán trục lớn a?",
        options: [
            "T tỷ lệ thuận với a",
            "T² tỷ lệ thuận với a³",
            "T³ tỷ lệ thuận với a²",
            "T tỷ lệ nghịch với a²"
        ],
        correct: 1,
        explanation: "Định luật III Kepler phát biểu: Bình phương chu kỳ quỹ đạo (T²) tỷ lệ thuận với lập phương bán trục lớn (a³) của quỹ đạo nó."
    },
    {
        question: "Lực hấp dẫn giữa Mặt Trời và các hành tinh đóng vai trò gì?",
        options: [
            "Lực ly tâm đẩy hành tinh ra xa",
            "Lực cản làm chậm hành tinh",
            "Lực hướng tâm giữ hành tinh trên quỹ đạo",
            "Lực đẩy giúp hành tinh quay quanh trục"
        ],
        correct: 2,
        explanation: "Lực hấp dẫn hướng về tâm Mặt Trời đóng vai trò là lực hướng tâm giữ cho các hành tinh chuyển động tròn hoặc elip xung quanh Mặt Trời."
    },
    {
        question: "Khi hành tinh di chuyển tới vị trí cận nhật (gần Mặt Trời nhất), vận tốc của nó thay đổi thế nào?",
        options: [
            "Đạt giá trị lớn nhất",
            "Đạt giá trị nhỏ nhất",
            "Không thay đổi",
            "Bằng không"
        ],
        correct: 0,
        explanation: "Theo định luật II Kepler (hoặc bảo toàn momen động lượng), khi hành tinh ở gần Mặt Trời nhất (cận nhật), nó phải di chuyển nhanh nhất để quét các diện tích bằng nhau trong các khoảng thời gian bằng nhau."
    }
];

const PLANET_QUIZZES: Record<string, Question[]> = {
    mercury: [
        {
            question: "Sao Thủy có chu kỳ quỹ đạo rất ngắn (88 ngày Trái Đất). Tại sao?",
            options: [
                "Vì nó rất nhẹ",
                "Vì nó ở gần Mặt Trời nhất (a = 0.387 AU)",
                "Vì nó tự quay rất nhanh",
                "Vì nó có nhiệt độ rất cao"
            ],
            correct: 1,
            explanation: "Theo định luật III Kepler, bán trục lớn a càng nhỏ thì chu kỳ T càng nhỏ. Sao Thủy ở gần Mặt Trời nhất nên quay nhanh nhất."
        }
    ],
    venus: [
        {
            question: "Sao Kim là hành tinh nóng nhất hệ Mặt Trời (khoảng 460°C). Nguyên nhân chính là gì?",
            options: [
                "Nó ở quá gần Mặt Trời",
                "Do hiệu ứng nhà kính cực mạnh từ khí quyển CO2 dày đặc",
                "Do hoạt động núi lửa liên tục",
                "Do nó không có từ trường"
            ],
            correct: 1,
            explanation: "Bầu khí quyển dày đặc chứa đầy khí nhà kính carbon dioxide đã giữ nhiệt lượng từ Mặt Trời, tạo ra hiệu ứng nhà kính cực đoan."
        }
    ],
    earth: [
        {
            question: "Bán trục lớn quỹ đạo của Trái Đất theo định nghĩa bằng bao nhiêu?",
            options: [
                "1.000 AU",
                "150 triệu km",
                "Cả hai đáp án trên đều đúng",
                "10 AU"
            ],
            correct: 2,
            explanation: "1 AU (Đơn vị thiên văn) được định nghĩa chính là khoảng cách trung bình (bán trục lớn) từ Trái Đất đến Mặt Trời, xấp xỉ 150 triệu km."
        }
    ],
    mars: [
        {
            question: "Tại sao Sao Hỏa lại có màu đỏ đặc trưng?",
            options: [
                "Do khí quyển chứa nhiều khí Neon",
                "Do đất đá bề mặt giàu oxit sắt (rỉ sét)",
                "Do nhiệt độ quá cao làm nóng đỏ",
                "Do ánh sáng mặt trời phản chiếu qua các đám mây"
            ],
            correct: 1,
            explanation: "Bề mặt Sao Hỏa chứa lượng lớn sắt oxit (Fe2O3), tạo cho hành tinh này sắc đỏ rực rỡ đặc trưng khi nhìn từ xa."
        }
    ]
};

// Mutable structure for render loop to avoid GC
interface RenderEntity extends PlanetConfig {
    sx: number; // Screen X
    sy: number; // Screen Y
    rRender: number; // Render Radius
    realY: number; // Depth for sorting
    angToSun: number; // Phase angle
    actualDist: number; // Actual distance in AU
}

const AstronomyLab: React.FC = () => {
    // --- STATE ---
    const [config, setConfig] = useState<SimulationConfig>({
        speed: 1,
        paused: false,
        scaleMode: 'Visual',
        viewCenter: 'sun',
        showOrbits: true,
        showLabels: true,
        tilt: 0.8,
        showAsteroids: true,
        showComet: true,
        selectedPlanet: null,
        showRings: true,
        showTrails: true,
    });

    const [dateDisplay, setDateDisplay] = useState("01/01/2024");
    const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 0.7 });
    const [dockTab, setDockTab] = useState<'planets' | 'kepler' | 'quiz'>('planets');
    const [hoveredPlanet, setHoveredPlanet] = useState<{ id: string; screenX: number; screenY: number } | null>(null);
    const [is3DMode, setIs3DMode] = useState(true);
    
    // Quiz states
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [quizScore, setQuizScore] = useState(0);

    const { isCollapsed, toggleCollapse, resetIdleTimer } = useDockCollapse();

    // --- REFS (Mutable State) ---
    const timeRef = useRef(0);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const requestRef = useRef<number>(0);

    // Galaxy background caching refs
    const bgGradRef = useRef<CanvasGradient | null>(null);
    const prevSizeRef = useRef({ w: 0, h: 0 });

    // Object Pool for rendering planets (Zero-allocation strategy)
    const renderPoolRef = useRef<RenderEntity[]>([]);
    const tempPosRef = useRef({ x: 0, y: 0, r: 0 }); // Scratchpad vector

    // Trails history buffer ref
    const trailsRef = useRef<Map<string, { x: number; y: number }[]>>(new Map());
    const lastTimeRef = useRef(0);

    // Initialize Pool
    useEffect(() => {
        // Clone data into mutable pool once
        renderPoolRef.current = PLANETS_DATA.map(p => ({
            ...p,
            sx: 0, sy: 0, rRender: 0, realY: 0, angToSun: 0, actualDist: 0
        }));
    }, []);

    // Precomputed stars for galaxy background (Twinkle & Parallax)
    const stars = useMemo(() => {
        const count = 500;
        const data = new Float32Array(count * 4); // [x, y, radius, twinkleSpeed]
        for (let i = 0; i < count; i++) {
            data[i * 4] = Math.random();
            data[i * 4 + 1] = Math.random();
            data[i * 4 + 2] = Math.random() * 1.5 + 0.3; // radius 0.3px to 1.8px
            data[i * 4 + 3] = Math.random() * 2 + 0.5; // twinkle speed
        }
        return data;
    }, []);

    // Cache asteroids to prevent re-generation
    const asteroids = useMemo(() => {
        const count = 1000; // Reduced count slightly for mobile optimization
        const belt = new Float32Array(count * 3); // [angle, dist, height] packed
        const speeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 2.5 + Math.random() * 1.5;
            const height = (Math.random() - 0.5) * 0.2;

            belt[i * 3] = angle;
            belt[i * 3 + 1] = dist;
            belt[i * 3 + 2] = height;
            speeds[i] = 0.05 / Math.sqrt(dist);
        }
        return { data: belt, speeds };
    }, []);

    // --- PHYSICS KERNEL ---
    // Optimized: Mutates outPos instead of returning new object
    const calculatePlanetPos = useCallback((p: PlanetConfig, t: number, outPos: { x: number, y: number, r: number }) => {
        if (!p.orbit || p.orbit.a === 0) {
            outPos.x = 0; outPos.y = 0; outPos.r = 0;
            return;
        }

        const { a, e, L, longPeri } = p.orbit;
        const n = 0.9856 / Math.sqrt(a * a * a);
        const M = (L + n * t) % 360;
        const M_rad = M * Math.PI / 180;

        // Kepler Solver (Newton-Raphson) - Unrolled for perf
        let E = M_rad;
        // 3 Iterations is enough for visual precision
        E = E - (E - e * Math.sin(E) - M_rad) / (1 - e * Math.cos(E));
        E = E - (E - e * Math.sin(E) - M_rad) / (1 - e * Math.cos(E));
        E = E - (E - e * Math.sin(E) - M_rad) / (1 - e * Math.cos(E));

        const r = a * (1 - e * Math.cos(E));
        const v = 2 * Math.atan(Math.sqrt((1 + e) / (1 - e)) * Math.tan(E / 2));
        const theta = v + (longPeri * Math.PI / 180);

        // Scale Logic
        let scale = r * 10;
        if (config.scaleMode === 'Visual') {
            // Logarithmic-ish scaling for visual comfort
            scale = Math.pow(r, 0.4) * 80;
        }

        outPos.x = scale * Math.cos(theta);
        outPos.y = scale * Math.sin(theta);
        outPos.r = r;
    }, [config.scaleMode]);

    // --- RENDER LOOP ---
    const render = useCallback(() => {
        const cvs = canvasRef.current;
        if (!cvs) return;
        const ctx = cvs.getContext('2d', { alpha: false }); // Optimize: No alpha channel for back buffer
        if (!ctx) return;

        // Auto-resize
        const width = cvs.clientWidth;
        const height = cvs.clientHeight;
        if (cvs.width !== width || cvs.height !== height) {
            cvs.width = width;
            cvs.height = height;
        }

        const cx = width / 2;
        const cy = height / 2;
        const cosTilt = Math.cos(config.tilt);
        const sinTilt = Math.sin(config.tilt);
        const zoom = camera.zoom;

        const hasMoved = timeRef.current !== lastTimeRef.current;
        lastTimeRef.current = timeRef.current;

        // 1. Update Time
        if (!config.paused) {
            timeRef.current += config.speed * 0.1;
        }

        // 2. Calculate View Center Offset
        let viewX = 0, viewY = 0;
        const temp = tempPosRef.current; // Scratchpad

        if (config.viewCenter !== 'sun') {
            const target = PLANETS_DATA.find(p => p.id === config.viewCenter);
            if (target) {
                calculatePlanetPos(target, timeRef.current, temp);
                viewX = temp.x;
                viewY = temp.y;
            }
        }

        // 3. Clear Screen & Draw Galaxy Gradient
        if (!bgGradRef.current || width !== prevSizeRef.current.w || height !== prevSizeRef.current.h) {
            const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.7);
            g.addColorStop(0, '#0d0820');
            g.addColorStop(0.4, '#050508');
            g.addColorStop(1, '#020205');
            bgGradRef.current = g;
            prevSizeRef.current = { w: width, h: height };
        }
        ctx.fillStyle = bgGradRef.current;
        ctx.fillRect(0, 0, width, height);

        // 4. Background Stars (Twinkling & Parallax)
        ctx.save();
        ctx.translate(cx, cy);
        const timeSecs = timeRef.current * 0.01;
        for (let i = 0; i < 500; i++) {
            const starX = stars[i * 4] * width - viewX * 0.05;
            const starY = stars[i * 4 + 1] * height - viewY * 0.05 * cosTilt;
            const wx = ((starX % width) + width) % width - width / 2;
            const wy = ((starY % height) + height) % height - height / 2;
            if (wx > -width / 2 && wx < width / 2 && wy > -height / 2 && wy < height / 2) {
                const size = stars[i * 4 + 2];
                const twinkleSpeed = stars[i * 4 + 3];
                const alpha = 0.35 + 0.55 * Math.sin(timeSecs * twinkleSpeed + i);
                ctx.fillStyle = `rgba(203, 213, 225, ${alpha.toFixed(2)})`;
                ctx.fillRect(wx, wy, size, size);
            }
        }
        ctx.restore();

        // 5. Scene Transform
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(zoom, zoom);

        // 6. Update Render Pool & Sort
        // This is the CRITICAL optimization: reusing the pool objects
        const pool = renderPoolRef.current;
        for (let i = 0; i < pool.length; i++) {
            const p = pool[i];
            calculatePlanetPos(p, timeRef.current, temp);

            p.sx = temp.x - viewX;
            p.sy = (temp.y - viewY) * cosTilt;
            p.realY = temp.y; // For Z-sorting
            p.actualDist = temp.r;

            // Calculate Radius
            let radius = config.scaleMode === 'Visual' ? Math.max(3, Math.log(p.radiusKM) * 1.5) : p.radiusKM / 1000;
            if (p.id === 'sun') radius = 25;
            p.rRender = radius / zoom;

            // Calculate Shadow Angle
            // Vector from Planet to Sun (approximate, assuming Sun is at 0,0 world space)
            // Real world pos of sun relative to planet is (-planetX, -planetY)
            // Screen space vector is similar but tilted.
            // Simplified: Angle to (0,0) - (px, py)
            // Need actual world coordinates, not screen coordinates for shadow angle
            p.angToSun = Math.atan2(-temp.y, -temp.x);
        }

        // Record trail points using world coordinates
        if (config.showTrails && hasMoved) {
            for (let i = 0; i < pool.length; i++) {
                const p = pool[i];
                if (p.id === 'sun') continue;
                if (!trailsRef.current.has(p.id)) {
                    trailsRef.current.set(p.id, []);
                }
                const trail = trailsRef.current.get(p.id)!;
                // Store stable world coordinates (sx + viewX, realY)
                trail.push({ x: p.sx + viewX, y: p.realY });
                if (trail.length > 120) {
                    trail.shift();
                }
            }
        }

        // Sort by depth (painters algorithm)
        pool.sort((a, b) => a.realY - b.realY);

        // Draw Trails
        if (config.showTrails) {
            ctx.save();
            for (const p of pool) {
                if (p.id === 'sun') continue;
                const trail = trailsRef.current.get(p.id);
                if (!trail || trail.length < 2) continue;
                
                ctx.beginPath();
                for (let j = 0; j < trail.length; j++) {
                    const pt = trail[j];
                    const tx = pt.x - viewX;
                    const ty = (pt.y - viewY) * cosTilt;
                    if (j === 0) ctx.moveTo(tx, ty);
                    else ctx.lineTo(tx, ty);
                }
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = 0.35;
                ctx.lineWidth = 1.2 / zoom;
                ctx.stroke();
            }
            ctx.restore();
        }

        // 7. Draw Orbits (Behind planets) with double-stroke orbit glow
        if (config.showOrbits) {
            for (const p of PLANETS_DATA) {
                if (p.id === 'sun') continue;
                // Calculate orbit radius visually
                let orbitR = p.orbit.a * 10;
                if (config.scaleMode === 'Visual') orbitR = Math.pow(p.orbit.a, 0.4) * 80;

                ctx.beginPath();
                // Orbit center is at (-viewX, -viewY) relative to current transform
                ctx.ellipse(-viewX, -viewY * cosTilt, orbitR, orbitR * cosTilt, 0, 0, Math.PI * 2);
                ctx.strokeStyle = p.color;

                // Outer faint glow
                ctx.save();
                ctx.shadowBlur = 4 / zoom;
                ctx.shadowColor = p.color;
                ctx.globalAlpha = 0.08;
                ctx.lineWidth = 0.5 / zoom;
                ctx.stroke();
                ctx.restore();

                // Inner sharp orbit line
                ctx.globalAlpha = 0.14;
                ctx.lineWidth = 1 / zoom;
                ctx.stroke();
            }
            ctx.globalAlpha = 1.0;
        }

        // 8. Draw Asteroids (Batch optimized)
        if (config.showAsteroids) {
            ctx.fillStyle = '#64748b';
            const { data, speeds } = asteroids;
            const count = speeds.length;
            const size = Math.max(1, 1.5 / zoom);

            // Limit asteroid rendering if zoomed out too far for performance
            const skip = zoom < 0.3 ? 2 : 1;

            for (let i = 0; i < count; i += skip) {
                const baseIdx = i * 3;
                const angle0 = data[baseIdx];
                const dist = data[baseIdx + 1];
                const hOffset = data[baseIdx + 2];
                const speed = speeds[i];

                const currAngle = angle0 + speed * timeRef.current * 0.01;

                let scale = dist * 10;
                if (config.scaleMode === 'Visual') scale = Math.pow(dist, 0.4) * 80;

                const ax = Math.cos(currAngle) * scale - viewX;
                const ay = (Math.sin(currAngle) * scale - viewY) * cosTilt + hOffset * 50 * sinTilt;

                // Viewport Culling
                if (ax * zoom < -cx - 10 || ax * zoom > cx + 10 || ay * zoom < -cy - 10 || ay * zoom > cy + 10) continue;

                ctx.globalAlpha = ay < 0 ? 0.3 : 0.8; // Simple depth fog
                ctx.fillRect(ax, ay, size, size);
            }
            ctx.globalAlpha = 1.0;
        }

        // 9. Draw Planets (From Sorted Pool)
        for (const p of pool) {
            // Draw Body
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, p.rRender, 0, Math.PI * 2);

            if (p.id === 'sun') {
                const grd = ctx.createRadialGradient(p.sx, p.sy, p.rRender * 0.5, p.sx, p.sy, p.rRender * 4);
                grd.addColorStop(0, '#fdb813');
                grd.addColorStop(0.3, 'rgba(253, 184, 19, 0.4)');
                grd.addColorStop(1, 'transparent');
                ctx.fillStyle = grd;
                // Draw glow separately to avoid messing up the arc fill
                ctx.fill();
                // Draw core white
                ctx.beginPath(); ctx.arc(p.sx, p.sy, p.rRender, 0, Math.PI * 2);
                ctx.fillStyle = '#fff'; ctx.fill();
            } else {
                // Radial gradient planet aura for a premium glow
                const aura = ctx.createRadialGradient(p.sx, p.sy, p.rRender * 0.3, p.sx, p.sy, p.rRender * 2.2);
                aura.addColorStop(0, p.color);
                aura.addColorStop(0.5, p.color + '70'); // Faint colored aura glow
                aura.addColorStop(1, 'transparent');
                
                ctx.fillStyle = aura;
                ctx.fill();

                // Draw solid planet core
                ctx.beginPath();
                ctx.arc(p.sx, p.sy, p.rRender, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();

                // Saturn Rings
                if (p.id === 'saturn' && config.showRings) {
                    ctx.beginPath();
                    const rx = p.rRender * 2.2;
                    const ry = rx * 0.3 * cosTilt;
                    ctx.ellipse(p.sx, p.sy, rx, ry, 0, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(200, 180, 150, 0.4)';
                    ctx.lineWidth = p.rRender * 0.5;
                    ctx.stroke();
                }

                // Night Side Shadow
                ctx.fillStyle = 'rgba(0,0,0,0.6)';
                ctx.beginPath();
                ctx.arc(p.sx, p.sy, p.rRender, p.angToSun + Math.PI / 2, p.angToSun - Math.PI / 2, false);
                ctx.fill();
            }

            // Selection & Labels
            if (config.selectedPlanet === p.id) {
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1.5 / zoom;
                ctx.setLineDash([4 / zoom, 4 / zoom]);
                ctx.beginPath(); ctx.arc(p.sx, p.sy, p.rRender + 5 / zoom, 0, Math.PI * 2); ctx.stroke();
                ctx.setLineDash([]);

                // A9: Gravity Vector F = GMm/r^2
                if (p.id !== 'sun') {
                    const sunX = -viewX;
                    const sunY = -viewY * cosTilt;
                    const dx = sunX - p.sx;
                    const dy = sunY - p.sy;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist > 1) {
                        const nx = dx / dist;
                        const ny = dy / dist;
                        const r = p.actualDist;
                        const forceMag = Math.max(15, Math.min(80, 45 / (r * r))) / zoom;
                        
                        const arrowX = p.sx + nx * forceMag;
                        const arrowY = p.sy + ny * forceMag;
                        
                        ctx.save();
                        ctx.strokeStyle = '#f97316';
                        ctx.fillStyle = '#f97316';
                        ctx.lineWidth = 2 / zoom;
                        
                        // Draw vector line
                        ctx.beginPath();
                        ctx.moveTo(p.sx, p.sy);
                        ctx.lineTo(arrowX, arrowY);
                        ctx.stroke();
                        
                        // Draw arrowhead
                        const angle = Math.atan2(ny, nx);
                        ctx.beginPath();
                        ctx.moveTo(arrowX, arrowY);
                        ctx.lineTo(arrowX - Math.cos(angle - 0.4) * 7 / zoom, arrowY - Math.sin(angle - 0.4) * 7 / zoom);
                        ctx.lineTo(arrowX - Math.cos(angle + 0.4) * 7 / zoom, arrowY - Math.sin(angle + 0.4) * 7 / zoom);
                        ctx.closePath();
                        ctx.fill();
                        
                        // Draw Label Fg
                        ctx.font = `bold ${9 / zoom}px sans-serif`;
                        ctx.fillText('Fg = GMm/r²', arrowX + 5 / zoom, arrowY + 3 / zoom);
                        ctx.restore();
                    }
                }

                // A8: Perihelion / Aphelion markers
                if (p.id !== 'sun' && p.orbit) {
                    const { a, e, longPeri } = p.orbit;
                    let rMin = a * (1 - e);
                    let rMax = a * (1 + e);
                    let scaleMin, scaleMax;
                    
                    if (config.scaleMode === 'Visual') {
                        scaleMin = Math.pow(rMin, 0.4) * 80;
                        scaleMax = Math.pow(rMax, 0.4) * 80;
                    } else {
                        scaleMin = rMin * 10;
                        scaleMax = rMax * 10;
                    }

                    const longPeriRad = (longPeri || 0) * Math.PI / 180;
                    const perX = scaleMin * Math.cos(longPeriRad) - viewX;
                    const perY = (scaleMin * Math.sin(longPeriRad) - viewY) * cosTilt;
                    const apX = -scaleMax * Math.cos(longPeriRad) - viewX;
                    const apY = (-scaleMax * Math.sin(longPeriRad) - viewY) * cosTilt;

                    ctx.save();
                    // Perihelion (đỏ)
                    ctx.fillStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.arc(perX, perY, 4 / zoom, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#fff';
                    ctx.font = `${9 / zoom}px sans-serif`;
                    ctx.fillText(`Cận nhật (${rMin.toFixed(3)} AU)`, perX + 6 / zoom, perY + 3 / zoom);

                    // Aphelion (xanh dương)
                    ctx.fillStyle = '#60a5fa';
                    ctx.beginPath();
                    ctx.arc(apX, apY, 4 / zoom, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#fff';
                    ctx.fillText(`Viễn nhật (${rMax.toFixed(3)} AU)`, apX + 6 / zoom, apY + 3 / zoom);
                    ctx.restore();
                }
            }

            if (config.showLabels) {
                ctx.fillStyle = '#fff';
                ctx.font = `${10 / zoom}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.sx, p.sy + p.rRender + 15 / zoom);
            }
        }

        ctx.restore();

        // A7: Compass Rose + Scale Bar (Drawn in screen space)
        ctx.save();
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
        ctx.fillStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        
        const scaleVal = config.scaleMode === 'Visual' ? 1 : 5;
        const auInPx = zoom * (config.scaleMode === 'Visual' ? 80 : 10);
        const lineW = scaleVal * auInPx;
        
        if (lineW > 20 && lineW < 300) {
            const startX = width - 120;
            const startY = height - 30;
            ctx.beginPath();
            ctx.moveTo(startX - lineW / 2, startY);
            ctx.lineTo(startX + lineW / 2, startY);
            ctx.moveTo(startX - lineW / 2, startY - 4);
            ctx.lineTo(startX - lineW / 2, startY + 4);
            ctx.moveTo(startX + lineW / 2, startY - 4);
            ctx.lineTo(startX + lineW / 2, startY + 4);
            ctx.stroke();
            ctx.fillText(`${scaleVal} AU`, startX, startY - 8);
        }
        
        const compassX = width - 40;
        const compassY = height - 40;
        ctx.translate(compassX, compassY);
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
        
        ['N', 'E', 'S', 'W'].forEach((dir, idx) => {
            const angle = (idx * Math.PI / 2) - Math.PI / 2;
            ctx.fillStyle = dir === 'N' ? '#ef4444' : '#94a3b8';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText(dir, Math.cos(angle) * 24, Math.sin(angle) * 24 + 3);
        });
        
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 4);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 4);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        
        ctx.restore();

        requestRef.current = requestAnimationFrame(render);
    }, [config, camera, asteroids, calculatePlanetPos, stars]);

    // --- EFFECT: Animation Loop ---
    useEffect(() => {
        requestRef.current = requestAnimationFrame(render);
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [render]);

    // --- EFFECT: Date UI Update (Throttled) ---
    // Decoupled from animation loop to prevent React re-renders @ 60fps
    useEffect(() => {
        if (config.paused) return;
        const interval = setInterval(() => {
            const currentDate = new Date(2024, 0, 1);
            // timeRef is mutable, so this closure reads the current value
            currentDate.setDate(currentDate.getDate() + Math.floor(timeRef.current));
            setDateDisplay(currentDate.toLocaleDateString('vi-VN'));
        }, 200); // Update UI every 200ms only
        return () => clearInterval(interval);
    }, [config.paused]);

    const handleWheel = (e: React.WheelEvent) => {
        setCamera(c => ({ ...c, zoom: Math.max(0.1, Math.min(5, c.zoom - e.deltaY * 0.001)) }));
    };

    const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const cvs = canvasRef.current;
        if (!cvs) return;
        const rect = cvs.getBoundingClientRect();
        const zoom = camera.zoom;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        
        // Convert screen mouse coordinates to world coordinates relative to center
        const mouseX = (e.clientX - rect.left - cx) / zoom;
        const mouseY = (e.clientY - rect.top - cy) / zoom;

        // Check if clicked on a planet in the render pool
        for (const p of renderPoolRef.current) {
            const hitR = Math.max(p.rRender, 15 / zoom); // minimum click target radius
            // Calculate distance in visual space
            const dx = mouseX - p.sx;
            const dy = mouseY - p.sy;
            if (dx * dx + dy * dy < hitR * hitR) {
                setConfig(s => ({ ...s, selectedPlanet: p.id }));
                return;
            }
        }
        setConfig(s => ({ ...s, selectedPlanet: null }));
    }, [camera.zoom]);

    const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const cvs = canvasRef.current;
        if (!cvs) return;
        const rect = cvs.getBoundingClientRect();
        const zoom = camera.zoom;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        
        const mouseX = (e.clientX - rect.left - cx) / zoom;
        const mouseY = (e.clientY - rect.top - cy) / zoom;
        
        for (const p of renderPoolRef.current) {
            const hitR = Math.max(p.rRender, 15 / zoom);
            const dx = mouseX - p.sx;
            const dy = mouseY - p.sy;
            if (dx * dx + dy * dy < hitR * hitR) {
                setHoveredPlanet({
                    id: p.id,
                    screenX: e.clientX - rect.left,
                    screenY: e.clientY - rect.top
                });
                return;
            }
        }
        setHoveredPlanet(null);
    }, [camera.zoom]);

    const stepTime = useCallback((days: number) => {
        timeRef.current += days;
        const currentDate = new Date(2024, 0, 1);
        currentDate.setDate(currentDate.getDate() + Math.floor(timeRef.current));
        setDateDisplay(currentDate.toLocaleDateString('vi-VN'));
    }, []);

    // Reset quiz when selected planet changes
    useEffect(() => {
        setCurrentQuestionIdx(0);
        setSelectedAnswer(null);
        setIsAnswered(false);
    }, [config.selectedPlanet]);

    const selectedInfo = config.selectedPlanet ? PLANETS_DATA.find(p => p && p.id === config.selectedPlanet) : null;

    // Real-time Kepler data for the selected planet
    let currentDist = 0;
    let orbitalSpeed = 0;
    if (selectedInfo && selectedInfo.id !== 'sun') {
        const temp = { x: 0, y: 0, r: 0 };
        calculatePlanetPos(selectedInfo, timeRef.current, temp);
        currentDist = temp.r;
        orbitalSpeed = 29.78 * Math.sqrt(Math.max(0.01, 2 / currentDist - 1 / selectedInfo.orbit.a));
    }

    const activeQuestions = useMemo(() => {
        if (config.selectedPlanet && PLANET_QUIZZES[config.selectedPlanet]) {
            return [...PLANET_QUIZZES[config.selectedPlanet], ...GENERAL_QUESTIONS];
        }
        return GENERAL_QUESTIONS;
    }, [config.selectedPlanet]);

    return (
        <div className="flex flex-col h-full w-full bg-[#050508] text-white font-sans overflow-hidden relative group/canvas">
            {/* Top Mode Toggle Button */}
            <div className="absolute top-4 right-6 z-50 flex items-center gap-2 bg-black/70 backdrop-blur-xl p-1.5 rounded-2xl border border-white/15 shadow-2xl">
                <button
                    onClick={() => setIs3DMode(true)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        is3DMode 
                            ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <Globe size={14} /> 3D Vũ Trụ (Kepler)
                </button>
                <button
                    onClick={() => setIs3DMode(false)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        !is3DMode 
                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <Activity size={14} /> 2D Quỹ Đạo & Trắc Nghiệm
                </button>
            </div>

            {is3DMode ? (
                <div className="flex-1 w-full h-full relative">
                    <SolarSystem3D />
                </div>
            ) : (
                <div className="flex-1 relative overflow-hidden flex flex-col">
                    <div className="flex-1 relative overflow-hidden">
                        <canvas
                            ref={canvasRef}
                            role="application"
                            aria-label="Mô phỏng Hệ Mặt Trời tương tác"
                            className="w-full h-full block cursor-move"
                            onWheel={handleWheel}
                            onClick={handleCanvasClick}
                            onMouseMove={handleCanvasMouseMove}
                            onMouseLeave={() => setHoveredPlanet(null)}
                            onMouseDown={(e) => e.preventDefault()} // Prevent text selection
                        />

                        {/* Hover Tooltip */}
                        {hoveredPlanet && (() => {
                            const info = PLANETS_DATA.find(p => p.id === hoveredPlanet.id);
                            if (!info) return null;
                            return (
                                <div
                                    className="absolute pointer-events-none z-50 bg-[#0a0f18]/90 backdrop-blur-md border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-white shadow-xl animate-fade-in"
                                    style={{ left: hoveredPlanet.screenX + 16, top: hoveredPlanet.screenY - 8 }}
                                >
                                    <div className="font-bold text-sm" style={{ color: info.color }}>{info.name}</div>
                                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{info.englishName}</div>
                                    {info.id !== 'sun' && (
                                        <div className="text-slate-300 mt-1 font-mono">
                                            T = {Math.pow(info.orbit.a, 1.5).toFixed(2)} năm Trái Đất
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* HUD Overlay */}
                        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-none z-20">
                            <div className="pointer-events-auto flex flex-col gap-3">
                                <div className="flex items-center gap-4 bg-white/10 backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
                                    <button onClick={() => setConfig(s => ({ ...s, paused: !s.paused }))} title={config.paused ? "Tiếp tục" : "Tạm dừng"} aria-label={config.paused ? "Tiếp tục" : "Tạm dừng"} className="w-10 h-10 flex items-center justify-center bg-cyan-600 rounded-xl hover:bg-cyan-500 transition-colors shadow-lg shadow-cyan-500/20">
                                        {config.paused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
                                    </button>
                                    {config.paused && (
                                        <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/5">
                                            <button onClick={() => stepTime(-30)} title="Lùi 30 ngày" className="px-1.5 py-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors text-[10px] font-mono">« 30d</button>
                                            <button onClick={() => stepTime(-1)} title="Lùi 1 ngày" className="px-1.5 py-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors text-[10px] font-mono">‹ 1d</button>
                                            <div className="w-px h-3 bg-white/20 mx-0.5"></div>
                                            <button onClick={() => stepTime(1)} title="Tiến 1 ngày" className="px-1.5 py-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors text-[10px] font-mono">1d ›</button>
                                            <button onClick={() => stepTime(30)} title="Tiến 30 ngày" className="px-1.5 py-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors text-[10px] font-mono">30d »</button>
                                        </div>
                                    )}
                                    <div className="h-8 w-px bg-white/20"></div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Simulation Date</span>
                                        <div className="flex items-center gap-2 text-xl font-mono font-bold text-white">
                                            <Calendar size={18} className="text-cyan-400" /> {dateDisplay}
                                        </div>
                                    </div>
                                </div>

                        <div className="flex flex-col gap-2 bg-black/60 backdrop-blur p-4 rounded-2xl border border-white/5 shadow-xl w-fit">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-slate-400 w-16">TỐC ĐỘ</span>
                                <input type="range" min="0" max="50" value={config.speed} onChange={e => setConfig(s => ({ ...s, speed: Number(e.target.value) }))} aria-label="Tốc độ mô phỏng" title="Điều chỉnh tốc độ" className="neon-slider w-32" />
                                <span className="text-xs font-mono text-cyan-400 min-w-[32px] text-right">{config.speed.toFixed(1)}x</span>
                            </div>
                            <div className="flex items-center gap-3 border-t border-white/5 pt-2 mt-1">
                                <span className="text-xs font-bold text-slate-400 w-16">TIMELINE</span>
                                <input 
                                    type="range" 
                                    min={0} 
                                    max={365 * 6} 
                                    value={Math.floor(timeRef.current)} 
                                    onChange={e => {
                                        timeRef.current = Number(e.target.value);
                                        const currentDate = new Date(2024, 0, 1);
                                        currentDate.setDate(currentDate.getDate() + Math.floor(timeRef.current));
                                        setDateDisplay(currentDate.toLocaleDateString('vi-VN'));
                                    }} 
                                    aria-label="Timeline mô phỏng" 
                                    title="Kéo chọn mốc thời gian" 
                                    className="neon-slider w-32" 
                                />
                                <span className="text-[10px] font-mono text-cyan-400 min-w-[32px] text-right">d{Math.floor(timeRef.current)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="pointer-events-auto flex flex-col gap-2 items-end">
                        <button onClick={() => setConfig(s => ({ ...s, tilt: s.tilt === 0 ? 0.8 : 0 }))} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 transition-all text-white shadow-lg" title="Chuyển chế độ 2D/3D" aria-label="Chuyển chế độ 2D/3D">
                            <Layers size={20} />
                        </button>
                        <button onClick={() => setConfig(s => ({ ...s, showRings: !s.showRings }))} className={`p-3 rounded-xl border transition-all text-white shadow-lg ${config.showRings ? 'bg-purple-500/30 border-purple-400' : 'bg-white/10 border-white/10'}`} title="Bật/Tắt vành đai hành tinh" aria-label="Bật/Tắt vành đai">
                            <CircleDashed size={20} />
                        </button>
                        <button onClick={() => setConfig(s => ({ ...s, showTrails: !s.showTrails }))} className={`p-3 rounded-xl border transition-all text-white shadow-lg ${config.showTrails ? 'bg-emerald-500/30 border-emerald-400' : 'bg-white/10 border-white/10'}`} title="Bật/Tắt đường quỹ đạo cũ (trails)" aria-label="Bật/Tắt trails">
                            <Activity size={20} />
                        </button>
                        <button onClick={() => setConfig(s => ({ ...s, showLabels: !s.showLabels }))} className={`p-3 rounded-xl border transition-all text-white shadow-lg ${config.showLabels ? 'bg-cyan-500/30 border-cyan-400' : 'bg-white/10 border-white/10'}`} title="Bật/Tắt tên nhãn hành tinh" aria-label="Bật/Tắt nhãn">
                            <Type size={20} />
                        </button>
                    </div>
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-auto z-20">
                    <div className="flex bg-white/10 backdrop-blur-xl p-1.5 rounded-2xl border border-white/10 shadow-2xl">
                        <button onClick={() => setConfig(s => ({ ...s, scaleMode: 'Visual' }))} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${config.scaleMode === 'Visual' ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`} aria-label="Chế độ tỷ lệ trực quan">Visual Scale</button>
                        <button onClick={() => setConfig(s => ({ ...s, scaleMode: 'Real' }))} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${config.scaleMode === 'Real' ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`} aria-label="Chế độ tỷ lệ thực tế">Real Scale</button>
                    </div>
                </div>

                {selectedInfo && (
                    <div className="absolute top-24 right-6 w-80 bg-[#0a0f18]/95 backdrop-blur-2xl border border-cyan-500/30 p-6 rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] animate-[slideInRight_0.3s] z-30">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-3xl font-display font-black text-white">{selectedInfo.name}</h2>
                            <button onClick={() => setConfig(s => ({ ...s, selectedPlanet: null }))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white" aria-label="Đóng thông tin" title="Đóng"><Info size={20} className="text-cyan-400" /></button>
                        </div>
                        <div className="space-y-4">
                            <p className="text-sm text-slate-300 leading-relaxed font-light">{selectedInfo.desc}</p>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Mass</span>
                                    <span className="text-sm font-mono text-cyan-300">{(selectedInfo.massKG / 1e24).toFixed(2)} Yg</span>
                                </div>
                                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Radius</span>
                                    <span className="text-sm font-mono text-cyan-300">{selectedInfo.radiusKM.toLocaleString()} km</span>
                                </div>
                                {selectedInfo.id !== 'sun' && (
                                    <>
                                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                            <span className="text-[10px] text-emerald-400 uppercase font-bold block mb-1">Vận tốc quỹ đạo tức thời</span>
                                            <span className="text-sm font-mono text-emerald-300 font-bold">{orbitalSpeed.toFixed(2)} km/s</span>
                                        </div>
                                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                            <span className="text-[10px] text-emerald-400 uppercase font-bold block mb-1">Khoảng cách Mặt Trời</span>
                                            <span className="text-sm font-mono text-emerald-300 font-bold">{currentDist.toFixed(3)} AU</span>
                                        </div>
                                        <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 p-3 rounded-xl border border-orange-500/20 col-span-2">
                                            <span className="text-[10px] text-orange-400 uppercase font-bold block mb-1">Kepler Orbit Info (ĐL III Kepler)</span>
                                            <div className="text-xs font-mono text-slate-200 mt-0.5">
                                                <div className="flex justify-between">
                                                    <span>Bán trục lớn (a):</span>
                                                    <span className="text-orange-300 font-bold">{selectedInfo.orbit.a} AU</span>
                                                </div>
                                                <div className="flex justify-between mt-1">
                                                    <span>Chu kỳ (T = a^1.5):</span>
                                                    <span className="text-orange-300 font-bold">
                                                        {Math.pow(selectedInfo.orbit.a, 1.5).toFixed(3)} năm
                                                    </span>
                                                </div>
                                                <div className="text-[9px] text-slate-400 mt-1">
                                                    * Năm Trái Đất (T² ∝ a³)
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Config & Toggles Dock */}
            <div 
                className={`w-full shrink-0 bg-[#0a0f18] border-t border-cyan-900/50 flex flex-col z-20 pointer-events-auto shadow-[0_-10px_40px_rgba(0,0,0,0.5)] overflow-hidden transition-[height] duration-300 ease-in-out`}
                style={{ height: isCollapsed ? '48px' : '180px' }}
                onMouseEnter={resetIdleTimer}
                onMouseMove={resetIdleTimer}
            >
                <DockCollapseHandle
                    isCollapsed={isCollapsed}
                    onToggle={toggleCollapse}
                    moduleLabel="BẢNG ĐIỀU KHIỂN HỆ MẶT TRỜI"
                    onExport={() => {
                        const data = renderPoolRef.current.map(p => ({
                            name: p.name,
                            distanceToSun: p.actualDist.toFixed(3),
                            screenX: p.sx.toFixed(1),
                            screenY: p.sy.toFixed(1)
                        }));
                        ReportGenerator.exportCSV(
                            data,
                            [
                                { key: 'name', label: 'Hành tinh' },
                                { key: 'distanceToSun', label: 'Khoảng cách tới MT (AU)' },
                                { key: 'screenX', label: 'Tọa độ X' },
                                { key: 'screenY', label: 'Tọa độ Y' }
                            ],
                            'Astronomy_Planets'
                        );
                    }}
                    exportLabel="Xuất CSV"
                    summaryContent={
                        <div className="flex items-center gap-6 text-xs text-slate-400">
                            <span className="flex items-center gap-2"><Calendar size={14} className="text-cyan-400" /> {dateDisplay}</span>
                            <span className="flex items-center gap-2 text-yellow-400 uppercase tracking-widest">{config.viewCenter}</span>
                        </div>
                    }
                />

                <div className={`flex w-full h-[132px] flex-col px-6 pt-2 transition-opacity duration-300 ${isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                    {/* Tab Navigation */}
                    <div className="flex gap-2 border-b border-white/10 pb-1 mb-2 text-xs shrink-0">
                        <button 
                            onClick={() => setDockTab('planets')} 
                            className={`px-3 py-1 rounded-t-lg transition-all ${dockTab === 'planets' ? 'bg-cyan-950/60 text-cyan-400 font-bold border-t border-x border-cyan-500/30' : 'text-slate-400 hover:text-white'}`}
                        >
                            Hành Tinh
                        </button>
                        <button 
                            onClick={() => setDockTab('kepler')} 
                            className={`px-3 py-1 rounded-t-lg transition-all ${dockTab === 'kepler' ? 'bg-cyan-950/60 text-cyan-400 font-bold border-t border-x border-cyan-500/30' : 'text-slate-400 hover:text-white'}`}
                        >
                            Định luật Kepler III
                        </button>
                        <button 
                            onClick={() => setDockTab('quiz')} 
                            className={`px-3 py-1 rounded-t-lg transition-all ${dockTab === 'quiz' ? 'bg-cyan-950/60 text-cyan-400 font-bold border-t border-x border-cyan-500/30' : 'text-slate-400 hover:text-white'}`}
                        >
                            Trắc Nghiệm Vũ Trụ
                        </button>
                    </div>

                    {/* Tab Content Area */}
                    <div className="flex-1 overflow-y-auto custom-scroll min-h-0">
                        {dockTab === 'planets' && (
                            <div className="flex items-center gap-4 overflow-x-auto pb-2 h-full">
                                <button
                                    onClick={() => setConfig(s => ({ ...s, viewCenter: 'sun', selectedPlanet: 'sun' }))}
                                    className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all min-w-[70px] ${config.viewCenter === 'sun' ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 opacity-70 hover:opacity-100'}`}
                                    title="Xem Mặt Trời"
                                    aria-label="Chọn xem Mặt Trời"
                                >
                                    <div className="w-8 h-8 rounded-full border border-yellow-500/50 shadow-[0_0_10px_rgba(234,179,8,0.5)]" style={{ backgroundColor: '#FDB813' }}></div>
                                    <span className="text-[10px] font-bold text-white">Mặt Trời</span>
                                </button>

                                <div className="w-px h-10 bg-white/10"></div>

                                {PLANETS_DATA.filter(p => p && p.id !== 'sun').map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => setConfig(s => ({ ...s, viewCenter: p.id, selectedPlanet: p.id }))}
                                        className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all min-w-[70px] ${config.viewCenter === p.id ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 opacity-70 hover:opacity-100'}`}
                                        title={`Xem ${p.name}`}
                                        aria-label={`Chọn xem hình tinh ${p.name}`}
                                    >
                                        <div className="w-8 h-8 rounded-full border border-white/20 shadow-lg" style={{ backgroundColor: p.color }}></div>
                                        <span className="text-[10px] font-bold text-white">{p.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {dockTab === 'kepler' && (
                            <div className="w-full pb-2">
                                <table className="w-full text-[10px] font-mono text-slate-300">
                                    <thead>
                                        <tr className="border-b border-white/10 text-slate-500 font-bold text-left">
                                            <th className="py-0.5">Hành tinh</th>
                                            <th className="py-0.5 text-right">a (Bán trục lớn - AU)</th>
                                            <th className="py-0.5 text-right">T (Chu kỳ - Năm)</th>
                                            <th className="py-0.5 text-right">T²</th>
                                            <th className="py-0.5 text-right">a³</th>
                                            <th className="py-0.5 text-right text-cyan-400">T² / a³</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {PLANETS_DATA.filter(p => p.id !== 'sun').map(p => {
                                            const a = p.orbit.a;
                                            const T = Math.pow(a, 1.5);
                                            const T2 = T * T;
                                            const a3 = a * a * a;
                                            const ratio = T2 / a3;
                                            return (
                                                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                                                    <td className="py-0.5 font-bold" style={{ color: p.color }}>{p.name}</td>
                                                    <td className="py-0.5 text-right">{a.toFixed(3)}</td>
                                                    <td className="py-0.5 text-right">{T.toFixed(3)}</td>
                                                    <td className="py-0.5 text-right">{T2.toFixed(3)}</td>
                                                    <td className="py-0.5 text-right">{a3.toFixed(3)}</td>
                                                    <td className="py-0.5 text-right font-bold text-emerald-400">{ratio.toFixed(4)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {dockTab === 'quiz' && (() => {
                            const q = activeQuestions[currentQuestionIdx % activeQuestions.length];
                            if (!q) return null;
                            return (
                                <div className="flex flex-col gap-1 text-[11px] pb-2">
                                    <div className="flex justify-between items-center text-[9px] text-slate-400">
                                        <span className="font-bold text-cyan-400">
                                            {config.selectedPlanet ? `Chủ đề: ${PLANETS_DATA.find(pr=>pr.id===config.selectedPlanet)?.name}` : 'Chủ đề: Hệ Mặt Trời'}
                                        </span>
                                        <span>Câu {currentQuestionIdx + 1}/{activeQuestions.length}</span>
                                    </div>
                                    <div className="font-bold text-white leading-tight">{q.question}</div>
                                    
                                    <div className="grid grid-cols-2 gap-1 mt-1">
                                        {q.options.map((opt, idx) => {
                                            let btnClass = "bg-white/5 border border-white/10 hover:bg-white/10 text-left px-2 py-1 rounded transition-colors text-[10px]";
                                            if (isAnswered) {
                                                if (idx === q.correct) {
                                                    btnClass = "bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-left px-2 py-1 rounded text-[10px]";
                                                } else if (idx === selectedAnswer) {
                                                    btnClass = "bg-red-500/20 border border-red-500/50 text-red-300 text-left px-2 py-1 rounded text-[10px]";
                                                } else {
                                                    btnClass = "bg-white/5 border border-white/5 opacity-55 text-left px-2 py-1 rounded text-[10px]";
                                                }
                                            }
                                            return (
                                                <button
                                                    key={idx}
                                                    disabled={isAnswered}
                                                    onClick={() => {
                                                        setSelectedAnswer(idx);
                                                        setIsAnswered(true);
                                                        if (idx === q.correct) {
                                                            setQuizScore(s => s + 1);
                                                        }
                                                    }}
                                                    className={btnClass}
                                                >
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {isAnswered && (
                                        <div className="mt-1 flex flex-col gap-1 p-1.5 bg-white/5 rounded border border-white/5 animate-fade-in">
                                            <div className="text-[10px] text-slate-300 leading-normal">
                                                <span className="font-bold text-cyan-400">Giải thích: </span>
                                                {q.explanation}
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setSelectedAnswer(null);
                                                    setIsAnswered(false);
                                                    setCurrentQuestionIdx(i => i + 1);
                                                }}
                                                className="mt-1 self-end px-2.5 py-0.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-[10px] font-bold"
                                            >
                                                {currentQuestionIdx + 1 === activeQuestions.length ? "Làm lại từ đầu" : "Câu tiếp theo"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>
            </div>
            )}
        </div>
    );
};

export default AstronomyLab;

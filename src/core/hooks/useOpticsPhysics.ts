import { useMemo } from 'react';
import {
    Vector2, Ray, HitResult, OpticalElement,
    vecAdd, vecScale, vecDot, vecRot,
    intersectLine, intersectCircle, intersectPolygon, intersectArc,
    calculateReflection, calculateRefraction, getCauchyIndex
} from '@/src/core/lib/OpticalEngine';

// Re-export types for convenience
export type { OpticalElement };

export const useOpticsPhysics = (elements: OpticalElement[], rayCount: number, maxBounces: number = 10, dispersion: boolean = false) => {

    return useMemo(() => {
        const segments: { p1: Vector2, p2: Vector2, color: string, intensity: number }[] = [];
        const rays: Ray[] = [];
        const events: { p: Vector2, normal: Vector2, theta1: number, theta2?: number, type: 'REFLECT' | 'REFRACT' | 'TIR' }[] = [];

        // 1. Generate Initial Rays
        elements.forEach(source => {
            const baseWavelength = source.color === '#ef4444' ? 650 : (source.color === '#a855f7' ? 400 : 532);
            
            if (source.type === 'Laser') {
                const dir = { x: Math.cos(source.rotation), y: Math.sin(source.rotation) };
                const spread = 0.1;
                
                if (dispersion) {
                    // Emit 7 wavelengths for dispersion effect
                    const wavelengths = [380, 430, 480, 530, 580, 630, 700];
                    wavelengths.forEach(wl => {
                        const origin = vecAdd({ x: source.x, y: source.y }, vecScale(dir, 25));
                        rays.push({ origin, dir, intensity: 0.8, wavelength: wl });
                    });
                } else {
                    for (let i = 0; i < rayCount; i++) {
                        const angleOffset = rayCount > 1 ? (i / (rayCount - 1) - 0.5) * spread : 0;
                        const rDir = vecRot(dir, angleOffset);
                        const origin = vecAdd({ x: source.x, y: source.y }, vecScale(dir, 25));
                        rays.push({ origin, dir: rDir, intensity: 1.0, wavelength: baseWavelength });
                    }
                }
            } else if (source.type === 'PointSource') {
                const numRays = Math.max(36, rayCount * 4); // Many rays for point source
                for (let i = 0; i < numRays; i++) {
                    const angle = (i / numRays) * Math.PI * 2;
                    const rDir = { x: Math.cos(angle), y: Math.sin(angle) };
                    rays.push({ origin: { x: source.x, y: source.y }, dir: rDir, intensity: 1.0, wavelength: baseWavelength });
                }
            } else if (source.type === 'ParallelBeam') {
                const dir = { x: Math.cos(source.rotation), y: Math.sin(source.rotation) };
                const perp = { x: -dir.y, y: dir.x };
                const w = source.params.width || 40;
                const numRays = Math.max(5, rayCount);
                for (let i = 0; i < numRays; i++) {
                    const offset = (i / (numRays - 1) - 0.5) * w;
                    const origin = vecAdd({ x: source.x, y: source.y }, vecScale(perp, offset));
                    rays.push({ origin, dir, intensity: 1.0, wavelength: baseWavelength });
                }
            } else if (source.type === 'Arrow') {
                // Arrow tip
                const h = source.params.height || 60;
                const tip = vecAdd({ x: source.x, y: source.y }, vecRot({ x: 0, y: -h/2 }, source.rotation));
                const numRays = Math.max(15, rayCount);
                for (let i = 0; i < numRays; i++) {
                    const angleOffset = (i / (numRays - 1) - 0.5) * Math.PI / 2; // 90 deg spread
                    const rDir = vecRot({ x: Math.cos(source.rotation), y: Math.sin(source.rotation) }, angleOffset);
                    rays.push({ origin: tip, dir: rDir, intensity: 1.0, wavelength: baseWavelength });
                }
            }
        });

        const q = [...rays];
        let head = 0;
        let safety = 0;

        while (head < q.length && safety < 1000) {
            safety++;
            const ray = q[head++];
            if (ray.intensity < 0.05) continue;

            let nearestHit: HitResult | null = null;
            let hitElem: OpticalElement | null = null;
            let minT = 2000;

            for (const el of elements) {
                if (el.type === 'Laser' || el.type === 'PointSource' || el.type === 'ParallelBeam' || el.type === 'Arrow') continue;
                let hit: HitResult | null = null;

                if (el.type === 'Slit') {
                    const hw = (el.params.width || 100) / 2;
                    const sw = (el.params.slitWidth || 20) / 2;
                    const dir = { x: Math.cos(el.rotation), y: Math.sin(el.rotation) };
                    // Top part
                    const p1 = vecAdd({ x: el.x, y: el.y }, vecScale(dir, -hw));
                    const p2 = vecAdd({ x: el.x, y: el.y }, vecScale(dir, -sw));
                    const hit1 = intersectLine(ray, p1, p2);
                    // Bottom part
                    const p3 = vecAdd({ x: el.x, y: el.y }, vecScale(dir, sw));
                    const p4 = vecAdd({ x: el.x, y: el.y }, vecScale(dir, hw));
                    const hit2 = intersectLine(ray, p3, p4);
                    
                    if (hit1 && hit2) hit = hit1.t < hit2.t ? hit1 : hit2;
                    else hit = hit1 || hit2;
                } else if (el.shape === 'Line') {
                    const hw = (el.params.width || 50) / 2;
                    const dir = { x: Math.cos(el.rotation), y: Math.sin(el.rotation) };
                    const p1 = vecAdd({ x: el.x, y: el.y }, vecScale(dir, -hw));
                    const p2 = vecAdd({ x: el.x, y: el.y }, vecScale(dir, hw));
                    hit = intersectLine(ray, p1, p2);
                } else if (el.shape === 'Circle') {
                    hit = intersectCircle(ray, { x: el.x, y: el.y }, el.params.radius || 50);
                } else if (el.shape === 'Arc') {
                    const r = el.params.radius || 100;
                    // For Concave/Convex, the arc spans an angle, e.g. 60 degrees
                    const span = Math.PI / 3; 
                    const startA = el.rotation - span / 2;
                    const endA = el.rotation + span / 2;
                    hit = intersectArc(ray, { x: el.x, y: el.y }, r, startA, endA);
                    
                    if (hit && el.type === 'ConvexMirror') {
                        // Invert normal for convex (reflective from outside)
                        // Actually mathematically arc normal points from center outwards.
                        // So convex (hitting from outside) normal is correct.
                        // Concave (hitting from inside) normal needs to point inwards!
                    }
                    if (hit && el.type === 'ConcaveMirror') {
                        hit.normal = vecScale(hit.normal, -1);
                    }
                } else if (el.shape === 'Rect' || el.shape === 'Poly') {
                    const verts = getVerticesForPhysics(el);
                    hit = intersectPolygon(ray, verts);
                }

                if (hit && hit.t < minT && hit.t > 0.001) {
                    minT = hit.t; nearestHit = hit; hitElem = el;
                }
            }

            const endPoint = vecAdd(ray.origin, vecScale(ray.dir, minT));
            const color = nmToColor(ray.wavelength);
            segments.push({ p1: ray.origin, p2: endPoint, color, intensity: ray.intensity });

            if (nearestHit && hitElem) {
                // Calculate incident angle
                let dot = vecDot(ray.dir, nearestHit.normal);
                let normal = nearestHit.normal;
                if (dot > 0) { normal = vecScale(normal, -1); dot = -dot; }
                const theta1 = Math.acos(Math.abs(dot));

                if (hitElem.type === 'Mirror' || hitElem.type === 'ConcaveMirror' || hitElem.type === 'ConvexMirror') {
                    const rDir = calculateReflection(ray.dir, nearestHit.normal);
                    q.push({ origin: nearestHit.point, dir: rDir, intensity: ray.intensity * 0.95, wavelength: ray.wavelength });
                    if (rayCount === 1) events.push({ p: nearestHit.point, normal, theta1, type: 'REFLECT' });
                } else if (hitElem.type === 'Screen' || hitElem.type === 'Slit') {
                    // Absorbs the ray
                    if (rayCount === 1) events.push({ p: nearestHit.point, normal, theta1, type: 'REFLECT' });
                } else {
                    const entering = vecDot(ray.dir, nearestHit.normal) < 0;
                    const baseIndex = hitElem.params.refractiveIndex || 1.5;
                    const nMaterial = getCauchyIndex(baseIndex, ray.wavelength);
                    const n1 = entering ? 1.0 : nMaterial;
                    const n2 = entering ? nMaterial : 1.0;

                    const tDir = calculateRefraction(ray.dir, nearestHit.normal, n1, n2);

                    if (tDir) {
                        const theta2 = Math.acos(Math.abs(vecDot(tDir, normal)));
                        q.push({ origin: nearestHit.point, dir: tDir, intensity: ray.intensity * 0.9, wavelength: ray.wavelength });
                        if (ray.intensity > 0.2) {
                            const rDir = calculateReflection(ray.dir, nearestHit.normal);
                            q.push({ origin: nearestHit.point, dir: rDir, intensity: ray.intensity * 0.1, wavelength: ray.wavelength });
                        }
                        if (rayCount === 1) events.push({ p: nearestHit.point, normal, theta1, theta2, type: 'REFRACT' });
                    } else {
                        // Total Internal Reflection (TIR)
                        const rDir = calculateReflection(ray.dir, nearestHit.normal);
                        q.push({ origin: nearestHit.point, dir: rDir, intensity: ray.intensity * 0.95, wavelength: ray.wavelength });
                        if (rayCount === 1) events.push({ p: nearestHit.point, normal, theta1, type: 'TIR' });
                    }
                }
            }
        }
        return { segments, events };
    }, [elements, rayCount, dispersion]);
};

// --- Helpers ---
const getVerticesForPhysics = (el: OpticalElement): Vector2[] => {
    const cx = el.x; const cy = el.y;
    const w = el.params.width || 50;
    const h = el.params.height || 50;
    const rot = el.rotation;

    let points: Vector2[] = [];

    if (el.shape === 'Rect') {
        points = [
            { x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 },
            { x: w / 2, y: h / 2 }, { x: -w / 2, y: h / 2 }
        ];
    } else if (el.type === 'Prism') {
        // Equilateral Triangle approx (flat bottom?)
        // Vertices relative to center
        const r = w / 2;
        points = [
            { x: r * Math.cos(-Math.PI / 2), y: r * Math.sin(-Math.PI / 2) }, // Top
            { x: r * Math.cos(Math.PI / 6), y: r * Math.sin(Math.PI / 6) },   // Bottom Right
            { x: r * Math.cos(5 * Math.PI / 6), y: r * Math.sin(5 * Math.PI / 6) } // Bottom Left
        ];
    }

    // Transform to world space
    return points.map(p => {
        const rotP = vecRot(p, rot);
        return vecAdd(rotP, { x: cx, y: cy });
    });
};

const nmToColor = (nm: number): string => {
    if (nm < 380) return 'rgba(80,0,120,0.5)'; // UV (invisible)
    if (nm < 420) return '#7b00d4'; // Deep Violet
    if (nm < 450) return '#a855f7'; // Violet
    if (nm < 480) return '#6366f1'; // Indigo
    if (nm < 500) return '#3b82f6'; // Blue
    if (nm < 520) return '#06b6d4'; // Cyan
    if (nm < 565) return '#22c55e'; // Green
    if (nm < 590) return '#eab308'; // Yellow
    if (nm < 625) return '#f97316'; // Orange
    return '#ef4444'; // Red
};

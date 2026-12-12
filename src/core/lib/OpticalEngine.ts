export interface Vector2 { x: number; y: number; }
export interface Ray { origin: Vector2; dir: Vector2; intensity: number; wavelength: number; } // wavelength in nm
export interface HitResult { t: number; point: Vector2; normal: Vector2; elementId?: string; }

// --- Optical Element Definitions ---
export type ElementType = 'Laser' | 'Mirror' | 'Lens' | 'Block' | 'Prism' | 'ConcaveMirror' | 'ConvexMirror' | 'Screen' | 'Slit' | 'PointSource' | 'ParallelBeam' | 'Arrow';
export type ShapeType = 'Line' | 'Circle' | 'Rect' | 'Poly' | 'Arc';

export interface OpticalElement {
    id: string;
    type: ElementType;
    shape: ShapeType;
    x: number; y: number;
    rotation: number; // radians
    params: {
        width?: number;
        height?: number;
        radius?: number;
        focalLength?: number;
        refractiveIndex?: number;
        startAngle?: number;
        endAngle?: number;
        slitWidth?: number;
    };
    color: string;
}

// --- Physics Constants ---
export const getCauchyIndex = (baseIndex: number, wavelengthNm: number): number => {
    // Simplified Cauchy dispersion for visual effect
    // n increases as wavelength decreases (Violet bends more)
    // baseIndex assumed at 550nm (Green)
    const diff = (550 - wavelengthNm) / 1000;
    // e.g. 400nm -> diff = 0.15. n = 1.5 + 0.03 = 1.53
    // 700nm -> diff = -0.15. n = 1.5 - 0.03 = 1.47
    return baseIndex + diff * 0.2;
};

// --- Vector Math ---
export const vecAdd = (a: Vector2, b: Vector2): Vector2 => ({ x: a.x + b.x, y: a.y + b.y });
export const vecSub = (a: Vector2, b: Vector2): Vector2 => ({ x: a.x - b.x, y: a.y - b.y });
export const vecScale = (a: Vector2, s: number): Vector2 => ({ x: a.x * s, y: a.y * s });
export const vecDot = (a: Vector2, b: Vector2): number => a.x * b.x + a.y * b.y;
export const vecLen = (a: Vector2): number => Math.sqrt(a.x * a.x + a.y * a.y);
export const vecNorm = (a: Vector2): Vector2 => {
    const l = vecLen(a);
    return l === 0 ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l };
};
export const vecRot = (v: Vector2, angle: number): Vector2 => ({
    x: v.x * Math.cos(angle) - v.y * Math.sin(angle),
    y: v.x * Math.sin(angle) + v.y * Math.cos(angle)
});

// --- Intersections ---

// Ray vs Line Segment
export const intersectLine = (ray: Ray, p1: Vector2, p2: Vector2): HitResult | null => {
    const v1 = vecSub(ray.origin, p1);
    const v2 = vecSub(p2, p1);
    const v3 = { x: -ray.dir.y, y: ray.dir.x };
    const dot = vecDot(v2, v3);

    if (Math.abs(dot) < 0.000001) return null;

    const t1 = (v2.x * v1.y - v2.y * v1.x) / dot;
    const t2 = vecDot(v1, v3) / dot;

    if (t1 >= 0.001 && t2 >= 0 && t2 <= 1) {
        const point = vecAdd(ray.origin, vecScale(ray.dir, t1));
        // Normal is perpendicular to line
        let normal = { x: -v2.y, y: v2.x };
        normal = vecNorm(normal);
        // Ensure normal points against ray
        if (vecDot(ray.dir, normal) > 0) normal = vecScale(normal, -1);

        return { t: t1, point, normal };
    }
    return null;
};

// Ray vs Circle
export const intersectCircle = (ray: Ray, center: Vector2, radius: number): HitResult | null => {
    const oc = vecSub(ray.origin, center);
    const a = vecDot(ray.dir, ray.dir);
    const b = 2.0 * vecDot(oc, ray.dir);
    const c = vecDot(oc, oc) - radius * radius;
    const discriminant = b * b - 4 * a * c;

    if (discriminant < 0) return null;

    let t = (-b - Math.sqrt(discriminant)) / (2 * a);
    if (t < 0.001) t = (-b + Math.sqrt(discriminant)) / (2 * a);
    if (t < 0.001) return null;

    const point = vecAdd(ray.origin, vecScale(ray.dir, t));
    const normal = vecNorm(vecSub(point, center));

    return { t, point, normal };
};

// Ray vs Arc (for curved mirrors)
export const intersectArc = (ray: Ray, center: Vector2, radius: number, startAngle: number, endAngle: number): HitResult | null => {
    // We can solve this by finding intersection with circle first
    const hitCircle = intersectCircle(ray, center, radius);
    if (!hitCircle) return null;

    // Check if point is within arc angle
    const v = vecSub(hitCircle.point, center);
    let angle = Math.atan2(v.y, v.x);
    if (angle < 0) angle += Math.PI * 2;

    let sa = startAngle;
    let ea = endAngle;
    
    // Normalize angles
    sa = ((sa % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    ea = ((ea % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

    let inArc = false;
    if (sa < ea) {
        inArc = angle >= sa && angle <= ea;
    } else {
        inArc = angle >= sa || angle <= ea;
    }

    if (!inArc) {
        // We might hit the OTHER side of the circle, we must check both roots!
        // To be accurate, let's manually check both roots of the quadratic equation
        const oc = vecSub(ray.origin, center);
        const a = vecDot(ray.dir, ray.dir);
        const b = 2.0 * vecDot(oc, ray.dir);
        const c = vecDot(oc, oc) - radius * radius;
        const discriminant = b * b - 4 * a * c;

        if (discriminant >= 0) {
            const t1 = (-b - Math.sqrt(discriminant)) / (2 * a);
            const t2 = (-b + Math.sqrt(discriminant)) / (2 * a);

            for (const t of [t1, t2]) {
                if (t > 0.001) {
                    const point = vecAdd(ray.origin, vecScale(ray.dir, t));
                    const normal = vecNorm(vecSub(point, center));
                    const v2 = vecSub(point, center);
                    let angle2 = Math.atan2(v2.y, v2.x);
                    if (angle2 < 0) angle2 += Math.PI * 2;
                    let inArc2 = false;
                    if (sa < ea) inArc2 = angle2 >= sa && angle2 <= ea;
                    else inArc2 = angle2 >= sa || angle2 <= ea;

                    if (inArc2) {
                        return { t, point, normal };
                    }
                }
            }
        }
        return null;
    }

    return hitCircle;
};

// Ray vs Polygon (Rectangle, Triangle, etc.)
export const intersectPolygon = (ray: Ray, vertices: Vector2[]): HitResult | null => {
    let minT = Infinity;
    let bestHit: HitResult | null = null;

    for (let i = 0; i < vertices.length; i++) {
        const p1 = vertices[i];
        const p2 = vertices[(i + 1) % vertices.length]; // Wrap around
        const hit = intersectLine(ray, p1, p2);

        if (hit && hit.t < minT) {
            minT = hit.t;
            bestHit = hit;
        }
    }
    return bestHit;
};

// --- Physics ---

export const calculateReflection = (incident: Vector2, normal: Vector2): Vector2 => {
    // R = I - 2(I.N)N
    const dot = vecDot(incident, normal);
    return vecSub(incident, vecScale(normal, 2 * dot));
};

export const calculateRefraction = (incident: Vector2, normal: Vector2, n1: number, n2: number): Vector2 | null => {
    const eta = n1 / n2;
    let n = normal;
    let c1 = -vecDot(incident, normal); // cos(theta1)

    // If ray is inside coming out, normal points same way as ray? 
    // Usually geometric normal points OUT of surface.
    // If ray dot normal > 0, we are inside hitting boundary from inside.
    // Physics convention: Normal always opposes incident? No, Normal points Out.
    // if dot(I, N) < 0 => Entering. if dot(I, N) > 0 => Exiting.

    // Standard implementation:
    if (c1 < 0) {
        c1 = -c1;
    } else {
        n = vecScale(normal, -1);
    }

    const cs2 = 1 - eta * eta * (1 - c1 * c1); // cos^2(theta2)

    // Total Internal Reflection
    if (cs2 < 0) return null;

    // T = eta * I + (eta * c1 - sqrt(cs2)) * N
    return vecAdd(
        vecScale(incident, eta),
        vecScale(n, eta * c1 - Math.sqrt(cs2))
    );
};

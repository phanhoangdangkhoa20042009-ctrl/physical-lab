import { useRef, useCallback } from 'react';

// --- CONSTANTS & TYPES ---
const MAX_PARTICLES = 2500;
const SUB_STEPS = 4; // Physics sub-steps for stability
const GRID_SIZE = 40; // Pixel size of grid cells (roughly max 2*radius)

// TypedArray Layouts
// pos: [x, y, x, y, ...]
// vel: [vx, vy, vx, vy, ...]
// props: [radius, mass, type_id, unused, ...] (Stride = 4)
// info: [colorInt, ..., ..., ...] (Simpler to keep colors separate or just recreate)

export interface PhysicsParams {
    width: number;
    height: number;
    temperature: number; // Global temperature scalar
    gravity: number;
    damping: number;
    wallRestitution: number;
}

export const useGasPhysics = () => {
    // 1. Memory Allocation (Stable Pointers)
    const count = useRef(0);
    const pos = useRef(new Float32Array(MAX_PARTICLES * 2));
    const vel = useRef(new Float32Array(MAX_PARTICLES * 2));
    const props = useRef(new Float32Array(MAX_PARTICLES * 4)); // r, m, type, unused

    // Spatial Grid (Linked Cell List)
    // Head: stores the first particle index for each cell
    // Next: stores the next particle index in the chain
    const gridCols = useRef(0);
    const gridRows = useRef(0);
    const gridHead = useRef(new Int32Array(1)); // Resized on bounds change
    const gridNext = useRef(new Int32Array(MAX_PARTICLES));

    // Stats
    const pressureImpulse = useRef(0);
    const lastFrameTime = useRef(0);
    const fps = useRef(0);

    // 2. Initialization & Management
    const initParticle = useCallback((i: number, x: number, y: number, vx: number, vy: number, r: number, m: number) => {
        if (i >= MAX_PARTICLES) return;
        pos.current[i * 2] = x;
        pos.current[i * 2 + 1] = y;
        vel.current[i * 2] = vx;
        vel.current[i * 2 + 1] = vy;
        props.current[i * 4] = r;
        props.current[i * 4 + 1] = m;
        props.current[i * 4 + 2] = 0; // Default type
    }, []);

    const setParticles = useCallback((newParticles: any[]) => {
        count.current = Math.min(newParticles.length, MAX_PARTICLES);
        for (let i = 0; i < count.current; i++) {
            const p = newParticles[i];
            initParticle(i, p.x, p.y, p.vx, p.vy, p.r, p.mass || 1);
            props.current[i * 4 + 2] = p.type || 0; // Save type explicitly
        }
    }, [initParticle]);

    const addParticle = useCallback((x: number, y: number, vx: number, vy: number, r: number, m: number) => {
        if (count.current >= MAX_PARTICLES) return;
        initParticle(count.current, x, y, vx, vy, r, m);
        count.current++;
    }, [initParticle]);

    const clearParticles = useCallback(() => {
        count.current = 0;
    }, []);

    // 3. System Resize (Grid Management)
    const updateBounds = useCallback((width: number, height: number) => {
        const cols = Math.ceil(width / GRID_SIZE) + 1; // padding
        const rows = Math.ceil(height / GRID_SIZE) + 1;

        if (cols !== gridCols.current || rows !== gridRows.current) {
            gridCols.current = cols;
            gridRows.current = rows;
            gridHead.current = new Int32Array(cols * rows);
        }
    }, []);

    // 4. Physics Step
    const update = useCallback((dt: number, params: PhysicsParams, getPressure: boolean = false) => {
        const n = count.current;
        if (n === 0) return { pressure: 0, fps: 0 };

        // FPS Calc
        const now = performance.now();
        const delta = now - lastFrameTime.current;
        if (delta > 0) fps.current = 1000 / delta;
        lastFrameTime.current = now;

        const subDt = dt / SUB_STEPS;
        const width = params.width;
        const height = params.height;

        // Reset Grid
        const cols = gridCols.current;
        const rows = gridRows.current;
        gridHead.current.fill(-1);

        // --- SUB-STEP LOOP ---
        for (let s = 0; s < SUB_STEPS; s++) {

            // A. Update Position & Build Grid
            if (s === 0) { // Only build grid once per frame or every step? 
                // For max accuracy, every step is better for collision, but expensive. 
                // With sub-steps, we can drift. Let's rebuild grid every step for correctness.
                gridHead.current.fill(-1);
            } else {
                gridHead.current.fill(-1);
            }

            for (let i = 0; i < n; i++) {
                const i2 = i * 2;

                // Integrate
                // x += vx * dt
                pos.current[i2] += vel.current[i2] * subDt;
                pos.current[i2 + 1] += vel.current[i2 + 1] * subDt;

                // Wall Collisions
                const r = props.current[i * 4];
                const m = props.current[i * 4 + 1];
                let collided = false;

                // Left
                if (pos.current[i2] < r) {
                    pos.current[i2] = r;
                    vel.current[i2] *= -1;
                    collided = true;
                }
                // Right
                else if (pos.current[i2] > width - r) {
                    pos.current[i2] = width - r;
                    vel.current[i2] *= -1;
                    collided = true;
                }

                // Top
                if (pos.current[i2 + 1] < r) {
                    pos.current[i2 + 1] = r;
                    vel.current[i2 + 1] *= -1;
                    collided = true;
                }
                // Bottom
                else if (pos.current[i2 + 1] > height - r) {
                    pos.current[i2 + 1] = height - r;
                    vel.current[i2 + 1] *= -1;
                    collided = true;
                }

                if (collided && getPressure) {
                    // Impulse = |dp| = |2 * m * v| approx for elastic
                    // We just sum raw kinetic transfer for "pressure" scalar
                    pressureImpulse.current += (Math.abs(vel.current[i2]) + Math.abs(vel.current[i2 + 1])) * m;
                }

                // Grid Insert
                const cx = Math.floor(pos.current[i2] / GRID_SIZE);
                const cy = Math.floor(pos.current[i2 + 1] / GRID_SIZE);

                if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
                    const cellIdx = cy * cols + cx;
                    gridNext.current[i] = gridHead.current[cellIdx]; // Point to current head
                    gridHead.current[cellIdx] = i; // Make this particle the new head
                } else {
                    gridNext.current[i] = -1; // Out of bounds grid
                }
            }

            // B. Solve Collisions
            for (let i = 0; i < n; i++) {
                const i2 = i * 2;
                const r1 = props.current[i * 4];
                const m1 = props.current[i * 4 + 1];

                const cx = Math.floor(pos.current[i2] / GRID_SIZE);
                const cy = Math.floor(pos.current[i2 + 1] / GRID_SIZE);

                // Check 3x3 Neighbor Cells
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const ncx = cx + dx;
                        const ncy = cy + dy;

                        if (ncx >= 0 && ncx < cols && ncy >= 0 && ncy < rows) {
                            const cellIdx = ncy * cols + ncx;
                            let j = gridHead.current[cellIdx];

                            // Traverse Linked List for this cell
                            while (j !== -1) {
                                if (i < j) { // Avoid double check and self-check
                                    const j2 = j * 2;
                                    const dxCol = pos.current[i2] - pos.current[j2];
                                    const dyCol = pos.current[i2 + 1] - pos.current[j2 + 1];
                                    const distSq = dxCol * dxCol + dyCol * dyCol;
                                    const r2 = props.current[j * 4];
                                    const radSum = r1 + r2;

                                    if (distSq < radSum * radSum && distSq > 0.0001) {
                                        // COLLISION DETECTED
                                        const dist = Math.sqrt(distSq);
                                        const nx = dxCol / dist; // Normal
                                        const ny = dyCol / dist;

                                        // Relative Velocity
                                        const rvx = vel.current[i2] - vel.current[j2];
                                        const rvy = vel.current[i2 + 1] - vel.current[j2 + 1];

                                        // Velocity along normal
                                        const velJoins = rvx * nx + rvy * ny;

                                        // If moving apart, skip
                                        if (velJoins < 0) {
                                            const m2 = props.current[j * 4 + 1];

                                            // Impulse Scalar
                                            // j = -(1 + e) * velAlongNormal / (1/m1 + 1/m2)
                                            // e = 1 for elastic
                                            const impulse = -(2 * velJoins) / (1 / m1 + 1 / m2);

                                            // Apply Impulse
                                            const ix = impulse * nx;
                                            const iy = impulse * ny;

                                            vel.current[i2] += ix / m1;
                                            vel.current[i2 + 1] += iy / m1;
                                            vel.current[j2] -= ix / m2;
                                            vel.current[j2 + 1] -= iy / m2;

                                            // Positional Corection (Anti-Overlap/Sinking)
                                            const overlap = (radSum - dist) * 0.5; // Split overlap correction
                                            pos.current[i2] += nx * overlap;
                                            pos.current[i2 + 1] += ny * overlap;
                                            pos.current[j2] -= nx * overlap;
                                            pos.current[j2 + 1] -= ny * overlap;
                                        }
                                    }
                                }
                                j = gridNext.current[j];
                            }
                        }
                    }
                }
            }
        } // End Substeps

        // Temperature Control (Thermostat) - Only once per frame to avoid energy drift
        // Rescale velocities to match target Temperature if not "Adiabatic" or mixed
        // But physically, temperature IS kinetic energy. So we should just let it be, unless
        // user "Applies Heat".
        // For Scenario 1/2 (Isothermal/Isochoric), we force T.
        // Let's expose a method for this instead of forcing it in update.
        if (params.temperature > 0 && count.current > 0) {
            let currentTotalKE = 0;
            const nParticles = count.current;
            for (let i = 0; i < nParticles; i++) {
                const vx = vel.current[i * 2];
                const vy = vel.current[i * 2 + 1];
                const m = props.current[i * 4 + 1];
                currentTotalKE += 0.5 * m * (vx * vx + vy * vy);
            }

            // Expected KE based on initialization (approx. T / 12 per particle if mass=1)
            const targetTotalKE = (nParticles * params.temperature) / 12.0;

            if (currentTotalKE > 0.0001) {
                const scaleTarget = Math.sqrt(targetTotalKE / currentTotalKE);
                // Smooth scaling (Lerp 5% per frame) to prevent energy shock/tunneling
                const scale = 1 + 0.05 * (scaleTarget - 1);

                for (let i = 0; i < nParticles; i++) {
                    vel.current[i * 2] *= scale;
                    vel.current[i * 2 + 1] *= scale;
                }
            }
        }

        const currentPressure = pressureImpulse.current / SUB_STEPS; // Average impulse
        if (getPressure) pressureImpulse.current = 0; // Reset accumulator

        return {
            pressure: currentPressure,
            fps: fps.current
        };

    }, []);

    // 5. Getters for Rendering
    const getRenderData = useCallback(() => {
        return {
            pos: pos.current,
            vel: vel.current,
            count: count.current,
            props: props.current // For radius/mass/color mapping helpers if needed
        };
    }, []);

    const setVelocitiesFromTemp = useCallback((targetTemp: number) => {
        const n = count.current;
        for (let i = 0; i < n; i++) {
            // v ~ sqrt(T/m) * direction
            const m = props.current[i * 4 + 1];
            const speed = Math.sqrt(targetTemp) * 0.2 / Math.sqrt(m); // Calibration constant 0.2
            const angle = Math.random() * Math.PI * 2;
            vel.current[i * 2] = Math.cos(angle) * speed;
            vel.current[i * 2 + 1] = Math.sin(angle) * speed;
        }
    }, []);

    // Scale current velocities to match new target T
    const scaleVelocities = useCallback((targetTemp: number) => {
        const n = count.current;
        if (n === 0) return;

        // Calculate current KE
        let totalKe = 0;
        for (let i = 0; i < n; i++) {
            const vx = vel.current[i * 2];
            const vy = vel.current[i * 2 + 1];
            const m = props.current[i * 4 + 1];
            totalKe += 0.5 * m * (vx * vx + vy * vy);
        }
        const avgKe = totalKe / n;
        // T ~ KE. ratio = T_target / T_current
        // V_new = V_old * sqrt(ratio)

        // Avoid div by zero
        if (avgKe < 0.0001) {
            setVelocitiesFromTemp(targetTemp);
            return;
        }

        // Heuristic relation: T = KE * K_boltz_sim
        // Let's assume input T is roughly proportional to Speed^2
        // Target SpeedSq ~ T
        // Current SpeedSq ~ avgKe
        const currentT = avgKe / (0.5 * 0.2 * 0.2); // Inverse of setVelocitiesFromTemp logic roughly

        // Smoother approach: just scale towards it
        const scale = Math.sqrt(targetTemp / (currentT || 1));

        for (let i = 0; i < n; i++) {
            vel.current[i * 2] *= scale;
            vel.current[i * 2 + 1] *= scale;
        }

    }, [setVelocitiesFromTemp]);

    return {
        update,
        setParticles,
        addParticle,
        clearParticles,
        updateBounds,
        getRenderData,
        setVelocitiesFromTemp,
        scaleVelocities
    };
};

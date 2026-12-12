
import { useCallback } from 'react';

// Physical Constants
const MU_0 = 4 * Math.PI * 1e-7; // Vacuum permeability
const SCALE_FACTOR = 1000; // Scale B-field to visible UI units

export interface Vector2 {
    x: number;
    y: number;
}

export interface Dipole {
    x: number;
    y: number;
    moment: number; // Magnetic moment magnitude
    angle: number;  // Orientation (radians)
}

export interface FieldParams {
    width: number;
    height: number;
    coilX: number; // Center of coil
    coilY: number;
    coilAreas: number[]; // Array of loop areas (approximated as disks)
    numLoops: number;
    loopArea: number; // Factor 0-100
}

export const useFaradayPhysics = () => {

    // --- 1. CORE PHYSICS: B-Field at point r ---
    // B(r) = (mu0 / 4pi) * (3(m . r_hat)r_hat - m) / r^3
    const getBField = useCallback((pos: Vector2, dipole: Dipole): Vector2 => {
        // Vector r from dipole to point
        let dx = pos.x - dipole.x;
        let dy = pos.y - dipole.y;

        // Avoid singularity
        const distSq = dx * dx + dy * dy;
        if (distSq < 400) return { x: 0, y: 0 }; // Inside magnet

        const dist = Math.sqrt(distSq);
        const uRx = dx / dist; // Unit vector r_hat
        const uRy = dy / dist;

        // Dipole moment vector m
        const mx = dipole.moment * Math.cos(dipole.angle);
        const my = dipole.moment * Math.sin(dipole.angle);

        // Dot product (m . r_hat)
        const dot = mx * uRx + my * uRy;

        // Scale B-field to realistic units (0.01 - 0.5 Tesla)
        const pre = (5000) / (dist * dist * dist);

        // Vector math
        const Bx = pre * (3 * dot * uRx - mx);
        const By = pre * (3 * dot * uRy - my);

        return { x: Bx, y: By };
    }, []);

    // --- 2. GRID VISUALIZATION ---
    // Returns grid of vectors for rendering
    const calculateFieldGrid = useCallback((params: FieldParams, dipole: Dipole, rows = 20, cols = 30) => {
        const grid: { x: number, y: number, bx: number, by: number, mag: number }[] = [];

        const stepX = params.width / cols;
        const stepY = params.height / rows;

        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const px = i * stepX + stepX / 2;
                const py = j * stepY + stepY / 2;

                const B = getBField({ x: px, y: py }, dipole);
                const mag = Math.sqrt(B.x * B.x + B.y * B.y);

                // Clamp / Log scale for visibility
                // Because B falls off as 1/r^3, dynamic range is huge.
                // We compress it for visual arrows.
                if (mag > 0.1) {
                    grid.push({ x: px, y: py, bx: B.x, by: B.y, mag });
                }
            }
        }
        return grid;
    }, [getBField]);

    // --- 3. FLUX CALCULATION ---
    // Integrate B_x over the coil area.
    // Assuming Coil is a flat surface normal to X-axis (Vertical line in 2D)
    // Flux = Integral( B_x * dA )
    // In 2D, we integrate B_x along the Y axis of the coil slice?
    // Actually, a coil in 2D is represented often as a line cutting the plane.
    // If we assume cylindrical symmetry around the magnet axis (scenario 0), 1D integral is okay.
    // BUT we have Angle support now.
    // Let's assume the coil is a Circle in the YZ plane (vertical on screen).
    // We integrate B in the area of the circle.
    // Screen is XY plane. Z is depth.
    // B field in Z direction? Symmetry?
    // For 2D sim, let's treat Flux as Integral of B_dot_Normal * Length ?
    // "Magnetic Flux through a loop" in 2D cross section usually implies Total Field passing through the line segment representing the loop diameter.
    // Let's integrate B_x along the vertical line segment of the coil.
    // Flux ~ Sum( B_x(coilX, y) * dy ) * CoilDepthApproximation

    const calculateFlux = useCallback((dipole: Dipole, params: FieldParams) => {
        const { coilX, coilY, loopArea, numLoops } = params;

        // Loop radius approx
        // Area = pi * r^2  -> r = sqrt(Area/pi)
        // Let's use loopArea as a scaling factor for the "radius" of integration
        const r = Math.sqrt(loopArea) * 5; // Scale for pixel size

        // Numerical Integration (Simpson's rule or Riemann sum)
        const segments = 10;
        let totalBx = 0;

        // Improve: The loop is a circle, so lines near edges are shorter in Z-depth?
        // Let's just do a 1D line integral of B_x along the diameter for simplicity * Area Factor.
        // Actually, physically: Flux = B_avg * Area.
        // We compute B_avg at the coil center? No, too inaccurate for close magnet.
        // Let's sample 5 points along the vertical diameter.

        for (let i = 0; i <= segments; i++) {
            const yOffset = (i / segments - 0.5) * 2 * r;
            const py = coilY + yOffset;

            // We sample B at (coilX, py). Normal is (1, 0) (Pointing Right)
            const B = getBField({ x: coilX, y: py }, dipole);

            // Weight edges less if circular? uniform for now.
            totalBx += B.x;
        }

        const avgBx = totalBx / (segments + 1);

        // Flux = B_avg * Area * Turns (scaled to realistic Wb: 0 - 0.5 Wb)
        return (avgBx * (loopArea / 50) * numLoops) * 0.02;
    }, [getBField]);


    return {
        getBField,
        calculateFieldGrid,
        calculateFlux
    };
};

// hooks/useGeneratorPhysics.ts

import * as THREE from 'three';

export const calculateFaradayParams = (
    waterLevel: number, // 0-100%
    magnetStrength: number, // Tesla
    loopArea: number,   // Base Area
    loopCount: number,
    currentTheta: number,
    currentOmega: number, // rad/s
    deltaTime: number,
    // New Advanced Parameters
    gravity: number = 9.8,
    turbineRadius: number = 1.0,
    waterDensity: number = 1000,
    efficiency: number = 0.8
) => {
    // 1. Thủy lực học: v = sqrt(2gh)
    const height = Math.max(0, waterLevel * 0.1);
    const safeEfficiency = Math.max(0, Math.min(1, efficiency));

    let targetOmega = 0;

    if (waterLevel > 0) {
        const waterVelocity = Math.sqrt(2 * Math.abs(gravity) * height);
        // Hydro Power Logic
        const torqueFactor = (waterDensity / 1000) * (Math.abs(gravity) / 9.8) * turbineRadius * safeEfficiency;
        // Target Speed (Max Speed based on flow)
        targetOmega = waterVelocity * 5.0 * torqueFactor;
    }

    // 2. Inertia Logic (Weighted Animation)
    // "CurrentRPM = Lerp(Current, Target, 0.02)"
    // We work in Omega (rad/s), but the logic holds.
    // Using a fixed low factor gives that "Heavy" industrial feel.
    const lerpFactor = 0.02;
    let nextOmega = THREE.MathUtils.lerp(currentOmega, targetOmega, lerpFactor);

    // Guard against NaN
    nextOmega = Number.isFinite(nextOmega) ? nextOmega : 0;

    // 3. Tính góc quay tích lũy (Accumulated Angle)
    let nextTheta = currentTheta + nextOmega * deltaTime;
    if (nextTheta > Math.PI * 2) {
        nextTheta -= Math.PI * 2;
    }

    // 4. Output Calculation (Voltage)
    // Voltage = (RPM / MaxRPM) * MagnetStrength * NumCoils * Constant
    // Omega is approx 0-50 rad/s. Let's assume MaxOmega = 60.
    const maxOmega = 60;
    const speedRatio = Math.min(nextOmega / maxOmega, 1.0);
    const constant = 100; // Scaling factor for readable volts

    // Flux (Visual only)
    const effectiveArea = Math.PI * (turbineRadius * 0.5) ** 2;
    const flux = magnetStrength * effectiveArea * Math.cos(nextTheta);

    // EMF / Voltage Calculation
    // Ensure Voltage never drops below 0 (Rectified/RMS approximation for display)
    let emf = speedRatio * magnetStrength * loopCount * constant;

    // Add sinusoidal fluctuation if needed, but "Voltage" on a meter usually means RMS or DC average.
    // The prompt asked for: Voltage = ... constant. It didn't specify AC wave. 
    // But previous logic had sin(theta). Let's keep AC wave for the graph, but `emf` variable usually implies instantaneous.
    // Let's multiply by sin(theta) for the graph/wave nature, but pure magnitude for "Voltage" display?
    // The previous code returned `emf` as the instantaneous value. let's stick to that but scale it.

    emf = emf * Math.sin(nextTheta);

    return { omega: nextOmega, emf: Number.isFinite(emf) ? emf : 0, flux: Number.isFinite(flux) ? flux : 0, theta: nextTheta };
};

// Helper: Calculate Magnetic Field B vector at position P(x,y,z)
// Approximating Magnet as a Dipole M
// B(r) = (mu0 / 4pi) * (3(M.r)r - r^2*M) / r^5
export const calculateMagneticField = (
    pos: { x: number, y: number, z: number },
    magnetPos: { x: number, y: number, z: number },
    magnetAngle: number,
    strength: number
) => {
    // 1. Relative Position Vector r
    const rx = pos.x - magnetPos.x;
    const ry = pos.y - magnetPos.y;
    const rz = pos.z - magnetPos.z;
    const rSq = rx * rx + ry * ry + rz * rz;
    const r = Math.sqrt(rSq);

    // Safety check for singularity
    if (r < 0.1) return { x: 0, y: 0, z: 0 };

    // 2. Magnet Moment Vector M (Rotating in Z plane)
    // Assuming magnet axis rotates in X-Y plane or similar.
    // In our scene, Turbine rotates Z axis.
    // So Magnet Vector rotates in XY plane.
    const mx = strength * Math.cos(magnetAngle);
    const my = strength * Math.sin(magnetAngle);
    const mz = 0;

    // 3. Dot Product (M . r)
    const MdotR = mx * rx + my * ry + mz * rz;

    // 4. Calculate B components
    // Factor ~ (3(M.r)r/r^5 - M/r^3)
    const factor1 = 3 * MdotR / Math.pow(r, 5);
    const factor2 = 1 / Math.pow(r, 3);

    const Bx = factor1 * rx - factor2 * mx;
    const By = factor1 * ry - factor2 * my;
    const Bz = factor1 * rz - factor2 * mz;

    return { x: Bx, y: By, z: Bz };
};

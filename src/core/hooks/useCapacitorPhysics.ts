
import { useCallback, useRef } from 'react';

// --- CONSTANTS ---
const EPSILON_0 = 8.854e-12; // Farad/meter

export const MATERIALS = {
    'Vacuum': { k: 1.0, strength: 3.0 }, // 3 MV/m
    'Teflon': { k: 2.1, strength: 60.0 },
    'Paper': { k: 3.7, strength: 16.0 },
    'Glass': { k: 5.0, strength: 14.0 }
};

export type DielectricType = keyof typeof MATERIALS;
export type CircuitMode = 'Battery' | 'Bulb' | 'Open';
export type Topology = 'Single' | 'Series' | 'Parallel';

interface PhysicsState {
    capacitance: number; // pF
    totalCharge: number; // pC
    storedEnergy: number; // pJ
    plateVoltage: number; // Volts
    breakdown: boolean;
}

export const useCapacitorPhysics = () => {
    const voltageRef = useRef(0);
    const breakdownRef = useRef(false);

    const update = useCallback((
        dt: number,
        params: {
            area: number, // mm^2
            separation: number, // mm
            voltage: number, // Target Volts
            dielectric: DielectricType,
            dielectricOffset: number, // 0-1
            mode: CircuitMode,
            switchClosed: boolean,
            topology: Topology,
            touchActive: boolean
        }
    ): PhysicsState => {

        // 1. Calc Base Capacitance (SI Units)
        const A_si = params.area * 1e-6;
        const d_si = params.separation * 1e-3;
        const mat = MATERIALS[params.dielectric];

        // Effective K (Parallel Model due to insertion)
        // C_eq = C_air + C_mat
        const C_void = (1.0 * EPSILON_0 * A_si) / d_si;
        const C1_base = C_void * (1 - params.dielectricOffset) + C_void * mat.k * params.dielectricOffset;
        let C1 = C1_base;

        // Touch Sensor Effect
        if (params.touchActive) {
            C1 += 2.0e-12; // +2pF
        }

        // 2. Topology Solver
        let C_eq = C1;
        const C2 = 0.5e-12; // Fixed 0.5 pF

        if (params.topology === 'Series') C_eq = (C1 * C2) / (C1 + C2);
        else if (params.topology === 'Parallel') C_eq = C1 + C2;

        // 3. Breakdown Logic
        // Scale: 1.5 SimVolts = 15000 Real Volts
        const V_real = Math.abs(voltageRef.current) * 10000;
        const E_field = V_real / d_si; // V/m
        const limit = mat.strength * 1e6; // V/m

        if (E_field > limit && !breakdownRef.current) {
            breakdownRef.current = true;
            voltageRef.current = 0;
        } else if (breakdownRef.current) {
            if (Math.abs(voltageRef.current) < 0.1) breakdownRef.current = false;
        }

        // 4. RC Transient
        if (!breakdownRef.current && params.switchClosed) {
            const tau = params.mode === 'Battery' ? 0.5 : 1.0;
            const target = params.mode === 'Battery' ? params.voltage : 0;
            const diff = target - voltageRef.current;
            voltageRef.current += (diff / tau) * dt;
        }

        return {
            capacitance: C_eq * 1e12,
            totalCharge: (C_eq * voltageRef.current) * 1e12,
            storedEnergy: (0.5 * C_eq * voltageRef.current ** 2) * 1e12,
            plateVoltage: voltageRef.current,
            breakdown: breakdownRef.current
        };

    }, []);

    return { update };
};

// physics.worker.ts
// Physics worker for CapacitorLabPro

let time = 0;
let V_C = 0;
let lastTick = performance.now();
let fused = false;
let breakdown = false;

if (typeof self !== 'undefined') {
    self.onmessage = (e) => {
        const { type, payload } = e.data;

        if (type === 'INIT') {
            time = 0;
            V_C = 0;
            fused = false;
            breakdown = false;
            lastTick = performance.now();
            return;
        }

        if (type === 'TICK') {
            if (fused || breakdown) return;

            const now = performance.now();
            const dt = Math.min((now - lastTick) / 1000, 0.1);
            lastTick = now;

            const { 
                R, 
                C, 
                V_in, 
                d, 
                E_max, 
                ESR, 
                R_leak, 
                sourceMode = 'DC', 
                acAmplitude = 150, 
                acFrequency = 1.0, 
                switchPosition = 'Nạp' 
            } = payload;

            // 1. Calculate input source voltage (DC vs AC)
            let sourceV = V_in;
            if (sourceMode === 'AC') {
                sourceV = acAmplitude * Math.sin(2 * Math.PI * acFrequency * time);
            }

            // 2. Determine circuit state based on 3-way switch position
            // Nạp (Charge): Connected to source (sourceV) with charging resistance (R)
            // Ngắt (Disconnect): Open circuit, infinite resistance, capacitor discharges only via leakage
            // Phóng (Discharge): Connected to bulb (V = 0 ground target) with bulb resistance (e.g. 100 Ohms)
            let effectiveVIn = sourceV;
            let effectiveR = R;

            if (switchPosition === 'Ngắt') {
                effectiveVIn = 0;
                effectiveR = 1e12; // Massive resistance representing open circuit
            } else if (switchPosition === 'Phóng') {
                effectiveVIn = 0; // Discharge to 0
                effectiveR = 100; // Discharge path through 100-ohm bulb
            }

            // 3. Compute new capacitor voltage using RC differential equation
            const R_eff = effectiveR + ESR;
            const dV_C = ((effectiveVIn - V_C) / (R_eff * C) - V_C / (R_leak * C)) * dt;
            V_C += dV_C;
            time += dt;

            // 4. Calculate actual current
            let current = 0;
            if (switchPosition === 'Nạp') {
                current = (sourceV - V_C) / R_eff;
            } else if (switchPosition === 'Phóng') {
                current = (0 - V_C) / R_eff;
            }

            // 5. Breakdown check (Electric field E = V/d exceeds E_max)
            const E = V_C / d;
            if (Math.abs(E) > E_max) {
                breakdown = true;
                self.postMessage({ type: 'EVENT_BREAKDOWN', V_in: sourceV });
                return;
            }

            // 6. Fuse check (I > 1.2A threshold for robust handling)
            if (Math.abs(current) > 1.2) {
                fused = true;
                self.postMessage({ type: 'EVENT_WIRE_FUSE', current });
                return;
            }

            self.postMessage({
                type: 'STATE_UPDATE',
                state: { time, V_C },
                current,
                V_in_actual: sourceV
            });
        }
    };
}

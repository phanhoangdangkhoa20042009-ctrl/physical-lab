
import { useCallback } from 'react';

// --- TYPES ---
export type PendulumMode = 
    | 'Simple' 
    | 'Double' 
    | 'SpringVertical' 
    | 'SpringHorizontal' 
    | 'Coupled' 
    | 'Physical' 
    | 'Conical' 
    | 'Torsional' 
    | 'Damped' 
    | 'Elevator' 
    | 'Blackburn' 
    | 'Magnetic';

export type DampingType = 'Air' | 'Liquid'; // Liquid = Quadratic

export interface PhysicsParams {
    mode: PendulumMode;
    g: number;
    mass1: number;
    mass2: number; // For Double/Coupled
    length1: number;
    length2: number; // For Double/Coupled/Blackburn
    k: number; // Spring/Torsion constant
    couplingK: number;
    damping: number;
    dampingType: DampingType;
    driveAmp: number;
    driveFreq: number;
    time: number;
    aElev?: number; // Gia tốc thang máy (m/s^2)
}

export interface PhysicsState {
    theta1: number; // x1 hoặc theta1
    omega1: number; // v1 hoặc omega1
    theta2: number; // x2 hoặc theta2 (hoặc y cho Blackburn/Magnetic)
    omega2: number; // v2 hoặc omega2 (hoặc vy cho Blackburn/Magnetic)
    time: number;
}

export const usePendulumPhysics = () => {

    const derivatives = (state: PhysicsState, t: number, p: PhysicsParams): Omit<PhysicsState, 'time'> => {
        const { theta1, omega1, theta2, omega2 } = state;
        let dTheta1 = omega1;
        let dOmega1 = 0;
        let dTheta2 = omega2;
        let dOmega2 = 0;

        const gVal = p.g;
        const bCoeff = p.damping;
        const drive = p.driveAmp * Math.cos(p.driveFreq * t);

        if (p.mode === 'Simple') {
            // Con lắc đơn (Simple Pendulum)
            const l1 = p.length1 / 100;
            const restore = -(gVal / l1) * Math.sin(theta1);
            let damp = -bCoeff * omega1;
            if (p.dampingType === 'Liquid') damp = -bCoeff * omega1 * Math.abs(omega1);

            dOmega1 = restore + damp + drive / p.mass1;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'Double') {
            // Con lắc kép (Double Pendulum - Lagrangian)
            const m1 = p.mass1;
            const m2 = p.mass2;
            const l1 = p.length1 / 100;
            const l2 = p.length2 / 100;

            const del = theta2 - theta1;
            const den1 = (m1 + m2) * l1 - m2 * l1 * Math.cos(del) * Math.cos(del);
            const den2 = (l2 / l1) * den1;

            dOmega1 = (m2 * l1 * omega1 * omega1 * Math.sin(del) * Math.cos(del) +
                m2 * gVal * Math.sin(theta2) * Math.cos(del) +
                m2 * l2 * omega2 * omega2 * Math.sin(del) -
                (m1 + m2) * gVal * Math.sin(theta1)) / den1;
            dOmega1 -= bCoeff * omega1;

            dOmega2 = (-m2 * l2 * omega2 * omega2 * Math.sin(del) * Math.cos(del) +
                (m1 + m2) * gVal * Math.sin(theta1) * Math.cos(del) -
                (m1 + m2) * l1 * omega1 * omega1 * Math.sin(del) -
                (m1 + m2) * gVal * Math.sin(theta2)) / den2;
            dOmega2 -= bCoeff * omega2;

        } else if (p.mode === 'SpringVertical') {
            // Con lắc lò xo thẳng đứng (Vertical Spring Pendulum)
            // theta1 đóng vai trò là x (độ giãn lò xo dọc từ VTCB)
            const restoring = -p.k * theta1;
            const damp = -bCoeff * omega1 * 5;
            dOmega1 = (restoring + damp + drive) / p.mass1;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'SpringHorizontal') {
            // Con lắc lò xo nằm ngang (Horizontal Spring Pendulum)
            // theta1 đóng vai trò là x (li độ ngang từ VTCB)
            const restoring = -p.k * theta1;
            const damp = -bCoeff * omega1 * 5;
            dOmega1 = (restoring + damp + drive) / p.mass1;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'Coupled') {
            // Hai con lắc đơn liên kết qua lò xo ngang
            const l1 = p.length1 / 100;
            const m1 = p.mass1;
            const m2 = p.mass2;
            const kc = p.couplingK;

            const gravity1 = -(gVal / l1) * Math.sin(theta1);
            const gravity2 = -(gVal / l1) * Math.sin(theta2);

            const f = 0.7; // spring attached at 70% height
            const coupling1 = (kc * f * f * (theta2 - theta1)) / m1;
            const coupling2 = (kc * f * f * (theta1 - theta2)) / m2;

            dOmega1 = gravity1 + coupling1 - bCoeff * omega1 + drive / (m1 * l1);
            dOmega2 = gravity2 + coupling2 - bCoeff * omega2;

        } else if (p.mode === 'Physical') {
            // Con lắc vật lý (Physical Pendulum - Thanh mảnh xoay quanh bản lề đầu thanh)
            // Moment of inertia I = 1/3 * m * L^2
            const l1 = p.length1 / 100;
            const m1 = p.mass1;
            const I = (1/3) * m1 * l1 * l1;
            const gravityTorque = -m1 * gVal * (l1 / 2) * Math.sin(theta1);
            const dampTorque = -bCoeff * omega1 * l1 * l1; // cản phụ thuộc vận tốc và chiều dài thanh
            const driveTorque = drive * l1;

            dOmega1 = (gravityTorque + dampTorque + driveTorque) / I;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'Conical') {
            // Con lắc nón (Conical Pendulum)
            // theta1 = góc lệch thẳng đứng, omega1 = d(theta1)/dt
            // Tần số góc quay tròn quanh trục đứng omega2 (theta2 là góc xoay phi biến thiên đều)
            const l1 = p.length1 / 100;
            const spinOmega = p.driveFreq; // Sử dụng driveFreq làm tốc độ spin trục đứng

            // Ly tâm: omega_spin^2 * sin(theta) * cos(theta)
            // Hướng tâm/Trọng lực: -g/L * sin(theta)
            const centrifugal = spinOmega * spinOmega * Math.sin(theta1) * Math.cos(theta1);
            const gravityTerm = -(gVal / l1) * Math.sin(theta1);
            const damp = -bCoeff * omega1;

            dOmega1 = centrifugal + gravityTerm + damp;
            dTheta2 = spinOmega; // Xoay tròn đều góc phi
            dOmega2 = 0;

        } else if (p.mode === 'Torsional') {
            // Con lắc xoắn (Torsional Pendulum)
            // theta1 = góc xoắn, omega1 = vận tốc góc xoắn
            // Moment of inertia of disk I = 1/2 * m * R^2 (giả định đĩa R = 0.4m)
            const m1 = p.mass1;
            const R = 0.4;
            const I = 0.5 * m1 * R * R;
            const restoringTorque = -p.k * theta1;
            const dampTorque = -bCoeff * omega1 * 2;
            const driveTorque = drive;

            dOmega1 = (restoringTorque + dampTorque + driveTorque) / I;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'Damped') {
            // Con lắc tắt dần (Damped Pendulum)
            const l1 = p.length1 / 100;
            const restore = -(gVal / l1) * Math.sin(theta1);
            
            // Hệ số ma sát được khuếch đại theo môi trường (Air = 1x, Liquid/Water = 8x, Heavy/Oil = 30x)
            let dampFactor = bCoeff;
            if (p.dampingType === 'Liquid') {
                dampFactor = bCoeff * 5; // Cản nước
            }
            
            const damp = -dampFactor * omega1;
            dOmega1 = restore + damp + drive / p.mass1;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'Elevator') {
            // Con lắc trong thang máy gia tốc (Elevator Pendulum)
            const l1 = p.length1 / 100;
            const aElev = p.aElev || 0; // gia tốc thang máy thẳng đứng
            const gEff = Math.max(0.1, gVal + aElev); // Tránh gEff âm hoặc bằng 0
            
            const restore = -(gEff / l1) * Math.sin(theta1);
            const damp = -bCoeff * omega1;

            dOmega1 = restore + damp + drive / p.mass1;
            dTheta2 = 0; dOmega2 = 0;

        } else if (p.mode === 'Blackburn') {
            // Con lắc Blackburn (Dao động x-y độc lập với chiều dài Lx (length1) và Ly (length2))
            const lx = p.length1 / 100;
            const ly = p.length2 / 100;

            const restoreX = -(gVal / lx) * Math.sin(theta1);
            const restoreY = -(gVal / ly) * Math.sin(theta2);

            dOmega1 = restoreX - bCoeff * omega1 + drive / p.mass1; // dao động x
            dOmega2 = restoreY - bCoeff * omega2; // dao động y

        } else if (p.mode === 'Magnetic') {
            // Con lắc từ tính hỗn loạn (Magnetic Pendulum)
            // theta1 = x, omega1 = vx; theta2 = y, omega2 = vy
            const lx = p.length1 / 100;
            
            // Trọng lực hồi phục
            const Fgx = -(gVal / lx) * theta1;
            const Fgy = -(gVal / lx) * theta2;

            // Lực hút từ 3 nam châm đặt ở đế (đỉnh tam giác đều)
            // Vị trí nam châm (m)
            const magnets = [
                { x: 0.0, y: 1.0 },       // Cực 1
                { x: -0.86, y: -0.5 },    // Cực 2
                { x: 0.86, y: -0.5 }      // Cực 3
            ];
            
            const C_mag = p.couplingK * 4.0; // Độ mạnh nam châm
            const d = 0.25; // Độ cao an toàn tránh tiệm cận vô hạn

            let Fmagx = 0;
            let Fmagy = 0;

            for (let i = 0; i < 3; i++) {
                const dx = magnets[i].x - theta1;
                const dy = magnets[i].y - theta2;
                const dist2 = dx * dx + dy * dy;
                const force = C_mag / Math.pow(dist2 + d * d, 1.5);
                
                Fmagx += force * dx;
                Fmagy += force * dy;
            }

            dOmega1 = (Fgx + Fmagx) / p.mass1 - bCoeff * omega1;
            dOmega2 = (Fgy + Fmagy) / p.mass1 - bCoeff * omega2;
        }

        return { theta1: dTheta1, omega1: dOmega1, theta2: dTheta2, omega2: dOmega2 };
    };

    const update = useCallback((dt: number, state: PhysicsState, params: PhysicsParams): PhysicsState => {
        // RK4 Integration
        const { time } = state; // Use state time, or params time? Params time is usually synced with state.

        const k1 = derivatives(state, time, params);

        const s2 = {
            theta1: state.theta1 + k1.theta1 * dt * 0.5,
            omega1: state.omega1 + k1.omega1 * dt * 0.5,
            theta2: state.theta2 + k1.theta2 * dt * 0.5,
            omega2: state.omega2 + k1.omega2 * dt * 0.5,
            time: time + dt * 0.5
        };
        const k2 = derivatives(s2, time + dt * 0.5, params);

        const s3 = {
            theta1: state.theta1 + k2.theta1 * dt * 0.5,
            omega1: state.omega1 + k2.omega1 * dt * 0.5,
            theta2: state.theta2 + k2.theta2 * dt * 0.5,
            omega2: state.omega2 + k2.omega2 * dt * 0.5,
            time: time + dt * 0.5
        };
        const k3 = derivatives(s3, time + dt * 0.5, params);

        const s4 = {
            theta1: state.theta1 + k3.theta1 * dt,
            omega1: state.omega1 + k3.omega1 * dt,
            theta2: state.theta2 + k3.theta2 * dt,
            omega2: state.omega2 + k3.omega2 * dt,
            time: time + dt
        };
        const k4 = derivatives(s4, time + dt, params);

        return {
            theta1: state.theta1 + (dt / 6) * (k1.theta1 + 2 * k2.theta1 + 2 * k3.theta1 + k4.theta1),
            omega1: state.omega1 + (dt / 6) * (k1.omega1 + 2 * k2.omega1 + 2 * k3.omega1 + k4.omega1),
            theta2: state.theta2 + (dt / 6) * (k1.theta2 + 2 * k2.theta2 + 2 * k3.theta2 + k4.theta2),
            omega2: state.omega2 + (dt / 6) * (k1.omega2 + 2 * k2.omega2 + 2 * k3.omega2 + k4.omega2),
            time: time + dt
        };
    }, []);

    return { update };
};

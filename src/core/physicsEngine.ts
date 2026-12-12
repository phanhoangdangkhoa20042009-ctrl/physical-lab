// Pure functions for theoretical physics calculations

export const G = 9.81;

/**
 * Calculate Atwood Machine Theoretical Values
 */
export const calcAtwoodAcceleration = (m1: number, m2: number, mp: number = 0, g: number = G): number => {
    // mp is pulley mass. I = 0.5 * mp * r^2. Effective mass = 0.5 * mp
    return ((m2 - m1) / (m1 + m2 + 0.5 * mp)) * g;
};

export const calcAtwoodTension1 = (m1: number, a: number, g: number = G): number => {
    // T1 - m1g = m1a => T1 = m1(g + a)
    // Note: a is positive if m2 goes down (m1 goes up)
    return m1 * (g + a);
};

export const calcAtwoodTension2 = (m2: number, a: number, g: number = G): number => {
    // m2g - T2 = m2a => T2 = m2(g - a)
    return m2 * (g - a);
};

export const calcAtwoodVelocity = (a: number, t: number): number => {
    return a * t;
};

export const calcAtwoodDistance = (a: number, t: number): number => {
    return 0.5 * a * t * t;
};

/**
 * Calculate Air Track Theoretical Values
 */
export const calcAirTrackAcceleration = (pushForce: number, mass: number, mu: number, g: number = G): number => {
    // a = F/m - mu*g*sign(v) 
    // This is just initial acceleration from pushing if F is sustained, but in our sim push is an impulse.
    // Assuming F is a continuous force for theoretical prediction:
    const friction = mu * g;
    const a = (pushForce / mass) - friction;
    return a > 0 ? a : 0;
};

export const calcKineticEnergy = (mass: number, v: number): number => {
    return 0.5 * mass * v * v;
};

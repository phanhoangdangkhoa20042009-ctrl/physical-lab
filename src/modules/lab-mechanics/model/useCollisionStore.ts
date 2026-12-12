import { create } from 'zustand';

export interface BallData {
    id: number;
    mass: number;
    radius: number;
    position: [number, number, number];
    velocity: [number, number, number];
    angularVelocity?: [number, number, number];
    temperature?: number;
    color: string;
}

export interface CollisionPresetConfig {
    balls: BallData[];
    elasticity: number;
    gravity: number;
    friction: number;
    wallSize: number;
    constraintMode: '1d' | '2d' | '3d';
}

export const COLLISION_PRESETS: Record<string, CollisionPresetConfig> = {
    newton_cradle: {
        balls: [
            { id: 1, mass: 1.5, radius: 0.5, position: [-2.2, 0.5, 0], velocity: [3.0, 0, 0], color: '#ef4444' },
            { id: 2, mass: 1.5, radius: 0.5, position: [2.2, 0.5, 0], velocity: [-3.0, 0, 0], color: '#06b6d4' }
        ],
        elasticity: 1.0,
        gravity: 0,
        friction: 0,
        wallSize: 5.0,
        constraintMode: '2d'
    },
    heat_dissipation: {
        balls: [
            { id: 1, mass: 2.0, radius: 0.6, position: [-2.5, 0.6, 0], velocity: [4.0, 0, 0], color: '#f97316', temperature: 25 },
            { id: 2, mass: 1.0, radius: 0.45, position: [1.0, 0.45, 0], velocity: [0, 0, 0], color: '#3b82f6', temperature: 25 }
        ],
        elasticity: 0.0,
        gravity: 0,
        friction: 0,
        wallSize: 5.0,
        constraintMode: '2d'
    },
    billiard_split: {
        balls: [
            { id: 1, mass: 1.0, radius: 0.45, position: [-3.0, 0.45, 0.2], velocity: [4.5, 0, 0], color: '#ffffff' },
            { id: 2, mass: 1.0, radius: 0.45, position: [0, 0.45, 0], velocity: [0, 0, 0], color: '#eab308' }
        ],
        elasticity: 1.0,
        gravity: 0,
        friction: 0.02,
        wallSize: 5.0,
        constraintMode: '2d'
    },
    magnus_effect: {
        balls: [
            { id: 1, mass: 1.0, radius: 0.5, position: [-3.0, 0.5, -1.5], velocity: [3.5, 0, 1.5], angularVelocity: [0, 8.0, 0], color: '#10b981' },
            { id: 2, mass: 1.0, radius: 0.5, position: [0, 0.5, 0], velocity: [0, 0, 0], color: '#a855f7' }
        ],
        elasticity: 0.8,
        gravity: 0,
        friction: 0,
        wallSize: 5.0,
        constraintMode: '2d'
    },
    gravity_chaos: {
        balls: [
            { id: 1, mass: 1.2, radius: 0.45, position: [-1.5, 2.0, -1.0], velocity: [2.0, -1.0, 1.5], color: '#ef4444' },
            { id: 2, mass: 1.8, radius: 0.55, position: [1.5, 2.5, 1.0], velocity: [-2.0, -1.5, -1.0], color: '#06b6d4' },
            { id: 3, mass: 1.0, radius: 0.4, position: [0, 3.0, 0], velocity: [1.0, -2.0, 1.0], color: '#f59e0b' },
            { id: 4, mass: 2.0, radius: 0.6, position: [-0.8, 1.2, 1.2], velocity: [2.5, 0.5, -1.5], color: '#a855f7' }
        ],
        elasticity: 0.9,
        gravity: 9.8,
        friction: 0.02,
        wallSize: 4.0,
        constraintMode: '3d'
    }
};

export interface CollisionState {
    totalEnergy: number;
    setTotalEnergy: (v: number) => void;
    showForceWeight: boolean;
    showForceDrag: boolean;
    showForceNormal: boolean;
    activePreset: string;
    setPreset: (v: string) => void;
    showEnergyGraph: boolean;
    viewMode: '2d' | '3d';
    setViewMode: (v: '2d' | '3d') => void;
    collisionAlgorithm: string;
    individualEnergies: number[];
    setIndividualEnergies: (v: number[]) => void;
    elasticity: number;
    timeScale: number;
    soundEnabled: boolean;
    showVectors: boolean;
    showTrails: boolean;
    showCom: boolean;
    showGrid: boolean;
    showPrediction: boolean;
    showMomentum: boolean;
    showValues: boolean;
    constantSize: boolean;
    
    gravity: number;
    airResistance: number;
    friction: number;
    wallSize: number;
    ballDensity: number;
    constraintMode: '1d' | '2d' | '3d';
    
    balls: BallData[];
    isPaused: boolean;
    
    reset: () => void;
    setElasticity: (v: number) => void;
    setTimeScale: (v: number) => void;
    toggleOption: (opt: string) => void;
    setGravity: (v: number) => void;
    setAirResistance: (v: number) => void;
    setFriction: (v: number) => void;
    setWallSize: (v: number) => void;
    setBallDensity: (v: number) => void;
    setConstraintMode: (v: '1d' | '2d' | '3d') => void;
    addBall: (data: { id: number; position: number[]; velocity: number[]; mass: number; radius: number; color: string }) => void;
    updateBall: (id: number, position?: number[], velocity?: number[], mass?: number, radius?: number) => void;
    setIsPaused: (v: boolean) => void;
    triggerStep: () => void;
}

export const useCollisionStore = create<CollisionState>((set, get) => ({
    totalEnergy: 13.5,
    setTotalEnergy: (v) => set({ totalEnergy: v }),
    showForceWeight: false,
    showForceDrag: false,
    showForceNormal: false,
    activePreset: "newton_cradle",
    setPreset: (v) => {
        const preset = COLLISION_PRESETS[v] || COLLISION_PRESETS.newton_cradle;
        set({
            activePreset: v,
            balls: JSON.parse(JSON.stringify(preset.balls)),
            elasticity: preset.elasticity,
            gravity: preset.gravity,
            friction: preset.friction,
            wallSize: preset.wallSize,
            constraintMode: preset.constraintMode,
            isPaused: true
        });
    },
    showEnergyGraph: false,
    viewMode: "3d",
    setViewMode: (v) => set({ viewMode: v }),
    collisionAlgorithm: "",
    individualEnergies: [],
    setIndividualEnergies: (v) => set({ individualEnergies: v }),
    elasticity: 1,
    timeScale: 1,
    soundEnabled: false,
    showVectors: true,
    showTrails: true,
    showCom: false,
    showGrid: false,
    showPrediction: false,
    showMomentum: false,
    showValues: false,
    constantSize: false,
    
    gravity: 0,
    airResistance: 0,
    friction: 0,
    wallSize: 5.0,
    ballDensity: 1,
    constraintMode: '2d',
    
    balls: JSON.parse(JSON.stringify(COLLISION_PRESETS.newton_cradle.balls)),
    isPaused: true,
    
    reset: () => {
        const currentPresetKey = get().activePreset || 'newton_cradle';
        const preset = COLLISION_PRESETS[currentPresetKey] || COLLISION_PRESETS.newton_cradle;
        set({
            balls: JSON.parse(JSON.stringify(preset.balls)),
            elasticity: preset.elasticity,
            gravity: preset.gravity,
            friction: preset.friction,
            wallSize: preset.wallSize,
            constraintMode: preset.constraintMode,
            isPaused: true
        });
    },
    setElasticity: (v) => set({ elasticity: v }),
    setTimeScale: (v) => set({ timeScale: v }),
    toggleOption: (opt) => set((state: any) => ({ [opt]: !state[opt] })),
    setGravity: (v) => set({ gravity: v }),
    setAirResistance: (v) => set({ airResistance: v }),
    setFriction: (v) => set({ friction: v }),
    setWallSize: (v) => set({ wallSize: v }),
    setBallDensity: (v) => set({ ballDensity: v }),
    setConstraintMode: (v) => set({ constraintMode: v }),
    addBall: (data) => set((state) => ({ balls: [...state.balls, data as any] })),
    updateBall: (id, position, velocity, mass, radius) => set((state) => ({
        balls: state.balls.map(b => b.id === id ? {
            ...b,
            ...(position !== undefined && { position: position as [number, number, number] }),
            ...(velocity !== undefined && { velocity: velocity as [number, number, number] }),
            ...(mass !== undefined && { mass }),
            ...(radius !== undefined && { radius }),
        } : b)
    })),
    setIsPaused: (v) => set({ isPaused: v }),
    triggerStep: () => {}
}));

export default useCollisionStore;

import { create } from 'zustand';

interface UnifiedPhysicsState {
    // Global Time & State
    isPlaying: boolean;
    timeScale: number;
    time: number;
    
    // Base Environment
    gravity: [number, number, number];
    
    // Controls
    play: () => void;
    pause: () => void;
    togglePlay: () => void;
    reset: () => void;
    
    // Time stepping (to be called by R3F useFrame or custom physics loops)
    step: (dt: number) => void;
    setTimeScale: (scale: number) => void;
    setGravity: (g: [number, number, number]) => void;
}

export const usePhysicsEngine = create<UnifiedPhysicsState>((set) => ({
    // Initial State
    isPlaying: false,
    timeScale: 1.0,
    time: 0,
    gravity: [0, -9.81, 0],

    // Actions
    play: () => set({ isPlaying: true }),
    pause: () => set({ isPlaying: false }),
    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
    
    reset: () => set({ 
        isPlaying: false, 
        time: 0 
    }),
    
    step: (dt: number) => set((state) => {
        if (!state.isPlaying) return state;
        return { time: state.time + dt * state.timeScale };
    }),

    setTimeScale: (scale: number) => set({ timeScale: Math.max(0.1, Math.min(scale, 10)) }),
    setGravity: (gravity) => set({ gravity })
}));

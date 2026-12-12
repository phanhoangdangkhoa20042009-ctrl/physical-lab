import { create } from 'zustand';

interface GeneratorState {
    waterFlow: number;
    setWaterFlow: (v: number) => void;
    
    magnetStrength: number;
    setMagnetStrength: (v: number) => void;
    
    polarity: number;
    setPolarity: (v: number) => void;
    
    loopArea: number;
    setLoopArea: (v: number) => void;
    
    loopCount: number;
    setLoopCount: (v: number) => void;
    
    showFieldLines: boolean;
    showCompass: boolean;
    showFieldMeter: boolean;
    showElectrons: boolean;
    toggleView: (view: 'fieldLines' | 'compass' | 'meter' | 'electrons') => void;
    
    turbineRadius: number;
    setTurbineRadius: (v: number) => void;
    
    omega: number;
    setOmega: (v: number) => void;
    
    emf: number;
    setEmf: (v: number) => void;
    
    flux: number;
    setFlux: (v: number) => void;
    
    gateOpen: number;
    setGateOpen: (v: number) => void;
    
    cameraView: string;
    setCameraView: (v: string) => void;
    
    timeScale: number;
    gravity: number;
    setTimeScale: (v: number) => void;
}

export const useGeneratorStore = create<GeneratorState>((set) => ({
    waterFlow: 50,
    setWaterFlow: (v) => set({ waterFlow: v }),
    
    magnetStrength: 1.0,
    setMagnetStrength: (v) => set({ magnetStrength: v }),
    
    polarity: 1,
    setPolarity: (v) => set({ polarity: v }),
    
    loopArea: 0.1,
    setLoopArea: (v) => set({ loopArea: v }),
    
    loopCount: 50,
    setLoopCount: (v) => set({ loopCount: v }),
    
    showFieldLines: true,
    showCompass: false,
    showFieldMeter: false,
    showElectrons: true,
    toggleView: (view) => set((state) => {
        if (view === 'fieldLines') return { showFieldLines: !state.showFieldLines };
        if (view === 'compass') return { showCompass: !state.showCompass };
        if (view === 'meter') return { showFieldMeter: !state.showFieldMeter };
        if (view === 'electrons') return { showElectrons: !state.showElectrons };
        return state;
    }),
    
    turbineRadius: 2,
    setTurbineRadius: (v) => set({ turbineRadius: v }),
    
    omega: 0,
    setOmega: (v) => set({ omega: v }),
    
    emf: 0,
    setEmf: (v) => set({ emf: v }),
    
    flux: 0,
    setFlux: (v) => set({ flux: v }),
    
    gateOpen: 50,
    setGateOpen: (v) => set({ gateOpen: v }),
    
    cameraView: 'overview',
    setCameraView: (v) => set({ cameraView: v }),
    
    timeScale: 1.0,
    gravity: 9.8,
    setTimeScale: (v) => set({ timeScale: v }),
}));

export default useGeneratorStore;

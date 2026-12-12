import { create } from 'zustand';

interface FaradayState {
    magnetX: number;
    magnetY: number;
    magnetVy: number;
    magnetAngle: number;
    railX: number;
    railV: number;
    emf: number;
    flux: number;

    setMagnetX: (v: number) => void;
    setMagnetY: (v: number) => void;
    setMagnetVy: (v: number) => void;
    setMagnetAngle: (v: number) => void;
    setRailX: (v: number) => void;
    setRailV: (v: number) => void;
    setEmf: (v: number) => void;
    setFlux: (v: number) => void;
    reset: () => void;
}

export const useFaradayStore = create<FaradayState>((set) => ({
    magnetX: 400,
    magnetY: 50,
    magnetVy: 0,
    magnetAngle: 0,
    railX: 100,
    railV: 0,
    emf: 0,
    flux: 0,

    setMagnetX: (v) => set({ magnetX: v }),
    setMagnetY: (v) => set({ magnetY: v }),
    setMagnetVy: (v) => set({ magnetVy: v }),
    setMagnetAngle: (v) => set({ magnetAngle: v }),
    setRailX: (v) => set({ railX: v }),
    setRailV: (v) => set({ railV: v }),
    setEmf: (v) => set({ emf: v }),
    setFlux: (v) => set({ flux: v }),
    reset: () => set({
        magnetX: 400,
        magnetY: 50,
        magnetVy: 0,
        magnetAngle: 0,
        railX: 100,
        railV: 0,
        emf: 0,
        flux: 0
    })
}));

export const useGeneratorStore = create<any>((set) => ({}));
export const useSecondBrainStore = create<any>((set) => ({}));
export default useFaradayStore;

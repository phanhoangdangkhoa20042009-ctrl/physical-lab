import { useEffect, useRef } from 'react';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';

export const CollisionSoundManager = () => {
    const soundEnabled = useCollisionStore(state => state.soundEnabled);
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        // Initialize Web Audio API
        if (typeof window !== 'undefined' && window.AudioContext) {
            audioContextRef.current = new AudioContext();
        }

        // Expose global trigger
        (window as any).playCollisionSound = (velocity: number) => {
            if (!soundEnabled || !audioContextRef.current) return;

            const ctx = audioContextRef.current;

            // Synthesize click/clack sound
            const duration = 0.1;
            const volume = Math.min(velocity * 0.05, 1.0);

            // Oscillator for impact
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            // Frequency based on impact (harder hit = higher pitch)
            const baseFreq = 800 + Math.random() * 200;
            const pitchVariation = 1 + (Math.random() - 0.5) * 0.1;
            osc.frequency.value = baseFreq * pitchVariation;

            osc.type = 'square';

            // Volume envelope
            gain.gain.setValueAtTime(volume, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

            // Noise for texture
            const bufferSize = ctx.sampleRate * duration;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() - 0.5) * 0.3;
            }

            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration * 0.5);

            // Connect graph
            osc.connect(gain);
            noise.connect(noiseGain);
            gain.connect(ctx.destination);
            noiseGain.connect(ctx.destination);

            // Play
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + duration);
            noise.start(ctx.currentTime);
            noise.stop(ctx.currentTime + duration * 0.5);
        };

        return () => {
            delete (window as any).playCollisionSound;
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [soundEnabled]);

    return null;
};

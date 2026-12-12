import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
// import { PositionalAudio } from '@react-three/drei';
import * as THREE from 'three';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';

export const SoundManager = () => {
    const { camera } = useThree();
    const [listener] = useState(() => new THREE.AudioListener());

    // Refs for PositionalAudio instances
    const waterAudioRef = useRef<THREE.PositionalAudio>(null!);
    const turbineAudioRef = useRef<THREE.PositionalAudio>(null!);
    const elecAudioRef = useRef<THREE.PositionalAudio>(null!);

    useEffect(() => {
        camera.add(listener);
        return () => {
            camera.remove(listener);
        };
    }, [camera, listener]);

    // Synthesize Buffers (Memoized)
    const audioBuffers = useMemo(() => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return null;

            const audioCtx = new AudioContext();
            const sampleRate = audioCtx.sampleRate;

            // 1. Water Buffer (Brown Noise)
            const waterSize = 2 * sampleRate;
            const waterBuffer = audioCtx.createBuffer(1, waterSize, sampleRate);
            const waterData = waterBuffer.getChannelData(0);
            let lastOut = 0;
            for (let i = 0; i < waterSize; i++) {
                const white = Math.random() * 2 - 1;
                waterData[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = waterData[i];
                waterData[i] *= 3.5;
            }

            // 2. Hum Buffer (Low frequency drone)
            const humSize = 2 * sampleRate;
            const humBuffer = audioCtx.createBuffer(1, humSize, sampleRate);
            const humData = humBuffer.getChannelData(0);
            for (let i = 0; i < humSize; i++) {
                humData[i] = Math.sin(i * 0.01) * 0.5 + Math.sin(i * 0.025) * 0.3;
            }

            // 3. Electric Buzz (High sawtooth-like)
            const buzSize = 1 * sampleRate;
            const buzBuffer = audioCtx.createBuffer(1, buzSize, sampleRate);
            const buzData = buzBuffer.getChannelData(0);
            for (let i = 0; i < buzSize; i++) {
                buzData[i] = (Math.random() > 0.5 ? 1 : -1) * 0.5;
            }

            return { water: waterBuffer, hum: humBuffer, electric: buzBuffer };
        } catch (e) {
            console.warn("Audio synthesis failed:", e);
            return null;
        }
    }, []);

    // Update Logic
    useFrame(() => {
        if (!audioBuffers) return;

        const genState = useGeneratorStore.getState();
        const waterFlow = genState.waterFlow;
        const omega = genState.omega;
        const emf = genState.emf;

        // Water Volume
        if (waterAudioRef.current) {
            const vol = (waterFlow / 100) * 1.5; // Louder for spatial
            waterAudioRef.current.setVolume(vol);
        }

        // Turbine Pitch/Vol
        if (turbineAudioRef.current) {
            const speed = Math.abs(omega);
            const playbackRate = 0.5 + (speed / 20); // Pitch shift
            const vol = Math.min(speed / 10, 1.0);

            if (turbineAudioRef.current.isPlaying) {
                turbineAudioRef.current.setPlaybackRate(playbackRate);
                turbineAudioRef.current.setVolume(vol);
            }
        }

        // Electric Buzz
        if (elecAudioRef.current) {
            const vol = Math.min(Math.abs(emf) / 100, 0.5);
            if (elecAudioRef.current.isPlaying) {
                elecAudioRef.current.setVolume(vol);
            }
        }
    });

    // Set spatial props
    useEffect(() => {
        if (waterAudioRef.current) {
            waterAudioRef.current.setRefDistance(5);
            waterAudioRef.current.setMaxDistance(30);
        }
        if (turbineAudioRef.current) {
            turbineAudioRef.current.setRefDistance(3);
            turbineAudioRef.current.setMaxDistance(25);
        }
        if (elecAudioRef.current) {
            elecAudioRef.current.setRefDistance(2);
            elecAudioRef.current.setMaxDistance(20);
        }
    }, []);

    if (!audioBuffers) return null;

    return (
        <group>
            {/* Water Sound at Penstock Exit / Turbine */}
            <group position={[10, -5, 0]}>
                <positionalAudio
                    ref={waterAudioRef}
                    args={[listener]}
                    buffer={audioBuffers.water}
                    loop
                    autoplay
                />
            </group>

            {/* Turbine Hum at Turbine */}
            <group position={[15, -5, 0]}>
                <positionalAudio
                    ref={turbineAudioRef}
                    args={[listener]}
                    buffer={audioBuffers.hum}
                    loop
                    autoplay
                />
            </group>

            {/* Electric Buzz at Generator */}
            <group position={[15, 5, 0]}>
                <positionalAudio
                    ref={elecAudioRef}
                    args={[listener]}
                    buffer={audioBuffers.electric}
                    loop
                    autoplay
                />
            </group>
        </group>
    );
};

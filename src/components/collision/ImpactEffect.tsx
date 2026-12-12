import React, { useRef, useMemo, useState, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Manager to handle multiple impacts and render all effects (Chalk Dust, Ring, Flash, Heat Glow)
export const ImpactEffectManager: React.FC = () => {

    // --- Refs ---
    const meshRef = useRef<THREE.InstancedMesh>(null); // Particles (Chalk Dust)
    const ringRef = useRef<THREE.Mesh>(null);          // Shockwave Ring
    const heatRingRef = useRef<THREE.Mesh>(null);      // Heat Dissipation Ring
    const lightRef = useRef<THREE.PointLight>(null);   // Impact Flash

    // --- State helpers ---
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const COUNT = 100; // Max particles per impact batch

    const particles = useRef<{
        position: THREE.Vector3,
        velocity: THREE.Vector3,
        life: number,
        scale: number
    }[]>([]);

    // Animation limits
    const [ringActive, setRingActive] = useState(false);
    const [ringScale, setRingScale] = useState(0);
    const [heatActive, setHeatActive] = useState(false);
    const [heatScale, setHeatScale] = useState(0);
    const [flashIntensity, setFlashIntensity] = useState(0);
    const [impactPos, setImpactPos] = useState(new THREE.Vector3());
    const [heatPos, setHeatPos] = useState(new THREE.Vector3());

    // --- Animation Loop ---
    useFrame((state, delta) => {
        // 1. UPDATE PARTICLES (Chalk Dust)
        if (meshRef.current) {
            let activeCount = 0;

            for (let i = particles.current.length - 1; i >= 0; i--) {
                const p = particles.current[i];
                if (p.life > 0) {
                    p.position.add(p.velocity.clone().multiplyScalar(delta));
                    p.velocity.y -= 2.0 * delta; // Light gravity
                    p.velocity.multiplyScalar(0.96); // Air resistance
                    p.life -= delta * 1.5; // Decay

                    dummy.position.copy(p.position);
                    const currentScale = p.scale * p.life;
                    dummy.scale.setScalar(currentScale);
                    dummy.rotation.x += delta;
                    dummy.updateMatrix();
                    meshRef.current.setMatrixAt(activeCount, dummy.matrix);

                    activeCount++;
                } else {
                    particles.current.splice(i, 1);
                }
            }

            // Hide remaining instances
            for (let i = activeCount; i < COUNT; i++) {
                dummy.scale.set(0, 0, 0);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            }

            meshRef.current.instanceMatrix.needsUpdate = true;
        }

        // 2. UPDATE RING (Elastic shockwave)
        if (ringActive && ringRef.current) {
            const expansionSpeed = 5.0;
            const newScale = ringScale + expansionSpeed * delta;
            setRingScale(newScale);

            const material = ringRef.current.material as THREE.MeshBasicMaterial;
            material.opacity = Math.max(0, 1.0 - (newScale * 0.5));
            material.transparent = true;

            ringRef.current.scale.setScalar(newScale);
            ringRef.current.position.copy(impactPos);
            ringRef.current.position.y += 0.02; // Just above floor

            if (material.opacity <= 0) {
                setRingActive(false);
                ringRef.current.scale.setScalar(0);
            }
        }

        // 3. UPDATE HEAT DISSIPATION RING
        if (heatActive && heatRingRef.current) {
            const expansionSpeed = 3.5;
            const newScale = heatScale + expansionSpeed * delta;
            setHeatScale(newScale);

            const material = heatRingRef.current.material as THREE.MeshBasicMaterial;
            material.opacity = Math.max(0, 1.2 - (newScale * 0.6));
            material.transparent = true;

            heatRingRef.current.scale.setScalar(newScale);
            heatRingRef.current.position.copy(heatPos);
            heatRingRef.current.position.y += 0.025; // Slightly above regular shockwave

            if (material.opacity <= 0) {
                setHeatActive(false);
                heatRingRef.current.scale.setScalar(0);
            }
        }

        // 4. UPDATE FLASH
        if (flashIntensity > 0 && lightRef.current) {
            const decay = 10.0 * delta;
            const newIntensity = Math.max(0, flashIntensity - decay);
            setFlashIntensity(newIntensity);
            lightRef.current.intensity = newIntensity;
            lightRef.current.position.copy(impactPos);
            lightRef.current.position.y += 0.5;
        }
    });

    // --- Global Trigger ---
    useLayoutEffect(() => {
        (window as any).triggerImpact = (pos: THREE.Vector3, intensity: number) => {
            const p = pos.clone();
            setImpactPos(p);
            setFlashIntensity(5 + intensity * 5);
            setRingActive(true);
            setRingScale(0.2);

            const spawnCount = Math.floor(10 + intensity * 20);
            for (let i = 0; i < spawnCount; i++) {
                if (particles.current.length >= COUNT) break;

                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * intensity * 3;

                particles.current.push({
                    position: p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.1, (Math.random() - 0.5) * 0.2)),
                    velocity: new THREE.Vector3(
                        Math.cos(angle) * speed,
                        Math.random() * speed + 1,
                        Math.sin(angle) * speed
                    ),
                    life: 1.0 + Math.random(),
                    scale: 0.1 + Math.random() * 0.1
                });
            }
        };

        (window as any).triggerHeatGlow = (pos: [number, number, number], energyLost: number) => {
            setHeatPos(new THREE.Vector3(...pos));
            setHeatScale(0.1);
            setHeatActive(true);
        };

        return () => {
            delete (window as any).triggerImpact;
            delete (window as any).triggerHeatGlow;
        };
    }, []);

    return (
        <group>
            {/* 1. Chalk Dust Instanced Mesh */}
            <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
                <dodecahedronGeometry args={[0.08, 0]} />
                <meshStandardMaterial
                    color="#e0e0e0"
                    transparent
                    opacity={0.8}
                    roughness={0.9}
                />
            </instancedMesh>

            {/* 2. Shockwave Ring (Cyan) */}
            <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.3, 0.4, 32]} />
                <meshBasicMaterial
                    color="#00f2ea"
                    transparent
                    opacity={0}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </mesh>

            {/* 3. Heat Wave Ring (Red/Orange) */}
            <mesh ref={heatRingRef} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.25, 0.35, 32]} />
                <meshBasicMaterial
                    color="#ff5722"
                    transparent
                    opacity={0}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </mesh>

            {/* 4. Impact Flash */}
            <pointLight ref={lightRef} distance={8} decay={2} color="#ffcc00" intensity={0} />
        </group>
    );
};

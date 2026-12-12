import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';

// We need a slightly different component that reads directly from refs for performance
export const PredictionRender = ({ objectRefs }: { objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const { balls, gravity, wallSize, elasticity, constraintMode, showPrediction } = useCollisionStore();

    // We use a ref to store the Line geometry/points to avoid React render loop overhead if possible
    // But Drei Line expects declarative points.
    // Let's try a ref-based approach for updating geometry if performance is bad.
    // For now, let's use a state-less update by creating Line instances and updating them.

    // However, calculating prediction 60fps is heavy.
    // Let's reduce prediction steps or frequency.

    // Array of Refs for the Line components
    const linesRefs = useRef<any[]>([]);

    // Frame counter for throttling
    const frameCount = useRef(0);

    useFrame((state) => {
        if (!showPrediction) {
            linesRefs.current.forEach(l => { if (l) l.visible = false; });
            return;
        }

        // Performance Optimization: Throttle prediction to run every 3 frames (20FPS effective)
        // This reduces CPU load significantly while maintaining acceptable visual smoothness for a guide line.
        frameCount.current += 1;
        if (frameCount.current % 3 !== 0) return;

        // Get current positions from Meshes
        const simBalls = balls.map((b, i) => {
            const mesh = objectRefs.current[i];
            if (!mesh) return null;
            return {
                pos: mesh.position.clone(),
                vel: mesh.userData.velocity ? mesh.userData.velocity.clone() : new THREE.Vector3(0, 0, 0),
                radius: b.radius
            };
        }).filter(b => b !== null) as any[];

        if (simBalls.length === 0) return;

        // Simulate 60 steps (approx 1 sec)
        const dt = 0.016;
        const steps = 60;
        const pointsArray: THREE.Vector3[][] = balls.map(() => []);

        // Simulation Loop (Independent of main physics loop)
        for (let s = 0; s < steps; s++) {
            simBalls.forEach((b: any, i: number) => {
                // Forces
                if (constraintMode === '3d') b.vel.y -= gravity * dt;

                // Move
                b.pos.addScaledVector(b.vel, dt);

                // Wall Bounce (Simplified - Prediction doesn't need full impulse resolution)
                const r = b.radius;
                const w = wallSize;

                if (b.pos.x > w - r) { b.pos.x = w - r; b.vel.x *= -1; }
                if (b.pos.x < -w + r) { b.pos.x = -w + r; b.vel.x *= -1; }

                if (constraintMode === '3d') {
                    if (b.pos.y < -w + r) { b.pos.y = -w + r; b.vel.y *= -elasticity; } // Floor bounce
                    // Ignore ceiling for simple prediction
                } else if (constraintMode === '2d') {
                    b.pos.y = 0.5; b.vel.y = 0;
                } else { // 1d
                    b.pos.y = 0.5; b.pos.z = 0;
                }

                if (constraintMode !== '1d') {
                    if (b.pos.z > w - r) { b.pos.z = w - r; b.vel.z *= -1; }
                    if (b.pos.z < -w + r) { b.pos.z = -w + r; b.vel.z *= -1; }
                }

                // Store point every 5 steps
                if (s % 5 === 0) pointsArray[i].push(b.pos.clone());
            });
        }

        // Update Lines
        linesRefs.current.forEach((line, i) => {
            if (line && pointsArray[i] && pointsArray[i].length > 0) {
                line.visible = true;
                line.geometry.setFromPoints(pointsArray[i]);
            }
        });
    });

    if (!showPrediction) return null;

    return (
        <group>
            {balls.map((b, i) => (
                <line key={b.id} ref={(el: any) => linesRefs.current[i] = el}>
                    <bufferGeometry />
                    <lineDashedMaterial color={b.color} dashSize={0.2} gapSize={0.1} opacity={0.5} transparent />
                </line>
            ))}
        </group>
    );
};

import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useCollisionStore, BallData, CollisionState } from '@/src/modules/lab-mechanics/model/useCollisionStore';
import { resolveElasticCollision } from '@/src/core/hooks/useCollisionSolver';
import { SpatialGrid } from './SpatialGrid'; // Import Grid
import * as THREE from 'three';

// Mutable refs for physics to avoid React re-renders loops
class PhysicsEngine {
    balls: BallData[] = [];
    grid: SpatialGrid;

    constructor(initialBalls: BallData[]) {
        // Deep copy
        this.balls = JSON.parse(JSON.stringify(initialBalls));
        // Cell size ~ max ball diameter (approx 1.5). 
        // 5 is a safe bucket size for dispersed checks.
        this.grid = new SpatialGrid(3.0);
    }

    step(dt: number, elasticity: number, gravity: number, airResistance: number, friction: number, wallSize: number, constraintMode: '1d' | '2d' | '3d', algorithm: 'naive' | 'grid', onCollision: (speed: number) => void) {
        // 1. Move balls & Update Grid
        if (algorithm === 'grid') {
            this.grid.clear();
        }

        for (let i = 0; i < this.balls.length; i++) {
            const b = this.balls[i];

            // --- APPLY FORCES ---
            // Gravity
            if (constraintMode === '3d' && gravity !== 0) {
                b.velocity[1] -= gravity * dt;
            }

            // Drag (Optimized)
            // inline dot product for speed squared
            const vx = b.velocity[0];
            const vy = b.velocity[1];
            const vz = b.velocity[2];
            const vSq = vx * vx + vy * vy + vz * vz;

            if (vSq > 0.000001 && airResistance > 0) {
                // Fd = 0.5 * k * v^2
                // a = Fd / m
                // factor = 1 - (a * dt / v) = 1 - (0.5 * k * v * dt / m)
                // Approx for small dt
                const v = Math.sqrt(vSq);
                const dragForce = 0.5 * airResistance * vSq;
                const decel = dragForce / b.mass;
                const factor = Math.max(0, 1 - (decel * dt / v));

                b.velocity[0] *= factor;
                b.velocity[1] *= factor;
                b.velocity[2] *= factor;
            }

            // ✅ MAGNUS EFFECT (Spin)
            // Force = S (static coeff) * Cross(AngularVel, LinearVel)
            // S ~ 0.05 for smooth balls
            if (b.angularVelocity) {
                const S = 0.5; // Magnified for visibility
                // Cross product: w x v
                const wx = b.angularVelocity[0];
                const wy = b.angularVelocity[1];
                const wz = b.angularVelocity[2];

                const magnusX = wy * b.velocity[2] - wz * b.velocity[1];
                const magnusY = wz * b.velocity[0] - wx * b.velocity[2];
                const magnusZ = wx * b.velocity[1] - wy * b.velocity[0];

                const amX = (magnusX * S) / b.mass;
                const amY = (magnusY * S) / b.mass;
                const amZ = (magnusZ * S) / b.mass;

                b.velocity[0] += amX * dt;
                b.velocity[1] += amY * dt;
                b.velocity[2] += amZ * dt;
            }

            // ✅ ROLLING FRICTION (Realistic felt table friction)
            if (constraintMode === '2d' || (constraintMode === '3d' && Math.abs(b.position[1] - (-wallSize + b.radius)) < 0.01)) {
                const rollingCoeff = 0.015;  // Felt friction coefficient
                const vx = b.velocity[0];
                const vz = b.velocity[2];
                const vPlanar = Math.sqrt(vx * vx + vz * vz);

                if (vPlanar > 0.001) {
                    const frictionForce = rollingCoeff * 9.8 * b.mass;
                    const decel = frictionForce / b.mass;
                    const speedLoss = decel * dt;
                    const newSpeed = Math.max(0, vPlanar - speedLoss);
                    const factor = newSpeed / vPlanar;

                    b.velocity[0] *= factor;
                    b.velocity[2] *= factor;
                } else {
                    // Stop completely at low speeds
                    b.velocity[0] = 0;
                    b.velocity[2] = 0;
                }
            }

            // Cool down ball temperature back to 25°C baseline
            if (b.temperature && b.temperature > 25) {
                b.temperature = Math.max(25, b.temperature - 4.0 * dt);
            }

            // Move
            b.position[0] += b.velocity[0] * dt;
            b.position[1] += b.velocity[1] * dt;
            b.position[2] += b.velocity[2] * dt;

            // --- ENFORCE CONSTRAINTS (Walls) ---
            // ... (Same constraint logic, but optimized access implies keeping it inline here is fine)
            this.enforceWalls(b, wallSize, elasticity, constraintMode, gravity, friction, dt, onCollision);

            // Add to Grid
            if (algorithm === 'grid') {
                this.grid.insert(i, b);
            }
        }

        // 2. Resolve Collisions
        if (algorithm === 'grid') {
            // Optimized: Spatial Grid
            // We iterate balls, query grid, and check candidates.
            // To avoid double checking (A vs B, then B vs A), we can just check if index > current
            // Or use a "checked" set for the frame? 
            // Standard approach: For each ball, get neighbors. Only forward check indices > i?
            // SpatialGrid query returns all candidates. 
            for (let i = 0; i < this.balls.length; i++) {
                const candidates = this.grid.query(this.balls[i]);
                for (let j of candidates) {
                    if (j > i) { // Ensure uniqueness and self-check avoidance
                        this.resolvePair(this.balls[i], this.balls[j], elasticity, onCollision);
                    }
                }
            }
        } else {
            // Naive O(N^2)
            for (let i = 0; i < this.balls.length; i++) {
                for (let j = i + 1; j < this.balls.length; j++) {
                    this.resolvePair(this.balls[i], this.balls[j], elasticity, onCollision);
                }
            }
        }
    }

    enforceWalls(b: BallData, wallSize: number, elasticity: number, mode: string, gravity: number, friction: number, dt: number, onCollision: (s: number) => void) {
        const bound = wallSize;
        // X
        if (b.position[0] > bound - b.radius) {
            b.velocity[0] *= -elasticity;
            b.position[0] = bound - b.radius;
            onCollision(Math.abs(b.velocity[0]));
        } else if (b.position[0] < -bound + b.radius) {
            b.velocity[0] *= -elasticity;
            b.position[0] = -bound + b.radius;
            onCollision(Math.abs(b.velocity[0]));
        }

        // Y (Floor)
        if (mode === '3d') {
            if (b.position[1] < -bound + b.radius) {
                // Floor
                const vy = b.velocity[1];
                if (vy < 0) { // Only reflect if moving down
                    onCollision(Math.abs(vy));
                    b.velocity[1] *= -elasticity;
                    b.position[1] = -bound + b.radius;

                    // Friction on Floor
                    if (friction > 0 && gravity > 0) {
                        const vx = b.velocity[0];
                        const vz = b.velocity[2];
                        const vPlanar = Math.sqrt(vx * vx + vz * vz);
                        if (vPlanar > 0.001) {
                            const normalForce = b.mass * gravity;
                            const fFric = friction * normalForce;
                            const decel = fFric / b.mass;
                            const loss = decel * dt;
                            const factor = Math.max(0, vPlanar - loss) / vPlanar;
                            b.velocity[0] *= factor;
                            b.velocity[2] *= factor;
                        }
                    }
                }
            } else if (b.position[1] > bound - b.radius) {
                b.velocity[1] *= -elasticity;
                b.position[1] = bound - b.radius;
                onCollision(Math.abs(b.velocity[1]));
            }
        } else {
            // 2D Lock
            b.position[1] = 0.5;
            b.velocity[1] = 0;
        }

        // Z
        if (mode !== '1d') {
            if (b.position[2] > bound - b.radius) {
                b.velocity[2] *= -elasticity;
                b.position[2] = bound - b.radius;
                onCollision(Math.abs(b.velocity[2]));
            } else if (b.position[2] < -bound + b.radius) {
                b.velocity[2] *= -elasticity;
                b.position[2] = -bound + b.radius;
                onCollision(Math.abs(b.velocity[2]));
            }
        } else {
            b.position[2] = 0;
            b.velocity[2] = 0;
        }
    }

    resolvePair(b1: BallData, b2: BallData, elasticity: number, onCollision: (s: number) => void) {
        // Calculate kinetic energy before collision
        const ke_before = 0.5 * b1.mass * (b1.velocity[0]**2 + b1.velocity[1]**2 + b1.velocity[2]**2) +
                          0.5 * b2.mass * (b2.velocity[0]**2 + b2.velocity[1]**2 + b2.velocity[2]**2);

        const result = resolveElasticCollision(
            b1.position, b1.velocity, b1.mass,
            b2.position, b2.velocity, b2.mass,
            b1.radius, b2.radius,
            elasticity
        );
        if (result) {
            // Approx relative speed
            const dx = b1.velocity[0] - b2.velocity[0];
            const dy = b1.velocity[1] - b2.velocity[1];
            const dz = b1.velocity[2] - b2.velocity[2];
            const speed = Math.sqrt(dx * dx + dy * dy + dz * dz) * 0.5;
            onCollision(speed);

            b1.velocity = result.v1_new;
            b2.velocity = result.v2_new;
            b1.position = result.p1_corr;
            b2.position = result.p2_corr;

            // Calculate kinetic energy after collision to compute lost energy -> Heat
            const ke_after = 0.5 * b1.mass * (b1.velocity[0]**2 + b1.velocity[1]**2 + b1.velocity[2]**2) +
                             0.5 * b2.mass * (b2.velocity[0]**2 + b2.velocity[1]**2 + b2.velocity[2]**2);
            
            const lostKe = Math.max(0, ke_before - ke_after);
            if (lostKe > 0.01 && elasticity < 1.0) {
                // Specific heat approximation: dT = Q / m
                const tempRise1 = (lostKe * 4.0) / b1.mass;
                const tempRise2 = (lostKe * 4.0) / b2.mass;
                b1.temperature = (b1.temperature || 25) + tempRise1;
                b2.temperature = (b2.temperature || 25) + tempRise2;

                // Trigger callback for 3D glow ring flash
                if ((window as any).triggerHeatGlow) {
                    const midX = (b1.position[0] + b2.position[0]) / 2;
                    const midY = (b1.position[1] + b2.position[1]) / 2;
                    const midZ = (b1.position[2] + b2.position[2]) / 2;
                    (window as any).triggerHeatGlow([midX, midY, midZ], lostKe);
                }
            }
        }
    }

    getKineticEnergy() {
        return this.balls.reduce((acc, b) => {
            const vSq = b.velocity[0] ** 2 + b.velocity[1] ** 2 + b.velocity[2] ** 2;
            return acc + 0.5 * b.mass * vSq;
        }, 0);
    }
}

// Simple Audio Context Pool
const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
const playPop = (intensity: number) => {
    if (audioCtx.state === 'suspended') audioCtx.resume();

    // Clamp intensity 0-1 for volume
    const vol = Math.min(1.0, Math.max(0.1, intensity / 10)); // Assume max speed ~10

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.type = 'sine';
    // Pitch modulation based on intensity (Harder hit = Higher pitch snap)
    osc.frequency.setValueAtTime(800 + vol * 200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);

    gain.gain.setValueAtTime(vol * 0.5, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
};

export const PhysicsLoop = ({ objectRefs }: { objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const balls = useCollisionStore(state => state.balls);
    const setTotalEnergy = useCollisionStore(state => state.setTotalEnergy);
    const elasticity = useCollisionStore(state => state.elasticity);
    const soundEnabled = useCollisionStore(state => state.soundEnabled);
    const timeScale = useCollisionStore(state => state.timeScale);
    const isPaused = useCollisionStore(state => state.isPaused);  // ✅ ADDED

    const gravity = useCollisionStore(state => state.gravity);
    const airResistance = useCollisionStore(state => state.airResistance);
    const friction = useCollisionStore(state => state.friction);
    const wallSize = useCollisionStore(state => state.wallSize);
    const constraintMode = useCollisionStore(state => state.constraintMode);

    // Physics Engine runs outside of React cycles
    const engine = useRef<PhysicsEngine | null>(null);
    const prevStoreBallsRef = useRef<BallData[]>(balls);

    // Initialize Engine with State Preservation
    useEffect(() => {
        const oldEngine = engine.current;
        const newEngine = new PhysicsEngine(balls);
        const prevStoreBalls = prevStoreBallsRef.current;

        if (oldEngine) {
            const isSameVector = (v1: number[], v2: number[]) => {
                return Math.abs(v1[0] - v2[0]) < 0.0001 &&
                       Math.abs(v1[1] - v2[1]) < 0.0001 &&
                       Math.abs(v1[2] - v2[2]) < 0.0001;
            };

            // Restore state for existing balls
            newEngine.balls.forEach(newBall => {
                const oldBall = oldEngine.balls.find(b => b.id === newBall.id);
                const prevStoreBall = prevStoreBalls.find(b => b.id === newBall.id);

                if (oldBall && prevStoreBall) {
                    // Check if the user explicitly changed this ball in the store
                    const posChanged = !isSameVector(newBall.position, prevStoreBall.position);
                    const velChanged = !isSameVector(newBall.velocity, prevStoreBall.velocity);
                    const massChanged = Math.abs(newBall.mass - prevStoreBall.mass) > 0.0001;
                    const radiusChanged = Math.abs(newBall.radius - prevStoreBall.radius) > 0.0001;

                    if (!posChanged && !velChanged && !massChanged && !radiusChanged) {
                        // User did not modify it, preserve running state from oldEngine
                        newBall.position = [...oldBall.position];
                        newBall.velocity = [...oldBall.velocity];
                        newBall.temperature = oldBall.temperature;
                    }
                }
            });
        }

        engine.current = newEngine;
        prevStoreBallsRef.current = JSON.parse(JSON.stringify(balls));
    }, [balls]); // Re-init when balls change (Reset/Add)

    useFrame((state, delta) => {
        if (!engine.current) return;

        if (!isPaused) {
            // Apply Time Scale
            const dt = delta * timeScale; // Accumulator handles safety cap internally

            const algorithm = useCollisionStore.getState().collisionAlgorithm;

            engine.current.step(dt, elasticity, gravity, airResistance, friction, wallSize, constraintMode as '1d' | '2d' | '3d', algorithm as any, (speed) => {
                // Sound
                if (speed > 0.1 && soundEnabled) {
                    playPop(speed);
                    // Also trigger new sound manager
                    if ((window as any).playCollisionSound) {
                        (window as any).playCollisionSound(speed);
                    }
                }


                // Impact VFX
                if (speed > 0.5 && (window as any).triggerImpact) {
                    // Get collision position (approximate from first ball)
                    const pos = new THREE.Vector3(
                        engine.current!.balls[0]?.position[0] || 0,
                        engine.current!.balls[0]?.position[1] || 0,
                        engine.current!.balls[0]?.position[2] || 0
                    );
                    (window as any).triggerImpact(pos, Math.min(speed / 5, 1.0));
                }
            });

            // Throttle UI update without triggering full React tree re-renders
            if (state.clock.elapsedTime % 0.2 < delta) {
                useCollisionStore.setState({ totalEnergy: engine.current.getKineticEnergy() });
            }
        }

        // Sync Visuals (Refs) - ALWAYS run, even when paused!
        engine.current.balls.forEach((b, i) => {
            const mesh = objectRefs.current[i];
            if (mesh) {
                mesh.position.set(b.position[0], b.position[1], b.position[2]);

                // EXPOSE VELOCITY FOR VISUAL HELPERS
                mesh.userData.velocity = new THREE.Vector3(...b.velocity);

                // --- VISUAL POLISH: ROLLING ROTATION (Only when running) ---
                if (!isPaused) {
                    const vx = b.velocity[0];
                    const vy = b.velocity[1];
                    const vz = b.velocity[2];
                    const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);

                    // Safety: Speed Cap (Prevent Physics Explosion)
                    const MAX_SPEED = 20.0;
                    if (speed > MAX_SPEED) {
                        const scale = MAX_SPEED / speed;
                        b.velocity[0] *= scale;
                        b.velocity[1] *= scale;
                        b.velocity[2] *= scale;
                    }

                    if (speed > 0.01) {
                        const axis = new THREE.Vector3(vz, 0, -vx).normalize();
                        const angle = (speed * delta) / b.radius;
                        const q = new THREE.Quaternion().setFromAxisAngle(axis, angle);
                        mesh.quaternion.multiplyQuaternions(q, mesh.quaternion);
                    }
                }
            }
        });
    });

    return null;
};

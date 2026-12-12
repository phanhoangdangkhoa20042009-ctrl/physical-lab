import React, { useRef, useLayoutEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Trail, Edges, Text, ContactShadows, Line } from '@react-three/drei';
import { useCollisionStore, BallData } from '@/src/modules/lab-mechanics/model/useCollisionStore';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';
import { PhysicsLoop } from './PhysicsLoop';
import { CenterOfMass } from './CenterOfMass';
import { VectorArrow } from './VectorArrow';
import { PredictionRender } from './PredictionRender';
import { ImpactEffectManager } from './ImpactEffect';
import { CameraShake } from './CameraShake';
import { CollisionSoundManager } from './CollisionSoundManager';
import { EnergyGraph } from './EnergyGraph';
import * as THREE from 'three';
import { getAIExplanation } from '@/src/core/services/aiService';
import { AIExplanationModal } from './AIExplanationModal';
import { CollisionBottomDock, liveDataRef } from './CollisionBottomDock';
import { Sparkles, Layers, Box, Compass } from 'lucide-react';

// --- HELPER COMPONENTS ---

const Floor = ({ boundary, mode }: { boundary: number; mode: '1d' | '2d' | '3d' }) => {
    const yPos = mode === '3d' ? -boundary : -0.1;
    const size = boundary * 2 + 2;
    const tableHeight = 0.2;

    return (
        <group>
            {/* Sleek Glass Air-Table with Dark Glassmorphism */}
            <mesh position={[0, yPos - 0.05, 0]} receiveShadow>
                <boxGeometry args={[size - 0.5, 0.1, size - 0.5]} />
                <meshPhysicalMaterial
                    color="#080b1e"
                    roughness={0.7}
                    metalness={0.2}
                    transmission={0.1}
                    thickness={0.5}
                    clearcoat={0.1}
                    clearcoatRoughness={0.5}
                />
            </mesh>

            {/* Table Rails */}
            {/* North rail */}
            <mesh position={[0, yPos + tableHeight / 2 - 0.05, size / 2 - 0.25]} castShadow>
                <boxGeometry args={[size, tableHeight, 0.5]} />
                <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.9} />
                <Edges threshold={15} color="#00f2ea" />
            </mesh>

            {/* South rail */}
            <mesh position={[0, yPos + tableHeight / 2 - 0.05, -size / 2 + 0.25]} castShadow>
                <boxGeometry args={[size, tableHeight, 0.5]} />
                <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.9} />
                <Edges threshold={15} color="#00f2ea" />
            </mesh>

            {/* East rail */}
            <mesh position={[size / 2 - 0.25, yPos + tableHeight / 2 - 0.05, 0]} castShadow>
                <boxGeometry args={[0.5, tableHeight, size - 1]} />
                <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.9} />
                <Edges threshold={15} color="#00f2ea" />
            </mesh>

            {/* West rail */}
            <mesh position={[-size / 2 + 0.25, yPos + tableHeight / 2 - 0.05, 0]} castShadow>
                <boxGeometry args={[0.5, tableHeight, size - 1]} />
                <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.9} />
                <Edges threshold={15} color="#00f2ea" />
            </mesh>
        </group>
    );
};

const Wall = ({ boundary, axis, dir, height }: { boundary: number; axis: 'x' | 'z'; dir: 1 | -1; height: number }) => {
    const thickness = 0.15;
    const length = boundary * 2 + thickness;
    const wallH = Math.min(0.6, height);
    const yPos = wallH / 2;
    const pos: [number, number, number] = axis === 'z'
        ? [0, yPos, dir * (boundary + thickness / 2)]
        : [dir * (boundary + thickness / 2), yPos, 0];
    const rot: [number, number, number] = axis === 'x' ? [0, Math.PI / 2, 0] : [0, 0, 0];

    return (
        <mesh position={pos} rotation={rot} receiveShadow castShadow>
            <boxGeometry args={[length, wallH, thickness]} />
            <meshPhysicalMaterial
                color="#0284c7"
                transmission={0.85}
                transparent
                opacity={0.35}
                thickness={0.2}
                roughness={0.1}
                ior={1.4}
            />
            <Edges threshold={15} color="#38bdf8" linewidth={1.5} />
        </mesh>
    );
};

const InteractionManager = ({ objectRefs }: { objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5); // flat plane at ball y=0.5
    const intersectPoint = new THREE.Vector3();

    useFrame(({ pointer, camera }) => {
        let draggedMesh: THREE.Mesh | null = null;
        let draggedIndex = -1;
        objectRefs.current.forEach((mesh, index) => {
            if (mesh && mesh.userData.isDragging) {
                draggedMesh = mesh;
                draggedIndex = index;
            }
        });

        if (draggedMesh && draggedIndex !== -1) {
            raycaster.setFromCamera(pointer, camera);
            raycaster.ray.intersectPlane(plane, intersectPoint);

            if (intersectPoint) {
                const W = useCollisionStore.getState().wallSize;
                intersectPoint.x = Math.max(-W, Math.min(W, intersectPoint.x));
                intersectPoint.z = Math.max(-W, Math.min(W, intersectPoint.z));
                
                (draggedMesh as THREE.Mesh).position.x = intersectPoint.x;
                (draggedMesh as THREE.Mesh).position.z = intersectPoint.z;
                (draggedMesh as THREE.Mesh).position.y = 0.5;
            }
        }
    });
    return null;
};

const CameraController = ({ viewMode }: { viewMode: '2d' | '3d' }) => {
    const { camera } = useThree();
    const controls = useThree((state) => (state as any).controls);

    useLayoutEffect(() => {
        if (viewMode === '2d') {
            camera.position.set(0, 18, 0.001);
            camera.up.set(0, 0, -1);
            camera.lookAt(0, 0, 0);
            camera.updateProjectionMatrix();
            if (controls) {
                controls.target.set(0, 0, 0);
                controls.enableRotate = false;
                controls.update();
            }
        } else {
            camera.position.set(0, 8, 11);
            camera.up.set(0, 1, 0);
            camera.lookAt(0, 0, 0);
            camera.updateProjectionMatrix();
            if (controls) {
                controls.enableRotate = true;
                controls.minPolarAngle = 0;
                controls.maxPolarAngle = Math.PI / 2 - 0.05;
                controls.target.set(0, 0, 0);
                controls.update();
            }
        }
    }, [viewMode, camera, controls]);

    return null;
};

const Schematic2DOverlays = () => {
    const balls = useCollisionStore((s) => s.balls);
    const viewMode = useCollisionStore((s) => s.viewMode);
    const wallSize = useCollisionStore((s) => s.wallSize);
    const showVectors = useCollisionStore((s) => s.showVectors);
    const showValues = useCollisionStore((s) => s.showValues);
    const isPaused = useCollisionStore((s) => s.isPaused);

    if (viewMode !== '2d') return null;

    return (
        <group>
            {/* Center Grid Reference */}
            <Line
                points={[[-wallSize, 0.02, 0], [wallSize, 0.02, 0]]}
                color="#00ff88"
                lineWidth={1}
                transparent
                opacity={0.3}
            />
            <Line
                points={[[0, 0.02, -wallSize], [0, 0.02, wallSize]]}
                color="#00f2ea"
                lineWidth={1}
                transparent
                opacity={0.3}
            />
            <Text
                position={[wallSize + 0.5, 0.02, 0]}
                fontSize={0.2}
                color="#00ff88"
                rotation={[-Math.PI / 2, 0, 0]}
                fillOpacity={0.6}
            >
                X
            </Text>
            <Text
                position={[0, 0.02, -wallSize - 0.5]}
                fontSize={0.2}
                color="#00f2ea"
                rotation={[-Math.PI / 2, 0, 0]}
                fillOpacity={0.6}
            >
                Z
            </Text>

            {/* Overlays for each ball */}
            {balls.map((b) => {
                const posX = b.position[0];
                const posZ = b.position[2];
                const vx = b.velocity[0];
                const vz = b.velocity[2];
                const speed = Math.sqrt(vx * vx + vz * vz);
                const angleRad = Math.atan2(-vz, vx);
                const angleDeg = ((angleRad >= 0 ? angleRad : angleRad + 2 * Math.PI) * 180) / Math.PI;

                return (
                    <group key={`overlays-${b.id}`}>
                        {/* Position projection dashes to axis */}
                        {showValues && !isPaused && (
                            <>
                                <Line
                                    points={[[posX, 0.02, posZ], [posX, 0.02, 0]]}
                                    color="#334155"
                                    lineWidth={1}
                                    dashed
                                    dashScale={5}
                                    transparent
                                    opacity={0.4}
                                />
                                <Line
                                    points={[[posX, 0.02, posZ], [0, 0.02, posZ]]}
                                    color="#334155"
                                    lineWidth={1}
                                    dashed
                                    dashScale={5}
                                    transparent
                                    opacity={0.4}
                                />
                                <Text
                                    position={[posX, 0.05, 0.3]}
                                    fontSize={0.11}
                                    color="#64748b"
                                    rotation={[-Math.PI / 2, 0, 0]}
                                    fillOpacity={0.5}
                                >
                                    {posX.toFixed(1)}
                                </Text>
                                <Text
                                    position={[0.3, 0.05, posZ]}
                                    fontSize={0.11}
                                    color="#64748b"
                                    rotation={[-Math.PI / 2, 0, 0]}
                                    fillOpacity={0.5}
                                >
                                    {posZ.toFixed(1)}
                                </Text>
                            </>
                        )}

                        {/* Vector decomposition lines */}
                        {showVectors && speed > 0.1 && !isPaused && (
                            <>
                                <Line
                                    points={[[posX, 0.03, posZ], [posX + vx, 0.03, posZ]]}
                                    color="#b59023"
                                    lineWidth={1}
                                    dashed
                                    dashScale={8}
                                    transparent
                                    opacity={0.4}
                                />
                                <Line
                                    points={[[posX, 0.03, posZ], [posX, 0.03, posZ + vz]]}
                                    color="#be185d"
                                    lineWidth={1}
                                    dashed
                                    dashScale={8}
                                    transparent
                                    opacity={0.4}
                                />
                                <Text
                                    position={[posX + vx / 2, 0.05, posZ - 0.2]}
                                    fontSize={0.11}
                                    color="#eab308"
                                    rotation={[-Math.PI / 2, 0, 0]}
                                    fillOpacity={0.5}
                                >
                                    {`vx:${vx.toFixed(1)}`}
                                </Text>
                                <Text
                                    position={[posX - 0.4, 0.05, posZ + vz / 2]}
                                    fontSize={0.11}
                                    color="#f43f5e"
                                    rotation={[-Math.PI / 2, 0, 0]}
                                    fillOpacity={0.5}
                                >
                                    {`vz:${vz.toFixed(1)}`}
                                </Text>
                                <Text
                                    position={[posX + 0.5, 0.05, posZ - 0.4]}
                                    fontSize={0.11}
                                    color="#06b6d4"
                                    rotation={[-Math.PI / 2, 0, 0]}
                                    fillOpacity={0.5}
                                >
                                    {`θ:${angleDeg.toFixed(0)}°`}
                                </Text>
                            </>
                        )}
                    </group>
                );
            })}
        </group>
    );
};

const ForceAndVectorHelpers = ({ objectRefs }: { objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const balls = useCollisionStore((s) => s.balls);
    const showVectors = useCollisionStore((s) => s.showVectors);
    const showMomentum = useCollisionStore((s) => s.showMomentum);

    const velArrows = useRef<THREE.ArrowHelper[]>([]);
    const momArrows = useRef<THREE.ArrowHelper[]>([]);
    const weightArrows = useRef<THREE.ArrowHelper[]>([]);
    const dragArrows = useRef<THREE.ArrowHelper[]>([]);
    const normArrows = useRef<THREE.ArrowHelper[]>([]);

    useFrame(() => {
        let tableRows = '';
        balls.forEach((ball, idx) => {
            const mesh = objectRefs.current[idx];
            if (!mesh) return;

            const posX = mesh.position.x.toFixed(2);
            const posZ = mesh.position.z.toFixed(2);
            let vxStr = '0.00', vzStr = '0.00', keStr = '0.00';
            const vel = new THREE.Vector3();

            if (mesh.userData.velocity) {
                vel.copy(mesh.userData.velocity);
                vxStr = vel.x.toFixed(2);
                vzStr = vel.z.toFixed(2);
                const speedSq = vel.lengthSq();
                keStr = (0.5 * ball.mass * speedSq).toFixed(2);
            }

            tableRows += `
                <tr class="border-b border-gray-700/50">
                    <td class="p-1 text-center" style="color:${ball.color}">●</td>
                    <td class="p-1 text-right font-mono">${posX}, ${posZ}</td>
                    <td class="p-1 text-right font-mono">${vxStr}, ${vzStr}</td>
                    <td class="p-1 text-right font-mono text-yellow-400">${keStr}</td>
                </tr>
            `;

            const speed = vel.length();
            const state = useCollisionStore.getState();

            // Velocity arrow
            if (velArrows.current[idx]) {
                if (showVectors && speed > 0.04) {
                    const dir = vel.clone().normalize();
                    velArrows.current[idx].setDirection(dir);
                    velArrows.current[idx].setLength(Math.max(0.4, Math.min(speed * 0.7, 3.2)), 0.28, 0.12);
                    velArrows.current[idx].position.copy(mesh.position);
                    velArrows.current[idx].visible = true;
                } else {
                    velArrows.current[idx].visible = false;
                }
            }

            // Momentum arrow
            if (momArrows.current[idx]) {
                const mom = vel.clone().multiplyScalar(ball.mass);
                const momMag = mom.length();
                if (showMomentum && momMag > 0.04) {
                    const dir = mom.normalize();
                    momArrows.current[idx].setDirection(dir);
                    momArrows.current[idx].setLength(Math.max(0.4, Math.min(momMag * 0.4, 3.2)), 0.28, 0.12);
                    momArrows.current[idx].position.copy(mesh.position);
                    momArrows.current[idx].visible = true;
                } else {
                    momArrows.current[idx].visible = false;
                }
            }

            // Weight force arrow
            if (weightArrows.current[idx]) {
                const g = state.gravity;
                const fg = ball.mass * g * 0.2;
                if (state.showForceWeight && g > 0.1) {
                    weightArrows.current[idx].setDirection(new THREE.Vector3(0, -1, 0));
                    weightArrows.current[idx].setLength(Math.max(0.4, Math.min(fg, 3.5)), 0.28, 0.12);
                    weightArrows.current[idx].position.copy(mesh.position);
                    weightArrows.current[idx].visible = true;
                } else {
                    weightArrows.current[idx].visible = false;
                }
            }

            // Drag force arrow
            if (dragArrows.current[idx]) {
                if (state.showForceDrag && speed > 0.08 && state.airResistance > 0) {
                    const dir = vel.clone().normalize().negate();
                    const fd = speed * speed * state.airResistance * 5;
                    dragArrows.current[idx].setDirection(dir);
                    dragArrows.current[idx].setLength(Math.max(0.4, Math.min(fd, 3.2)), 0.28, 0.12);
                    dragArrows.current[idx].position.copy(mesh.position);
                    dragArrows.current[idx].visible = true;
                } else {
                    dragArrows.current[idx].visible = false;
                }
            }

            // Normal force arrow
            if (normArrows.current[idx]) {
                let fn = 0;
                const W = state.wallSize;
                const isFloor3D = state.constraintMode === '3d' && Math.abs(mesh.position.y - (-W + ball.radius)) < 0.1;
                const isFloor2D = state.constraintMode !== '3d' && Math.abs(mesh.position.y - 0.5) < 0.1;
                if (isFloor3D || isFloor2D) {
                    fn = ball.mass * Math.max(state.gravity, 9.8) * 0.2;
                }
                if (state.showForceNormal && fn > 0) {
                    normArrows.current[idx].setDirection(new THREE.Vector3(0, 1, 0));
                    normArrows.current[idx].setLength(Math.max(0.4, Math.min(fn, 3.5)), 0.28, 0.12);
                    normArrows.current[idx].position.copy(mesh.position);
                    normArrows.current[idx].visible = true;
                } else {
                    normArrows.current[idx].visible = false;
                }
            }
        });

        if (liveDataRef.current) {
            liveDataRef.current.innerHTML = `
                <table class="w-full text-xs">
                    <thead>
                        <tr class="text-gray-400 border-b border-gray-600">
                            <th class="p-1">ID</th>
                            <th class="p-1">Vị Trí (x,z)</th>
                            <th class="p-1">Vận Tốc (x,z)</th>
                            <th class="p-1">Động Năng (J)</th>
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
            `;
        }
    });

    return (
        <>
            {balls.map((b, idx) => (
                <React.Fragment key={`arrows-${b.id}`}>
                    <arrowHelper
                        ref={(el: THREE.ArrowHelper) => { if (el) velArrows.current[idx] = el; }}
                        args={[new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1, 0xeab308, 0.28, 0.12]}
                    />
                    <arrowHelper
                        ref={(el: THREE.ArrowHelper) => { if (el) momArrows.current[idx] = el; }}
                        args={[new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1, 0x06b6d4, 0.28, 0.12]}
                    />
                    <arrowHelper
                        ref={(el: THREE.ArrowHelper) => { if (el) weightArrows.current[idx] = el; }}
                        args={[new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 0), 1, 0xa855f7, 0.28, 0.12]}
                    />
                    <arrowHelper
                        ref={(el: THREE.ArrowHelper) => { if (el) dragArrows.current[idx] = el; }}
                        args={[new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, 0), 1, 0xf97316, 0.28, 0.12]}
                    />
                    <arrowHelper
                        ref={(el: THREE.ArrowHelper) => { if (el) normArrows.current[idx] = el; }}
                        args={[new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 1, 0x10b981, 0.28, 0.12]}
                    />
                </React.Fragment>
            ))}
        </>
    );
};

const SpinIndicator = ({ radius, spin, ballIndex, objectRefs }: { radius: number; spin: number[]; ballIndex: number; objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const groupRef = useRef<THREE.Group | null>(null);

    useFrame(() => {
        const mesh = objectRefs.current[ballIndex];
        if (groupRef.current && mesh) {
            groupRef.current.position.copy(mesh.position);
            const speed = Math.sqrt(spin[0] ** 2 + spin[1] ** 2 + spin[2] ** 2);
            groupRef.current.rotation.y += speed * 0.03;
        }
    });

    const circlePoints = Array.from({ length: 33 }).map((_, i) => {
        const theta = (i / 32) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(theta) * (radius + 0.15), 0, Math.sin(theta) * (radius + 0.15));
    });

    return (
        <group ref={groupRef}>
            <Line points={circlePoints} color="#00e676" lineWidth={2.5} />
            <mesh position={[radius + 0.15, 0, 0]} rotation={[0, 0, 0]}>
                <coneGeometry args={[0.06, 0.18, 8]} />
                <meshBasicMaterial color="#00e676" />
            </mesh>
            <mesh position={[-(radius + 0.15), 0, 0]} rotation={[0, Math.PI, 0]}>
                <coneGeometry args={[0.06, 0.18, 8]} />
                <meshBasicMaterial color="#00e676" />
            </mesh>
        </group>
    );
};

const BallRenderer = ({ objectRefs }: { objectRefs: React.MutableRefObject<THREE.Mesh[]> }) => {
    const balls = useCollisionStore((s) => s.balls);
    const showTrails = useCollisionStore((s) => s.showTrails);

    return (
        <>
            {balls.map((b, i) => (
                <group key={b.id}>
                    {showTrails ? (
                        <Trail
                            width={0.4}
                            length={8}
                            color={b.color}
                            attenuation={(t) => t * t}
                        >
                            <mesh
                                ref={(el) => { if (el) objectRefs.current[i] = el; }}
                                position={new THREE.Vector3(...b.position)}
                                castShadow
                                receiveShadow
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                    const m = objectRefs.current[i];
                                    if (m) {
                                        m.userData.isDragging = true;
                                        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                                    }
                                }}
                                onPointerUp={(e) => {
                                    e.stopPropagation();
                                    const m = objectRefs.current[i];
                                    if (m) {
                                        m.userData.isDragging = false;
                                        (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                                        useCollisionStore.getState().updateBall(b.id, [m.position.x, 0.5, m.position.z], b.velocity);
                                    }
                                }}
                            >
                                <sphereGeometry args={[b.radius, 32, 32]} />
                                <meshPhysicalMaterial
                                    color={b.color}
                                    roughness={0.12}
                                    metalness={0.05}
                                    clearcoat={1}
                                    clearcoatRoughness={0.05}
                                    envMapIntensity={1.8}
                                    transmission={0}
                                    emissive={new THREE.Color('#ff3300')}
                                    emissiveIntensity={b.temperature && b.temperature > 25 ? Math.min(2.5, (b.temperature - 25) / 10) : 0}
                                />
                                {useCollisionStore.getState().showValues && (
                                    <Text
                                        position={[0, b.radius + 0.6, 0]}
                                        fontSize={0.3}
                                        color="white"
                                        anchorX="center"
                                        anchorY="bottom"
                                        characters="0123456789. m/skg°C|"
                                    >
                                        {`${b.mass.toFixed(1)}kg | ${(b.temperature || 25).toFixed(0)}°C\n${Math.sqrt(b.velocity[0] ** 2 + b.velocity[1] ** 2 + b.velocity[2] ** 2).toFixed(1)}m/s`}
                                    </Text>
                                )}
                            </mesh>
                        </Trail>
                    ) : (
                        <mesh
                            ref={(el) => { if (el) objectRefs.current[i] = el; }}
                            position={new THREE.Vector3(...b.position)}
                            castShadow
                            receiveShadow
                            onPointerDown={(e) => {
                                e.stopPropagation();
                                const m = objectRefs.current[i];
                                if (m) {
                                    m.userData.isDragging = true;
                                    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                                }
                            }}
                            onPointerUp={(e) => {
                                e.stopPropagation();
                                const m = objectRefs.current[i];
                                if (m) {
                                    m.userData.isDragging = false;
                                    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                                    useCollisionStore.getState().updateBall(b.id, [m.position.x, 0.5, m.position.z], b.velocity);
                                }
                            }}
                        >
                            <sphereGeometry args={[b.radius, 32, 32]} />
                            <meshPhysicalMaterial
                                color={b.color}
                                roughness={0.12}
                                metalness={0.05}
                                clearcoat={1}
                                clearcoatRoughness={0.05}
                                envMapIntensity={1.8}
                                transmission={0}
                                emissive={new THREE.Color('#ff3300')}
                                emissiveIntensity={b.temperature && b.temperature > 25 ? Math.min(2.5, (b.temperature - 25) / 10) : 0}
                            />
                            {useCollisionStore.getState().showValues && (
                                <Text
                                    position={[0, b.radius + 0.6, 0]}
                                    fontSize={0.3}
                                    color="white"
                                    anchorX="center"
                                    anchorY="bottom"
                                    characters="0123456789. m/skg°C|"
                                >
                                    {`${b.mass.toFixed(1)}kg | ${(b.temperature || 25).toFixed(0)}°C\n${Math.sqrt(b.velocity[0] ** 2 + b.velocity[1] ** 2 + b.velocity[2] ** 2).toFixed(1)}m/s`}
                                </Text>
                            )}
                        </mesh>
                    )}

                    {/* Angular spin indicator */}
                    {b.angularVelocity && (b.angularVelocity[0] !== 0 || b.angularVelocity[1] !== 0 || b.angularVelocity[2] !== 0) && (
                        <SpinIndicator radius={b.radius} spin={b.angularVelocity} ballIndex={i} objectRefs={objectRefs} />
                    )}
                </group>
            ))}
        </>
    );
};

// --- MAIN COLLISION SCENE COMPONENT ---

export const CollisionScene: React.FC = () => {
    const balls = useCollisionStore((s) => s.balls);
    const wallSize = useCollisionStore((s) => s.wallSize);
    const [viewMode, setViewMode] = useState<'2d' | '3d'>('3d');
    const objectRefs = useRef<THREE.Mesh[]>([]);

    // AI Explanation State
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiExplanation, setAiExplanation] = useState<string | null>(null);
    const [aiError, setAiError] = useState<string | null>(null);

    // Calculate Total Kinetic Energy
    const totalKineticEnergy = balls.reduce((acc, b) => {
        const speedSq = b.velocity[0] ** 2 + b.velocity[1] ** 2 + b.velocity[2] ** 2;
        return acc + 0.5 * b.mass * speedSq;
    }, 0);

    const handleAskAi = async () => {
        setIsAiModalOpen(true);
        setIsAiLoading(true);
        setAiError(null);
        setAiExplanation(null);

        try {
            const collisionData = {
                balls: balls.map(b => ({
                    id: b.id,
                    mass: b.mass,
                    velocity: b.velocity,
                    color: b.color,
                    temperature: b.temperature || 25
                })),
                elasticity: useCollisionStore.getState().elasticity,
                gravity: useCollisionStore.getState().gravity,
                airResistance: useCollisionStore.getState().airResistance,
                totalKineticEnergy: totalKineticEnergy.toFixed(2),
                timestamp: new Date().toISOString()
            };

            const res = await getAIExplanation(
                'Elastic Collision Lab',
                collisionData,
                'Phân loại va chạm, định luật bảo toàn áp dụng, dự đoán động năng/xung lượng và liên hệ thực tế.'
            );
            if (res && res.explanation) {
                setAiExplanation(res.explanation);
            }
        } catch (err: any) {
            setAiError('Không thể kết nối với AI Server. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau.');
            console.error(err);
        } finally {
            setIsAiLoading(false);
        }
    };

    return (
        <div className="w-full h-full relative flex flex-col bg-[#FAF7F0] text-[#263D5B]">
            {/* Top Status Bar — Upgraded to Tactile 3D / Warm Cream System */}
            <div className="h-12 bg-white/95 backdrop-blur-md flex items-center px-4 gap-3 shrink-0 z-10 border-b-[2.5px] border-[#263D5B] shadow-[0_2px_0_#263D5B]">
                <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#263D5B] animate-pulse"></span>
                    <span className="text-[#263D5B] font-black tracking-wider text-xs uppercase font-mono">
                        VA CHẠM ĐÀN HỒI PRO 3D
                    </span>
                    <span className="badge-stamp text-[10px] bg-amber-50 text-[#263D5B] border-[#263D5B] hidden sm:inline-block">
                        SGK VẬT LÝ 10
                    </span>
                </div>

                {/* 2D / 3D Perspective Toggle Button */}
                <button
                    onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                    className={`btn-3d text-xs py-1 px-3 flex items-center gap-1.5 ${
                        viewMode === '2d'
                            ? 'btn-3d-orange font-black'
                            : 'btn-3d-white text-[#263D5B] font-bold'
                    }`}
                >
                    {viewMode === '2d' ? (
                        <>
                            <Layers size={13} />
                            <span>Góc Nhìn: 2D Sơ Đồ 📐</span>
                        </>
                    ) : (
                        <>
                            <Box size={13} />
                            <span>Góc Nhìn: 3D Thực Tế 🌍</span>
                        </>
                    )}
                </button>

                {/* Energy & Stats Display Badges */}
                <div className="ml-auto flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 border border-[#263D5B] text-[#263D5B] text-xs font-black font-mono shadow-[0_1px_0_#263D5B]">
                        Tổng KE: <span className="text-[#C83000]">{totalKineticEnergy.toFixed(2)} J</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#263D5B]/30 text-[#475569] text-xs font-bold font-mono hidden md:inline-block">
                        Bóng: {balls.length}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#263D5B]/30 text-[#475569] text-xs font-bold font-mono hidden md:inline-block">
                        e: {useCollisionStore.getState().elasticity}
                    </span>

                    {/* Ask AI Button */}
                    <button
                        onClick={handleAskAi}
                        disabled={isAiLoading}
                        className="btn-3d btn-3d-orange text-xs py-1 px-3 flex items-center gap-1.5 font-black disabled:opacity-50"
                    >
                        <Sparkles size={13} />
                        <span>{isAiLoading ? 'Đang Phân Tích...' : 'Hỏi AI Giám Khảo'}</span>
                    </button>
                </div>
            </div>

            {/* AI Explanation Modal */}
            <AIExplanationModal
                isOpen={isAiModalOpen}
                onClose={() => setIsAiModalOpen(false)}
                isLoading={isAiLoading}
                explanation={aiExplanation}
                error={aiError}
            />

            {/* Main Lab Layout: Dock + 3D Canvas */}
            <div className="flex-1 flex overflow-hidden relative w-full h-full">
                <CollisionBottomDock />

                <div className="flex-1 relative h-full overflow-hidden">
                    {/* Live real-time Energy Graph overlay */}
                    {useCollisionStore((s) => s.showEnergyGraph) && (
                        <div className="absolute bottom-4 right-4 z-20 pointer-events-auto">
                            <EnergyGraph />
                        </div>
                    )}

                    <Canvas camera={{ position: [0, 10, 10], fov: 45 }} gl={{ preserveDrawingBuffer: false }} shadows>
                        <React.Suspense fallback={null}>
                            <CameraController viewMode={viewMode} />
                            <WebGLGarbageCollector />
                            <color attach="background" args={['#0a0a12']} />
                            <React.Suspense fallback={null}>
                                <Environment preset="studio" />
                            </React.Suspense>
                            <ContactShadows opacity={0.6} scale={40} blur={2} far={10} />

                            <OrbitControls
                                makeDefault
                                enableRotate={viewMode !== '2d'}
                                enablePan={true}
                                enableZoom={true}
                                enableDamping={true}
                                dampingFactor={0.05}
                                rotateSpeed={0.6}
                                panSpeed={0.6}
                                zoomSpeed={0.6}
                                minDistance={3}
                                maxDistance={40}
                                maxPolarAngle={Math.PI / 2 + 0.05}
                                target={[0, 0, 0]}
                            />

                            <ambientLight intensity={0.7} />
                            <directionalLight
                                position={[8, 15, 8]}
                                intensity={1.5}
                                castShadow
                                shadow-mapSize={[1024, 1024]}
                            />
                            <pointLight position={[-8, 8, -8]} intensity={1.2} color="#ff006e" />
                            <pointLight position={[8, 8, -8]} intensity={1.2} color="#00f2ea" />

                            <Floor boundary={wallSize} mode={useCollisionStore((s) => s.constraintMode)} />

                            <group position={[0, 0, 0]}>
                                <Wall boundary={wallSize} axis="z" dir={-1} height={useCollisionStore((s) => s.constraintMode) === '3d' ? wallSize * 2 : 1} />
                                <Wall boundary={wallSize} axis="z" dir={1} height={useCollisionStore((s) => s.constraintMode) === '3d' ? wallSize * 2 : 1} />
                                <Wall boundary={wallSize} axis="x" dir={-1} height={useCollisionStore((s) => s.constraintMode) === '3d' ? wallSize * 2 : 1} />
                                <Wall boundary={wallSize} axis="x" dir={1} height={useCollisionStore((s) => s.constraintMode) === '3d' ? wallSize * 2 : 1} />
                            </group>

                            {/* Schematic overlays for 2D mode */}
                            <Schematic2DOverlays />

                            {/* Interactive helpers and meshes */}
                            <InteractionManager objectRefs={objectRefs} />
                            <ForceAndVectorHelpers objectRefs={objectRefs} />
                            <BallRenderer objectRefs={objectRefs} />
                            <PhysicsLoop objectRefs={objectRefs} />
                            <CenterOfMass objectRefs={objectRefs} />
                            <PredictionRender objectRefs={objectRefs} />

                            <ImpactEffectManager />
                            <CameraShake />
                            <CollisionSoundManager />
                        </React.Suspense>
                    </Canvas>
                </div>
            </div>
        </div>
    );
};

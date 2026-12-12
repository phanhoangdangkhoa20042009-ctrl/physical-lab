import React, { useState, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';

export const MeasurementTool = () => {
    const [points, setPoints] = useState<THREE.Vector3[]>([]);
    const [active, setActive] = useState(false);
    const { raycaster, camera, scene } = useThree();

    // Toggle Mode
    // We can add a UI button later, or just double click to reset?
    // Let's use a simple UI overlay for control.

    const handleClick = (e: any) => {
        if (!active) return;
        // Don't interfere with OrbitControls too much
        // e.stopPropagation(); 

        // We need the intersection point.
        // The event passed by R3F onMeshClick?
        // Or we just use a global click listener on a plane?
    };

    // A catch-all plane for raycasting if no object is hit?
    // Or we only measure objects?
    // Let's wrap the scene in a group that handles clicks, OR just a global event listener.
    // R3F doesn't have a global 'onClick' on Canvas easily without a target.
    // We'll add a transparent plane to catch clicks.

    return (
        <group>
            {/* Control UI - Fixed to Screen via Html */}
            <Html position={[0, 0, 0]} className="pointer-events-none" zIndexRange={[100, 0]}>
                <div className="fixed top-5 right-5 pointer-events-auto">
                    <button
                        className={`px-4 py-2 rounded font-bold transition-all ${active ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-white'}`}
                        onClick={() => {
                            setActive(!active);
                            setPoints([]);
                        }}
                    >
                        {active ? '📏 Exit Ruler' : '📏 Ruler Tool'}
                    </button>
                    {active && points.length === 1 && (
                        <div className="text-white text-xs mt-1 bg-black/50 p-1 rounded">
                            Click 2nd point...
                        </div>
                    )}
                </div>
            </Html>

            {/* Click Catcher (Only active when tool is active) */}
            {active && (
                <mesh
                    visible={false}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (points.length < 2) {
                            setPoints([...points, e.point]);
                        } else {
                            // Reset and start new
                            setPoints([e.point]);
                        }
                    }}
                    onPointerMissed={() => {
                        // Handle missed clicks if needed
                    }}
                >
                    {/* Infinite Plane facing camera? Or just a huge box? */}
                    {/* Actually, measuring "nothing" (empty space) is hard without a reference plane. */}
                    {/* Let's rely on hitting objects OR a ground plane. */}
                    {/* We'll assume the user wants to measure distances on the ground or objects. */}
                    {/* So we won't put a blocker here, we'll let the objects inside GeneratorScene handle the click? */}
                    {/* BETTER: Raycaster logic in useFrame or event. */}

                    {/* Simple solution: A giant invisible ground plane at y=0 or center */}
                    <planeGeometry args={[100, 100]} />
                    <meshBasicMaterial visible={false} />
                </mesh>
            )}

            {/* Visualization */}
            {points.map((p, i) => (
                <mesh key={i} position={p}>
                    <sphereGeometry args={[0.05, 16, 16]} />
                    <meshBasicMaterial color="yellow" />
                </mesh>
            ))}

            {points.length === 2 && (
                <>
                    <Line
                        points={points}
                        color="yellow"
                        lineWidth={2}
                        dashed
                        dashScale={50}
                        gapSize={20}
                    />
                    <Html position={points[0].clone().add(points[1]).multiplyScalar(0.5)}>
                        <div className="bg-black/80 text-yellow-400 px-2 py-1 rounded text-xs whitespace-nowrap border border-yellow-500/50">
                            {points[0].distanceTo(points[1]).toFixed(2)} m
                        </div>
                    </Html>
                </>
            )}
        </group>
    );
};

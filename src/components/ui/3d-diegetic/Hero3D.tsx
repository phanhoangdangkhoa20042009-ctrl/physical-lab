import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

const FloatingQuantumCore = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
        }
    });

    return (
        <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
            <Sphere ref={meshRef} args={[1.5, 64, 64]}>
                <MeshDistortMaterial
                    color="#06b6d4"
                    emissive="#3b82f6"
                    emissiveIntensity={0.5}
                    roughness={0.1}
                    metalness={0.8}
                    distort={0.4}
                    speed={2}
                />
            </Sphere>
            {/* Orbital Rings */}
            <mesh rotation={[Math.PI / 3, 0, 0]}>
                <torusGeometry args={[2.5, 0.03, 16, 100]} />
                <meshBasicMaterial color="#a855f7" transparent opacity={0.6} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
                <torusGeometry args={[2.8, 0.02, 16, 100]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} />
            </mesh>
        </Float>
    );
};

export const Hero3D: React.FC = () => {
    return (
        <div className="w-full h-48 md:h-64 relative">
            <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
                <WebGLGarbageCollector />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1.5} color="#38bdf8" />
                <pointLight position={[-10, -10, -10]} intensity={1.0} color="#a855f7" />
                <FloatingQuantumCore />
            </Canvas>
        </div>
    );
};

export default Hero3D;

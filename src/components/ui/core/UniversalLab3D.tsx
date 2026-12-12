import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { WebGLGarbageCollector } from '@/src/core/hooks/useWebGLCleanup';

interface UniversalLab3DProps {
    title: string;
    cameraPos?: [number, number, number];
    sideConsole?: React.ReactNode;
    children: React.ReactNode;
}

export const UniversalLab3D: React.FC<UniversalLab3DProps> = ({
    title,
    cameraPos = [0, 0, 15],
    sideConsole,
    children
}) => {
    return (
        <div className="relative w-full h-full min-h-[500px] bg-[#050811] overflow-hidden flex flex-col md:flex-row">
            {/* Side Console Panel */}
            {sideConsole && (
                <div className="w-full md:w-80 lg:w-96 shrink-0 z-20 border-r border-white/10 bg-[#0a0f18]/90 backdrop-blur-xl p-4 overflow-y-auto custom-scroll shadow-2xl">
                    <div className="mb-4 pb-3 border-b border-white/10 flex items-center justify-between">
                        <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
                            {title}
                        </span>
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                    </div>
                    {sideConsole}
                </div>
            )}

            {/* 3D Simulation Canvas */}
            <div className="flex-1 relative h-full w-full">
                <Canvas camera={{ position: cameraPos, fov: 45 }} className="w-full h-full">
                    <WebGLGarbageCollector />
                    <ambientLight intensity={0.6} />
                    <directionalLight position={[10, 15, 10]} intensity={1.2} />
                    <pointLight position={[-10, -10, -5]} intensity={0.5} color="#38bdf8" />
                    
                    {children}

                    <OrbitControls 
                        enablePan={true}
                        enableRotate={true}
                        enableZoom={true}
                        enableDamping={true}
                        dampingFactor={0.05}
                    />
                </Canvas>

                {/* Subtitle / Overlay */}
                <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-slate-400 font-mono flex items-center gap-2 pointer-events-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    360° ORBIT CONTROLS ACTIVE
                </div>
            </div>
        </div>
    );
};

export default UniversalLab3D;
export const LabShell = UniversalLab3D;
export const SideConsole = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-4">{children}</div>;

import React, { useRef, useMemo, useEffect, useState } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { useTheme } from '@/src/app/providers/context/ThemeContext';
import { motion } from 'framer-motion';
import { ArrowLeft, Maximize, ZoomIn, ZoomOut } from 'lucide-react';
import SpriteText from 'three-spritetext';
import * as THREE from 'three';

interface KnowledgeGraphProps {
    onBack: () => void;
    onOpenLab?: (mode: string) => void;
}

const KNOWLEDGE_DATA = {
    nodes: [
        { id: 'physics', name: 'Vật Lý', group: 0, val: 10, color: '#06b6d4' },
        
        { id: 'mechanics', name: 'Cơ Học', group: 1, val: 8, color: '#f59e0b' },
        { id: 'kinematics', name: 'Động Học', group: 1, val: 6, color: '#fcd34d' },
        { id: 'dynamics', name: 'Động Lực Học', group: 1, val: 6, color: '#fcd34d' },
        { id: 'projectile', name: 'Ném Xiên', group: 1, val: 4, color: '#fde68a', lab: 'projectile' },
        { id: 'pendulum', name: 'Con Lắc Đôi', group: 1, val: 4, color: '#fde68a', lab: 'pendulum' },
        { id: 'collision', name: 'Va Chạm', group: 1, val: 4, color: '#fde68a', lab: 'collision_pro' },
        
        { id: 'electromagnetism', name: 'Điện Từ Học', group: 2, val: 8, color: '#8b5cf6' },
        { id: 'electrostatics', name: 'Tĩnh Điện', group: 2, val: 6, color: '#a78bfa' },
        { id: 'circuits', name: 'Mạch Điện', group: 2, val: 6, color: '#a78bfa' },
        { id: 'static', name: 'Điện Tích', group: 2, val: 4, color: '#c4b5fd', lab: 'static' },
        { id: 'circuit_lab', name: 'Thực Hành Mạch', group: 2, val: 4, color: '#c4b5fd', lab: 'circuit' },
        { id: 'capacitor', name: 'Tụ Điện', group: 2, val: 4, color: '#c4b5fd', lab: 'capacitor' },
        { id: 'faraday', name: 'Cảm Ứng Faraday', group: 2, val: 4, color: '#c4b5fd', lab: 'faraday' },
        
        { id: 'waves_optics', name: 'Sóng & Quang', group: 3, val: 8, color: '#10b981' },
        { id: 'wave_theory', name: 'Lý Thuyết Sóng', group: 3, val: 6, color: '#34d399' },
        { id: 'optics_theory', name: 'Quang Hình Học', group: 3, val: 6, color: '#34d399' },
        { id: 'wave_sim', name: 'Sóng Cơ', group: 3, val: 4, color: '#6ee7b7', lab: 'wave' },
        { id: 'interference', name: 'Giao Thoa', group: 3, val: 4, color: '#6ee7b7', lab: 'interference' },
        { id: 'optics_lab', name: 'Thí Nghiệm Quang', group: 3, val: 4, color: '#6ee7b7', lab: 'optics' },
        
        { id: 'thermo', name: 'Nhiệt Động Lực', group: 4, val: 8, color: '#ef4444' },
        { id: 'gas_laws', name: 'Định Luật Khí', group: 4, val: 6, color: '#f87171' },
        { id: 'thermo_lab', name: 'GasLab 2D', group: 4, val: 4, color: '#fca5a5', lab: 'thermo' },

        { id: 'astronomy', name: 'Thiên Văn', group: 5, val: 8, color: '#3b82f6' },
        { id: 'solar_system', name: 'Hệ Mặt Trời', group: 5, val: 6, color: '#60a5fa', lab: 'astronomy' },
    ],
    links: [
        { source: 'physics', target: 'mechanics' },
        { source: 'physics', target: 'electromagnetism' },
        { source: 'physics', target: 'waves_optics' },
        { source: 'physics', target: 'thermo' },
        { source: 'physics', target: 'astronomy' },
        
        { source: 'mechanics', target: 'kinematics' },
        { source: 'mechanics', target: 'dynamics' },
        { source: 'kinematics', target: 'projectile' },
        { source: 'dynamics', target: 'pendulum' },
        { source: 'dynamics', target: 'collision' },
        
        { source: 'electromagnetism', target: 'electrostatics' },
        { source: 'electromagnetism', target: 'circuits' },
        { source: 'electrostatics', target: 'static' },
        { source: 'electrostatics', target: 'capacitor' },
        { source: 'circuits', target: 'circuit_lab' },
        { source: 'circuits', target: 'capacitor' },
        { source: 'electromagnetism', target: 'faraday' },
        
        { source: 'waves_optics', target: 'wave_theory' },
        { source: 'waves_optics', target: 'optics_theory' },
        { source: 'wave_theory', target: 'wave_sim' },
        { source: 'wave_theory', target: 'interference' },
        { source: 'optics_theory', target: 'optics_lab' },
        
        { source: 'thermo', target: 'gas_laws' },
        { source: 'gas_laws', target: 'thermo_lab' },
        
        { source: 'astronomy', target: 'solar_system' },
    ]
};

export default function KnowledgeGraph({ onBack, onOpenLab }: KnowledgeGraphProps) {
    const { theme } = useTheme();
    const fgRef = useRef<any>(null);
    const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

    useEffect(() => {
        const handleResize = () => {
            setDimensions({ width: window.innerWidth, height: window.innerHeight });
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleNodeClick = (node: any) => {
        // Aim at node from outside it
        const distance = 40;
        const distRatio = 1 + distance/Math.hypot(node.x, node.y, node.z);
        
        fgRef.current?.cameraPosition(
            { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }, // new position
            node, // lookAt ({ x, y, z })
            3000  // ms transition duration
        );
        
        if (node.lab && onOpenLab) {
            setTimeout(() => {
                onOpenLab(node.lab);
            }, 500); // Give user a short moment to see the zoom effect before redirecting
        }
    };

    return (
        <div className="relative w-full h-full bg-[#050508] overflow-hidden">
            {/* Header / Controls */}
            <div className="absolute top-0 left-0 w-full p-6 z-10 flex items-center justify-between pointer-events-none">
                <div className="flex items-center gap-4 pointer-events-auto">
                    <button 
                        onClick={onBack}
                        className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all hover:scale-105 backdrop-blur-md shadow-xl"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-wide">Vũ Trụ Tri Thức</h1>
                        <p className="text-[#06b6d4] font-mono text-sm opacity-80">Knowledge Universe Map</p>
                    </div>
                </div>
                
                <div className="flex flex-col items-end gap-2 pointer-events-none">
                    <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-3 flex gap-2 pointer-events-auto shadow-xl">
                        <button className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"><ZoomIn size={18} /></button>
                        <button className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"><ZoomOut size={18} /></button>
                        <button className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"><Maximize size={18} /></button>
                    </div>
                    <p className="text-xs text-slate-500 font-mono">Xoay để khám phá, Click để phóng to/mở Lab</p>
                </div>
            </div>

            <ForceGraph3D
                ref={fgRef}
                graphData={KNOWLEDGE_DATA}
                width={dimensions.width}
                height={dimensions.height}
                backgroundColor={theme === 'light' ? '#f8fafc' : '#050508'}
                nodeLabel="name"
                nodeColor="color"
                nodeRelSize={6}
                linkColor={() => theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'}
                linkOpacity={0.3}
                linkWidth={1.5}
                nodeThreeObject={(node: any) => {
                    const group = new THREE.Group();

                    // Core Node
                    const geometry = new THREE.SphereGeometry(node.val, 32, 32);
                    const material = new THREE.MeshPhysicalMaterial({ 
                        color: node.color,
                        transparent: true,
                        opacity: 0.8,
                        roughness: 0.2,
                        metalness: 0.8,
                        clearcoat: 1.0,
                        clearcoatRoughness: 0.1
                    });
                    const sphere = new THREE.Mesh(geometry, material);
                    group.add(sphere);

                    // Add glow for Lab nodes
                    if (node.lab) {
                        const glowGeometry = new THREE.SphereGeometry(node.val * 1.5, 32, 32);
                        const glowMaterial = new THREE.MeshBasicMaterial({
                            color: node.color,
                            transparent: true,
                            opacity: 0.15,
                            blending: THREE.AdditiveBlending
                        });
                        const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
                        group.add(glowSphere);
                    }

                    // Text Label
                    const sprite = new SpriteText(node.name);
                    sprite.color = theme === 'light' ? '#334155' : '#f1f5f9';
                    sprite.textHeight = node.val * 0.7;
                    sprite.fontFace = 'Inter, sans-serif';
                    sprite.fontWeight = 'bold';
                    sprite.position.y = -node.val - (node.val * 0.5);
                    group.add(sprite);

                    return group;
                }}
                onNodeClick={handleNodeClick}
                enableNodeDrag={false}
                onEngineStop={() => {
                    fgRef.current?.zoomToFit(400);
                }}
            />
            
            {/* Ambient Lighting */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,5,8,0.8)_100%)]" />
        </div>
    );
}

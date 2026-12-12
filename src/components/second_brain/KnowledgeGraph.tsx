import React, { useRef, useMemo, useCallback } from 'react';
import ForceGraph3D, { ForceGraphMethods } from 'react-force-graph-3d';
import { useTheme } from '@/src/app/providers/context/ThemeContext';
import { ChevronLeft, BrainCircuit } from 'lucide-react';

import { useSecondBrainStore } from '@/src/modules/second-brain/store/useSecondBrainStore';

interface GraphNode {
    id: string;
    group: number;
    val: number;
    desc?: string;
    color?: string;
}

interface GraphLink {
    source: string;
    target: string;
}

interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}

interface KnowledgeGraphProps {
    data?: any;
    onBack?: () => void;
}

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ data: propData, onBack }) => {
    const fgRef = useRef<ForceGraphMethods | undefined>(undefined);
    const { theme } = useTheme();
    const storeNotes = useSecondBrainStore(state => state.notes);
    const storeFlashcards = useSecondBrainStore(state => state.flashcards);

    // Dynamic Graph Data Generator
    const data = useMemo(() => {
        if (propData && Array.isArray(propData.nodes) && propData.nodes.length > 0) {
            const links = propData.links || propData.edges || [];
            return {
                nodes: propData.nodes,
                links: links.map((l: any) => ({
                    source: l.source,
                    target: l.target,
                    ...l
                }))
            };
        }

        // Auto-generate rich neural map from notes
        const groupColorMap: Record<string, string> = {
            mech_01: '#a855f7',
            shm_01: '#8b5cf6',
            thermo_01: '#f59e0b',
            elec_01: '#22d3ee',
            wave_01: '#06b6d4',
            optics_01: '#ec4899',
            nuclear_01: '#ef4444'
        };

        const nodes: GraphNode[] = storeNotes.map((n, idx) => {
            const cardCount = storeFlashcards.filter(f => f.noteId === n.id).length;
            return {
                id: n.title,
                group: idx + 1,
                val: Math.max(6, Math.min(16, 6 + cardCount * 1.5)),
                desc: `${cardCount} thẻ ghi nhớ | ${n.tags?.join(', ')}`,
                color: groupColorMap[n.id] || n.color || '#38bdf8'
            };
        });

        // Generate Inter-topic Knowledge Links
        const links: GraphLink[] = [];
        storeNotes.forEach(n => {
            if (n.linkedTo && Array.isArray(n.linkedTo)) {
                n.linkedTo.forEach(targetId => {
                    const targetNote = storeNotes.find(other => other.id === targetId);
                    if (targetNote) {
                        links.push({
                            source: n.title,
                            target: targetNote.title
                        });
                    }
                });
            }
        });

        // Add cross-discipline foundations if few links
        if (links.length < 3) {
            links.push(
                { source: 'Cơ Học: Chuyển Động Biến Đổi & Ba Định Luật Newton', target: 'Dao Động Cơ: Con Lắc Lò Xo & Con Lắc Đơn' },
                { source: 'Dao Động Cơ: Con Lắc Lò Xo & Con Lắc Đơn', target: 'Sóng Cơ: Sự Truyền Sóng & Sóng Dừng Trên Dây' },
                { source: 'Sóng Cơ: Sự Truyền Sóng & Sóng Dừng Trên Dây', target: 'Quang Học: Khúc Xạ & Giao Thoa Ánh Sáng Khe Young' },
                { source: 'Điện Từ: Định Luật Cảm Ứng Faraday & Máy Biến Áp', target: 'Quang Học: Khúc Xạ & Giao Thoa Ánh Sáng Khe Young' },
                { source: 'Quang Học: Khúc Xạ & Giao Thoa Ánh Sáng Khe Young', target: 'Hạt Nhân: Năng Lượng Liên Kết & Phản Ứng Hạt Nhân' }
            );
        }

        return { nodes, links };
    }, [propData, storeNotes, storeFlashcards]);

    const handleClick = useCallback((node: any) => {
        const distance = 40;
        const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);

        fgRef.current?.cameraPosition(
            { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
            node,
            3000
        );
    }, [fgRef]);

    return (
        <div className="relative w-full h-full bg-slate-900 rounded-[24px] overflow-hidden border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B]">
            {/* Deep Space Background */}
            <div className="absolute inset-0 z-0 bg-[#0d1522]" />

            {/* Overlay UI */}
            <div className="absolute top-4 left-4 z-10 pointer-events-none bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#263D5B] shadow-sm">
                <h2 className="text-xs font-black text-[#263D5B] flex items-center gap-1.5 uppercase tracking-wide">
                    <BrainCircuit size={16} className="text-[#C83000]" /> Mạng Lưới Tri Thức 3D
                </h2>
                <p className="text-[10px] text-[#4B6382] font-mono font-bold mt-0.5">Interactive Neural Graph</p>
            </div>

            {onBack && (
                <button
                    onClick={onBack}
                    className="absolute top-6 right-6 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>
            )}

            <ForceGraph3D
                ref={fgRef}
                graphData={data}
                nodeLabel={(node: any) => `${node.id}\n${node.desc || ''}`}
                nodeColor={(node: any) => node.color || (
                    node.group === 1 ? '#a855f7' :
                    node.group === 2 ? '#8b5cf6' :
                    node.group === 3 ? '#f59e0b' :
                    node.group === 4 ? '#22d3ee' :
                    node.group === 5 ? '#06b6d4' :
                    node.group === 6 ? '#ec4899' : '#ef4444'
                )}
                nodeVal="val"
                linkColor={() => 'rgba(34, 211, 238, 0.15)'}
                linkOpacity={0.3}
                linkWidth={0.5}
                backgroundColor="rgba(0,0,0,0)"
                onNodeClick={handleClick}
                showNavInfo={false}
                nodeResolution={8}
                enablePointerInteraction={true}
                cooldownTicks={100}
                onEngineStop={() => console.log('Graph simulation stopped')}
            />
        </div>
    );
};

export default KnowledgeGraph;

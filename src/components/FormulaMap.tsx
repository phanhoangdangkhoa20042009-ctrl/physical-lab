import React, { useMemo, useCallback } from 'react';
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    Node,
    Edge
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import { FORMULAS_DB } from '@/src/domain/constants';

interface FormulaMapProps {
    currentId?: string;
    onNodeClick?: (id: string) => void;
}

const FormulaMap: React.FC<FormulaMapProps> = ({ currentId, onNodeClick }) => {

    // 1. Build Graph Data from DB
    // Simple logic: Link formulas in same Category in sequence, or use 'relatedIds'
    const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
        const nodes: Node[] = [];
        const edges: Edge[] = [];
        const position = { x: 0, y: 0 };

        // Group by Category
        const categories = Array.from(new Set(FORMULAS_DB.map(f => f.cat)));

        categories.forEach((cat, catIdx) => {
            const catFormulas = FORMULAS_DB.filter(f => f.cat === cat).sort((a, b) => a.grade - b.grade);

            catFormulas.forEach((f, idx) => {
                nodes.push({
                    id: f.id,
                    data: { label: f.name },
                    position, // Dagre will overwrite this
                    type: 'default',
                    style: {
                        background: f.id === currentId ? '#22d3ee' : '#1e293b',
                        color: f.id === currentId ? '#000' : '#fff',
                        border: f.id === currentId ? '2px solid #fff' : '1px solid #334155',
                        borderRadius: '12px',
                        padding: '10px',
                        width: 150,
                        fontSize: '12px',
                        textAlign: 'center'
                    }
                });

                // Link to previous in same category (Sequence)
                if (idx > 0) {
                    edges.push({
                        id: `e-${catFormulas[idx - 1].id}-${f.id}`,
                        source: catFormulas[idx - 1].id,
                        target: f.id,
                        animated: true,
                        style: { stroke: '#475569' }
                    });
                }

                // Link 'relatedIds' if any
                f.relatedIds?.forEach(rid => {
                    edges.push({
                        id: `e-${f.id}-${rid}`,
                        source: f.id,
                        target: rid,
                        style: { stroke: '#22d3ee', strokeDasharray: 5 }
                    });
                });
            });
        });

        // 2. Auto Layout using Dagre
        const g = new dagre.graphlib.Graph();
        g.setGraph({ rankdir: 'LR' });
        g.setDefaultEdgeLabel(() => ({}));

        nodes.forEach(node => g.setNode(node.id, { width: 160, height: 50 }));
        edges.forEach(edge => g.setEdge(edge.source, edge.target));

        dagre.layout(g);

        const layoutNodes = nodes.map(node => {
            const nodeWithPosition = g.node(node.id);
            return {
                ...node,
                position: {
                    x: nodeWithPosition.x - 80,
                    y: nodeWithPosition.y - 25,
                },
            };
        });

        return { nodes: layoutNodes, edges };
    }, [currentId]);

    const [nodes, , onNodesChange] = useNodesState(initialNodes);
    const [edges, , onEdgesChange] = useEdgesState(initialEdges);

    const handleNodeClick = useCallback((event: any, node: Node) => {
        if (onNodeClick) onNodeClick(node.id);
    }, [onNodeClick]);

    return (
        <div className="w-full h-[500px] bg-[#050508] rounded-3xl border border-white/10 overflow-hidden relative shadow-2xl">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={handleNodeClick}
                fitView
                attributionPosition="bottom-right"
            >
                <Background color="#334155" gap={20} />
                <Controls className="bg-white/10 border border-white/10 text-white fill-white" />
                <MiniMap
                    nodeStrokeColor={(n) => '#22d3ee'}
                    nodeColor={(n) => '#0f172a'}
                    maskColor="rgba(0, 0, 0, 0.6)"
                    className="bg-black/50 border border-white/10 rounded-lg"
                />
            </ReactFlow>
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-4 py-2 rounded-lg border border-white/10 text-xs text-white z-10">
                Bản đồ khái niệm
            </div>
        </div>
    );
};

export default FormulaMap;

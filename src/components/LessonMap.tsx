
import React, { useMemo } from 'react';
import ReactFlow, {
    Background,
    Controls,
    Node,
    Edge,
    Position,
    Handle,
    MarkerType,
    NodeProps
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Lesson, Formula } from '@/src/domain/types';
import dagre from 'dagre';
import { BookOpen, Atom } from 'lucide-react';

// --- CUSTOM NODES ---

const LessonNode: React.FC<NodeProps> = ({ data }) => {
    return (
        <div className="px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 border border-white/20 shadow-2xl flex items-center gap-3 w-64">
            <div className="p-2 bg-white/10 rounded-full">
                <BookOpen size={24} className="text-white" />
            </div>
            <div className="text-white font-bold text-lg leading-tight">{data.label}</div>
            <Handle type="source" position={Position.Right} className="!bg-white !w-3 !h-3" />
        </div>
    );
};

const ConceptNode: React.FC<NodeProps> = ({ data }) => {
    return (
        <div className="px-5 py-3 rounded-lg bg-[#1e293b] border-2 border-indigo-500/50 shadow-lg min-w-[200px]">
            <Handle type="target" position={Position.Left} className="!bg-indigo-500 !w-2 !h-2" />
            <div className="text-indigo-300 font-bold uppercase text-xs tracking-wider mb-1">Khái niệm</div>
            <div className="text-white font-bold">{data.label}</div>
            {data.desc && <div className="text-xs text-slate-400 mt-1 line-clamp-2">{data.desc}</div>}
            <Handle type="source" position={Position.Right} className="!bg-indigo-500 !w-2 !h-2" />
        </div>
    );
};

const FormulaNode: React.FC<NodeProps> = ({ data }) => {
    return (
        <div
            onClick={() => data.onClick && data.onClick(data.formula)}
            className="px-4 py-3 rounded-lg bg-black/60 border border-cyan-500/30 hover:border-cyan-500 shadow-lg cursor-pointer transition-all hover:scale-105 active:scale-95 min-w-[180px]"
        >
            <Handle type="target" position={Position.Left} className="!bg-cyan-500 !w-2 !h-2" />
            <div className="flex justify-between items-center mb-2">
                <span className="text-cyan-400 font-bold text-sm truncate max-w-[120px]">{data.label}</span>
                <Atom size={12} className="text-cyan-500" />
            </div>
            <div className="bg-white/5 rounded px-2 py-1 text-center">
                <span className="text-xs font-serif text-slate-200">$$ {data.eq} $$</span>
            </div>
        </div>
    );
};

const nodeTypes = {
    lesson: LessonNode,
    concept: ConceptNode,
    formula: FormulaNode
};

// --- LAYOUT ENGINE ---
const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    const nodeWidth = 250;
    const nodeHeight = 80;

    dagreGraph.setGraph({ rankdir: 'LR', ranksep: 100, nodesep: 30 }); // Left to Right

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    nodes.forEach((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        node.targetPosition = Position.Left;
        node.sourcePosition = Position.Right;
        // We are shifting the dagre node position (anchor=center center) to the top left
        // so it matches the React Flow node anchor point (top left).
        node.position = {
            x: nodeWithPosition.x - nodeWidth / 2,
            y: nodeWithPosition.y - nodeHeight / 2,
        };
    });

    return { nodes, edges };
};

interface LessonMapProps {
    lesson: Lesson;
    onFormulaClick: (item: Formula) => void;
}

const LessonMap: React.FC<LessonMapProps> = ({ lesson, onFormulaClick }) => {

    const { nodes, edges } = useMemo(() => {
        const _nodes: Node[] = [];
        const _edges: Edge[] = [];

        // 1. Root: Lesson Node
        _nodes.push({
            id: 'root',
            type: 'lesson',
            data: { label: lesson.title },
            position: { x: 0, y: 0 }
        });

        // 2. Concepts (Level 1)
        // If no explicit concepts, we might group by categories or just attach formulas directly?
        // Let's assume we have concepts or fallback to "Công thức".
        const concepts = lesson.concepts || [{ id: 'c_default', label: 'Các công thức' }];

        concepts.forEach((concept, index) => {
            _nodes.push({
                id: concept.id,
                type: 'concept',
                data: { label: concept.label, desc: concept.description },
                position: { x: 0, y: 0 } // Dagre will fix
            });
            _edges.push({
                id: `e-root-${concept.id}`,
                source: 'root',
                target: concept.id,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#6366f1' }
            });

            // 3. Formulas (Level 2) attached to concepts
            // Logic: How to know which formula belongs to which concept?
            // Real implementation needs mapping. For now, we distribute them or map all to default if no explicit mapping.
            // Let's try to map by some rudimentary logic or just attach all to the first concept if undefined.
            // BETTER: Filter formulas that might belong to this concept? 
            // For this iteration, let's attach ALL formulas to the concepts evenly or to the 'General' one.

            // Temporary logic: If only 1 concept, all go there.
            // If multiple, maybe we just round-robin for visual test? 
            // Or better: In types.ts, Formula could have 'conceptId'.
            // For now, let's just render all formulas attached to the FIRST concept if mapped.

            if (lesson.concepts) {
                // If extensive concepts exist, we need mapping.
                // Since user wants "detailed mind map", I'll assume we will eventually map them.
                // For now, I will attach formulas to the concept that matches their intro/cat or just random.
                // To be safe: attach all to "c_default" if it exists, or distributing.
            } else {
                lesson.formulas.forEach(f => {
                    _nodes.push({
                        id: f.id,
                        type: 'formula',
                        data: { label: f.name, eq: f.eq, formula: f, onClick: onFormulaClick },
                        position: { x: 0, y: 0 }
                    });
                    _edges.push({
                        id: `e-${concept.id}-${f.id}`,
                        source: concept.id,
                        target: f.id,
                        type: 'smoothstep',
                        style: { stroke: '#06b6d4' },
                        markerEnd: { type: MarkerType.ArrowClosed, color: '#06b6d4' }
                    });
                });
            }
        });

        // If we have explicit concepts, let's just distribute 50/50 for demo if we can't map yet.
        if (lesson.concepts && lesson.concepts.length > 0) {
            lesson.formulas.forEach((f, i) => {
                const conceptToAttach = lesson.concepts![i % lesson.concepts!.length];
                _nodes.push({
                    id: f.id,
                    type: 'formula',
                    data: { label: f.name, eq: f.eq, formula: f, onClick: onFormulaClick },
                    position: { x: 0, y: 0 }
                });
                _edges.push({
                    id: `e-${conceptToAttach.id}-${f.id}`,
                    source: conceptToAttach.id,
                    target: f.id,
                    type: 'smoothstep',
                    style: { stroke: '#06b6d4' },
                    markerEnd: { type: MarkerType.ArrowClosed, color: '#06b6d4' }
                });
            });
        }

        return getLayoutedElements(_nodes, _edges);

    }, [lesson]);

    return (
        <div className="w-full h-full bg-[#050508] relative overflow-hidden">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                fitView
                className="bg-dots-slate-800"
            >
                <Background color="#374151" gap={20} size={1} />
                <Controls className="bg-white/10 text-white border-white/20" />
            </ReactFlow>
        </div>
    );
};

export default LessonMap;

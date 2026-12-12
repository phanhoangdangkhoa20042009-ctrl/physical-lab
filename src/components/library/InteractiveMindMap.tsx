import React, { useMemo } from 'react';
import ReactFlow, {
    Background,
    Controls,
    Node,
    Edge,
    Position,
    Handle,
    NodeProps,
    ReactFlowProvider,
    getSmoothStepPath
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Lesson, Formula } from '@/src/domain/types';
import dagre from 'dagre';
import { motion } from 'framer-motion';
import { BookOpen, GitCommit, ChevronRight, Compass } from 'lucide-react';
import 'katex/dist/katex.min.css';
import { InlineMath } from 'react-katex';

const MotionDiv = motion.div as any;

// --- CUSTOM EDGE TYPE (Tactile Pulse) ---
const PulseEdge = ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
}: any) => {
    const [edgePath] = getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetPosition,
        targetX,
        targetY,
    });

    return (
        <>
            <path
                id={id}
                style={{ ...style, strokeWidth: 2.5, stroke: '#263D5B' }}
                className="react-flow__edge-path"
                d={edgePath}
                markerEnd={markerEnd}
            />
            <path
                style={{ ...style, strokeWidth: 2.5, stroke: '#C83000', strokeDasharray: '6 6' }}
                className="react-flow__edge-path opacity-40"
                d={edgePath}
            />
            <circle r="4" fill="#C83000">
                <animateMotion dur="2.5s" repeatCount="indefinite" path={edgePath} />
            </circle>
        </>
    );
};

// 1. Root Node (Lesson Title - Stamp Style)
const RootNode: React.FC<NodeProps> = ({ data }) => {
    return (
        <MotionDiv
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ y: -3, transition: { duration: 0.15 } }}
            className="px-6 py-5 rounded-[24px] bg-[#C83000] border-[2.5px] border-[#263D5B] min-w-[280px] max-w-[360px] text-center shadow-[0_6px_0_#263D5B,0_10px_20px_rgba(200,48,0,0.15)] text-white relative select-none"
        >
            <div className="flex flex-col items-center gap-2">
                <div className="p-2.5 bg-white/20 rounded-2xl border border-white/30 shadow-inner">
                    <BookOpen size={24} className="text-white" />
                </div>
                <div className="text-lg sm:text-xl font-black uppercase tracking-tight leading-tight">
                    {data.label}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest bg-black/20 px-2.5 py-0.5 rounded-full text-white/90 font-mono">
                    Chủ Đề Trọng Tâm
                </span>
            </div>
            <Handle 
                type="source" 
                position={Position.Right} 
                className="!w-3.5 !h-3.5 !bg-white !border-[2.5px] !border-[#263D5B] shadow-[0_2px_0_#263D5B]" 
            />
        </MotionDiv>
    );
};

// 2. Concept Node (Theory Cluster - Amber Ceramic Card)
const ConceptNode: React.FC<NodeProps> = ({ data }) => {
    return (
        <MotionDiv
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ y: -3, transition: { duration: 0.15 } }}
            className="p-4 rounded-2xl bg-amber-50 border-[2.5px] border-[#263D5B] shadow-[0_4px_0_#263D5B] min-w-[220px] max-w-[280px] flex items-center gap-3.5 text-[#263D5B] relative select-none"
        >
            <Handle 
                type="target" 
                position={Position.Left} 
                className="!w-3 !h-3 !bg-[#263D5B] shadow-[0_1px_0_#263D5B]" 
            />
            <div className="p-2 bg-amber-200/60 rounded-xl border border-[#263D5B]/30 text-[#C83000] shrink-0">
                <GitCommit size={18} />
            </div>
            <div className="flex-1 min-w-0">
                <div className="font-black text-sm text-[#263D5B] truncate">{data.label}</div>
                {data.desc && <div className="text-[11px] font-medium text-slate-500 line-clamp-2 mt-0.5">{data.desc}</div>}
            </div>
            <Handle 
                type="source" 
                position={Position.Right} 
                className="!w-3 !h-3 !bg-[#263D5B] shadow-[0_1px_0_#263D5B]" 
            />
        </MotionDiv>
    );
};

// 3. Formula Node (White Ceramic Card with Safe Hover)
const FormulaNode: React.FC<NodeProps> = ({ data }) => {
    const isLocked = data.locked;

    return (
        <MotionDiv
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: isLocked ? 0.6 : 1, x: 0 }}
            whileHover={!isLocked ? { y: -3, scale: 1.02, transition: { duration: 0.15 } } : {}}
            onClick={() => !isLocked && data.onClick && data.onClick(data.formula)}
            role="button"
            tabIndex={0}
            className={`px-4 py-3 rounded-2xl border-[2.5px] border-[#263D5B] shadow-[0_4px_0_#263D5B] flex items-center gap-3 min-w-[240px] max-w-[320px] outline-none text-[#263D5B] transition-colors relative select-none ${
                isLocked
                    ? 'bg-slate-100 opacity-60 cursor-not-allowed'
                    : 'bg-white hover:border-[#C83000] hover:shadow-[0_5px_0_#C83000] cursor-pointer'
            }`}
        >
            <Handle 
                type="target" 
                position={Position.Left} 
                className="!w-2.5 !h-2.5 !bg-[#C83000] shadow-[0_1px_0_#263D5B]" 
            />

            <div className="w-8 h-8 rounded-xl bg-amber-100 border-2 border-[#263D5B] text-[#C83000] flex items-center justify-center font-serif italic text-xs font-bold shrink-0 shadow-[0_2px_0_#263D5B]">
                {isLocked ? '🔒' : 'f'}
            </div>

            <div className="flex-1 min-w-0 text-left">
                <div className="font-black text-xs text-[#263D5B] truncate">
                    {data.label}
                </div>
                {!isLocked && data.eq && (
                    <div className="text-xs text-[#263D5B] font-serif mt-1 py-1 px-2 rounded-lg bg-amber-50/70 border border-[#263D5B]/15 overflow-x-auto no-scrollbar">
                        <InlineMath math={data.eq} />
                    </div>
                )}
            </div>

            {!isLocked && <ChevronRight size={16} className="text-slate-400 shrink-0" />}
        </MotionDiv>
    );
};

// --- LAYOUT ENGINE (Dagre) ---
const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'LR', align: 'UL', nodesep: 50, ranksep: 120 });

    nodes.forEach((node) => {
        const width = node.type === 'root' ? 320 : node.type === 'concept' ? 260 : 280;
        const height = node.type === 'root' ? 140 : 90;
        dagreGraph.setNode(node.id, { width, height });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    nodes.forEach((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        node.targetPosition = Position.Left;
        node.sourcePosition = Position.Right;
        node.position = {
            x: nodeWithPosition.x - (node.type === 'root' ? 160 : 130),
            y: nodeWithPosition.y - 45,
        };
    });

    return { nodes, edges };
};

const nodeTypes = {
    root: RootNode,
    concept: ConceptNode,
    formula: FormulaNode
};

const edgeTypes = {
    pulse: PulseEdge
};

interface InteractiveMindMapProps {
    lesson: Lesson;
    onFormulaSelect: (formula: Formula) => void;
}

const InteractiveMindMap: React.FC<InteractiveMindMapProps> = ({ lesson, onFormulaSelect }) => {
    const [wayfinderMode, setWayfinderMode] = React.useState(false);

    const { nodes, edges } = useMemo(() => {
        const initialNodes: Node[] = [];
        const initialEdges: Edge[] = [];

        // 1. Root Node
        initialNodes.push({
            id: 'root',
            type: 'root',
            data: { label: lesson.title },
            position: { x: 0, y: 0 }
        });

        const concepts = lesson.concepts && lesson.concepts.length > 0 ? lesson.concepts : [
            { id: 'c_general', label: 'Công thức & Định lý', description: 'Nội dung cốt lõi của bài học' }
        ];

        concepts.forEach((concept, idx) => {
            const conceptId = `concept-${idx}`;
            initialNodes.push({
                id: conceptId,
                type: 'concept',
                data: { label: concept.label, desc: concept.description },
                position: { x: 0, y: 0 }
            });
            initialEdges.push({
                id: `e-root-${conceptId}`,
                source: 'root',
                target: conceptId,
                type: 'pulse',
                animated: false,
                style: { stroke: '#263D5B', strokeWidth: 2.5 }
            });

            if (concepts.length === 1) {
                (lesson.formulas || []).forEach((f, fIdx) => {
                    const fId = `formula-${f.id}`;
                    const isLocked = wayfinderMode && fIdx > 4;

                    initialNodes.push({
                        id: fId,
                        type: 'formula',
                        data: {
                            label: f.name,
                            eq: f.eq,
                            formula: f,
                            onClick: onFormulaSelect,
                            locked: isLocked
                        },
                        position: { x: 0, y: 0 }
                    });
                    initialEdges.push({
                        id: `e-${conceptId}-${fId}`,
                        source: conceptId,
                        target: fId,
                        type: 'pulse',
                        style: { stroke: isLocked ? '#94a3b8' : '#263D5B' }
                    });
                });
            } else {
                const chunkSize = Math.ceil(lesson.formulas.length / concepts.length);
                const start = idx * chunkSize;
                const end = start + chunkSize;
                const chunk = lesson.formulas.slice(start, end);

                chunk.forEach((f) => {
                    const fId = `formula-${f.id}`;
                    const isLocked = false;

                    initialNodes.push({
                        id: fId,
                        type: 'formula',
                        data: {
                            label: f.name,
                            eq: f.eq,
                            formula: f,
                            onClick: onFormulaSelect,
                            locked: isLocked
                        },
                        position: { x: 0, y: 0 }
                    });
                    initialEdges.push({
                        id: `e-${conceptId}-${fId}`,
                        source: conceptId,
                        target: fId,
                        type: 'pulse',
                        style: { stroke: '#263D5B' }
                    });
                });
            }
        });

        return getLayoutedElements(initialNodes, initialEdges);
    }, [lesson, onFormulaSelect, wayfinderMode]);

    return (
        <div className="w-full h-full bg-[#FAF7F0] relative overflow-hidden select-none">
            {/* Subtle Dot Grid */}
            <div 
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(#263D5B 1.2px, transparent 1.2px)',
                    backgroundSize: '28px 28px'
                }}
            />

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                className="bg-transparent z-10"
                minZoom={0.4}
                maxZoom={1.6}
                defaultViewport={{ x: 0, y: 0, zoom: 0.85 }}
            >
                <Background color="#263D5B" gap={36} size={1} style={{ opacity: 0.08 }} />
                <Controls className="bg-white/95 text-[#263D5B] border-2 border-[#263D5B] rounded-2xl shadow-[0_4px_0_#263D5B] overflow-hidden" />

                {/* Custom Overlay Controls */}
                <div className="absolute top-4 right-4 z-20 flex gap-3">
                    <button
                        onClick={() => setWayfinderMode(!wayfinderMode)}
                        className={`btn-3d text-xs py-2 px-3.5 flex items-center gap-2 ${
                            wayfinderMode ? 'btn-3d-orange' : 'btn-3d-white'
                        }`}
                        title="Bật/Tắt hướng dẫn lộ trình học tuần tự"
                    >
                        <Compass size={15} />
                        <span>{wayfinderMode ? 'Lộ Trình: BẬT' : 'Lộ Trình: TỰ DO'}</span>
                    </button>
                </div>
            </ReactFlow>
        </div>
    );
};

const MindMapWrapper: React.FC<InteractiveMindMapProps> = (props) => (
    <ReactFlowProvider>
        <InteractiveMindMap {...props} />
    </ReactFlowProvider>
);

export default MindMapWrapper;

import React, { useEffect, useRef, useState } from 'react';
import { 
    select, 
    zoom, 
    forceSimulation, 
    forceLink, 
    forceManyBody, 
    forceCenter, 
    forceCollide, 
    drag 
} from 'd3';
import { KnowledgeGraphData, GraphNode } from '@/src/domain/types';
import { generateKnowledgeGraph } from '@/src/core/services/geminiService';
import { Loader2, Sparkles, Info, Network, Plus } from 'lucide-react';

interface Props {
    data: KnowledgeGraphData;
    setData: (d: KnowledgeGraphData) => void;
}

const SecondBrainGraph: React.FC<Props> = ({ data, setData }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [expandingNode, setExpandingNode] = useState(false);
    const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

    useEffect(() => {
        if (!svgRef.current) return;
        const width = svgRef.current.clientWidth;
        const height = svgRef.current.clientHeight;

        const svg = select(svgRef.current);
        svg.selectAll("*").remove(); 

        const g = svg.append("g");

        svg.call(zoom<SVGSVGElement, unknown>().scaleExtent([0.1, 4]).on("zoom", (event) => {
            g.attr("transform", event.transform);
        }));

        const nodes = (data.nodes || []).map(d => ({...d}));
        const edges = (data.edges || []).map(d => ({...d}));

        const simulation = forceSimulation(nodes as any)
            .force("link", forceLink(edges).id((d: any) => d.id).distance(140))
            .force("charge", forceManyBody().strength(-400))
            .force("center", forceCenter(width / 2, height / 2))
            .force("collide", forceCollide(45));

        // Edges
        const link = g.append("g")
            .selectAll("line")
            .data(edges)
            .enter().append("line")
            .attr("stroke", "#263D5B")
            .attr("stroke-opacity", 0.3)
            .attr("stroke-width", 2);

        // Edge Labels
        const linkText = g.append("g")
            .selectAll("text")
            .data(edges)
            .enter().append("text")
            .text((d: any) => d.relationship)
            .attr("font-size", 10)
            .attr("fill", "#4B6382")
            .attr("text-anchor", "middle")
            .style("font-weight", "600")
            .style("pointer-events", "none");

        // Nodes
        const node = g.append("g")
            .selectAll("g")
            .data(nodes)
            .enter().append("g")
            .call(drag<SVGGElement, any>()
                .on("start", (event, d) => {
                    if (!event.active) simulation.alphaTarget(0.3).restart();
                    d.fx = d.x; d.fy = d.y;
                })
                .on("drag", (event, d) => {
                    d.fx = event.x; d.fy = event.y;
                })
                .on("end", (event, d) => {
                    if (!event.active) simulation.alphaTarget(0);
                    d.fx = null; d.fy = null;
                }))
            .on("click", (event, d: any) => {
                setSelectedNode({ id: d.id, label: d.label, type: d.type, summary: d.summary, val: d.val });
            });

        // Node Visuals
        node.append("circle")
            .attr("r", (d: any) => (d.val || 16) + 4)
            .attr("fill", (d: any) => {
                switch(d.type) {
                    case 'Concept': return '#C83000'; 
                    case 'Formula': return '#B45309'; 
                    case 'Person': return '#0284c7'; 
                    default: return '#263D5B';
                }
            })
            .attr("stroke", "#FAF7F0")
            .attr("stroke-width", 2.5)
            .style("cursor", "pointer")
            .style("filter", "drop-shadow(0 2px 4px rgba(38,61,91,0.2))");

        // Text
        node.append("text")
            .text((d: any) => d.label)
            .attr("dy", (d: any) => (d.val || 16) + 16)
            .attr("text-anchor", "middle")
            .style("font-family", "'Space Grotesk', sans-serif")
            .style("font-size", "11px")
            .style("fill", "#263D5B")
            .style("font-weight", "bold")
            .style("pointer-events", "none");

        simulation.on("tick", () => {
            link
                .attr("x1", (d: any) => d.source.x)
                .attr("y1", (d: any) => d.source.y)
                .attr("x2", (d: any) => d.target.x)
                .attr("y2", (d: any) => d.target.y);

            linkText
                .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
                .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

            node
                .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
        });

        return () => {
            simulation.stop();
        };
    }, [data]);

    const handleGenerate = async () => {
        if (!input.trim()) return;
        setLoading(true);
        try {
            const result = await generateKnowledgeGraph(input);
            if (result && result.nodes && result.edges) {
                setData(result);
                setInput("");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleExpandNode = async () => {
        if (!selectedNode) return;
        setExpandingNode(true);
        try {
            const prompt = `Expand the concept "${selectedNode.label}" in physics. Return JSON {nodes:[], edges:[]}.`;
            const result = await generateKnowledgeGraph(prompt);
            
            const existingNodeIds = new Set(data.nodes.map(n => n.id));
            const newNodes = [...data.nodes];
            
            result.nodes.forEach((n: any) => {
                if (!existingNodeIds.has(n.id)) {
                    newNodes.push(n);
                }
            });

            const newEdges = [...data.edges, ...result.edges];
            newEdges.push({ source: selectedNode.id, target: result.nodes[0]?.id || selectedNode.id, relationship: 'Liên quan' });

            setData({ nodes: newNodes, edges: newEdges });
        } catch (e) {
            console.error(e);
        } finally {
            setExpandingNode(false);
        }
    };

    return (
        <div className="w-full h-full relative bg-[#FAF7F0] overflow-hidden">
            <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>
            
            {/* Input Overlay */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 pointer-events-none z-20">
                <div className="pointer-events-auto bg-white border-[2.5px] border-[#263D5B] p-2 rounded-[22px] flex gap-2 shadow-[0_6px_0_#263D5B]">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                        placeholder="Nhập chủ đề để tạo mạng tri thức..."
                        className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-[#263D5B] font-bold px-3 placeholder-[#4B6382]/60"
                    />
                    <button 
                        onClick={handleGenerate}
                        disabled={loading || !input.trim()}
                        className="btn-3d btn-3d-primary py-2 px-4 text-xs flex items-center gap-1.5"
                    >
                        {loading ? <Loader2 className="animate-spin" size={14}/> : <Sparkles size={14}/>}
                        <span className="hidden sm:inline">Tạo Mới</span>
                    </button>
                </div>
            </div>

            {/* Info Panel */}
            {selectedNode && (
                <div className="absolute top-20 right-6 w-80 bg-white border-[2.5px] border-[#263D5B] p-5 rounded-[24px] shadow-[0_6px_0_#263D5B] animate-[slideInRight_0.3s] z-20">
                    <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border border-[#263D5B] ${
                            selectedNode.type === 'Concept' ? 'bg-[#C83000] text-white' :
                            selectedNode.type === 'Formula' ? 'bg-amber-100 text-[#263D5B]' :
                            'bg-sky-100 text-[#263D5B]'
                        }`}>{selectedNode.type}</span>
                        <button onClick={() => setSelectedNode(null)} className="text-[#4B6382] hover:text-[#263D5B]">
                            <Info size={16}/>
                        </button>
                    </div>
                    <h3 className="text-lg font-black text-[#263D5B] mb-2">{selectedNode.label}</h3>
                    <p className="text-xs text-[#4B6382] leading-relaxed font-medium mb-4">{selectedNode.summary || 'Khái niệm vật lý kết nối trong hệ thống.'}</p>
                    
                    <button 
                        onClick={handleExpandNode}
                        disabled={expandingNode}
                        className="btn-3d btn-3d-white w-full py-2 text-xs flex items-center justify-center gap-1.5"
                    >
                        {expandingNode ? <Loader2 className="animate-spin" size={14}/> : <Network size={14}/>} 
                        {expandingNode ? "Đang mở rộng..." : "Mở rộng liên kết AI"}
                    </button>
                </div>
            )}
        </div>
    );
};

export default SecondBrainGraph;

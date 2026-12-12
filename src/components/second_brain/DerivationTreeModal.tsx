
import React from 'react';
import ReactFlow, { Background, Controls, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import 'katex/dist/katex.min.css';
import { InlineMath } from 'react-katex';
import { X } from 'lucide-react';

interface Props {
    onClose: () => void;
}

const initialNodes: Node[] = [
    {
        id: '1',
        type: 'input',
        data: { label: <div className="p-2 text-center"><div className="font-bold">Định luật II Newton</div><InlineMath math="F = ma" /></div> },
        position: { x: 250, y: 0 },
        style: { background: '#1e293b', color: 'white', border: '1px solid #475569', borderRadius: '10px' }
    },
    {
        id: '2',
        data: { label: <div className="p-2 text-center"><div className="font-bold">Lực Hồi Phục</div><InlineMath math="F = -mg \sin\theta" /></div> },
        position: { x: 50, y: 100 },
        style: { background: '#1e293b', color: 'white', border: '1px solid #475569', borderRadius: '10px' }
    },
    {
        id: '3',
        data: { label: <div className="p-2 text-center"><div className="font-bold">Gần Đúng Góc Nhỏ</div><InlineMath math="\sin\theta \approx \theta = s/l" /></div> },
        position: { x: 450, y: 100 },
        style: { background: '#1e293b', color: 'white', border: '1px solid #475569', borderRadius: '10px' }
    },
    {
        id: '4',
        data: { label: <div className="p-2 text-center"><div className="font-bold">Phương Trình Vi Phân</div><InlineMath math="ma = -mg(s/l) \Rightarrow a + \frac{g}{l}s = 0" /></div> },
        position: { x: 250, y: 200 },
        style: { background: '#0f172a', color: '#38bdf8', border: '2px solid #38bdf8', borderRadius: '10px', minWidth: '200px' }
    },
    {
        id: '5',
        type: 'output',
        data: { label: <div className="p-2 text-center"><div className="font-bold text-lg">Chu Kỳ Con Lắc</div><InlineMath math="T = 2\pi \sqrt{\frac{l}{g}}" /></div> },
        position: { x: 250, y: 350 },
        style: { background: '#164e63', color: '#22d3ee', border: '2px solid #22d3ee', borderRadius: '15px', padding: '10px' }
    },
];

const initialEdges: Edge[] = [
    { id: 'e1-4', source: '1', target: '4', animated: true },
    { id: 'e2-4', source: '2', target: '4', animated: true },
    { id: 'e3-4', source: '3', target: '4', animated: true, label: 'Thế vào' },
    { id: 'e4-5', source: '4', target: '5', animated: true, label: 'Giải PT' },
];

const DerivationTreeModal: React.FC<Props> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 bg-[#263D5B]/40 z-50 flex items-center justify-center p-4 sm:p-8 backdrop-blur-sm animate-[fadeIn_0.2s]">
            <div className="bg-[#FAF7F0] w-full max-w-5xl h-[85vh] rounded-[28px] border-[2.5px] border-[#263D5B] flex flex-col shadow-[0_12px_0_#263D5B] overflow-hidden relative text-[#263D5B]">
                {/* Header */}
                <div className="p-5 border-b-[2px] border-[#263D5B]/20 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-lg font-black text-[#263D5B] flex items-center gap-2">
                            <span className="text-[#C83000]">⚡</span> Sơ Đồ Dẫn Xuất Công Thức
                        </h2>
                        <p className="text-[#4B6382] text-xs mt-0.5 font-medium">Trực quan hóa logic toán học và nguồn gốc các định luật vật lý.</p>
                    </div>
                    <button onClick={onClose} className="p-1.5 hover:bg-amber-50 rounded-xl border border-[#263D5B]/20 text-[#263D5B] transition-all">
                        <X size={20} />
                    </button>
                </div>

                {/* React Flow Canvas */}
                <div className="flex-1 bg-white relative">
                    <ReactFlow
                        nodes={initialNodes}
                        edges={initialEdges}
                        fitView
                        attributionPosition="bottom-left"
                    >
                        <Background color="#CBD5E1" gap={16} />
                        <Controls className="bg-white border-2 border-[#263D5B] text-[#263D5B] rounded-xl shadow-[0_2px_0_#263D5B]" />
                    </ReactFlow>
                </div>

                {/* Footer Controls */}
                <div className="p-3.5 bg-amber-50/60 border-t-[2px] border-[#263D5B]/20 flex justify-center gap-3">
                    <button className="btn-3d btn-3d-primary py-1.5 px-4 text-xs font-bold">Con Lắc Đơn</button>
                    <button className="btn-3d btn-3d-white py-1.5 px-4 text-xs font-bold opacity-60">Tụ Điện Phẳng (Sắp ra mắt)</button>
                    <button className="btn-3d btn-3d-white py-1.5 px-4 text-xs font-bold opacity-60">E = mc² (Sắp ra mắt)</button>
                </div>
            </div>
        </div>
    );
};

export default DerivationTreeModal;

import React, { useState } from 'react';
import { Formula } from '@/src/domain/types';
import { FORMULAS_DB } from '@/src/domain/constants';
import { X, ArrowRight } from 'lucide-react';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

interface FormulaCompareModalProps {
    formula1: Formula;
    onClose: () => void;
}

const FormulaCompareModal: React.FC<FormulaCompareModalProps> = ({ formula1, onClose }) => {
    const [formula2Id, setFormula2Id] = useState<string>('');

    const formula2 = FORMULAS_DB.find(f => f.id === formula2Id);

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s]">
            <div className="bg-[#0f172a] w-full max-w-5xl h-[80vh] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col relative">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all z-10" aria-label="Đóng" title="Đóng">
                    <X size={24} />
                </button>

                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        So sánh công thức
                    </h2>

                    <select
                        className="bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                        value={formula2Id}
                        onChange={(e) => setFormula2Id(e.target.value)}
                        aria-label="Chọn công thức để so sánh"
                        title="Chọn công thức để so sánh"
                    >
                        <option value="">Chọn công thức để so sánh...</option>
                        {FORMULAS_DB.filter(f => f.id !== formula1.id).map(f => (
                            <option key={f.id} value={f.id}>{f.name} ({f.cat})</option>
                        ))}
                    </select>
                </div>

                <div className="flex-1 grid grid-cols-2 divide-x divide-white/10 overflow-hidden">
                    {/* Formula 1 */}
                    <div className="p-8 overflow-y-auto">
                        <div className="text-center mb-8">
                            <div className="text-indigo-400 text-xs font-bold uppercase tracking-widest mb-2">Công thức gốc</div>
                            <h3 className="text-2xl font-bold text-white mb-4">{formula1.name}</h3>
                            <div className="p-6 bg-black/40 rounded-xl border border-white/5 mb-4">
                                <div className="text-xl text-cyan-300 font-serif">
                                    <BlockMath math={formula1.eq} />
                                </div>
                            </div>
                            <p className="text-slate-400 italic">"{formula1.intro}"</p>
                        </div>
                        <div className="space-y-4 text-sm text-slate-300">
                            <div className="bg-white/5 p-4 rounded-lg">
                                <span className="text-slate-500 block mb-1 uppercase text-xs font-bold">Lĩnh vực</span>
                                {formula1.cat} (Lớp {formula1.grade})
                            </div>
                            <div className="bg-white/5 p-4 rounded-lg">
                                <span className="text-slate-500 block mb-1 uppercase text-xs font-bold">Chi tiết</span>
                                {formula1.detail}
                            </div>
                            {formula1.variables && (
                                <div className="bg-white/5 p-4 rounded-lg">
                                    <span className="text-slate-500 block mb-1 uppercase text-xs font-bold">Biến số</span>
                                    <div className="flex flex-wrap gap-2">
                                        {formula1.variables.map(v => (
                                            <span key={v.symbol} className="px-2 py-1 bg-black/40 rounded text-xs border border-white/10 font-mono text-cyan-200">
                                                {v.symbol}: {v.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Formula 2 */}
                    <div className="p-8 overflow-y-auto bg-black/20">
                        {!formula2 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                                <ArrowRight size={48} className="mb-4" />
                                <p>Chọn công thức bên trên để so sánh</p>
                            </div>
                        ) : (
                            <div className="animate-[fadeIn_0.3s]">
                                <div className="text-center mb-8">
                                    <div className="text-purple-400 text-xs font-bold uppercase tracking-widest mb-2">Công thức đối chiếu</div>
                                    <h3 className="text-2xl font-bold text-white mb-4">{formula2.name}</h3>
                                    <div className="p-6 bg-black/40 rounded-xl border border-white/5 mb-4">
                                        <div className="text-xl text-purple-300 font-serif">
                                            <BlockMath math={formula2.eq} />
                                        </div>
                                    </div>
                                    <p className="text-slate-400 italic">"{formula2.intro}"</p>
                                </div>
                                <div className="space-y-4 text-sm text-slate-300">
                                    <div className="bg-white/5 p-4 rounded-lg">
                                        <span className="text-slate-500 block mb-1 uppercase text-xs font-bold">Lĩnh vực</span>
                                        {formula2.cat} (Lớp {formula2.grade})
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-lg">
                                        <span className="text-slate-500 block mb-1 uppercase text-xs font-bold">Chi tiết</span>
                                        {formula2.detail}
                                    </div>
                                    {formula2.variables && (
                                        <div className="bg-white/5 p-4 rounded-lg">
                                            <span className="text-slate-500 block mb-1 uppercase text-xs font-bold">Biến số</span>
                                            <div className="flex flex-wrap gap-2">
                                                {formula2.variables.map(v => (
                                                    <span key={v.symbol} className="px-2 py-1 bg-black/40 rounded text-xs border border-white/10 font-mono text-purple-200">
                                                        {v.symbol}: {v.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FormulaCompareModal;

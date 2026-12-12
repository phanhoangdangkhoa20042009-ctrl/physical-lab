import React from 'react';
import { FormulaVariable } from '@/src/domain/types';
import { Info } from 'lucide-react';

interface SymbolLegendProps {
    variables?: FormulaVariable[];
}

const SymbolLegend: React.FC<SymbolLegendProps> = ({ variables }) => {
    if (!variables || variables.length === 0) return null;

    return (
        <div className="mt-4 mb-4 animate-[fadeIn_0.3s]">
            <h4 className="text-xs font-black text-[#263D5B] uppercase tracking-wider mb-3 flex items-center gap-2 font-mono">
                <Info size={14} className="text-[#C83000]" /> Danh Sách Đại Lượng & Đơn Vị Chuẩn SI
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {variables.map((v, idx) => (
                    <div
                        key={idx}
                        className="bg-white border-2 border-[#263D5B] rounded-2xl p-3 flex items-center gap-3 shadow-[0_2px_0_#263D5B] hover:shadow-[0_4px_0_#263D5B] hover:translate-y-[-1px] transition-all"
                    >
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center font-serif text-[#C83000] font-black text-base border-2 border-[#263D5B] shadow-[0_2px_0_#263D5B] shrink-0">
                            {v.symbol}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-black text-[#263D5B] truncate">{v.name}</p>
                            <p className="text-[11px] font-bold text-[#4B6382] font-mono">
                                Đơn vị: <span className="text-[#263D5B] font-black">{v.unit || '—'}</span>
                                {v.isConstant && <span className="text-[#C83000] ml-1 font-bold">(Hằng số)</span>}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SymbolLegend;

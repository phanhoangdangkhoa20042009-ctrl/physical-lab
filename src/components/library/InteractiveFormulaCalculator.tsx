import React, { useState, useEffect } from 'react';
import { Formula, FormulaVariable } from '@/src/domain/types';
import { Calculator, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { safeEvaluateFormula } from '@/src/core/lib/safeMathEvaluator';

interface CalculatorProps {
    formula: Formula;
}

export const InteractiveFormulaCalculator: React.FC<CalculatorProps> = ({ formula }) => {
    const vars: FormulaVariable[] = formula.variables && formula.variables.length > 0
        ? formula.variables
        : [];

    const [targetVar, setTargetVar] = useState<string>(vars[0]?.symbol || '');
    const [inputs, setInputs] = useState<Record<string, number>>({});
    const [result, setResult] = useState<number | null>(null);
    const [calcError, setCalcError] = useState<string | null>(null);

    // Synchronize default variables on formula change
    useEffect(() => {
        if (vars.length > 0) {
            const defaultTarget = vars[0].symbol;
            setTargetVar(defaultTarget);
            const initial: Record<string, number> = {};
            vars.forEach(v => {
                if (v.symbol !== defaultTarget) {
                    initial[v.symbol] = v.defaultValue ?? 1;
                }
            });
            setInputs(initial);
        } else {
            setTargetVar('');
            setInputs({});
            setResult(null);
        }
    }, [formula]);

    // Update inputs when target variable changes
    const handleSelectTarget = (sym: string) => {
        setTargetVar(sym);
        const newInputs: Record<string, number> = {};
        vars.forEach(v => {
            if (v.symbol !== sym) {
                newInputs[v.symbol] = inputs[v.symbol] !== undefined ? inputs[v.symbol] : (v.defaultValue ?? 1);
            }
        });
        setInputs(newInputs);
    };

    // Safe mathematical evaluation (No new Function, No eval)
    useEffect(() => {
        if (!formula.jsEq) {
            setResult(null);
            setCalcError('Công thức chưa có biểu thức tính số trị hoặc là công thức lý thuyết tổng quát.');
            return;
        }

        const evalResult = safeEvaluateFormula(formula.jsEq, inputs);
        if (evalResult.isSuccess) {
            setResult(evalResult.value);
            setCalcError(null);
        } else {
            setResult(null);
            setCalcError(evalResult.error || 'Không thể tính toán.');
        }
    }, [inputs, formula]);

    const handleInputChange = (sym: string, val: number) => {
        setInputs(prev => ({ ...prev, [sym]: val }));
    };

    const targetObj = vars.find(v => v.symbol === targetVar);

    if (vars.length === 0) {
        return (
            <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 shadow-[0_6px_0_#263D5B] text-[#263D5B] space-y-3">
                <div className="flex items-center gap-2">
                    <Calculator className="text-[#C83000]" size={20} />
                    <h3 className="text-base font-black text-[#263D5B]">Máy Tính Tương Tác</h3>
                </div>
                <div className="p-4 bg-amber-50 rounded-2xl border border-[#263D5B]/20 text-xs text-[#4B6382] font-medium flex items-center gap-2">
                    <AlertCircle size={16} className="text-[#C83000] shrink-0" />
                    <span>Công thức này là định luật lý thuyết tổng quát (chưa cấu hình đại lượng biến số).</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-6 sm:p-8 shadow-[0_6px_0_#263D5B] text-[#263D5B] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-[2px] border-[#263D5B]/15 pb-4">
                <h3 className="text-lg sm:text-xl font-black text-[#263D5B] flex items-center gap-2">
                    <Calculator className="text-[#C83000]" size={22} /> Máy Tính Số Trị An Toàn (Safe AST Solver)
                </h3>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-mono font-black px-2.5 py-1 rounded-lg border border-emerald-600/30 w-fit">
                    CHUẨN SI VẬT LÝ
                </span>
            </div>

            {/* 1. Chọn đại lượng cần tính */}
            <div>
                <label className="text-xs font-black text-[#263D5B] uppercase tracking-wider block mb-2">
                    1. Đại lượng cần tính toán:
                </label>
                <div className="flex flex-wrap gap-2">
                    {vars.map(v => (
                        <button
                            key={v.symbol}
                            onClick={() => handleSelectTarget(v.symbol)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all border-2 ${
                                targetVar === v.symbol
                                    ? 'bg-[#C83000] text-white border-[#263D5B] shadow-[0_3px_0_#992400] scale-[1.02]'
                                    : 'bg-white text-[#263D5B] border-[#263D5B]/30 hover:border-[#263D5B] hover:bg-amber-50 shadow-[0_2px_0_#263D5B]'
                            }`}
                        >
                            {v.name} ({v.symbol})
                        </button>
                    ))}
                </div>
            </div>

            {/* 2. Nhập các tham số đã biết */}
            <div>
                <label className="text-xs font-black text-[#263D5B] uppercase tracking-wider block mb-3">
                    2. Nhập các giá trị tham số đã biết:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {vars
                        .filter(v => v.symbol !== targetVar)
                        .map(v => (
                            <div key={v.symbol} className="bg-amber-50/60 border border-[#263D5B]/20 rounded-2xl p-3.5 space-y-1.5">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="font-bold text-[#263D5B] truncate pr-1">{v.name} ({v.symbol})</span>
                                    <span className="font-mono font-black text-[#C83000] shrink-0">[{v.unit}]</span>
                                </div>
                                <input
                                    type="number"
                                    value={inputs[v.symbol] !== undefined ? inputs[v.symbol] : ''}
                                    onChange={(e) => handleInputChange(v.symbol, parseFloat(e.target.value) || 0)}
                                    className="w-full bg-white border-2 border-[#263D5B] rounded-xl px-3 py-1.5 text-[#263D5B] font-mono font-bold text-sm focus:outline-none shadow-[0_2px_0_#263D5B]"
                                />
                            </div>
                        ))}
                </div>
            </div>

            {/* 3. Kết quả tính toán */}
            <div className="bg-amber-50 border-[2px] border-[#263D5B] rounded-[22px] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_3px_0_#263D5B]">
                <div className="space-y-1">
                    <span className="text-xs font-black text-[#C83000] uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles size={14} /> Giá trị đại lượng {targetObj?.name || targetVar}:
                    </span>
                    <div className="text-3xl font-mono font-black text-[#263D5B]">
                        {targetVar} = {result !== null ? (Math.abs(result) < 0.001 || Math.abs(result) > 10000 ? result.toExponential(4) : result.toFixed(4).replace(/\.?0+$/, '')) : '---'}{' '}
                        <span className="text-base font-bold text-[#4B6382] font-sans">[{targetObj?.unit || ''}]</span>
                    </div>
                </div>

                <div className="text-xs font-semibold text-[#4B6382] font-mono bg-white px-3.5 py-1.5 rounded-xl border border-[#263D5B]/20 flex items-center gap-1.5 shadow-sm">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Hệ đo lường SI chuẩn</span>
                </div>
            </div>

            {calcError && (
                <div className="p-3 bg-rose-50 border border-[#C83000]/30 rounded-xl text-xs text-[#C83000] font-bold flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{calcError}</span>
                </div>
            )}
        </div>
    );
};

export default InteractiveFormulaCalculator;

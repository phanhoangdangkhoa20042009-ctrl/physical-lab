import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Formula } from '@/src/domain/types';
import { Sliders, Activity } from 'lucide-react';
import { safeEvaluateFormula } from '@/src/core/lib/safeMathEvaluator';

interface FormulaGraphProps {
    formula: Formula;
}

const FormulaGraph: React.FC<FormulaGraphProps> = ({ formula }) => {
    const nonConstVars = useMemo(() => {
        if (!formula.variables) return [];
        return formula.variables.filter(v => !v.isConstant);
    }, [formula]);

    const [xAxisVarSymbol, setXAxisVarSymbol] = useState<string>("");

    useMemo(() => {
        if (nonConstVars.length > 0) {
            setXAxisVarSymbol(nonConstVars[nonConstVars.length - 1].symbol);
        }
    }, [nonConstVars]);

    const [values, setValues] = useState<Record<string, number>>({});

    useEffect(() => {
        const initial: Record<string, number> = {};
        formula.variables?.forEach(v => {
            initial[v.symbol] = v.defaultValue || 10;
        });
        setValues(initial);
    }, [formula]);

    const xAxisVar = formula.variables?.find(v => v.symbol === xAxisVarSymbol) || nonConstVars[0];

    const handleValueChange = (symbol: string, val: number) => {
        setValues(prev => ({ ...prev, [symbol]: val }));
    };

    const data = useMemo(() => {
        if (!formula.variables || !formula.jsEq || nonConstVars.length === 0) return [];
        const points = [];
        const currentXVal = values[xAxisVarSymbol] || 10;
        const maxVal = currentXVal * 2 || 10;
        const steps = 50;
        const start = Math.max(0.01, maxVal / steps);

        for (let i = 0; i <= steps; i++) {
            const x = start + (i * ((maxVal - start) / steps));
            const calculationVars = { ...values, [xAxisVarSymbol]: x };
            const res = safeEvaluateFormula(formula.jsEq, calculationVars);

            if (res.isSuccess && isFinite(res.value)) {
                points.push({ x, y: res.value });
            }
        }
        return points;
    }, [formula.jsEq, formula.variables, values, xAxisVarSymbol, nonConstVars]);

    if (!formula.variables || !formula.jsEq || nonConstVars.length === 0) {
        return (
            <div className="bg-white border-2 border-[#263D5B] p-6 rounded-2xl text-center text-[#4B6382] shadow-[0_4px_0_#263D5B]">
                <p className="font-bold text-sm">Chưa có dữ liệu đồ thị mô phỏng cho công thức này.</p>
            </div>
        );
    }

    if (!xAxisVar) return null;

    return (
        <div className="bg-white border-[2.5px] border-[#263D5B] rounded-[24px] p-6 shadow-[0_6px_0_#263D5B] text-[#263D5B] relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-black text-[#263D5B] flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B]">
                        <Activity size={16} />
                    </span>
                    <span>Đồ Thị Hàm Số Vật Lý Trực Quan</span>
                </h3>
                <span className="badge-stamp text-[10px]">CHÍNH XÁC SGK</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Controls */}
                <div className="space-y-5 bg-amber-50/50 p-4 rounded-2xl border-2 border-[#263D5B]/20">
                    <div>
                        <label className="text-xs font-black text-[#263D5B] uppercase tracking-wider block mb-2 font-mono">
                            Chọn biến số trục hoành (X):
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {nonConstVars.map(v => (
                                <button
                                    key={v.symbol}
                                    onClick={() => setXAxisVarSymbol(v.symbol)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border-2 transition-all ${
                                        xAxisVarSymbol === v.symbol
                                            ? 'bg-[#C83000] text-white border-[#263D5B] shadow-[0_2px_0_#992400]'
                                            : 'bg-white text-[#263D5B] border-[#263D5B]/30 hover:border-[#263D5B]'
                                    }`}
                                >
                                    {v.symbol} ({v.name})
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-black text-[#263D5B] uppercase tracking-wider block flex items-center gap-2 font-mono">
                            <Sliders size={14} className="text-[#C83000]" /> Điều chỉnh tham số:
                        </label>
                        {nonConstVars.filter(v => v.symbol !== xAxisVarSymbol).map(v => (
                            <div key={v.symbol} className="bg-white p-3 rounded-xl border-2 border-[#263D5B]/20">
                                <div className="flex justify-between text-xs mb-1 font-bold">
                                    <span className="text-[#263D5B] font-mono">{v.symbol} ({v.name})</span>
                                    <span className="text-[#C83000] font-mono font-black">{values[v.symbol]} <span className="text-slate-500 font-normal">{v.unit}</span></span>
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={(v.defaultValue || 10) * 4}
                                    step={(v.defaultValue || 10) / 20}
                                    value={values[v.symbol] || 0}
                                    onChange={(e) => handleValueChange(v.symbol, parseFloat(e.target.value))}
                                    aria-label={`Giá trị của ${v.symbol}`}
                                    className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#C83000]"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Graph */}
                <div className="lg:col-span-2 h-[320px] w-full bg-white rounded-2xl border-2 border-[#263D5B] p-3 relative shadow-inner">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 15, right: 30, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#263D5B" strokeOpacity={0.12} />
                            <XAxis
                                dataKey="x"
                                stroke="#263D5B"
                                fontSize={11}
                                tickFormatter={(val) => val.toFixed(1)}
                                label={{ value: `${xAxisVar.symbol} (${xAxisVar.unit})`, position: 'insideBottomRight', offset: -10, fill: '#263D5B', fontWeight: 'bold' }}
                            />
                            <YAxis
                                stroke="#263D5B"
                                fontSize={11}
                                tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(1)}
                                label={{ value: 'Kết quả Y', angle: -90, position: 'insideLeft', fill: '#263D5B', fontWeight: 'bold' }}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#FAF7F0', borderColor: '#263D5B', borderWidth: '2px', borderRadius: '12px', color: '#263D5B', fontWeight: 'bold' }}
                                itemStyle={{ color: '#C83000' }}
                                formatter={(val: any) => [Number(val).toFixed(2), "Giá trị"]}
                                labelFormatter={(label) => `${xAxisVar.symbol} = ${parseFloat(label).toFixed(2)}`}
                            />
                            <Legend verticalAlign="top" height={36} />
                            <Line
                                name={`${formula.name} (Lý thuyết)`}
                                type="monotone"
                                dataKey="y"
                                stroke="#C83000"
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{ r: 6, fill: '#C83000', stroke: '#263D5B', strokeWidth: 2 }}
                                animationDuration={400}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default FormulaGraph;

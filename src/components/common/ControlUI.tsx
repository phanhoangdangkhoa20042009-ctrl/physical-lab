import React from 'react';
import { useGeneratorStore } from '@/src/modules/lab-electromagnetism/model/useGeneratorStore';
import { useCollisionStore } from '@/src/modules/lab-mechanics/model/useCollisionStore';
import { RefreshCw, Play, Pause } from 'lucide-react';

const Slider = ({ label, value, min, max, onChange, unit }: any) => (
    <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>{label}</span>
            <span>{value.toFixed(1)} {unit}</span>
        </div>
        <input
            type="range"
            aria-label={label}
            min={min}
            max={max}
            step={(max - min) / 100}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="neon-slider"
        />
    </div>
);

export const GeneratorControls = () => {
    const {
        waterFlow, magnetStrength, loopCount, emf,
        turbineRadius,
        setWaterFlow, setMagnetStrength,
        setTurbineRadius
    } = useGeneratorStore();

    return (
        <div className="bg-black/80 backdrop-blur border border-gray-800 p-4 rounded-xl w-64 text-white">
            <h3 className="font-bold text-blue-400 mb-4 flex items-center gap-2">
                MÁY PHÁT ĐIỆN
                <div className={`w-2 h-2 rounded-full ${emf > 50 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
            </h3>

            <Slider label="Lưu Lượng Nước" value={waterFlow} min={0} max={100} unit="%" onChange={setWaterFlow} />
            <Slider label="Độ Mạnh Nam Châm" value={magnetStrength} min={0.1} max={5.0} unit="T" onChange={setMagnetStrength} />

            {/* TODO: Chờ store hỗ trợ waterDensity và turbineEfficiency
            <details className="mb-4">
                <summary className="text-xs font-bold text-gray-400 cursor-pointer mb-2">Thông Số Thủy Lực</summary>
                <div className="pl-2 border-l border-gray-700">
                    <Slider label="Trọng Lực" value={gravity} min={1.0} max={25.0} unit="m/s²" onChange={setGravity} />
                    <Slider label="Mật Độ Nước" value={waterDensity} min={500} max={1500} unit="kg/m³" onChange={setGravity} />
                    <Slider label="Hiệu Suất" value={turbineEfficiency * 100} min={10} max={100} unit="%" onChange={(v: number) => setGravity(v / 100)} />
                </div>
            </details>
            */}

            <details className="mb-4">
                <summary className="text-xs font-bold text-gray-400 cursor-pointer mb-2">Thông Số Điện</summary>
                <div className="pl-2 border-l border-gray-700">
                    <Slider label="Bán Kính Tua-bin" value={turbineRadius} min={0.5} max={3.0} unit="m" onChange={setTurbineRadius} />
                    <p className="text-[10px] text-gray-500 mb-2">Ảnh hưởng diện tích vòng dây</p>
                </div>
            </details>

            <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="text-sm text-gray-400">Hiệu Điện Thế (EMF)</div>
                <div className="text-3xl font-mono font-bold text-yellow-400">
                    {Math.abs(emf).toFixed(1)} <span className="text-sm text-gray-500">mV</span>
                </div>
            </div>
        </div>
    );
};

const DataRow = ({ ball, onUpdate }: any) => {
    const constantSize = useCollisionStore(s => s.constantSize);

    const handleChange = (field: string, val: string) => {
        const num = parseFloat(val);
        if (isNaN(num)) return;

        let newPos = [...ball.position];
        let newVel = [...ball.velocity];
        let newMass = ball.mass;
        let newRadius = ball.radius;

        if (field === 'x') newPos[0] = num;
        if (field === 'y') newPos[2] = num;
        if (field === 'vx') newVel[0] = num;
        if (field === 'vy') newVel[2] = num;
        if (field === 'mass') {
            if (num <= 0) return;
            newMass = num;
            // If NOT constant size, radius grows with mass (assuming constant density)
            // R ~ M^(1/3). 
            if (!constantSize) {
                // Keep density constant. rho = m / v. v = m/rho. R = (3V/4pi)^(1/3)
                const density = 1; // Simplification or fetch from store?
                // Let's just scale relative to current. 
                // R_new = R_old * (M_new/M_old)^(1/3)
                newRadius = ball.radius * Math.pow(newMass / ball.mass, 1 / 3);
            }
        }

        // We need a way to update Mass/Radius. 
        // Current updateBall only does Pos/Vel.
        // We need to pass the FULL object or a specialized update.
        // For now, let's overload updateBall to accept partial overrides if store allows,
        // OR just call onUpdate with extended params if we modify the store.
        // Let's modify the onUpdate signature in the parent to handle this.
        onUpdate(ball.id, newPos, newVel, newMass, newRadius);
    }

    return (
        <div className="grid grid-cols-6 gap-1 text-[10px] mb-1 items-center">
            <div className="font-bold" style={{ color: ball.color }}>ID {ball.id}</div>
            <input className="bg-gray-700 rounded px-1 w-full" defaultValue={ball.mass.toFixed(2)} onBlur={(e) => handleChange('mass', e.target.value)} />
            <input className="bg-gray-700 rounded px-1 w-full" defaultValue={ball.position[0].toFixed(2)} onBlur={(e) => handleChange('x', e.target.value)} />
            <input className="bg-gray-700 rounded px-1 w-full" defaultValue={ball.position[2].toFixed(2)} onBlur={(e) => handleChange('y', e.target.value)} />
            <input className="bg-gray-700 rounded px-1 w-full" defaultValue={ball.velocity[0].toFixed(2)} onBlur={(e) => handleChange('vx', e.target.value)} />
            <input className="bg-gray-700 rounded px-1 w-full" defaultValue={ball.velocity[2].toFixed(2)} onBlur={(e) => handleChange('vy', e.target.value)} />
        </div>
    )
}

export const CollisionControls = () => {
    const {
        totalEnergy, elasticity, timeScale, soundEnabled, showVectors, showTrails, showCom, showGrid, showPrediction,
        showMomentum, showValues, constantSize,
        gravity, airResistance, friction, wallSize, ballDensity, constraintMode,
        reset, setElasticity, setTimeScale, toggleOption,
        setGravity, setAirResistance, setFriction, setWallSize, setBallDensity,
        setConstraintMode, addBall, updateBall, balls,
        isPaused, setIsPaused, triggerStep
    } = useCollisionStore();

    const [tab, setTab] = React.useState<'display' | 'system' | 'data'>('display');

    return (
        <div className="bg-black/80 backdrop-blur border border-gray-800 p-4 rounded-xl w-72 text-white">
            <h3 className="font-bold text-green-400 mb-4 ">VA CHẠM ĐÀN HỒI</h3>

            {/* TABS */}
            <div className="flex mb-4 border-b border-gray-700">
                <button onClick={() => setTab('display')} className={`flex-1 pb-2 text-xs font-bold ${tab === 'display' ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-500'}`}>HIỂN THỊ</button>
                <button onClick={() => setTab('system')} className={`flex-1 pb-2 text-xs font-bold ${tab === 'system' ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-500'}`}>HỆ THỐNG</button>
                <button onClick={() => setTab('data')} className={`flex-1 pb-2 text-xs font-bold ${tab === 'data' ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-500'}`}>DỮ LIỆU</button>
            </div>

            {tab === 'display' && (
                <div className="flex flex-col gap-2 mb-4">
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <button onClick={() => toggleOption('showVectors')} className={`p-2 rounded border ${showVectors ? 'bg-green-500/20 border-green-500' : 'border-gray-700'}`}>
                            Vận Tốc (v)
                        </button>
                        <button onClick={() => toggleOption('showMomentum')} className={`p-2 rounded border ${showMomentum ? 'bg-purple-500/20 border-purple-500' : 'border-gray-700'}`}>
                            Động Lượng (p)
                        </button>
                    </div>

                    <div className="text-xs text-gray-500 font-bold mt-2">LỰC (FORCES)</div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <button onClick={() => toggleOption('showForceWeight')} className={`p-2 rounded border ${useCollisionStore.getState().showForceWeight ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500' : 'border-gray-700'}`}>
                            Trọng Lực (P)
                        </button>
                        <button onClick={() => toggleOption('showForceDrag')} className={`p-2 rounded border ${useCollisionStore.getState().showForceDrag ? 'bg-red-500/20 border-red-500 text-red-500' : 'border-gray-700'}`}>
                            Lực Cản (F_c)
                        </button>
                        <button onClick={() => toggleOption('showForceNormal')} className={`p-2 rounded border ${useCollisionStore.getState().showForceNormal ? 'bg-blue-500/20 border-blue-500 text-blue-500' : 'border-gray-700'}`}>
                            Phản Lực (N)
                        </button>
                    </div>

                    <div className="text-xs text-gray-500 font-bold mt-2">HIỂN THỊ KHÁC</div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <button onClick={() => toggleOption('showValues')} className={`p-2 rounded border ${showValues ? 'bg-blue-500/20 border-blue-500' : 'border-gray-700'}`}>
                            Giá Trị
                        </button>
                        <button onClick={() => toggleOption('showTrails')} className={`p-2 rounded border ${showTrails ? 'bg-green-500/20 border-green-500' : 'border-gray-700'}`}>
                            Quỹ Đạo
                        </button>
                        <button onClick={() => toggleOption('showCom')} className={`p-2 rounded border ${showCom ? 'bg-green-500/20 border-green-500' : 'border-gray-700'}`}>
                            Tâm Khối
                        </button>
                        <button onClick={() => toggleOption('showGrid')} className={`col-span-1 p-2 rounded border ${showGrid ? 'bg-green-500/20 border-green-500' : 'border-gray-700'}`}>
                            Lưới
                        </button>
                    </div>
                </div>
            )}

            {tab === 'system' && (
                <div className="space-y-4">
                    <div className="flex gap-2">
                        <button onClick={() => setElasticity(1.0)} className={`flex-1 py-1 text-xs rounded border ${elasticity === 1.0 ? 'bg-green-500/20 border-green-500 text-green-400' : 'border-gray-700 hover:border-gray-500'}`}>Đàn Hồi</button>
                        <button onClick={() => setElasticity(0.5)} className={`flex-1 py-1 text-xs rounded border ${elasticity === 0.5 ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400' : 'border-gray-700 hover:border-gray-500'}`}>Mềm</button>
                        <button onClick={() => setElasticity(0.0)} className={`flex-1 py-1 text-xs rounded border ${elasticity === 0.0 ? 'bg-red-500/20 border-red-500 text-red-400' : 'border-gray-700 hover:border-gray-500'}`}>Dính Ướt</button>
                    </div>
                    <Slider label="Hệ Số Đàn Hồi" value={elasticity} min={0.0} max={1.0} unit="" onChange={setElasticity} />
                    <Slider label="Tốc Độ" value={timeScale} min={0.1} max={2.0} unit="x" onChange={setTimeScale} />
                    <div className="pl-2 border-l border-gray-700">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-gray-400">Giữ Bán Kính Cố Định</span>
                            <button onClick={() => toggleOption('constantSize' as any)} className={`w-8 h-4 rounded-full ${constantSize ? 'bg-green-500' : 'bg-gray-600'}`}></button>
                        </div>
                        <Slider label="Trọng Lực Y" value={gravity} min={-20} max={20} unit="m/s²" onChange={setGravity} />
                        <Slider label="Lực Cản" value={airResistance} min={0.0} max={0.1} unit="" onChange={setAirResistance} />
                        <Slider label="Ma Sát" value={friction} min={0.0} max={1.0} unit="" onChange={setFriction} />
                        <Slider label="Sàn" value={wallSize} min={2} max={10} unit="m" onChange={setWallSize} />
                        <Slider label="Mật Độ" value={ballDensity} min={0.1} max={10.0} unit="kg/u³" onChange={setBallDensity} />
                    </div>
                </div>
            )}

            {tab === 'data' && (
                <div>
                    <div className="grid grid-cols-6 gap-1 text-[10px] text-gray-400 font-bold mb-2">
                        <div>Bóng</div>
                        <div>KLượng</div>
                        <div>X</div>
                        <div>Y</div>
                        <div>Vx</div>
                        <div>Vy</div>
                    </div>
                    <div className="max-h-40 overflow-y-auto">
                        {balls.map(b => (
                            <DataRow key={b.id} ball={b} onUpdate={updateBall} />
                        ))}
                    </div>
                    <button onClick={() => {
                        const newId = Date.now();
                        addBall({
                            id: newId, position: [(Math.random() - 0.5) * 4, 1, (Math.random() - 0.5) * 4],
                            velocity: [(Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4],
                            mass: 1, radius: 0.5, color: '#' + Math.floor(Math.random() * 16777215).toString(16)
                        });
                    }} className="w-full mt-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded">+ Thêm Bóng</button>
                </div>
            )}

            {/* Playback Controls (Always Visible) */}
            <div className="mt-4 pt-4 border-t border-gray-700">
                {/* Energy Chart */}
                <div className="mb-4">
                    <div className="text-[10px] text-gray-400 mb-1 flex justify-between">
                        <span>Năng Lượng (J)</span>
                        <span className="text-yellow-400 font-mono">{totalEnergy.toFixed(2)}</span>
                    </div>
                    <div className="flex items-end h-16 gap-1 bg-gray-900/50 p-1 rounded border border-gray-800 relative">
                        {/* Total */}
                        <div className="w-4 bg-gray-500 relative" style={{ height: `${Math.min(100, totalEnergy * 2)}%` }}></div>
                        {/* Individual */}
                        {useCollisionStore(s => s.individualEnergies).map((e, i) => (
                            <div key={i} className="flex-1 transition-all duration-75 hover:opacity-80" style={{ height: `${Math.min(100, e * 2)}%`, backgroundColor: useCollisionStore.getState().balls[i]?.color || '#888' }}></div>
                        ))}
                    </div>
                </div>

                <div className="flex gap-2 mb-2">
                    <button
                        onClick={() => setIsPaused(!isPaused)}
                        className={`flex-1 py-2 rounded flex items-center justify-center gap-2 ${isPaused ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'}`}
                    >
                        {isPaused ? <><Play size={16} /> Tiếp Tục</> : <><Pause size={16} /> Tạm Dừng</>}
                    </button>

                    {isPaused && (
                        <button
                            onClick={triggerStep}
                            className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 rounded flex items-center justify-center gap-2"
                        >
                            Bước Kế <span className="text-[10px]">▶|</span>
                        </button>
                    )}
                </div>

                <button onClick={reset} className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded flex items-center justify-center gap-2">
                    <RefreshCw size={16} /> Đặt Lại
                </button>
            </div>
        </div>
    );
};

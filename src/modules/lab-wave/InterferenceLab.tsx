import React, { useState } from 'react';
import { Rainbow, ChevronRight, ArrowDownRight, CircleDashed, Sliders, Columns, Layers, Box, Disc } from 'lucide-react';
import InterferenceLab3D from './interference/InterferenceLab3D';
import RefractionLab3D from './interference/RefractionLab3D';
import ThinFilm from './interference/ThinFilm';
import NewtonsRings from './interference/NewtonsRings';
import MichelsonInterferometer from './interference/MichelsonInterferometer';
import FresnelMirror from './interference/FresnelMirror';
import AirWedge from './interference/AirWedge';

type LabMode = '3D_Sim' | 'Refraction' | 'ThinFilm' | 'Newton' | 'Michelson' | 'Fresnel' | 'Wedge';

const InterferenceLab: React.FC = () => {
    const [mode, setMode] = useState<LabMode>('Refraction');

    const NavButton = ({ id, icon: Icon, label, desc }: { id: LabMode, icon: React.ComponentType<any>, label: string, desc?: string }) => (
        <button
            onClick={() => setMode(id)}
            className={`px-4 py-2.5 rounded-xl text-left flex items-center gap-2.5 transition-all group border whitespace-nowrap ${mode === id
                ? 'bg-gradient-to-r from-teal-600/30 to-emerald-600/30 backdrop-blur-md text-white shadow-[0_0_15px_rgba(20,184,166,0.3)] border-teal-500/60 font-bold'
                : 'bg-white/5 text-slate-400 hover:text-white border-white/5 hover:border-white/20'
                }`}
        >
            <div className={`p-1.5 rounded-lg ${mode === id ? 'bg-teal-500/20 text-teal-300' : 'bg-black/30 text-slate-400'}`}>
                <Icon size={16} />
            </div>
            <div>
                <span className="text-xs block">{label}</span>
                {desc && <span className="text-[9px] opacity-70 font-medium tracking-wide">{desc}</span>}
            </div>
        </button>
    );

    return (
        <div className="flex flex-col h-full w-full bg-[#050508] font-sans overflow-hidden">
            {/* TOP NAVBAR (TABS) */}
            <div className="flex items-center gap-2 p-3 bg-[#0a0f18] border-b border-white/10 shrink-0 overflow-x-auto custom-scroll shadow-lg z-20">
                <div className="flex items-center gap-2 pr-5 border-r border-white/10 mr-1 shrink-0">
                    <Rainbow className="text-teal-400" size={22} />
                    <span className="font-display font-black text-white uppercase tracking-widest text-xs">Quang Học 3D</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll">
                    <NavButton id="Refraction" icon={ArrowDownRight} label="Khúc Xạ & Phản Xạ" desc="Snell & TIR" />
                    <NavButton id="3D_Sim" icon={Box} label="Khe Young 3D" desc="Giao thoa 2 khe" />
                    <NavButton id="Michelson" icon={Sliders} label="Giao thoa Michelson" desc="Đo bước sóng" />
                    <NavButton id="Newton" icon={CircleDashed} label="Vân tròn Newton" desc="Thấu kính phẳng lồi" />
                    <NavButton id="Fresnel" icon={Columns} label="Gương Fresnel" desc="Hai gương nghiêng" />
                    <NavButton id="Wedge" icon={Layers} label="Nêm không khí" desc="Màng không khí mỏng" />
                    <NavButton id="ThinFilm" icon={Disc} label="Màng Mỏng" desc="Giao thoa bản mỏng" />
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 relative overflow-hidden bg-[#050508] flex flex-col h-full">
                {mode === 'Refraction' && <RefractionLab3D />}
                {mode === '3D_Sim' && <div className="flex-1 relative h-full w-full"><InterferenceLab3D /></div>}
                {mode === 'ThinFilm' && <ThinFilm />}
                {mode === 'Newton' && <NewtonsRings />}
                {mode === 'Michelson' && <MichelsonInterferometer />}
                {mode === 'Fresnel' && <FresnelMirror />}
                {mode === 'Wedge' && <AirWedge />}
            </div>
        </div>
    );
};

export default InterferenceLab;

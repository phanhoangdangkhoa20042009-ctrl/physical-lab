import React from 'react';
import { motion } from 'framer-motion';

interface Props {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    glowColor?: string;
}

const PhysicsSwitch: React.FC<Props> = ({ label, checked, onChange, glowColor = 'emerald' }) => {
    const colors: any = {
        emerald: 'bg-emerald-400',
        cyan: 'bg-cyan-400',
        orange: 'bg-orange-400',
        purple: 'bg-purple-400'
    };
    
    const bgClass = colors[glowColor] || 'bg-emerald-400';
    const MotionDiv = motion.div as any;

    return (
        <div className="flex justify-between items-center py-2 cursor-pointer group" onClick={() => onChange(!checked)}>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-slate-200 transition-colors flex-1">{label}</span>
            <div className={`w-9 h-5 rounded-full p-1 transition-colors relative flex items-center shadow-inner ${checked ? 'bg-slate-700/50 border border-slate-600' : 'bg-slate-900 border border-slate-800'}`}>
                <MotionDiv 
                    className={`w-3.5 h-3.5 rounded-full ${checked ? `${bgClass} shadow-[0_0_8px_currentColor]` : 'bg-slate-600'}`}
                    animate={{ x: checked ? 16 : 0 }}
                    transition={{ type: "spring", stiffness: 600, damping: 30 }}
                />
            </div>
        </div>
    );
};

export default PhysicsSwitch;

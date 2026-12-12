import React from 'react';
import { Flame, Zap, CheckCircle2, Circle } from 'lucide-react';
import { UserProfile } from '@/src/domain/types';

interface GamificationHUDProps {
    profile: UserProfile;
}

const GamificationHUD: React.FC<GamificationHUDProps> = ({ profile }) => {
    const progressPercent = (profile.xp / profile.nextLevelXp) * 100;

    return (
        <div className="absolute top-6 right-6 flex items-start gap-3 animate-[fadeIn_0.5s] z-50 pointer-events-none">
            {/* Quest List (Mini user info) */}
            <div className="flex flex-col gap-2 pointer-events-auto">
                <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 p-2 pr-4 rounded-xl flex items-center gap-3 shadow-xl">
                    {/* Level Circle */}
                    <div className="relative w-10 h-10 flex items-center justify-center">
                        <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500 to-amber-600 rounded-full animate-[spin_10s_linear_infinite] opacity-50 blur-sm"></div>
                        <div className="absolute inset-0 bg-[#0f172a] rounded-full m-[1px]"></div>
                        <div className="absolute inset-0 border-2 border-yellow-500/50 rounded-full"></div>
                        <span className="relative z-10 font-black text-yellow-400 text-sm">{profile.level}</span>
                    </div>

                    {/* XP Bar */}
                    <div className="flex flex-col gap-1 w-32">
                        <div className="flex justify-between items-end">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Học Giả</span>
                            <span className="text-[9px] font-mono text-yellow-500">{Math.floor(profile.xp)} / {profile.nextLevelXp} XP</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 shadow-[0_0_10px_rgba(234,179,8,0.5)] transition-all duration-700 ease-out w-[var(--prog)]"
                                style={{ '--prog': `${Math.min(100, progressPercent)}%` } as React.CSSProperties}
                            ></div>
                        </div>
                    </div>
                </div>

                {/* Quests (Only show if exist) */}
                {profile.quests && profile.quests.length > 0 && (
                    <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 p-3 rounded-xl shadow-lg space-y-2">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <Zap size={12} className="text-yellow-500" /> Nhiệm Vụ Ngày
                        </h4>
                        {profile.quests.map(quest => (
                            <div key={quest.id} className="flex items-center gap-2 group">
                                {quest.completed ?
                                    <CheckCircle2 size={14} className="text-emerald-500" /> :
                                    <Circle size={14} className="text-slate-600" />
                                }
                                <div className="flex-1">
                                    <div className="text-[10px] text-slate-300 group-hover:text-white transition-colors">{quest.desc}</div>
                                    <div className="h-1 w-full bg-white/5 rounded-full mt-1 overflow-hidden">
                                        <div
                                            className={`h-full ${quest.completed ? 'bg-emerald-500' : 'bg-blue-500'} transition-all`}
                                            style={{ width: `${(quest.progress / quest.target) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Streak Badge (Right aligned) */}
            <div className="bg-orange-900/40 backdrop-blur-md border border-orange-500/30 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-lg h-fit pointer-events-auto">
                <Flame className="text-orange-500 fill-orange-500 animate-pulse" size={16} />
                <span className="text-orange-200 font-bold text-sm">{profile.streak} <span className="text-[10px] opacity-70 uppercase">Ngày</span></span>
            </div>
        </div>
    );
};

export default GamificationHUD;

import React, { useState, useEffect } from 'react';
import { Trophy, Flame, Star } from 'lucide-react';
import { useSecondBrainStore } from '@/src/modules/second-brain/store/useSecondBrainStore';

const GamificationHUD: React.FC = () => {
    const userProfile = useSecondBrainStore(state => state.userProfile);
    const addXP = useSecondBrainStore(state => state.addXP);
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [prevLevel, setPrevLevel] = useState(userProfile?.level || 1);

    // Watch for level up
    useEffect(() => {
        if (userProfile && userProfile.level > prevLevel) {
            setShowLevelUp(true);
            setPrevLevel(userProfile.level);
            setTimeout(() => setShowLevelUp(false), 3000);
        }
    }, [userProfile?.level, prevLevel]);

    if (!userProfile) return null;
    const { xp, level, dayStreak, xpToNextLevel } = userProfile;
    const progress = (xp / xpToNextLevel) * 100;

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col items-end pointer-events-none">
            {/* HUD Container */}
            <div className="bg-white/95 backdrop-blur-md border-2 border-[#263D5B] p-2.5 px-4 rounded-2xl shadow-[0_4px_0_#263D5B] flex items-center gap-4 animate-[slideInRight_0.5s] pointer-events-auto text-[#263D5B]">

                {/* Streak */}
                <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-[#C83000] font-black text-xl">
                        <Flame fill="currentColor" size={22} className="animate-pulse" />
                        <span>{dayStreak}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Ngày</span>
                </div>

                <div className="w-[2px] h-8 bg-[#263D5B]/20"></div>

                {/* Level & XP */}
                <div className="flex flex-col w-32">
                    <div className="flex justify-between items-end mb-1">
                        <span className="text-xs font-black text-[#263D5B]">Level {level}</span>
                        <span className="text-[10px] font-bold text-slate-500 font-mono">{Math.floor(xp)} / {xpToNextLevel} XP</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 border border-[#263D5B]/40 rounded-full overflow-hidden relative">
                        <div
                            className="h-full bg-gradient-to-r from-[#DC2626] via-[#C83000] to-[#F59E0B] transition-all duration-1000 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Rank Icon */}
                <div className="w-9 h-9 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_2px_0_#263D5B] text-[#B45309] cursor-pointer">
                    <Trophy size={18} />
                </div>
            </div>

            {/* Level Up Notification */}
            {showLevelUp && (
                <div className="mt-4 mr-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-4 rounded-2xl shadow-[0_0_30px_rgba(234,179,8,0.6)] animate-[bounceIn_0.5s] flex items-center gap-3">
                    <Star size={32} fill="white" className="animate-spin-slow" />
                    <div>
                        <div className="font-black text-xl uppercase italic">Level Up!</div>
                        <div className="text-sm font-medium opacity-90">Bạn đạt cấp độ {level}!</div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GamificationHUD;

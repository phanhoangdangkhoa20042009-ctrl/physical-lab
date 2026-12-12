
import React, { useState, useEffect } from 'react';
import SecondBrainSidebar from '@/src/components/SecondBrain_Sidebar';
import SecondBrainDashboard from '@/src/components/SecondBrain_Dashboard';
// import SecondBrainGraph from '@/src/components/SecondBrain_Graph'; // Deprecated
import SecondBrainEditor from '@/src/components/SecondBrain_Editor';
import LearnModeView from '@/src/components/second_brain/LearnModeView';
import TestModeView from '@/src/components/second_brain/TestModeView';
import MatchModeView from '@/src/components/second_brain/MatchModeView';
import SecondBrainEvaluation from '@/src/components/SecondBrain_Evaluation';
import SecondBrainGoals from '@/src/components/SecondBrain_Goals';
import SecondBrainTutor from '@/src/components/SecondBrain_Tutor';
import SecondBrainRoadmap from '@/src/components/SecondBrain_Roadmap';
import GamificationHUD from '@/src/components/GamificationHUD';
import { SEED_NOTES, SEED_FLASHCARDS } from '@/src/components/second_brain/initialData';
import { Note, Flashcard, KnowledgeGraphData, GoalPlan, UserProfile, Quest } from '@/src/domain/types';

type ViewState = 'dashboard' | 'graph' | 'write' | 'learn' | 'test' | 'match' | 'evaluation' | 'goals' | 'tutor' | 'roadmap';

const SecondBrainView: React.FC = () => {
    const [currentView, setCurrentView] = useState<ViewState>('dashboard');

    // --- GLOBAL STATE ---
    // Notes
    const [notes, setNotes] = useState<Note[]>(() => {
        const saved = localStorage.getItem('sb_notes');
        return saved ? JSON.parse(saved) : SEED_NOTES;
    });

    // Flashcards
    const [flashcards, setFlashcards] = useState<Flashcard[]>(() => {
        const saved = localStorage.getItem('sb_flashcards');
        return saved ? JSON.parse(saved) : SEED_FLASHCARDS;
    });

    // Graph Data
    const [graphData, setGraphData] = useState<KnowledgeGraphData>(() => {
        const saved = localStorage.getItem('sb_graph');
        return saved ? JSON.parse(saved) : {
            nodes: [
                { id: '1', label: 'Vật Lý', type: 'Concept', summary: 'Khoa học tự nhiên', val: 30 },
                { id: '2', label: 'Cơ học', type: 'Concept', summary: 'Chuyển động', val: 20 },
                { id: '3', label: 'Newton', type: 'Person', summary: 'Nhà bác học', val: 25 },
                { id: '4', label: 'F=ma', type: 'Formula', summary: 'Định luật II', val: 15 }
            ],
            edges: [
                { source: '1', target: '2', relationship: 'bao gồm' },
                { source: '2', target: '3', relationship: 'nghiên cứu bởi' },
                { source: '3', target: '4', relationship: 'phát minh' }
            ]
        };
    });

    // Goals
    const [goals, setGoals] = useState<GoalPlan[]>(() => {
        const saved = localStorage.getItem('sb_goals');
        return saved ? JSON.parse(saved) : [];
    });

    // Persistence Effects
    // Persistence Effects (Debounced)
    useEffect(() => {
        const handler = setTimeout(() => localStorage.setItem('sb_notes', JSON.stringify(notes)), 1000);
        return () => clearTimeout(handler);
    }, [notes]);

    useEffect(() => {
        const handler = setTimeout(() => localStorage.setItem('sb_flashcards', JSON.stringify(flashcards)), 1000);
        return () => clearTimeout(handler);
    }, [flashcards]);

    useEffect(() => {
        const handler = setTimeout(() => localStorage.setItem('sb_graph', JSON.stringify(graphData)), 1000);
        return () => clearTimeout(handler);
    }, [graphData]);

    useEffect(() => {
        const handler = setTimeout(() => localStorage.setItem('sb_goals', JSON.stringify(goals)), 1000);
        return () => clearTimeout(handler);
    }, [goals]);

    // Handlers
    const handleSaveNote = (newNote: Note) => {
        setNotes(prev => [newNote, ...prev]);
        // Auto add node to graph
        setGraphData(prev => ({
            ...prev,
            nodes: [...prev.nodes, { id: newNote.id, label: newNote.title, type: 'Concept', summary: newNote.content.substring(0, 50), val: 20 }]
        }));
    };

    const handleDeleteNote = (id: string) => {
        setNotes(prev => prev.filter(n => n.id !== id));
        // Remove associated cards
        setFlashcards(prev => prev.filter(f => f.noteId !== id));
    };

    const handleUpdateFlashcard = (updatedCard: Flashcard) => {
        setFlashcards(prev => prev.map(c => c.id === updatedCard.id ? updatedCard : c));
    };

    // User Profile (Gamification)
    const [userProfile, setUserProfile] = useState<UserProfile>(() => {
        const saved = localStorage.getItem('sb_profile');
        let profile = saved ? JSON.parse(saved) : {
            xp: 0, level: 1, streak: 1, nextLevelXp: 1000, lastActive: Date.now(), quests: []
        };

        // Check for new day to reset streak/quests
        const lastDate = new Date(profile.lastActive).toDateString();
        const today = new Date().toDateString();

        if (lastDate !== today) {
            // Generate new quests
            const newQuests: Quest[] = [
                { id: 'q1', desc: 'Học 10 thẻ', target: 10, progress: 0, completed: false, xpReward: 50, type: 'review' },
                { id: 'q2', desc: 'Kiếm 100 XP', target: 100, progress: 0, completed: false, xpReward: 30, type: 'gain_xp' }
            ];
            profile.quests = newQuests;

            // Streak logic
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastDate === yesterday.toDateString()) {
                profile.streak += 1;
            } else {
                profile.streak = 1;
            }
        }

        if (!profile.quests) profile.quests = []; // Safe guard for legacy data

        return { ...profile, lastActive: Date.now() };
    });

    const addXP = (amount: number) => {
        setUserProfile(prev => {
            let newXP = prev.xp + amount;
            let newLevel = prev.level;
            let newNext = prev.nextLevelXp;

            // Update Quests
            const updatedQuests = prev.quests.map(q => {
                if (q.completed) return q;
                if (q.type === 'gain_xp') {
                    const newProg = q.progress + amount;
                    if (newProg >= q.target) {
                        return { ...q, progress: q.target, completed: true };
                        // Note: Bonus XP for quest completion should ideally also be handled
                    }
                    return { ...q, progress: newProg };
                }
                return q;
            });

            if (newXP >= newNext) {
                newXP -= newNext;
                newLevel += 1;
                newNext = Math.floor(newNext * 1.2);
            }
            return { ...prev, xp: newXP, level: newLevel, nextLevelXp: newNext, lastActive: Date.now(), quests: updatedQuests };
        });
    };

    return (
        <div className="flex h-full w-full bg-[#050508] text-slate-200 font-sans overflow-hidden">
            {/* Sidebar */}
            <SecondBrainSidebar view={currentView} setView={setCurrentView} />

            {/* Main Content Area */}
            <div className="flex-1 relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
                <div className="absolute inset-0 bg-[#05080f]/95"></div>
                <div className="relative z-10 h-full w-full">

                    {/* HUD Overlay */}
                    {userProfile && <GamificationHUD profile={userProfile} />}

                    {currentView === 'dashboard' && (
                        <SecondBrainDashboard
                            notes={notes}
                            flashcards={flashcards}
                            onNavigate={(view) => setCurrentView(view as ViewState)}
                        />
                    )}
                    {/* Graph view deprecated/moved to Evaluation */}

                    {currentView === 'write' && (
                        <SecondBrainEditor
                            notes={notes}
                            onSaveNote={handleSaveNote}
                            onDeleteNote={handleDeleteNote}
                            setFlashcards={setFlashcards}
                        />
                    )}

                    {currentView === 'learn' && (
                        <LearnModeView
                            flashcards={flashcards}
                            notes={notes} // PASS NOTES
                            updateFlashcard={handleUpdateFlashcard}
                            onAddXP={addXP}
                        />
                    )}

                    {currentView === 'test' && <TestModeView flashcards={flashcards} />}
                    {currentView === 'match' && <MatchModeView flashcards={flashcards} />}

                    {currentView === 'goals' && (
                        <SecondBrainGoals plans={goals} setPlans={setGoals} />
                    )}

                    {currentView === 'roadmap' && <SecondBrainRoadmap />}

                    {currentView === 'tutor' && <SecondBrainTutor notes={notes} />}

                    {currentView === 'evaluation' && (
                        <SecondBrainEvaluation
                            notes={notes}
                            flashcards={flashcards}
                            graphData={graphData} // PASS GRAPH DATA
                        />
                    )}

                </div>
            </div>
        </div>
    );
};

export default SecondBrainView;

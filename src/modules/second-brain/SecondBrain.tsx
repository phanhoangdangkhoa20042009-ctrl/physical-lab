import React, { useEffect, useState, Suspense, lazy } from 'react';
import Sidebar from '@/src/components/SecondBrain_Sidebar';
import GamificationHUD from '@/src/components/second_brain/GamificationHUD';
import { useSecondBrainStore } from './store/useSecondBrainStore';
import { Note, Flashcard, KnowledgeGraphData } from '@/src/domain/types';

// Code-split all inner views to reduce bundle size and prevent page-switch lag
const Dashboard = lazy(() => import('@/src/components/SecondBrain_Dashboard'));
const Editor = lazy(() => import('@/src/components/SecondBrain_Editor'));
const LearnModeView = lazy(() => import('@/src/components/second_brain/LearnModeView'));
const TestModeView = lazy(() => import('@/src/components/second_brain/TestModeView'));
const MatchModeView = lazy(() => import('@/src/components/second_brain/MatchModeView'));
const Evaluation = lazy(() => import('@/src/components/SecondBrain_Evaluation'));
const Goals = lazy(() => import('@/src/components/SecondBrain_Goals'));
const Tutor = lazy(() => import('@/src/components/SecondBrain_Tutor'));
const Roadmap = lazy(() => import('@/src/components/SecondBrain_Roadmap'));
const SecondBrainGraph = lazy(() => import('@/src/components/SecondBrain_Graph'));
const SecondBrainFlashcards = lazy(() => import('@/src/components/SecondBrain_Flashcards'));
const SecondBrainReview = lazy(() => import('@/src/components/SecondBrain_Review'));

interface SecondBrainProps {
    onOpenLab?: (mode: string) => void;
    onNavigate?: (page: string) => void;
}

const ViewLoading: React.FC = () => (
    <div className="flex h-64 w-full items-center justify-center text-[#263D5B]">
        <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-transparent border-t-[#C83000] animate-spin"></div>
            <span className="text-xs font-bold text-[#4B6382]">Đang tải dữ liệu...</span>
        </div>
    </div>
);

const INITIAL_GRAPH: KnowledgeGraphData = {
    nodes: [
        { id: '1', label: 'Cơ Học', type: 'Concept', summary: 'Nghiên cứu chuyển động và tương tác lực.', val: 24 },
        { id: '2', label: 'Định luật Newton', type: 'Formula', summary: 'F = m·a, nền tảng cơ học cổ điển.', val: 20 },
        { id: '3', label: 'Động lượng', type: 'Concept', summary: 'p = m·v, bảo toàn trong hệ kín.', val: 18 },
        { id: '4', label: 'Nhiệt Động', type: 'Concept', summary: 'Năng lượng nhiệt và thuyết động học.', val: 22 },
        { id: '5', label: 'Khí Lý Tưởng', type: 'Formula', summary: 'p·V = n·R·T', val: 18 },
        { id: '6', label: 'Điện Từ Học', type: 'Concept', summary: 'Tương tác giữa điện tích và từ trường.', val: 24 },
        { id: '7', label: 'Cảm ứng Faraday', type: 'Formula', summary: 'e = -dΦ/dt', val: 20 },
    ],
    edges: [
        { source: '1', target: '2', relationship: 'Bao gồm' },
        { source: '1', target: '3', relationship: 'Liên hệ' },
        { source: '4', target: '5', relationship: 'Mô tả' },
        { source: '6', target: '7', relationship: 'Quy luật' },
        { source: '1', target: '6', relationship: 'Năng lượng' },
    ]
};

const SecondBrain: React.FC<SecondBrainProps> = ({ onOpenLab, onNavigate }) => {
    const currentView = useSecondBrainStore(state => state.currentView);
    const setCurrentView = useSecondBrainStore(state => state.setCurrentView);
    const userProfile = useSecondBrainStore(state => state.userProfile);
    const notes = useSecondBrainStore(state => state.notes);
    const flashcards = useSecondBrainStore(state => state.flashcards);
    const addXP = useSecondBrainStore(state => state.addXP);
    const updateFlashcard = useSecondBrainStore(state => state.updateFlashcard);
    const initializeProfile = useSecondBrainStore(state => state.initializeProfile);

    const [graphData, setGraphData] = useState<KnowledgeGraphData>(INITIAL_GRAPH);

    useEffect(() => {
        initializeProfile();
    }, [initializeProfile]);

    return (
        <div 
            className="flex h-full w-full font-sans overflow-hidden bg-[#FAF7F0] text-[#263D5B]"
            style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
        >
            {/* Sidebar */}
            <Sidebar 
                view={currentView as any} 
                setView={setCurrentView} 
                onBackToHome={() => onNavigate ? onNavigate('home') : undefined} 
            />

            {/* Main Content Area */}
            <div className="flex-1 relative overflow-hidden bg-[#FAF7F0]">
                {/* Subtle Dot Grid */}
                <div 
                    className="absolute inset-0 opacity-15 pointer-events-none"
                    style={{
                        backgroundImage: 'radial-gradient(#263D5B 1px, transparent 1px)',
                        backgroundSize: '36px 36px'
                    }}
                />
                <div className="relative z-10 h-full w-full overflow-y-auto custom-scroll pb-8">

                    {/* HUD Overlay */}
                    {userProfile && <GamificationHUD />}

                    <Suspense fallback={<ViewLoading />}>
                        {currentView === 'dashboard' && (
                            <Dashboard notes={notes} flashcards={flashcards} onNavigate={setCurrentView} />
                        )}

                        {currentView === 'write' && (
                            <Editor 
                                notes={notes} 
                                onSaveNote={(n: Note) => useSecondBrainStore.getState().addNote(n)} 
                                onDeleteNote={(id: string) => useSecondBrainStore.getState().deleteNote(id)} 
                                setFlashcards={(cards: any) => {
                                    if (typeof cards === 'function') {
                                        useSecondBrainStore.setState(state => ({ flashcards: cards(state.flashcards) }));
                                    } else {
                                        useSecondBrainStore.setState({ flashcards: cards });
                                    }
                                }} 
                            />
                        )}

                        {currentView === 'learn' && (
                            <LearnModeView 
                                flashcards={flashcards} 
                                notes={notes} 
                                updateFlashcard={(card: Flashcard) => updateFlashcard(card.id, card)} 
                                onAddXP={addXP} 
                            />
                        )}

                        {currentView === 'test' && (
                            <TestModeView flashcards={flashcards} />
                        )}
                        
                        {currentView === 'match' && (
                            <MatchModeView flashcards={flashcards} />
                        )}

                        {currentView === 'goals' && (
                            <Goals />
                        )}

                        {currentView === 'roadmap' && (
                            <Roadmap />
                        )}

                        {currentView === 'tutor' && (
                            <Tutor />
                        )}

                        {currentView === 'evaluation' && (
                            <Evaluation onOpenLab={onOpenLab} />
                        )}

                        {currentView === 'graph' && (
                            <SecondBrainGraph data={graphData} setData={setGraphData} />
                        )}

                        {currentView === 'flashcards' && (
                            <SecondBrainFlashcards 
                                cards={flashcards} 
                                setCards={(cards) => useSecondBrainStore.setState({ flashcards: cards })} 
                            />
                        )}

                        {currentView === 'review' && (
                            <SecondBrainReview 
                                flashcards={flashcards} 
                                onRate={(id, quality) => updateFlashcard(id, { streak: quality >= 3 ? 1 : 0 })} 
                            />
                        )}
                    </Suspense>

                </div>
            </div>
        </div>
    );
};

export default SecondBrain;

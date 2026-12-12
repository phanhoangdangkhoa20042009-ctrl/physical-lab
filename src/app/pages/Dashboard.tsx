import React, { useState, useEffect, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ParticlesBackground from '@/src/components/ui/vfx-physics/ParticlesBackground';
import CommandPalette from '@/src/components/ui/core/CommandPalette';
import LiquidCursor from '@/src/components/ui/vfx-physics/LiquidCursor';
import ErrorBoundary from '@/src/components/ui/core/ErrorBoundary';

// Code-split all main views for zero page-switch lag
const HistoryView = React.lazy(() => import('./HistoryView'));
const HomeView = React.lazy(() => import('./HomeView'));
const SecondBrainView = React.lazy(() => import('@/src/modules/second-brain/SecondBrain'));
const SimulationsView = React.lazy(() => import('./SimulationsView'));
const FormulasView = React.lazy(() => import('./FormulasView'));
const AIChatView = React.lazy(() => import('./AIChatView'));
const KnowledgeGraph = React.lazy(() => import('@/src/modules/second-brain/components/KnowledgeGraph'));
const StressTestView = React.lazy(() => import('./StressTestView'));

import DockNav from '@/src/components/ui/motion/DockNav';

interface DashboardProps {
    onBack?: () => void;
}

const Dashboard: React.FC<DashboardProps> = () => {
    const [activePage, setActivePage] = useState('home');
    const [selectedLabMode, setSelectedLabMode] = useState<any>(undefined);
    const [isCommandOpen, setIsCommandOpen] = useState(false);
    const [cachedSimulations, setCachedSimulations] = useState(false);

    // Warm-up simulation cache when near or entered
    useEffect(() => {
        if (activePage === 'simulations') {
            setCachedSimulations(true);
        }
    }, [activePage]);

    // Shortcut Handler (Command Palette & Zen Mode)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === 'z' && e.altKey) {
                document.body.classList.toggle('zen-mode');
            }
            if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                setIsCommandOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const MotionDiv = motion.div as React.ComponentType<any>;

    return (
        <ErrorBoundary>
            <div className="text-[#263D5B] h-screen w-full bg-[#FAF7F0] relative overflow-hidden flex selection:bg-amber-300 selection:text-[#263D5B]">
                <LiquidCursor />

                <div role="main" className="flex-1 flex flex-col h-full w-full min-h-0 relative z-10">
                    {/* Background Stars - Interactive Particles (Only on light views) */}
                    {['home', 'history', 'ai_chat'].includes(activePage) && (
                        <Suspense fallback={null}>
                            <ParticlesBackground />
                        </Suspense>
                    )}

                    {/* Content Area with Snappy Non-blocking Transitions */}
                    <AnimatePresence>
                        {activePage === 'home' && (
                            <MotionDiv key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.15, ease: "easeOut" }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#C83000] animate-pulse font-mono tracking-widest text-sm font-bold">LOADING OBSERVATORY...</div>}>
                                    <HomeView 
                                        onNavigate={setActivePage} 
                                        onOpenLab={(mode: any) => {
                                            setSelectedLabMode(mode);
                                            setActivePage('simulations');
                                        }} 
                                    />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {activePage === 'history' && (
                            <MotionDiv key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.15, ease: "easeOut" }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#263D5B] font-bold animate-pulse">Loading History...</div>}>
                                    <HistoryView />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {activePage === 'second_brain' && (
                            <MotionDiv key="second_brain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.15, ease: "easeOut" }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#C83000] font-bold animate-pulse">Loading Second Brain...</div>}>
                                    <SecondBrainView 
                                        onNavigate={setActivePage}
                                        onOpenLab={(mode: any) => {
                                            setSelectedLabMode(mode);
                                            setActivePage('simulations');
                                        }} 
                                    />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {activePage === 'simulations' && (
                            <MotionDiv key="simulations" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.15, ease: "easeOut" }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#263D5B] font-bold animate-pulse">Loading Simulations...</div>}>
                                    <SimulationsView initialMode={selectedLabMode} onNavigate={setActivePage} />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {/* Hidden Cache for Simulations to preserve WebGL context within session */}
                        {activePage !== 'simulations' && cachedSimulations && (
                            <div className="hidden" aria-hidden="true">
                                <Suspense fallback={null}>
                                    <SimulationsView initialMode={selectedLabMode} onNavigate={setActivePage} />
                                </Suspense>
                            </div>
                        )}

                        {activePage === 'formulas' && (
                            <MotionDiv key="formulas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.15, ease: "easeOut" }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#263D5B] font-bold animate-pulse">Loading Formulas...</div>}>
                                    <FormulasView />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {activePage === 'ai_chat' && (
                            <MotionDiv key="ai_chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.15, ease: "easeOut" }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#C83000] font-bold animate-pulse">Loading AI Assistant...</div>}>
                                    <AIChatView />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {activePage === 'knowledge_graph' && (
                            <MotionDiv key="knowledge_graph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-[#263D5B] font-bold animate-pulse">Loading Universe...</div>}>
                                    <KnowledgeGraph 
                                        onBack={() => setActivePage('second_brain')} 
                                        onOpenLab={(mode: any) => {
                                            setSelectedLabMode(mode);
                                            setActivePage('simulations');
                                        }}
                                    />
                                </Suspense>
                            </MotionDiv>
                        )}

                        {activePage === 'stress_test' && (
                            <MotionDiv key="stress_test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="h-full">
                                <Suspense fallback={<div className="text-center py-20 text-red-500 animate-pulse font-mono tracking-widest">INITIALIZING STRESS TEST PROTOCOLS...</div>}>
                                    <StressTestView />
                                </Suspense>
                            </MotionDiv>
                        )}
                    </AnimatePresence>
                </div>

                <DockNav activePage={activePage} onNavigate={setActivePage} />

                <CommandPalette
                    isOpen={isCommandOpen}
                    onClose={() => setIsCommandOpen(false)}
                    onNavigate={(page) => { setActivePage(page); }}
                />
            </div>
        </ErrorBoundary>
    );
};

export default Dashboard;

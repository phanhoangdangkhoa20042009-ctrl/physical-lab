import React, { Suspense } from 'react';
import { ToastProvider } from '@/src/components/ui/core/Toast';
import ErrorBoundary from '@/src/components/ui/core/ErrorBoundary';
import { ThemeProvider } from './providers/context/ThemeContext';
import SelfHealingDebugger from '@/src/components/SelfHealingDebugger';

// Main App Component (Dashboard handles internal routing)
const Dashboard = React.lazy(() => import('./pages/Dashboard'));

const App = () => {
    return (
        <ErrorBoundary>
            <ThemeProvider>
                <ToastProvider>
                    <SelfHealingDebugger />
                    <Suspense fallback={
                        <div className="flex h-screen w-full items-center justify-center bg-[#080608] text-amber-400 font-mono tracking-widest text-sm">
                            INITIALIZING COSMIC SYSTEM...
                        </div>
                    }>
                        <Dashboard />
                    </Suspense>
                </ToastProvider>
            </ThemeProvider>
        </ErrorBoundary>
    );
};

export default App;

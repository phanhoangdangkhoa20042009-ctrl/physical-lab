
import React, { useEffect, useState } from 'react';
import { analyzeError } from '@/src/core/services/geminiService';
import { AlertTriangle, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MotionDiv = motion.div as any;

const SelfHealingDebugger: React.FC = () => {
    const [lastError, setLastError] = useState<{ message: string, stack: string } | null>(null);
    const [analysis, setAnalysis] = useState<any | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const errorHandler = (event: ErrorEvent) => {
            const msg = event.message || '';
            // Bỏ qua cảnh báo vô hại của trình duyệt đối với ResizeObserver
            if (
                msg.includes('ResizeObserver loop completed with undelivered notifications') ||
                msg.includes('ResizeObserver loop limit exceeded') ||
                msg.includes('ResizeObserver loop')
            ) {
                return;
            }

            console.error("Caught by Self-Healing:", event.error);
            setLastError({
                message: event.message,
                stack: event.error?.stack || 'No stack trace'
            });
            setIsOpen(true);
        };

        const rejectionHandler = (event: PromiseRejectionEvent) => {
            const reasonStr = String(event.reason || '');
            if (
                reasonStr.includes('ResizeObserver loop completed with undelivered notifications') ||
                reasonStr.includes('ResizeObserver loop limit exceeded') ||
                reasonStr.includes('ResizeObserver')
            ) {
                return;
            }

            console.error("Caught Promise Rejection:", event.reason);
            setLastError({
                message: `Unhandled Promise Rejection: ${reasonStr}`,
                stack: event.reason?.stack || 'Async Error'
            });
            setIsOpen(true);
        };

        window.addEventListener('error', errorHandler);
        window.addEventListener('unhandledrejection', rejectionHandler);

        return () => {
            window.removeEventListener('error', errorHandler);
            window.removeEventListener('unhandledrejection', rejectionHandler);
        };
    }, []);

    const runAnalysis = async () => {
        if (!lastError) return;
        setAnalyzing(true);
        try {
            const result = await analyzeError(`${lastError.message}\nStack: ${lastError.stack}`);
            setAnalysis(result);
        } catch (e) {
            console.error("Failed to analyze error", e);
            setAnalysis({ rootCause: "AI connection failed", fix: "Check network", severity: "Error" });
        } finally {
            setAnalyzing(false);
        }
    };

    if (!isOpen || !lastError) return null;

    return (
        <AnimatePresence>
            <MotionDiv
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-4 right-4 z-[9999] w-96 bg-[#0f172a] border border-red-500/30 rounded-2xl shadow-2xl overflow-hidden font-sans"
            >
                <div className="bg-red-500/10 p-4 border-b border-red-500/20 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-red-400 font-bold">
                        <AlertTriangle size={18} />
                        <span>System Alert Detected</span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
                </div>

                <div className="p-4 max-h-[60vh] overflow-y-auto">
                    <div className="text-xs font-mono text-slate-300 bg-black/30 p-3 rounded-lg mb-4 break-words">
                        {lastError.message}
                    </div>

                    {!analysis ? (
                        <button
                            onClick={runAnalysis}
                            disabled={analyzing}
                            className="w-full py-2 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg font-bold text-white flex items-center justify-center gap-2 hover:opacity-90 transition-all"
                        >
                            {analyzing ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div> : <Zap size={16} />}
                            {analyzing ? "AI Diagnosing..." : "Ask Gemini 2.0 to Fix"}
                        </button>
                    ) : (
                        <div className="space-y-4 animate-[fadeIn_0.5s]">
                            <div className="space-y-1">
                                <div className="text-xs uppercase font-bold text-slate-500">Root Cause</div>
                                <div className="text-sm text-slate-200">{analysis.rootCause}</div>
                            </div>

                            <div className="space-y-1">
                                <div className="text-xs uppercase font-bold text-emerald-500">Suggested Fix</div>
                                <div className="bg-black/50 p-3 rounded-lg border border-emerald-500/20">
                                    <code className="text-xs font-mono text-emerald-300 whitespace-pre-wrap block">
                                        {analysis.fix}
                                    </code>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </MotionDiv>
        </AnimatePresence>
    );
};

export default SelfHealingDebugger;

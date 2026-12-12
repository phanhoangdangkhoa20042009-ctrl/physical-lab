import React, { createContext, useContext, useState, useCallback } from 'react';

type ToastType = 'info' | 'success' | 'warning' | 'error';

interface ToastItem { id: number; msg: string; type: ToastType; }

const ToastContext = createContext<{ 
    showToast: (msg: string, type?: ToastType, duration?: number) => void 
}>({ showToast: (msg) => console.log(msg) });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    
    const showToast = useCallback((msg: string, type: ToastType = 'info', duration = 3000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, msg, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
    }, []);

    const colorMap: Record<ToastType, string> = {
        info:    'bg-slate-800/90 border-slate-600 text-white',
        success: 'bg-emerald-900/90 border-emerald-500 text-emerald-100',
        warning: 'bg-amber-900/90 border-amber-500 text-amber-100',
        error:   'bg-red-900/90 border-red-500 text-red-100',
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-28 right-4 z-[99999] flex flex-col gap-2 pointer-events-none">
                {toasts.map(t => (
                    <div key={t.id}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-medium shadow-2xl backdrop-blur-md animate-in slide-in-from-right-2 ${colorMap[t.type]}`}>
                        {t.msg}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => useContext(ToastContext);

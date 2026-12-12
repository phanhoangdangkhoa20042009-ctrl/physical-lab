import React from 'react';

interface AIExplanationModalProps {
    isOpen: boolean;
    onClose: () => void;
    isLoading: boolean;
    explanation: string | null;
    error: string | null;
}

export const AIExplanationModal: React.FC<AIExplanationModalProps> = ({ isOpen, onClose, isLoading, explanation, error }) => {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-[100] flex items-center justify-center pointer-events-none">
            {/* Modal Container */}
            <div className="pointer-events-auto bg-black/90 backdrop-blur-xl border border-cyan-500/50 rounded-xl p-6 max-w-md w-full shadow-2xl transform transition-all animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                        🤖 AI Trợ Lý Vật Lý
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Content */}
                <div className="text-gray-200 leading-relaxed min-h-[100px]">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-4 space-y-3">
                            <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm text-cyan-400 animate-pulse">Đang phân tích dữ liệu mô phỏng...</span>
                        </div>
                    ) : error ? (
                        <div className="text-red-400 bg-red-900/20 p-3 rounded-lg border border-red-500/30">
                            ⚠️ {error}
                        </div>
                    ) : (
                        <div className="prose prose-invert prose-sm">
                            <p>{explanation}</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium transition-all"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
};

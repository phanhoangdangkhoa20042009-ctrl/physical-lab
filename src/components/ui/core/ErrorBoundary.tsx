import React, { Component, ReactNode, ErrorInfo } from 'react';
import { RefreshCw, AlertTriangle, Home } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("ErrorBoundary caught an unhandled error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    private handleReload = () => {
        window.location.reload();
    };

    private handleTryRecover = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
    };

    public render() {
        if (this.state.hasError) {
            return (
                <div className="flex h-screen w-full flex-col items-center justify-center bg-[#FAF7F0] text-[#263D5B] font-sans p-6 text-center select-none z-[99999]">
                    <div className="max-w-xl w-full bg-white border-[2.5px] border-[#263D5B] rounded-[28px] p-8 shadow-[0_12px_0_#263D5B,0_20px_40px_rgba(38,61,91,0.2)] relative overflow-hidden">
                        <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-[#263D5B] text-[#C83000] flex items-center justify-center mx-auto mb-6 shadow-[0_4px_0_#263D5B]">
                            <AlertTriangle size={32} />
                        </div>
                        
                        <h2 className="text-2xl font-black text-[#263D5B] font-display mb-2">
                            Hệ Thống Đã Tự Động Phục Hồi
                        </h2>
                        
                        <p className="text-slate-600 text-sm mb-6 leading-relaxed font-medium">
                            Đã xảy ra sự cố không mong muốn trong quá trình kết xuất giao diện. Bạn có thể thử khôi phục lại hoặc tải lại trang.
                        </p>

                        {this.state.error && (
                            <div className="p-4 bg-amber-50 border-2 border-[#263D5B]/20 rounded-2xl text-left font-mono text-xs text-[#C83000] mb-6 overflow-x-auto max-h-40 custom-scroll">
                                <p className="font-bold text-[#C83000] mb-1">{this.state.error.name}: {this.state.error.message}</p>
                                <pre className="text-slate-600 text-[10px] whitespace-pre-wrap">{this.state.error.stack}</pre>
                            </div>
                        )}

                        <div className="flex items-center justify-center gap-4">
                            <button
                                onClick={this.handleTryRecover}
                                className="px-6 py-3 rounded-xl bg-[#C83000] hover:bg-[#a82800] text-white font-black text-sm flex items-center gap-2 border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                            >
                                <RefreshCw size={16} /> Thử lại
                            </button>
                            <button
                                onClick={this.handleReload}
                                className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#263D5B] font-black text-sm flex items-center gap-2 border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                            >
                                <Home size={16} /> Tải lại trang
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}


import React, { useState, useEffect } from 'react';
import { Key, Save, ExternalLink, X, BrainCircuit } from 'lucide-react';

interface ApiKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (key: string, model: string, refinement: boolean) => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave }) => {
    const [key, setKey] = useState('');
    const [model, setModel] = useState('gemini-1.5-flash');
    const [refinement, setRefinement] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const storedKey = localStorage.getItem('GEMINI_API_KEY') || '';
            const storedModel = localStorage.getItem('GEMINI_MODEL') || 'gemini-1.5-flash';
            const storedRefinement = localStorage.getItem('GEMINI_REFINEMENT') === 'true';
            
            setKey(storedKey);
            setModel(storedModel);
            setRefinement(storedRefinement);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(key.trim(), model, refinement);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-md bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl p-6 animate-[scaleIn_0.3s]">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                    <X size={20} />
                </button>
                
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-cyan-500/20 rounded-xl text-cyan-400">
                        <Key size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Cấu hình AI System</h2>
                        <p className="text-xs text-slate-400">Thiết lập mô hình & kết nối Google Gemini</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Google Gemini API Key (Cách nhau bởi dấu phẩy nếu nhập nhiều key)</label>
                        <input 
                            type="password" 
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                            placeholder="AIzaSy... hoặc AQ.Ab8RN..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-cyan-500 outline-none transition-all font-mono text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Mô hình ưu tiên (Model Priority)</label>
                        <select
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-cyan-500 outline-none transition-all text-sm cursor-pointer"
                        >
                            <option value="gemini-2.5-flash" className="bg-[#0f172a]">⭐ Gemini 2.5 Flash — Tốt nhất hiện tại (Khuyến nghị)</option>
                            <option value="gemini-2.0-flash" className="bg-[#0f172a]">Gemini 2.0 Flash — Nhanh & Hiệu quả</option>
                            <option value="gemini-1.5-flash" className="bg-[#0f172a]">Gemini 1.5 Flash — Ổn định & Tiết kiệm</option>
                            <option value="gemini-1.5-pro" className="bg-[#0f172a]">Gemini 1.5 Pro — Phân tích chuyên sâu (Chậm hơn)</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl">
                        <div className="flex items-center gap-3">
                            <BrainCircuit size={20} className="text-purple-400" />
                            <div>
                                <div className="text-xs font-bold text-white">AI Coach (Autocontext)</div>
                                <div className="text-[10px] text-slate-400">Tự tối ưu & đánh giá lại câu trả lời</div>
                            </div>
                        </div>
                        <input 
                            type="checkbox"
                            checked={refinement}
                            onChange={(e) => setRefinement(e.target.checked)}
                            className="w-4 h-4 rounded border-white/10 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
                        />
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg flex gap-3 items-start">
                        <div className="mt-1 text-blue-400"><ExternalLink size={14}/></div>
                        <div className="text-xs text-blue-200 leading-relaxed">
                            Bật AI Coach sẽ chạy thêm thẩm định ( Coach -&gt; Agent ), tốn thêm token và dễ bị chặn 429 nếu spam liên tục.
                            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="block mt-1 text-cyan-400 hover:underline font-bold">
                                Lấy Key tại Google AI Studio &rarr;
                            </a>
                        </div>
                    </div>

                    <button 
                        onClick={handleSave}
                        className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-900/20 transition-all flex items-center justify-center gap-2"
                    >
                        <Save size={18} /> Lưu Cấu Hình
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyModal;

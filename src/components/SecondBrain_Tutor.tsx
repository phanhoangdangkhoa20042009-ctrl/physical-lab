import React, { useState, useRef, useEffect } from 'react';
import { generatePhysicsResponse } from '@/src/core/services/geminiService';
import { Send, Bot, User, Sparkles, RefreshCw, GraduationCap, Mic, Volume2 } from 'lucide-react';
import { ChatMessage, Note } from '@/src/domain/types';
import MathRenderer from './ui/core/MathRenderer';
import { useSecondBrainStore } from '@/src/modules/second-brain/store/useSecondBrainStore';

interface Props {
    notes?: Note[];
}

const SecondBrainTutor: React.FC<Props> = ({ notes: propNotes }) => {
    const storeNotes = useSecondBrainStore(state => state.notes);
    const notes = propNotes || storeNotes;

    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'init-1',
            role: 'ai',
            text: 'Chào bạn! Tôi là Gia sư Socratic Vật Lý. Tôi sẽ gợi mở và dẫn dắt bằng chính những ghi chú và công thức bạn đã học. Hôm nay bạn muốn tìm hiểu hoặc giải đáp hiện tượng vật lý nào?',
            timestamp: Date.now()
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setInput("");
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'user',
            text: userMsg,
            timestamp: Date.now()
        }]);
        setLoading(true);

        try {
            const context = notes.map(n => `[Bài: ${n.title}] - ${n.content}`).join('\n\n');

            const prompt = `
            VAI TRÒ: Bạn là một gia sư phương pháp Socratic dạy Vật Lý.
            
            NGUYÊN TẮC:
            1. KHÔNG BAO GIỜ đưa ra đáp án cuối cùng ngay lập tức.
            2. Hãy đặt câu hỏi gợi mở để học sinh tự suy nghĩ.
            3. Sử dụng thông tin từ "GHI CHÚ CỦA HỌC SINH" bên dưới để trích dẫn hoặc nhắc nhở họ về kiến thức họ đã có.
            4. Nếu học sinh hỏi ngoài ghi chú, hãy dùng kiến thức vật lý chuẩn nhưng vẫn giữ phong cách gợi mở.
            
            GHI CHÚ CỦA HỌC SINH:
            ${context}
            
            CÂU HỎI CỦA HỌC SINH: "${userMsg}"
            
            HÃY TRẢ LỜI NGẮN GỌN (Dưới 150 từ) bằng tiếng Việt.
            `;

            const reply = await generatePhysicsResponse(prompt);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'ai',
                text: reply,
                timestamp: Date.now()
            }]);
        } catch (e) {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'ai',
                text: "Xin lỗi, hiện tại kết nối AI đang gián đoạn. Bạn vui lòng thử lại sau giây lát.",
                timestamp: Date.now()
            }]);
        } finally {
            setLoading(false);
        }
    };

    const toggleMic = () => {
        setIsListening(!isListening);
        if (!isListening) {
            setTimeout(() => {
                setInput("Định luật 2 Newton liên hệ thế nào với động lượng?");
                setIsListening(false);
            }, 1500);
        }
    };

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="w-full min-h-full bg-[#FAF7F0] text-[#263D5B] p-4 sm:p-6 md:p-8 flex flex-col pb-24 animate-[fadeIn_0.3s]">
            <div className="max-w-4xl mx-auto w-full h-[75vh] flex flex-col bg-white border-[2.5px] border-[#263D5B] rounded-[28px] shadow-[0_6px_0_#263D5B] overflow-hidden">
                {/* Header */}
                <div className="p-4 sm:p-5 border-b-[2px] border-[#263D5B]/20 bg-amber-50/60 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center shadow-[0_2px_0_#263D5B]">
                            <GraduationCap className="text-[#C83000]" size={22} />
                        </div>
                        <div>
                            <h2 className="text-base font-black text-[#263D5B] leading-tight">Gia Sư Socratic AI</h2>
                            <p className="text-xs text-[#4B6382] font-semibold flex items-center gap-1">
                                <Sparkles size={11} className="text-[#C83000]" /> Dạy học tương tác dựa trên {notes.length} bài ghi chú
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setMessages([messages[0]])}
                        className="p-2 rounded-xl hover:bg-white border border-[#263D5B]/20 text-[#263D5B] transition-colors"
                        title="Làm mới cuộc trò chuyện"
                    >
                        <RefreshCw size={16} />
                    </button>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-4 bg-[#FAF7F0]/30">
                    {messages.map((m, i) => (
                        <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''} animate-[fadeIn_0.2s]`}>
                            <div className={`w-9 h-9 rounded-xl border-2 border-[#263D5B] flex items-center justify-center shrink-0 shadow-[0_2px_0_#263D5B] ${
                                m.role === 'ai' ? 'bg-amber-100 text-[#C83000]' : 'bg-[#C83000] text-white'
                            }`}>
                                {m.role === 'ai' ? <Bot size={18} /> : <User size={18} />}
                            </div>
                            <div className={`p-4 rounded-[20px] max-w-[85%] text-xs sm:text-sm leading-relaxed shadow-[0_2px_0_#263D5B] border-[2px] ${
                                m.role === 'ai'
                                    ? 'bg-white border-[#263D5B] text-[#263D5B] rounded-tl-sm'
                                    : 'bg-[#C83000] border-[#263D5B] text-white rounded-tr-sm shadow-[0_2px_0_#992400]'
                            }`}>
                                <MathRenderer content={m.text.replace(/\n/g, '<br/>')} />
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-3 animate-[fadeIn_0.2s]">
                            <div className="w-9 h-9 rounded-xl border-2 border-[#263D5B] bg-amber-100 flex items-center justify-center shrink-0">
                                <Sparkles size={16} className="text-[#C83000] animate-spin" />
                            </div>
                            <div className="flex items-center gap-1.5 p-3 bg-white rounded-2xl rounded-tl-sm border-2 border-[#263D5B]">
                                <div className="w-2 h-2 bg-[#C83000] rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-[#C83000] rounded-full animate-bounce delay-100"></div>
                                <div className="w-2 h-2 bg-[#C83000] rounded-full animate-bounce delay-200"></div>
                            </div>
                        </div>
                    )}
                    <div ref={endRef}></div>
                </div>

                {/* Input Area */}
                <div className="p-3 sm:p-4 bg-white border-t-[2px] border-[#263D5B]/20 shrink-0">
                    <div className="relative flex items-center bg-amber-50/60 border-[2px] border-[#263D5B] rounded-[20px] shadow-[0_2px_0_#263D5B]">
                        <button
                            onClick={toggleMic}
                            className={`p-2.5 ml-1 rounded-xl transition-all ${isListening ? 'text-[#C83000] bg-rose-100 animate-pulse' : 'text-[#4B6382] hover:text-[#263D5B]'}`}
                            title="Nhập liệu bằng giọng nói"
                        >
                            <Mic size={18} />
                        </button>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder={isListening ? "Đang lắng nghe câu hỏi..." : "Đặt câu hỏi về bài học, định luật, công thức..."}
                            className="w-full bg-transparent border-none py-3 px-2 text-xs sm:text-sm text-[#263D5B] font-bold outline-none placeholder-[#4B6382]/60"
                            disabled={loading}
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            className="btn-3d btn-3d-primary py-2 px-3.5 mr-1.5 text-xs flex items-center gap-1"
                            title="Gửi câu hỏi"
                        >
                            <Send size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SecondBrainTutor;

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { generatePhysicsResponse, generateAutocontextResponse } from '@/src/core/services/geminiService';
import { ChatMessage } from '@/src/domain/types';
import { Send, User, ImagePlus, Zap, BrainCircuit, Bot, Sparkles } from 'lucide-react';
import { useToast } from '@/src/components/ui/core/Toast';
import AudioVisualizer from '@/src/components/ui/vfx-physics/AudioVisualizer';
import ImageWithFallback from '@/src/components/ui/core/ImageWithFallback';

const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const MessageBubble = React.memo(({ message }: { message: ChatMessage, isLast: boolean }) => {
    const isAi = message.role === 'ai';
    const isUser = message.role === 'user';

    const bubbleClasses = useMemo(() => {
        if (isUser) {
            return 'bg-[#C83000] text-white border-2 border-[#263D5B] shadow-[0_4px_0_#992400] rounded-2xl rounded-tr-sm';
        }
        if (message.isError) {
            return 'bg-red-50 text-red-900 border-2 border-[#DC2626] rounded-2xl rounded-tl-sm shadow-[0_4px_0_#DC2626]';
        }
        return 'bg-white text-[#263D5B] border-[2.5px] border-[#263D5B] shadow-[0_4px_0_#263D5B] rounded-2xl rounded-tl-sm';
    }, [isUser, message.isError]);

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-[fadeIn_0.3s_ease-out]`}>
            <div className={`flex max-w-[96%] sm:max-w-[85%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border-2 border-[#263D5B] shadow-[0_2px_0_#263D5B] ${
                    isAi ? 'bg-amber-100 text-[#C83000]' : 'bg-[#263D5B] text-white'
                }`}>
                    {isAi ? <Bot size={22} /> : <User size={20} />}
                </div>

                {/* Message Body */}
                <div className="flex flex-col gap-1.5">
                    {message.image && (
                        <div className="rounded-xl overflow-hidden border-2 border-[#263D5B] max-w-sm shadow-md">
                            <ImageWithFallback fallbackSrc="/" src={message.image} alt="User Upload" className="w-full h-auto" />
                        </div>
                    )}

                    <div className={`p-4 sm:p-5 text-sm sm:text-base leading-relaxed ${bubbleClasses}`}>
                        <p className="whitespace-pre-line font-medium">{message.text}</p>
                    </div>

                    <span className="text-[10px] font-mono font-bold text-slate-500 px-1 self-start">
                        {isAi ? 'Nova AI' : 'Bạn'} • {formatTime(message.timestamp)}
                    </span>
                </div>
            </div>
        </div>
    );
});

const AIChatView: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'init-1',
            role: 'ai',
            text: 'Chào bạn! Tôi là Trợ Lý & Giám Khảo Khảo Sát AI của Physical Lab. Bạn cần giải thích lý thuyết vật lý, tính toán sai số, hay khảo sát thí nghiệm?',
            timestamp: Date.now()
        }
    ]);

    const [input, setInput] = useState('');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSocraticMode, setIsSocraticMode] = useState(false);
    const [isCoolingDown, setIsCoolingDown] = useState(false);

    const endRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const { showToast } = useToast();

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (textOverride?: string, skipCooldown = false) => {
        const finalInput = typeof textOverride === 'string' ? textOverride : input;

        if ((!finalInput.trim() && !selectedImage) || isLoading) return;

        if (isCoolingDown && !skipCooldown) {
            showToast("Vui lòng đợi 5 giây giữa các lần gửi!", "warning");
            return;
        }

        setIsCoolingDown(true);
        setTimeout(() => setIsCoolingDown(false), 5000);

        const userMsgText = finalInput;
        const userImg = selectedImage;
        const userMsgId = crypto.randomUUID();
        const timestamp = Date.now();

        if (!textOverride) setInput('');
        setSelectedImage(null);

        setMessages(prev => [...prev, {
            id: userMsgId,
            role: 'user',
            text: userMsgText,
            image: userImg || undefined,
            timestamp
        }]);

        setIsLoading(true);

        try {
            const isVision = !!userImg;
            let systemPrompt = "";
            if (isSocraticMode) {
                systemPrompt = `[MODE: SOCRATIC TUTOR]
                ROLE: Bạn là gia sư Socrates vật lý Việt Nam.
                RULE: KHÔNG giải hộ ngay. Hãy hỏi gợi mở để học sinh tự tìm lời giải.`;
            }

            const finalPrompt = isVision
                ? `[VISION ANALYSIS] Phân tích hình ảnh vật lý: ${userMsgText}`
                : userMsgText;

            const res = isVision
                ? await generateAutocontextResponse(finalPrompt, userImg!, systemPrompt)
                : await generatePhysicsResponse(finalPrompt, systemPrompt);

            setMessages(prev => [...prev, {
                id: crypto.randomUUID(),
                role: 'ai',
                text: res.text,
                timestamp: Date.now()
            }]);
        } catch (error: any) {
            setMessages(prev => [...prev, {
                id: crypto.randomUUID(),
                role: 'ai',
                text: "Không thể kết nối đến máy chủ AI. Vui lòng thử lại sau.",
                isError: true,
                timestamp: Date.now()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            showToast("Kích thước ảnh tối đa là 5MB!", "warning");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            setSelectedImage(event.target?.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div 
            className="flex flex-col h-full w-full bg-[#FAF7F0] text-[#263D5B] relative overflow-hidden"
            style={{ fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif" }}
        >
            {/* Background Dot Grid */}
            <div className="absolute inset-0 pointer-events-none opacity-15">
                <div 
                    className="absolute inset-0"
                    style={{
                        backgroundImage: 'radial-gradient(#263D5B 1px, transparent 1px)',
                        backgroundSize: '36px 36px'
                    }}
                />
            </div>

            {/* TOP BAR */}
            <div className="h-18 px-6 bg-white/95 border-b-[2.5px] border-[#263D5B] flex items-center justify-between shadow-sm relative z-20 shrink-0 py-3">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#C83000] border-2 border-[#263D5B] flex items-center justify-center text-white shadow-[0_3px_0_#992400]">
                        <Bot size={24} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-black text-[#263D5B] uppercase tracking-wide">
                                Trợ Lý Vật Lý AI
                            </h2>
                            <span className="badge-stamp text-[9px] py-0 px-2">PRO 2.0</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">
                                Powered by Gemini 2.0
                            </span>
                            {isLoading && (
                                <div className="h-3 w-8">
                                    <AudioVisualizer isActive={true} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsSocraticMode(!isSocraticMode)}
                        className={`btn-3d text-xs py-1.5 px-3 ${
                            isSocraticMode ? 'btn-3d-orange' : 'btn-3d-white'
                        }`}
                        title="Chế độ Socratic: AI hỏi gợi mở thay vì giải hộ ngay"
                    >
                        <BrainCircuit size={14} />
                        <span>Socratic</span>
                    </button>
                </div>
            </div>

            {/* MESSAGE LIST */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scroll z-10 scroll-smooth">
                {messages.map((m, i) => (
                    <MessageBubble key={m.id} message={m} isLast={i === messages.length - 1} />
                ))}

                {isLoading && (
                    <div className="flex items-center gap-3 ml-12 animate-[fadeIn_0.2s]">
                        <div className="p-3 bg-white rounded-xl border-2 border-[#263D5B] shadow-[0_3px_0_#263D5B] flex gap-1.5 items-center">
                            <div className="w-2 h-2 bg-[#C83000] rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-[#F59E0B] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-2 h-2 bg-[#263D5B] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                        <span className="text-xs font-mono font-bold text-[#263D5B]">
                            ĐANG SUY NGHĨ & TÍNH TOÁN...
                        </span>
                    </div>
                )}
                <div ref={endRef} className="h-4"></div>
            </div>

            {/* QUICK PROMPTS */}
            {messages.length <= 2 && !isLoading && (
                <div className="px-6 py-2 flex gap-2 overflow-x-auto no-scrollbar z-20">
                    {[
                        "Giải thích Định luật Newton",
                        "Công thức tính công cơ học",
                        "Hiện tượng cảm ứng Faraday",
                        "Bài tập thấu kính hội tụ"
                    ].map((prompt, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSend(prompt, true)}
                            className="btn-3d btn-3d-white text-xs py-1.5 px-3 whitespace-nowrap"
                        >
                            <Sparkles size={12} className="text-[#C83000]" />
                            <span>{prompt}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* INPUT AREA */}
            <div className="relative z-30 shrink-0 bg-white border-t-[2.5px] border-[#263D5B] p-3 sm:p-4 shadow-lg pb-24 sm:pb-28">
                {selectedImage && (
                    <div className="px-4 mb-3">
                        <div className="inline-flex items-center gap-3 bg-amber-50 p-2 rounded-xl border-2 border-[#263D5B] shadow-[0_2px_0_#263D5B]">
                            <img src={selectedImage} alt="Preview" className="h-12 w-12 object-cover rounded-lg border border-[#263D5B]" />
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-[#263D5B]">Đã đính kèm ảnh</span>
                                <button 
                                    onClick={() => setSelectedImage(null)} 
                                    className="text-[10px] text-[#C83000] font-bold hover:underline uppercase text-left"
                                >
                                    Gỡ bỏ
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="max-w-4xl mx-auto flex gap-2 sm:gap-3 items-end">
                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        className="hidden"
                        aria-label="Tải ảnh lên"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-3d btn-3d-white h-12 w-12 rounded-xl p-0 flex items-center justify-center shrink-0"
                        title="Tải ảnh lên"
                    >
                        <ImagePlus size={20} className="text-[#263D5B]" />
                    </button>

                    <div className="flex-1 min-h-[48px] bg-[#FAF7F0] rounded-xl border-2 border-[#263D5B] flex items-center px-3 shadow-inner">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Hỏi công thức, bài tập hoặc hiện tượng vật lý..."
                            className="w-full bg-transparent text-[#263D5B] placeholder:text-slate-400 font-bold outline-none resize-none min-h-[38px] max-h-[140px] py-2 text-sm"
                            rows={1}
                            disabled={isLoading}
                        />
                    </div>

                    <button
                        onClick={() => handleSend()}
                        disabled={isLoading || (!input.trim() && !selectedImage)}
                        className="btn-3d btn-3d-orange h-12 w-12 rounded-xl p-0 flex items-center justify-center shrink-0"
                        aria-label="Gửi tin nhắn"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AIChatView;

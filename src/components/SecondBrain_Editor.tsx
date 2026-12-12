import React, { useState, useEffect } from 'react';
import { Save, Trash2, FileUp, X, Download, Printer, Mic, Youtube, Network, Link, Eye, Edit3, Columns, BookOpen, Sparkles } from 'lucide-react';
import { Note, Flashcard } from '@/src/domain/types';
import { useToast } from './ui/core/Toast';
import { generateJSON } from '@/src/core/services/geminiService';
import PDFExportModal from './second_brain/PDFExportModal';
import DerivationTreeModal from './second_brain/DerivationTreeModal';
import ReactMarkdown from 'react-markdown';
// @ts-ignore
import remarkMath from 'remark-math';
// @ts-ignore
import rehypeKatex from 'rehype-katex';

interface EditorProps {
    notes: Note[];
    onSaveNote: (n: Note) => void;
    onDeleteNote: (id: string) => void;
    setFlashcards: React.Dispatch<React.SetStateAction<Flashcard[]>>;
}

const SecondBrainEditor: React.FC<EditorProps> = ({ notes, onSaveNote, onDeleteNote, setFlashcards }) => {
    const [title, setTitle] = useState(notes[0]?.title || '');
    const [content, setContent] = useState(notes[0]?.content || '');
    const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'split'>('split');
    const [showAIConfig, setShowAIConfig] = useState(false);
    const [showPDFModal, setShowPDFModal] = useState(false);
    const [showDerivationModal, setShowDerivationModal] = useState(false);

    useEffect(() => {
        if (!title && !content && notes.length > 0) {
            setTitle(notes[0].title);
            setContent(notes[0].content);
        }
    }, [notes]);

    const [aiConfig, setAiConfig] = useState({
        count: 5,
        types: { trueFalse: true, quiz: true, shortAnswer: false, essay: false }
    });
    const [isRecording, setIsRecording] = useState(false);
    const [attachments, setAttachments] = useState<{ id: string, type: 'audio' | 'youtube', url: string, name: string }[]>([]);

    const { showToast } = useToast();

    // Voice Recording
    const handleVoiceRecord = () => {
        if (isRecording) {
            setIsRecording(false);
            showToast("Đã lưu ghi âm!");
            setAttachments(prev => [...prev, { id: Date.now().toString(), type: 'audio', url: '#', name: 'Voice Note ' + new Date().toLocaleTimeString() }]);
        } else {
            setIsRecording(true);
            showToast("Đang ghi âm... (Giả lập)");
        }
    };

    // YouTube Link
    const handleYoutubeAdd = () => {
        const url = prompt("Nhập link YouTube:");
        if (url) {
            setAttachments(prev => [...prev, { id: Date.now().toString(), type: 'youtube', url, name: 'Video Bài Giảng' }]);
            showToast("Đã thêm video!");
        }
    };

    // Simulated File Import
    const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        showToast("Đang phân tích tài liệu...");
        setTimeout(() => {
            const mockContent = `[NỘI DUNG TỪ ${file.name}]\n\nĐây là nội dung được trích xuất giả lập.\nTrong thực tế, cần backend để parse PDF/Word.`;
            setContent(prev => prev + "\n\n" + mockContent);
            setTitle(file.name.split('.')[0]);
            showToast("Đã nhập nội dung!");
        }, 1000);
    };

    // Export Feature
    const handleExport = () => {
        if (!content) return;
        const element = document.createElement("a");
        const file = new Blob([`# ${title}\n\n${content}`], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${title || 'note'}.md`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        showToast("Đã tải xuống file Markdown");
    };

    const handleGenerateCards = async (noteId: string, noteContent: string) => {
        try {
            const selectedTypes = Object.entries(aiConfig.types)
                .filter(([_, v]) => v)
                .map(([k]) => k === 'trueFalse' ? 'Đúng/Sai' : k === 'quiz' ? 'Trắc nghiệm 4 đáp án' : k === 'shortAnswer' ? 'Trả lời ngắn' : 'Tự luận')
                .join(', ');

            if (!selectedTypes) {
                showToast("Vui lòng chọn ít nhất một loại câu hỏi.");
                return;
            }

            showToast(`Đang tạo ${aiConfig.count} câu hỏi (${selectedTypes})...`);

            const prompt = `
                [TASK: FLASHCARD GENERATION]
                CONTEXT: Physics/Science Education.
                INPUT TEXT: "${noteContent.substring(0, 5000)}..."

                OBJECTIVE: Create ${aiConfig.count} high-quality flashcards.
                
                STRICT JSON OUTPUT FORMAT (Array of Objects):
                [
                    {
                        "type": "Quiz" | "TrueFalse" | "Basic",
                        "question": "Clear, concise question?",
                        "options": ["A", "B", "C", "D"], // REQUIRED for Quiz (4 distinct options)
                        "correctIndex": 0, // 0-3 for Quiz
                        "correctValue": true, // Boolean for TrueFalse
                        "answer": "Detailed explanation of why this answer is correct."
                    }
                ]

                REQUIREMENTS:
                1. PRIORITY TYPES: ${selectedTypes}.
                2. LANGUAGE: Vietnamese (Academic/Scientific standard).
                3. MATH RENDERING: Use LaTeX wrapped in double dollar signs (e.g., $$E=mc^2$$).
                4. QUALITY CONTROL: 
                   - Distractors for Quiz must be plausible but incorrect.
                   - Explanations must be educational, not just "Correct".
            `;

            const cardsData = await generateJSON(prompt, () => []);

            if (!cardsData || !Array.isArray(cardsData)) {
                throw new Error("AI không trả về danh sách thẻ hợp lệ.");
            }

            const newCards: Flashcard[] = cardsData.map((c: any, i: number) => ({
                id: `ai_${Date.now()}_${i}`,
                noteId: noteId,
                type: c.type || 'Basic',
                question: c.question,
                answer: c.answer,
                options: c.options,
                correctIndex: c.correctIndex,
                correctValue: c.correctValue,
                nextReview: Date.now(),
                interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new'
            }));

            setFlashcards(prev => [...prev, ...newCards]);
            showToast(`Thành công! Đã thêm ${newCards.length} thẻ mới.`);
            setShowAIConfig(false);

        } catch (e: any) {
            console.error(e);
            showToast(e.message || 'Lỗi tạo câu hỏi.');
        }
    };

    // --- AUTO-LINK SYSTEM ---
    const handleAutoLink = () => {
        let newContent = content;
        let count = 0;

        const sortedNotes = [...notes].sort((a, b) => b.title.length - a.title.length);

        sortedNotes.forEach(note => {
            if (note.title.length < 3) return;

            const regex = new RegExp(`(?<!\\[)${escapeRegExp(note.title)}(?!\\])`, 'gi');

            if (regex.test(newContent)) {
                newContent = newContent.replace(regex, (match) => {
                    count++;
                    return `[${match}](#note/${note.id})`;
                });
            }
        });

        if (count > 0) {
            setContent(newContent);
            showToast(`Đã tự động tạo ${count} liên kết!`);
        } else {
            showToast("Không tìm thấy từ khóa nào để liên kết.");
        }
    };

    function escapeRegExp(string: string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    const handleSave = async () => {
        if (!title.trim()) { showToast("Nhập tiêu đề!"); return; }
        const newNote: Note = {
            id: Date.now().toString(), title, content, tags: ['User'],
            linkedTo: [], lastReviewed: Date.now(), createdDate: Date.now(),
            type: 'Concept', color: '#a855f7'
        };
        onSaveNote(newNote);
        showToast('Đã lưu bài viết!');
        if (content.length > 50) setShowAIConfig(true);
    };

    return (
        <div className="flex h-full w-full animate-[fadeIn_0.3s] relative bg-[#FAF7F0] text-[#263D5B]">
            {/* Sidebar List */}
            <div className="w-72 bg-white/95 border-r-[2.5px] border-[#263D5B] p-4 overflow-y-auto custom-scroll flex flex-col gap-3 shadow-[4px_0_0_#263D5B] shrink-0">
                <h3 className="text-xs font-black text-[#263D5B] uppercase tracking-widest px-2 flex justify-between items-center font-mono">
                    Thư viện bài học <span className="bg-amber-100 text-[#B45309] px-2 py-0.5 rounded-full border border-[#B45309]/30">{notes.length}</span>
                </h3>
                {notes.map(note => (
                    <div key={note.id} className="group relative flex items-center justify-between p-3 rounded-2xl bg-white hover:bg-amber-50 border-2 border-[#263D5B] shadow-[0_2px_0_#263D5B] transition-all cursor-pointer overflow-hidden">
                        <div onClick={() => { setTitle(note.title); setContent(note.content); }} className="flex-1 truncate relative z-10">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2.5 h-2.5 rounded-full border border-[#263D5B]" style={{ backgroundColor: note.color }}></div>
                                <div className="text-xs font-bold text-[#263D5B] truncate">{note.title}</div>
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono pl-4">{new Date(note.createdDate).toLocaleDateString()}</div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }} className="relative z-10 p-1.5 text-slate-400 hover:text-[#C83000] hover:bg-amber-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                            <Trash2 size={15} />
                        </button>
                    </div>
                ))}
            </div>

            {/* Main Editor Area */}
            <div className="flex-1 p-6 md:p-8 flex flex-col h-full bg-[#FAF7F0] relative overflow-hidden min-w-0">
                <div className="flex flex-col gap-4 mb-6 shrink-0">
                    {/* Row 1: Title Input (Full width, no truncation) */}
                    <div className="w-full">
                        <input 
                            type="text" 
                            value={title} 
                            onChange={e => setTitle(e.target.value)} 
                            placeholder="Tiêu đề bài học..." 
                            className="w-full bg-white border-[2.5px] border-[#263D5B] rounded-2xl px-5 py-3 text-lg sm:text-2xl md:text-3xl font-black text-[#263D5B] placeholder:text-slate-400 outline-none shadow-[0_4px_0_#263D5B] focus:border-[#C83000]" 
                        />
                    </div>

                    {/* Row 2: Comprehensive Tactile Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border-2 border-[#263D5B] shadow-[0_4px_0_#263D5B]">
                        <div className="flex flex-wrap items-center gap-2">
                            <button onClick={handleVoiceRecord} className={`btn-3d btn-3d-white p-2.5 ${isRecording ? 'bg-red-100 text-red-600 animate-pulse' : ''}`} title="Ghi âm">
                                <Mic size={16} />
                            </button>
                            <button onClick={handleYoutubeAdd} className="btn-3d btn-3d-white p-2.5" title="Thêm Video">
                                <Youtube size={16} />
                            </button>
                            <button onClick={() => setShowDerivationModal(true)} className="btn-3d btn-3d-white p-2.5" title="Cây Dẫn Xuất">
                                <Network size={16} />
                            </button>
                            <button onClick={handleAutoLink} className="btn-3d btn-3d-white p-2.5 text-[#C83000]" title="Auto-Link (Tự động liên kết)">
                                <Link size={16} />
                            </button>

                            <div className="w-[2px] h-6 bg-[#263D5B]/20 mx-1 hidden sm:block"></div>

                            {/* Export & Tools */}
                            <button onClick={() => setShowPDFModal(true)} className="btn-3d btn-3d-white p-2.5" title="Xuất PDF / In">
                                <Printer size={16} />
                            </button>
                            <button onClick={handleExport} className="btn-3d btn-3d-white p-2.5" title="Tải xuống Markdown">
                                <Download size={16} />
                            </button>
                            <label className="btn-3d btn-3d-white p-2.5 cursor-pointer" title="Nhập file">
                                <input type="file" onChange={handleFileImport} className="hidden" accept=".txt,.doc,.docx,.pdf" />
                                <FileUp size={16} />
                            </label>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* View Mode Switcher */}
                            <div className="flex bg-amber-50 border-2 border-[#263D5B] rounded-xl p-1 gap-1">
                                <button
                                    onClick={() => setViewMode('edit')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${viewMode === 'edit' ? 'bg-[#C83000] text-white shadow-sm' : 'text-[#263D5B] hover:bg-amber-100'}`}
                                    title="Chế độ soạn thảo"
                                >
                                    <Edit3 size={13} /> Soạn
                                </button>
                                <button
                                    onClick={() => setViewMode('split')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${viewMode === 'split' ? 'bg-[#C83000] text-white shadow-sm' : 'text-[#263D5B] hover:bg-amber-100'}`}
                                    title="Chế độ song song"
                                >
                                    <Columns size={13} /> Song song
                                </button>
                                <button
                                    onClick={() => setViewMode('preview')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all ${viewMode === 'preview' ? 'bg-[#C83000] text-white shadow-sm' : 'text-[#263D5B] hover:bg-amber-100'}`}
                                    title="Chế độ xem bài học"
                                >
                                    <Eye size={13} /> Xem
                                </button>
                            </div>

                            <button className="btn-3d btn-3d-orange px-4 py-2 text-xs font-black flex items-center gap-2" onClick={handleSave}>
                                <Save size={15} /> Lưu & Tạo Thẻ
                            </button>
                        </div>
                    </div>
                </div>

                {/* Editor & Preview Panes */}
                <div className="flex-1 flex gap-4 overflow-hidden min-h-0">
                    {/* Left Pane: Textarea Editor */}
                    {(viewMode === 'edit' || viewMode === 'split') && (
                        <div className={`h-full bg-white rounded-[24px] p-6 border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] relative flex flex-col ${viewMode === 'split' ? 'w-1/2' : 'w-full'}`}>
                            <div className="flex-1 relative">
                                <textarea
                                    value={content} onChange={e => setContent(e.target.value)}
                                    className="w-full h-full bg-transparent text-[#263D5B] text-sm md:text-base leading-relaxed border-none outline-none resize-none font-mono custom-scroll placeholder:text-slate-400 focus:ring-0 p-2"
                                    placeholder="Nhập nội dung bài học hoặc công thức LaTeX ($...$ hoặc $$...$$)..."
                                />
                                {attachments.length > 0 && (
                                    <div className="absolute bottom-4 left-4 right-4 flex gap-2 overflow-x-auto p-2">
                                        {attachments.map(att => (
                                            <div key={att.id} className="bg-amber-50 border border-[#263D5B]/20 rounded-xl p-2 flex items-center gap-2 text-xs text-[#263D5B] font-bold">
                                                {att.type === 'audio' ? <Mic size={14} className="text-[#C83000]" /> : <Youtube size={14} className="text-red-500" />}
                                                <span>{att.name}</span>
                                                <button onClick={() => setAttachments(prev => prev.filter(p => p.id !== att.id))} className="text-slate-400 hover:text-[#C83000]"><X size={12} /></button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Right Pane: Formatted Textbook Lesson Preview with KaTeX */}
                    {(viewMode === 'preview' || viewMode === 'split') && (
                        <div className={`h-full bg-white rounded-[24px] p-6 md:p-8 border-[2.5px] border-[#263D5B] shadow-[0_6px_0_#263D5B] overflow-y-auto custom-scroll ${viewMode === 'split' ? 'w-1/2' : 'w-full'}`}>
                            <div className="flex items-center gap-2 text-xs font-black text-[#C83000] uppercase tracking-widest mb-4 pb-2 border-b-2 border-[#263D5B]/15 font-mono">
                                <BookOpen size={16} /> Tài Liệu Bài Học & Bài Tập Chi Tiết
                            </div>
                            <article className="prose prose-slate max-w-none prose-headings:text-[#263D5B] prose-h2:border-b-2 prose-h2:border-[#263D5B]/15 prose-h2:pb-2 prose-h2:mt-6 prose-strong:text-[#C83000] leading-relaxed text-[#263D5B] text-sm md:text-base">
                                <ReactMarkdown
                                    remarkPlugins={[remarkMath]}
                                    rehypePlugins={[rehypeKatex]}
                                >
                                    {content || '*Chưa có nội dung bài học...*'}
                                </ReactMarkdown>
                            </article>
                        </div>
                    )}
                </div>
            </div>

            {/* AI Config Modal */}
            {showAIConfig && (
                <div className="absolute inset-0 bg-[#263D5B]/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-[fadeIn_0.2s]">
                    <div className="bg-[#FAF7F0] w-full max-w-md rounded-[28px] border-[2.5px] border-[#263D5B] shadow-[0_12px_0_#263D5B] p-6 md:p-8 relative animate-[scaleIn_0.3s] text-[#263D5B]">
                        <button onClick={() => setShowAIConfig(false)} className="absolute top-4 right-4 text-slate-400 hover:text-[#C83000] p-2"><X size={20} /></button>
                        <h3 className="text-xl font-black text-[#263D5B] mb-4">Thiết lập AI Teacher</h3>
                        <div className="space-y-4">
                            <input type="range" min="1" max="20" value={aiConfig.count} onChange={e => setAiConfig({ ...aiConfig, count: Number(e.target.value) })} className="w-full" />
                            <p className="text-slate-600 font-bold text-sm">Số lượng thẻ tạo: {aiConfig.count}</p>
                            <button onClick={() => handleGenerateCards(Date.now().toString(), content)} className="btn-3d btn-3d-orange w-full py-3.5 font-black text-sm">Bắt đầu tạo thẻ</button>
                        </div>
                    </div>
                </div>
            )}

            {/* PDF Export Modal */}
            {showPDFModal && (
                <PDFExportModal
                    title={title || 'Bài Học Không Tên'}
                    content={content}
                    onClose={() => setShowPDFModal(false)}
                />
            )}

            {/* Derivation Tree Modal */}
            {showDerivationModal && (
                <DerivationTreeModal onClose={() => setShowDerivationModal(false)} />
            )}
        </div>
    );
};

export default SecondBrainEditor;

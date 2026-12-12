
import React, { useRef } from 'react';
import { Printer, Columns, Type, AlignLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
// @ts-ignore - remark-math does not ship with official TypeScript type declarations
import remarkMath from 'remark-math';
// @ts-ignore - rehype-katex does not ship with official TypeScript type declarations
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

interface PDFExportModalProps {
    title: string;
    content: string;
    onClose: () => void;
}

const PDFExportModal: React.FC<PDFExportModalProps> = ({ title, content, onClose }) => {
    const printRef = useRef<HTMLDivElement>(null);
    const [fontSize, setFontSize] = React.useState(12);
    const [columns, setColumns] = React.useState(1);
    const [compact, setCompact] = React.useState(false);

    const handlePrint = () => {
        const printContent = printRef.current;
        if (!printContent) return;

        // Create a hidden iframe for printing
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (!doc) return;

        // Write content to iframe
        doc.open();
        doc.write(`
            <html>
                <head>
                    <title>${title}</title>
                    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.0/dist/katex.min.css">
                    <style>
                        body { font-family: 'Times New Roman', serif; padding: 20px; color: black; }
                        h1 { font-size: 1.5em; border-bottom: 2px solid #000; margin-bottom: 10px; }
                        h2 { font-size: 1.2em; font-weight: bold; margin-top: 10px; }
                        p { margin-bottom: 5px; line-height: 1.4; }
                        .content { 
                            font-size: ${fontSize}pt; 
                            column-count: ${columns}; 
                            column-gap: 20px; 
                            text-align: justify;
                        }
                        hr { border: 0; border-top: 1px solid #ccc; margin: 10px 0; }
                        /* Cheat Sheet Compact Mode */
                        ${compact ? `
                            body { padding: 5px; }
                            h1 { font-size: 1.1em; margin-bottom: 5px; }
                            h2 { font-size: 0.9em; margin-top: 5px; }
                            p { margin-bottom: 2px; }
                            .katex { font-size: 0.9em; }
                        ` : ''}
                    </style>
                </head>
                <body>
                    <h1>${title} (Cheat Sheet)</h1>
                    <div class="content">
                        ${printContent.innerHTML}
                    </div>
                </body>
            </html>
        `);
        doc.close();

        // Print after css loads (approx delay)
        setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            // document.body.removeChild(iframe); // Keep for debug or remove later
        }, 500);
    };

    return (
        <div className="fixed inset-0 bg-[#263D5B]/40 z-50 flex items-center justify-center p-4 sm:p-8 backdrop-blur-sm animate-[fadeIn_0.2s]">
            <div className="bg-[#FAF7F0] w-full max-w-6xl h-[90vh] rounded-[28px] border-[2.5px] border-[#263D5B] flex flex-col md:flex-row overflow-hidden shadow-[0_12px_0_#263D5B] text-[#263D5B]">

                {/* Controls */}
                <div className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r-[2px] border-[#263D5B]/20 p-6 flex flex-col gap-5">
                    <div>
                        <h2 className="text-xl font-black text-[#263D5B] mb-1 flex items-center gap-2">
                            <Printer className="text-[#C83000]" /> Xuất Tài Liệu PDF
                        </h2>
                        <p className="text-[#4B6382] text-xs font-semibold">Tạo đề cương hoặc tài liệu ôn tập chuẩn.</p>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#263D5B] uppercase flex items-center gap-2"><Type size={14} /> Cỡ chữ ({fontSize}pt)</label>
                            <input type="range" min="8" max="16" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="w-full accent-[#C83000]" />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#263D5B] uppercase flex items-center gap-2"><Columns size={14} /> Số cột ({columns})</label>
                            <div className="flex gap-2">
                                {[1, 2, 3].map(c => (
                                    <button 
                                        key={c}
                                        onClick={() => setColumns(c)} 
                                        className={`flex-1 py-1.5 rounded-xl border-2 border-[#263D5B] text-xs font-black transition-all ${
                                            columns === c ? 'bg-[#C83000] text-white shadow-[0_2px_0_#992400]' : 'bg-white text-[#263D5B] hover:bg-amber-50'
                                        }`}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="flex items-center justify-between p-3 bg-amber-50/60 rounded-xl cursor-pointer hover:bg-amber-50 transition-all border border-[#263D5B]/20">
                                <span className="text-xs font-bold text-[#263D5B] flex items-center gap-2"><AlignLeft size={16} /> Chế độ Nén</span>
                                <input type="checkbox" checked={compact} onChange={e => setCompact(e.target.checked)} className="accent-[#C83000] w-4 h-4 rounded" />
                            </label>
                            <p className="text-[10px] text-[#4B6382] px-1 font-medium">Nén dòng, giảm lề để tiết kiệm trang giấy khi in.</p>
                        </div>
                    </div>

                    <div className="mt-auto flex gap-3 pt-4">
                        <button onClick={onClose} className="btn-3d btn-3d-white flex-1 py-2.5 text-xs">Đóng</button>
                        <button onClick={handlePrint} className="btn-3d btn-3d-primary flex-[2] py-2.5 text-xs">In Tài Liệu</button>
                    </div>
                </div>

                {/* Preview */}
                <div className="flex-1 bg-[#525659] p-8 overflow-y-auto flex justify-center">
                    <div
                        className="bg-white text-black shadow-2xl min-h-[1000px] w-full max-w-[800px] p-10 transition-all duration-300 origin-top"
                        style={{
                            fontSize: `${fontSize}pt`,
                            columnCount: columns,
                            columnGap: '2rem',
                            padding: compact ? '20px' : '60px'
                        }}
                    >
                        {/* Hidden Source for copying HTML */}
                        <div ref={printRef}>
                            <ReactMarkdown
                                remarkPlugins={[remarkMath]}
                                rehypePlugins={[rehypeKatex]}
                                components={{
                                    h1: ({ node, ...props }: any) => <h1 style={{ fontSize: '1.5em', borderBottom: '2px solid #000', marginBottom: '0.5em', breakAfter: 'avoid' }} {...props} />,
                                    h2: ({ node, ...props }: any) => <h2 style={{ fontSize: '1.2em', fontWeight: 'bold', marginTop: '1em', breakAfter: 'avoid' }} {...props} />,
                                    h3: ({ node, ...props }: any) => <h3 style={{ fontSize: '1.1em', fontWeight: 'bold' }} {...props} />,
                                    p: ({ node, ...props }: any) => <p style={{ marginBottom: compact ? '4px' : '10px', lineHeight: compact ? '1.2' : '1.5' }} {...props} />,
                                    ul: ({ node, ...props }: any) => <ul style={{ paddingLeft: '20px', marginBottom: '10px' }} {...props} />,
                                    li: ({ node, ...props }: any) => <li style={{ marginBottom: '2px' }} {...props} />,
                                    blockquote: ({ node, ...props }: any) => <blockquote style={{ borderLeft: '3px solid #ccc', paddingLeft: '10px', color: '#666', fontStyle: 'italic' }} {...props} />,
                                    code: ({ node, inline, ...props }: any) => inline
                                        ? <code style={{ backgroundColor: '#eee', padding: '2px 4px', borderRadius: '3px', fontFamily: 'monospace' }} {...props} />
                                        : <pre style={{ backgroundColor: '#f5f5f5', padding: '10px', borderRadius: '5px', overflowX: 'auto' }}><code {...props} /></pre>
                                }}
                            >
                                {content}
                            </ReactMarkdown>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PDFExportModal;

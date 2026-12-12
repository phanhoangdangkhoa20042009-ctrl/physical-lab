import React, { useMemo } from 'react';
import 'katex/dist/katex.min.css';
import katex from 'katex';
import DOMPurify from 'dompurify';

interface RichMathContentProps {
    content: string;
    className?: string;
}

/**
 * Transforms raw HTML or markdown strings containing LaTeX formulas
 * (in <code>, $...$, $$...$$, or standalone LaTeX syntax) into fully rendered,
 * sanitized KaTeX HTML.
 */
export const RichMathContent: React.FC<RichMathContentProps> = ({ content, className = '' }) => {
    const renderedHtml = useMemo(() => {
        if (!content) return '';

        let processed = content.trim();

        // If not already wrapped in HTML tags, wrap double-newlines into paragraphs
        const hasHtmlTags = /<[a-z][\s\S]*>/i.test(processed);
        if (!hasHtmlTags) {
            processed = processed
                .split(/\n\n+/)
                .map(p => `<p class="mb-3 text-sm sm:text-base leading-relaxed">${p.trim()}</p>`)
                .join('');
        }

        // 1. Process display math blocks: $$ ... $$
        processed = processed.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
            try {
                return `<div class="my-3 py-2 px-4 bg-amber-50/80 border border-[#263D5B]/20 rounded-xl overflow-x-auto text-center shadow-inner">${katex.renderToString(math.trim(), { displayMode: true, throwOnError: false })}</div>`;
            } catch {
                return `<div class="font-mono text-xs my-2">${math}</div>`;
            }
        });

        // 2. Process <code>...</code> containing LaTeX formulas or symbols
        processed = processed.replace(/<code>([\s\S]*?)<\/code>/gi, (match, inner) => {
            const trimmed = inner.trim();
            // If it contains LaTeX slashes, math operators, or equal signs
            if (trimmed.includes('\\') || trimmed.includes('=') || trimmed.includes('^') || trimmed.includes('_') || trimmed.includes('±')) {
                try {
                    return `<span class="inline-block px-1.5 py-0.5 mx-1 bg-amber-50/90 rounded-lg border border-[#263D5B]/20 shadow-xs font-serif">${katex.renderToString(trimmed, { displayMode: false, throwOnError: false })}</span>`;
                } catch {
                    return match;
                }
            }
            return `<code class="px-1.5 py-0.5 bg-amber-100/60 rounded text-xs font-mono font-bold text-[#C83000] border border-[#263D5B]/15">${inner}</code>`;
        });

        // 3. Process inline math: $ ... $
        processed = processed.replace(/\$([^$]+?)\$/g, (match, math) => {
            try {
                return `<span class="inline-block px-0.5 font-serif">${katex.renderToString(math.trim(), { displayMode: false, throwOnError: false })}</span>`;
            } catch {
                return match;
            }
        });

        // 4. Standalone common LaTeX patterns like \bar{A} or \Delta A
        processed = processed.replace(/\\bar\{([^}]+)\}/g, (match, inner) => {
            try {
                return `<span class="inline-block px-0.5 font-serif">${katex.renderToString(`\\bar{${inner}}`, { displayMode: false, throwOnError: false })}</span>`;
            } catch {
                return match;
            }
        });
        processed = processed.replace(/\\Delta\s*([A-Za-z0-9_]+)/g, (match, inner) => {
            try {
                return `<span class="inline-block px-0.5 font-serif">${katex.renderToString(`\\Delta ${inner}`, { displayMode: false, throwOnError: false })}</span>`;
            } catch {
                return match;
            }
        });

        // 5. Sanitize with DOMPurify allowing KaTeX and basic styling tags
        const sanitized = DOMPurify.sanitize(processed, {
            ADD_TAGS: ['span', 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'code', 'math', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'annotation'],
            ADD_ATTR: ['style', 'class', 'aria-hidden', 'tabindex']
        });

        return sanitized;
    }, [content]);

    if (!renderedHtml) return null;

    return (
        <div 
            className={`rich-math-content text-[#263D5B] font-medium leading-relaxed ${className}`}
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
    );
};

export default RichMathContent;

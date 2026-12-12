import React, { useMemo } from 'react';
import katex from 'katex';

interface Props {
    content: string;
    inline?: boolean;
    className?: string;
}

export const MathRenderer: React.FC<Props> = ({ content, inline = false, className = '' }) => {
    const renderedHtml = useMemo(() => {
        if (!content || typeof content !== 'string') return '';

        // If string contains no math delimiters and no LaTeX backslashes, return escaped plain text
        if (!content.includes('$') && !content.includes('\\(') && !content.includes('\\[') && !content.includes('\\frac') && !content.includes('\\sqrt') && !content.includes('\\vec')) {
            return content
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\n/g, '<br/>');
        }

        // Robust regex parser for mixed text and math: $$...$$, $...$, \[...\], \(...\)
        const mathRegex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;

        let lastIndex = 0;
        let result = '';
        let match;

        while ((match = mathRegex.exec(content)) !== null) {
            // Text preceding the math formula
            const textBefore = content.substring(lastIndex, match.index);
            if (textBefore) {
                result += textBefore
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/\n/g, '<br/>');
            }

            const rawMatch = match[0];
            let mathExpr = '';
            let isBlock = false;

            if (rawMatch.startsWith('$$') && rawMatch.endsWith('$$')) {
                mathExpr = rawMatch.slice(2, -2).trim();
                isBlock = true;
            } else if (rawMatch.startsWith('\\[') && rawMatch.endsWith('\\]')) {
                mathExpr = rawMatch.slice(2, -2).trim();
                isBlock = true;
            } else if (rawMatch.startsWith('\\(') && rawMatch.endsWith('\\)')) {
                mathExpr = rawMatch.slice(2, -2).trim();
                isBlock = false;
            } else if (rawMatch.startsWith('$') && rawMatch.endsWith('$')) {
                mathExpr = rawMatch.slice(1, -1).trim();
                isBlock = false;
            }

            try {
                const rendered = katex.renderToString(mathExpr, {
                    throwOnError: false,
                    displayMode: isBlock,
                    strict: 'ignore'
                });
                result += isBlock
                    ? `<div class="my-2 py-1 overflow-x-auto text-center text-cyan-200">${rendered}</div>`
                    : `<span class="px-0.5 text-cyan-100">${rendered}</span>`;
            } catch {
                result += rawMatch;
            }

            lastIndex = match.index + rawMatch.length;
        }

        // Remaining text after last formula
        const textAfter = content.substring(lastIndex);
        if (textAfter) {
            result += textAfter
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\n/g, '<br/>');
        }

        return result;
    }, [content]);

    if (inline) {
        return (
            <span
                className={`math-rendered-inline inline-block font-sans ${className}`}
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
        );
    }

    return (
        <div
            className={`math-rendered-block font-sans ${className}`}
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
    );
};

export default MathRenderer;

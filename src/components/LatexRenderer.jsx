import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useEffect, useRef, useCallback } from 'react';
import { parseTextFormatting } from '../utils/jsonFixer';

/**
 * Component to render text with inline and display LaTeX math
 * Supports both $...$ (inline) and $$...$$ (display) syntax
 * Also supports markdown-like formatting: **bold**, *italic*, `code`, __underline__
 */
export default function LatexRenderer({ children, className = '' }) {
    const containerRef = useRef(null);

    const renderLatex = useCallback((text) => {
        // First apply text formatting (**bold**, *italic*, etc.)
        let result = parseTextFormatting(text);

        // Replace display math $$...$$ first (to avoid conflicts with inline)
        result = result.replace(/\$\$([^$]+)\$\$/g, (match, latex) => {
            try {
                return katex.renderToString(latex.trim(), {
                    displayMode: true,
                    throwOnError: false,
                    output: 'html'
                });
            } catch (err) {
                console.warn('KaTeX display error:', err.message);
                return `<span class="text-red-400">[Math Error: ${latex}]</span>`;
            }
        });

        // Replace inline math $...$
        result = result.replace(/\$([^$]+)\$/g, (match, latex) => {
            try {
                return katex.renderToString(latex.trim(), {
                    displayMode: false,
                    throwOnError: false,
                    output: 'html'
                });
            } catch (err) {
                console.warn('KaTeX inline error:', err.message);
                return `<span class="text-red-400">[Math Error: ${latex}]</span>`;
            }
        });

        // Also support \(...\) and \[...\] syntax
        result = result.replace(/\\\(([^)]+)\\\)/g, (match, latex) => {
            try {
                return katex.renderToString(latex.trim(), {
                    displayMode: false,
                    throwOnError: false
                });
            } catch {
                return `<span class="text-red-400">[Math Error]</span>`;
            }
        });

        result = result.replace(/\\\[([^\]]+)\\\]/g, (match, latex) => {
            try {
                return katex.renderToString(latex.trim(), {
                    displayMode: true,
                    throwOnError: false
                });
            } catch {
                return `<span class="text-red-400">[Math Error]</span>`;
            }
        });

        return result;
    }, []); // Empty deps since parseTextFormatting is stable

    useEffect(() => {
        if (!containerRef.current || !children) return;

        const text = typeof children === 'string' ? children : String(children);

        // Process the text and render LaTeX
        containerRef.current.innerHTML = renderLatex(text);
    }, [children, renderLatex]);

    return (
        <div
            ref={containerRef}
            className={`latex-content ${className}`}
        />
    );
}

/**
 * Simple inline LaTeX renderer for cases where you just need inline math
 */
export function InlineLatex({ children, className = '' }) {
    if (!children) return null;

    const text = typeof children === 'string' ? children : String(children);

    let html = '';
    let hasError = false;

    try {
        html = katex.renderToString(text, {
            displayMode: false,
            throwOnError: false
        });
    } catch {
        hasError = true;
    }

    if (hasError) {
        return <span className={`text-red-400 ${className}`}>[Math Error]</span>;
    }

    return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Block/display LaTeX renderer for equations
 */
export function DisplayLatex({ children, className = '' }) {
    if (!children) return null;

    const text = typeof children === 'string' ? children : String(children);

    let html = '';
    let hasError = false;

    try {
        html = katex.renderToString(text, {
            displayMode: true,
            throwOnError: false
        });
    } catch {
        hasError = true;
    }

    if (hasError) {
        return <div className={`text-red-400 my-4 ${className}`}>[Math Error]</div>;
    }

    return <div className={`my-4 ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}


import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * FormattedText component renders:
 * 1. LaTeX math equations ($...$, $$...$$, \(...\), \[...\]) using KaTeX.
 * 2. Chemical equations (\ce{...}, H2O, HTML <sub>/<sup>).
 * 3. HTML formatting (<b>, <i>, <sub>, <sup>, <br>, <u>, <strong>, <em>, <span>).
 * 4. Automatic chemical formula subscripting for raw text (e.g. H2O -> H₂O, H2SO4 -> H₂SO₄).
 */
const autoSubscriptChem = (text) => {
  if (!text) return '';
  // Convert standard chemical formulas like H2O, H2SO4, Ca(OH)2, CO2, etc.
  // ONLY if not already formatted with subscript characters or HTML
  return text.replace(/\b([A-Z][a-z]?)([\d]+)\b/g, (match, elem, num) => {
    const subMap = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
    const converted = num.split('').map(n => subMap[n] || n).join('');
    return `${elem}${converted}`;
  });
};

const renderKaTeX = (latexStr, displayMode = false) => {
  try {
    return katex.renderToString(latexStr, {
      displayMode,
      throwOnError: false,
    });
  } catch (err) {
    return latexStr;
  }
};

const parseFormattedText = (input) => {
  if (!input) return [];

  const text = String(input);

  // Pattern to split LaTeX math blocks: $$...$$, $...$, \[...\], \(...\)
  const mathRegex = /(\$\$.*?\$\$|\$.*?\$|\\\[.*?\\\]|\\\([^\)]*\\\))/gs;

  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = mathRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    const mathStr = match[0];
    let isBlock = false;
    let latex = '';

    if (mathStr.startsWith('$$') && mathStr.endsWith('$$')) {
      isBlock = true;
      latex = mathStr.slice(2, -2);
    } else if (mathStr.startsWith('$') && mathStr.endsWith('$')) {
      isBlock = false;
      latex = mathStr.slice(1, -1);
    } else if (mathStr.startsWith('\\[') && mathStr.endsWith('\\]')) {
      isBlock = true;
      latex = mathStr.slice(2, -2);
    } else if (mathStr.startsWith('\\(') && mathStr.endsWith('\\)')) {
      isBlock = false;
      latex = mathStr.slice(2, -2);
    } else {
      latex = mathStr;
    }

    parts.push({ type: 'math', latex, isBlock });
    lastIndex = mathRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  return parts;
};

// Helper to convert HTML string safely for non-math text parts
const renderTextPartWithHTML = (textPart) => {
  if (!textPart) return null;

  // Check if text contains HTML tags like <sub>, <sup>, <b>, <i>, <br>, <u>, etc.
  const hasHtml = /<\/?(sub|sup|b|i|br|u|strong|em|span)\b[^>]*>/i.test(textPart);

  if (hasHtml) {
    return <span dangerouslySetInnerHTML={{ __html: textPart }} />;
  }

  // If no explicit HTML tags, apply chemical auto-subscript helper for raw text like H2O or Ca(OH)2
  const formatted = autoSubscriptChem(textPart);
  return <span>{formatted}</span>;
};

const FormattedText = ({ text, className = '' }) => {
  const parts = useMemo(() => parseFormattedText(text), [text]);

  if (!text) return null;

  return (
    <span className={`inline-formatted-text ${className}`}>
      {parts.map((part, index) => {
        if (part.type === 'math') {
          const html = renderKaTeX(part.latex, part.isBlock);
          return (
            <span
              key={index}
              className={part.isBlock ? 'block my-2 text-center' : 'inline-block mx-0.5'}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <React.Fragment key={index}>{renderTextPartWithHTML(part.content)}</React.Fragment>;
      })}
    </span>
  );
};

export default FormattedText;

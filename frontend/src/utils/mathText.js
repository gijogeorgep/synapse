/**
 * Private Use Area (MS Symbol font U+F020-U+F0FF) to standard Unicode map.
 * Fixes missing-glyph boxes when text is copy-pasted from PDFs / Word.
 */
const SYMBOL_PUA_MAP = {
  '\uF020': ' ', '\uF021': '!', '\uF022': '∀', '\uF023': '#', '\uF024': '∃',
  '\uF025': '%', '\uF026': '&', '\uF027': '∋', '\uF028': '(', '\uF029': ')',
  '\uF02A': '∗', '\uF02B': '+', '\uF02C': ',', '\uF02D': '−', '\uF02E': '.',
  '\uF02F': '/', '\uF030': '0', '\uF031': '1', '\uF032': '2', '\uF033': '3',
  '\uF034': '4', '\uF035': '5', '\uF036': '6', '\uF037': '7', '\uF038': '8',
  '\uF039': '9', '\uF03A': ':', '\uF03B': ';', '\uF03C': '<', '\uF03D': '=',
  '\uF03E': '>', '\uF03F': '?', '\uF040': '≅',
  '\uF041': 'Α', '\uF042': 'Β', '\uF043': 'Χ', '\uF044': 'Δ', '\uF045': 'Ε',
  '\uF046': 'Φ', '\uF047': 'Γ', '\uF048': 'Η', '\uF049': 'Ι', '\uF04A': 'ϑ',
  '\uF04B': 'Κ', '\uF04C': 'Λ', '\uF04D': 'Μ', '\uF04E': 'Ν', '\uF04F': 'Ο',
  '\uF050': 'Π', '\uF051': 'Θ', '\uF052': 'Ρ', '\uF053': 'Σ', '\uF054': 'Τ',
  '\uF055': 'Υ', '\uF056': 'ς', '\uF057': 'Ω', '\uF058': 'Ξ', '\uF059': 'Ψ',
  '\uF05A': 'Ζ', '\uF05B': '[', '\uF05C': '∴', '\uF05D': ']', '\uF05E': '⊥',
  '\uF05F': '_',
  '\uF061': 'α', '\uF062': 'β', '\uF063': 'χ', '\uF064': 'δ', '\uF065': 'ε',
  '\uF066': 'φ', '\uF067': 'γ', '\uF068': 'η', '\uF069': 'ι', '\uF06A': 'ϕ',
  '\uF06B': 'κ', '\uF06C': 'λ', '\uF06D': 'μ', '\uF06E': 'ν', '\uF06F': 'ο',
  '\uF070': 'π', '\uF071': 'θ', '\uF072': 'ρ', '\uF073': 'σ', '\uF074': 'τ',
  '\uF075': 'υ', '\uF076': 'ϖ', '\uF077': 'ω', '\uF078': 'ξ', '\uF079': 'ψ',
  '\uF07A': 'ζ', '\uF07B': '{', '\uF07C': '|', '\uF07D': '}', '\uF07E': '∼',
  '\uF0A0': ' ', '\uF0A1': 'ϒ', '\uF0A2': '′', '\uF0A3': '≤', '\uF0A4': '⁄',
  '\uF0A5': '∞', '\uF0A6': 'ƒ', '\uF0A7': '▪', '\uF0A8': '♦', '\uF0A9': '♥',
  '\uF0AA': '♠', '\uF0AB': '↔', '\uF0AC': '←', '\uF0AD': '↑', '\uF0AE': '→',
  '\uF0AF': '↓', '\uF0B0': '°', '\uF0B1': '±', '\uF0B2': '″', '\uF0B3': '≥',
  '\uF0B4': '×', '\uF0B5': '∝', '\uF0B6': '∂', '\uF0B7': '•', '\uF0B8': '÷',
  '\uF0B9': '≠', '\uF0BA': '≡', '\uF0BB': '≈', '\uF0BC': '…', '\uF0BD': '∣',
  '\uF0BE': '⎯', '\uF0C0': 'ℵ', '\uF0C1': 'ℑ', '\uF0C2': 'ℜ', '\uF0C3': '℘',
  '\uF0C4': '⊗', '\uF0C5': '⊗', '\uF0C6': '⊕', '\uF0C7': '∅', '\uF0C8': '∩',
  '\uF0C9': '∪', '\uF0CA': '⊃', '\uF0CB': '⊇', '\uF0CC': '⊄', '\uF0CD': '⊂',
  '\uF0CE': '⊆', '\uF0CF': '∈', '\uF0D0': '∉', '\uF0D1': '∠', '\uF0D2': '∇',
  '\uF0D5': '∏', '\uF0D6': '√', '\uF0D7': '⋅', '\uF0D8': '¬', '\uF0D9': '∧',
  '\uF0DA': '∨', '\uF0DB': '⇔', '\uF0DC': '⇐', '\uF0DE': '⇒', '\uF0E0': '◊',
  '\uF0E1': '⟨', '\uF0E5': '∑', '\uF0F1': '⟩', '\uF0F2': '∫', '\uF0FB': '✗',
  '\uF0FC': '✓',
};

export const UNICODE_SUPERSCRIPT_MAP = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', '⁼': '=', '⁽': '(', '⁾': ')',
  'ⁿ': 'n', 'ⁱ': 'i', 'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c',
  'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h',
  'ʲ': 'j', 'ᵏ': 'k', 'ˡ': 'l', 'ᵐ': 'm', 'ᵒ': 'o',
  'ᵖ': 'p', 'ʳ': 'r', 'ˢ': 's', 'ᵗ': 't', 'ᵘ': 'u',
  'ᵛ': 'v', 'ʷ': 'w', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z',
};

export const UNICODE_SUBSCRIPT_MAP = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '₊': '+', '₋': '-', '₌': '=', '₍': '(', '₎': ')',
  'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h',
  'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p',
  'ₛ': 's', 'ₜ': 't', 'ᵢ': 'i', 'ⱼ': 'j', 'ᵣ': 'r',
  'ᵤ': 'u', 'ᵥ': 'v',
};

/**
 * Normalizes PDF/Word copy-pasted text:
 * - Converts MS Symbol PUA characters (U+F020-U+F0FF) to standard Unicode.
 * - Converts Mathematical Alphanumeric Symbols (U+1D400-U+1D7FF) & ligatures via NFKC
 *   while preserving valid Unicode superscripts/subscripts (e.g. 10⁵, H₂O).
 * - Cleans non-breaking, zero-width, soft-hyphen, and invisible MathML operator chars.
 */
export const normalizeMathText = (input) => {
  if (input === null || input === undefined) return '';
  let str = String(input);

  str = str.replace(/[\uF020-\uF0FF]/g, (ch) => SYMBOL_PUA_MAP[ch] ?? ch);
  str = str.replace(/(?:\uD835[\uDC00-\uDFFF]|[\uFB00-\uFB06])/g, (ch) => ch.normalize('NFKC'));
  str = str
    .replace(/\u00A0/g, ' ')
    .replace(/[\u00AD\u200B-\u200D\u2060-\u2064\uFE00-\uFE0F\uFEFF]/g, '');

  return str;
};

const convertMathMlNode = (node) => {
  if (!node) return '';
  if (node.nodeType === 3) return node.textContent || '';
  if (node.nodeType !== 1) return '';

  const tag = node.tagName.toLowerCase().replace(/^.*:/, '');
  const children = Array.from(node.childNodes).filter(
    (c) => c.nodeType === 1 || (c.nodeType === 3 && c.textContent.trim() !== '')
  );

  switch (tag) {
    case 'annotation':
    case 'annotation-xml':
      return '';
    case 'msup': {
      const base = convertMathMlNode(children[0]).trim();
      const sup = convertMathMlNode(children[1]).trim();
      if (!sup) return base;
      return `${base}^{${sup}}`;
    }
    case 'msub': {
      const base = convertMathMlNode(children[0]).trim();
      const sub = convertMathMlNode(children[1]).trim();
      if (!sub) return base;
      return `${base}_{${sub}}`;
    }
    case 'msubsup': {
      const base = convertMathMlNode(children[0]).trim();
      const sub = convertMathMlNode(children[1]).trim();
      const sup = convertMathMlNode(children[2]).trim();
      return `${base}${sub ? `_{${sub}}` : ''}${sup ? `^{${sup}}` : ''}`;
    }
    case 'mfrac': {
      const num = convertMathMlNode(children[0]).trim();
      const den = convertMathMlNode(children[1]).trim();
      return `\\frac{${num}}{${den}}`;
    }
    case 'msqrt': {
      const inner = children.map(convertMathMlNode).join('').trim();
      return `\\sqrt{${inner}}`;
    }
    case 'mroot': {
      const base = convertMathMlNode(children[0]).trim();
      const idx = convertMathMlNode(children[1]).trim();
      return idx ? `\\sqrt[${idx}]{${base}}` : `\\sqrt{${base}}`;
    }
    case 'mover': {
      const base = convertMathMlNode(children[0]).trim();
      const over = convertMathMlNode(children[1]).trim();
      if (over === '→' || over === '⃗') return `\\vec{${base}}`;
      if (over === '¯' || over === '−' || over === '-') return `\\bar{${base}}`;
      if (over === '^' || over === 'ˆ') return `\\hat{${base}}`;
      return `${base}`;
    }
    default:
      return Array.from(node.childNodes).map(convertMathMlNode).join('');
  }
};

const BLOCK_TAGS = new Set(['p', 'div', 'li', 'tr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

const convertHtmlNodeToMathText = (node, { multiline = false } = {}) => {
  if (!node) return '';
  if (node.nodeType === 3) return node.textContent || '';
  if (node.nodeType !== 1) return '';

  const tag = node.tagName.toLowerCase();

  if (tag === 'style' || tag === 'script' || tag === 'meta' || tag === 'link') {
    if (tag === 'script' && /math\/tex/i.test(node.getAttribute('type') || '')) {
      const tex = (node.textContent || '').trim();
      return tex ? `$${tex}$` : '';
    }
    return '';
  }

  if (tag === 'br') {
    return multiline ? '\n' : ' ';
  }

  // KaTeX pasted HTML: extract original LaTeX from <annotation encoding="application/x-tex">
  if (node.classList?.contains('katex') || node.classList?.contains('katex-display')) {
    const ann = node.querySelector('annotation[encoding="application/x-tex"]');
    if (ann?.textContent?.trim()) {
      return `$${ann.textContent.trim()}$`;
    }
  }

  // Wikipedia / MathML <math> element
  if (tag === 'math') {
    const alt = node.getAttribute('alttext');
    if (alt && alt.trim()) {
      const cleaned = alt.trim().replace(/^\\displaystyle\s*/, '');
      return `$${cleaned}$`;
    }
    const ann = node.querySelector('annotation[encoding="application/x-tex"]');
    if (ann?.textContent?.trim()) {
      return `$${ann.textContent.trim()}$`;
    }
    return convertMathMlNode(node);
  }

  // MathJax v3 <mjx-container>
  if (tag === 'mjx-container') {
    const mathEl = node.querySelector('math');
    if (mathEl) return convertHtmlNodeToMathText(mathEl, { multiline });
  }

  const styleAttr = (node.getAttribute('style') || '').toLowerCase();
  const isSup =
    tag === 'sup' ||
    /vertical-align\s*:\s*(super|top)\b/.test(styleAttr);
  const isSub =
    tag === 'sub' ||
    /vertical-align\s*:\s*sub\b/.test(styleAttr);

  const inner = Array.from(node.childNodes)
    .map((child) => convertHtmlNodeToMathText(child, { multiline }))
    .join('');

  if (isSup) {
    const trimmed = inner.trim();
    if (!trimmed) return inner;
    return `^{${trimmed}}`;
  }

  if (isSub) {
    const trimmed = inner.trim();
    if (!trimmed) return inner;
    return `_{${trimmed}}`;
  }

  if (BLOCK_TAGS.has(tag)) {
    return inner ? `${inner}${multiline ? '\n' : ' '}` : '';
  }

  return inner;
};

/**
 * Extracts math-aware text from a browser ClipboardEvent.
 * Preserves Word / Google Docs / Web <sup>, <sub>, vertical-align super/sub,
 * MathML, and KaTeX/MathJax LaTeX annotations instead of letting the browser
 * flatten "x²" into "x2" or "10⁻⁵" into "10-5".
 */
export const extractMathFromClipboard = (clipboardData, options = {}) => {
  if (!clipboardData) return '';
  const html = clipboardData.getData('text/html') || '';
  const plain = clipboardData.getData('text/plain') || '';

  const hasRichMathHtml =
    html &&
    (/<(sup|sub|math|mjx-container)\b/i.test(html) ||
      /vertical-align\s*:\s*(super|sub)\b/i.test(html) ||
      /encoding\s*=\s*["']application\/x-tex["']/i.test(html) ||
      /type\s*=\s*["']math\/tex/i.test(html));

  if (hasRichMathHtml && typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const extracted = convertHtmlNodeToMathText(doc.body, options)
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      if (extracted) {
        return normalizeMathText(extracted);
      }
    } catch {
      // Fall back to normalized plain text
    }
  }

  return normalizeMathText(plain);
};

/**
 * Drop-in onPaste handler for <input> and <textarea> elements.
 * Inserts math-preserving pasted text at the current cursor selection.
 */
export const handleMathPaste = (e, currentValue, onValueChange, options = {}) => {
  const clipboardData = e.clipboardData;
  if (!clipboardData) return;

  const isTextarea = e.target?.tagName?.toLowerCase() === 'textarea';
  const pasted = extractMathFromClipboard(clipboardData, {
    multiline: options.multiline ?? isTextarea,
  });

  if (!pasted && pasted !== '') return;

  e.preventDefault();
  const input = e.target;
  const start = typeof input.selectionStart === 'number' ? input.selectionStart : (currentValue || '').length;
  const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : start;
  const base = currentValue ?? '';
  const nextValue = normalizeMathText(base.slice(0, start) + pasted + base.slice(end));

  onValueChange(nextValue);

  const caretPos = start + pasted.length;
  requestAnimationFrame(() => {
    try {
      if (input && typeof input.setSelectionRange === 'function') {
        input.setSelectionRange(caretPos, caretPos);
      }
    } catch {
      // Ignore selection errors on unsupported input types
    }
  });
};

/**
 * Inserts a math symbol or LaTeX template at the current cursor position of an input/textarea.
 */
export const insertMathSnippet = (input, currentValue, snippet, cursorOffset, onValueChange) => {
  const base = currentValue ?? '';
  const hasSelection = input && typeof input.selectionStart === 'number';
  const start = hasSelection ? input.selectionStart : base.length;
  const end = hasSelection && typeof input.selectionEnd === 'number' ? input.selectionEnd : start;

  const nextValue = normalizeMathText(base.slice(0, start) + snippet + base.slice(end));
  onValueChange(nextValue);

  const caretPos = start + (typeof cursorOffset === 'number' ? cursorOffset : snippet.length);
  requestAnimationFrame(() => {
    try {
      if (input && typeof input.focus === 'function') {
        input.focus();
      }
      if (input && typeof input.setSelectionRange === 'function') {
        input.setSelectionRange(caretPos, caretPos);
      }
    } catch {
      // Ignore selection errors
    }
  });
};

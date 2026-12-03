/**
 * Private Use Area (MS Symbol font U+F020-U+F0FF) to standard Unicode map.
 * Fixes missing-glyph boxes when text is copy-pasted from PDFs / Word.
 */
const SYMBOL_PUA_MAP = {
  '\uF020': ' ', '\uF022': '∀', '\uF024': '∃', '\uF027': '∋', '\uF02A': '∗',
  '\uF02D': '−', '\uF040': '≅',
  '\uF041': 'Α', '\uF042': 'Β', '\uF043': 'Χ', '\uF044': 'Δ', '\uF045': 'Ε',
  '\uF046': 'Φ', '\uF047': 'Γ', '\uF048': 'Η', '\uF049': 'Ι', '\uF04A': 'ϑ',
  '\uF04B': 'Κ', '\uF04C': 'Λ', '\uF04D': 'Μ', '\uF04E': 'Ν', '\uF04F': 'Ο',
  '\uF050': 'Π', '\uF051': 'Θ', '\uF052': 'Ρ', '\uF053': 'Σ', '\uF054': 'Τ',
  '\uF055': 'Υ', '\uF056': 'ς', '\uF057': 'Ω', '\uF058': 'Ξ', '\uF059': 'Ψ',
  '\uF05A': 'Ζ', '\uF05C': '∴', '\uF05E': '⊥',
  '\uF061': 'α', '\uF062': 'β', '\uF063': 'χ', '\uF064': 'δ', '\uF065': 'ε',
  '\uF066': 'φ', '\uF067': 'γ', '\uF068': 'η', '\uF069': 'ι', '\uF06A': 'ϕ',
  '\uF06B': 'κ', '\uF06C': 'λ', '\uF06D': 'μ', '\uF06E': 'ν', '\uF06F': 'ο',
  '\uF070': 'π', '\uF071': 'θ', '\uF072': 'ρ', '\uF073': 'σ', '\uF074': 'τ',
  '\uF075': 'υ', '\uF076': 'ϖ', '\uF077': 'ω', '\uF078': 'ξ', '\uF079': 'ψ',
  '\uF07A': 'ζ', '\uF07E': '∼',
  '\uF0A0': ' ', '\uF0A1': 'ϒ', '\uF0A2': '′', '\uF0A3': '≤', '\uF0A4': '⁄',
  '\uF0A5': '∞', '\uF0A6': 'ƒ', '\uF0A7': '▪', '\uF0AB': '↔', '\uF0AC': '←',
  '\uF0AD': '↑', '\uF0AE': '→', '\uF0AF': '↓', '\uF0B0': '°', '\uF0B1': '±',
  '\uF0B2': '″', '\uF0B3': '≥', '\uF0B4': '×', '\uF0B5': '∝', '\uF0B6': '∂',
  '\uF0B7': '•', '\uF0B8': '÷', '\uF0B9': '≠', '\uF0BA': '≡', '\uF0BB': '≈',
  '\uF0BC': '…', '\uF0C5': '⊗', '\uF0C6': '⊕', '\uF0C7': '∅', '\uF0C8': '∩',
  '\uF0C9': '∪', '\uF0CA': '⊃', '\uF0CB': '⊇', '\uF0CC': '⊄', '\uF0CD': '⊂',
  '\uF0CE': '⊆', '\uF0CF': '∈', '\uF0D0': '∉', '\uF0D1': '∠', '\uF0D2': '∇',
  '\uF0D5': '∏', '\uF0D6': '√', '\uF0D7': '⋅', '\uF0D8': '¬', '\uF0D9': '∧',
  '\uF0DA': '∨', '\uF0DB': '⇔', '\uF0DC': '⇐', '\uF0DE': '⇒', '\uF0E5': '∑',
  '\uF0F2': '∫', '\uF0FB': '✗', '\uF0FC': '✓',
};

/**
 * Normalizes PDF/Word copy-pasted text:
 * - Converts MS Symbol PUA characters (U+F020-U+F0FF) to standard Unicode.
 * - Converts Mathematical Alphanumeric Symbols (U+1D400-U+1D7FF) & ligatures via NFKC
 *   while preserving valid Unicode superscripts/subscripts (e.g. 10⁵, H₂O).
 * - Cleans non-breaking / zero-width spaces.
 */
export const normalizeMathText = (input) => {
  if (input === null || input === undefined) return '';
  let str = String(input);

  str = str.replace(/[\uF020-\uF0FF]/g, (ch) => SYMBOL_PUA_MAP[ch] ?? ch);
  str = str.replace(/(?:\uD835[\uDC00-\uDFFF]|[\uFB00-\uFB06])/g, (ch) => ch.normalize('NFKC'));
  str = str.replace(/\u00A0/g, ' ').replace(/[\u200B-\u200D\uFEFF]/g, '');

  return str;
};


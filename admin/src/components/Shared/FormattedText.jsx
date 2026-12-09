import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import 'katex/dist/contrib/mhchem.mjs';
import {
  normalizeMathText,
  UNICODE_SUPERSCRIPT_MAP,
  UNICODE_SUBSCRIPT_MAP,
} from '../../utils/mathText';

const LATEX_SYMBOL_MAP = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ',
  rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ',
  phi: 'φ', varphi: 'ϕ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  times: '×', div: '÷', pm: '±', mp: '∓', cdot: '·', ast: '∗', star: '⋆',
  leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠',
  ll: '≪', gg: '≫', prec: '≺', succ: '≻',
  approx: '≈', equiv: '≡', propto: '∝', sim: '∼', simeq: '≃', asymp: '≍', cong: '≅', doteq: '≐',
  infty: '∞', partial: '∂', nabla: '∇', forall: '∀', exists: '∃',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇',
  cup: '∪', cap: '∩', emptyset: '∅', setminus: '∖',
  land: '∧', lor: '∨', wedge: '∧', vee: '∨', neg: '¬', lnot: '¬',
  oplus: '⊕', otimes: '⊗', odot: '⊙',
  sum: '∑', prod: '∏', int: '∫', iint: '∬', iiint: '∭', oint: '∮',
  rightarrow: '→', to: '→', leftarrow: '←', leftrightarrow: '↔', mapsto: '↦',
  Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔', implies: '⇒', iff: '⇔',
  rightleftharpoons: '⇌', uparrow: '↑', downarrow: '↓', nearrow: '↗', searrow: '↘',
  langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
  hbar: 'ℏ', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ',
  circ: '°', degree: '°', prime: '′', therefore: '∴', because: '∵',
  angle: '∠', perp: '⊥', parallel: '∥', triangle: '△', square: '□', Diamond: '◇',
  dag: '†', dagger: '†', ddagger: '‡', bullet: '•',
};

const UNICODE_SUP_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷˣʸᶻ]+/g;
const UNICODE_SUB_RE = /[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥ]+/g;

const PERIODIC_ELEMENTS = new Set([
  'H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar',
  'K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr',
  'Rb','Sr','Y','Zr','Nb','Mo','Tc','Ru','Rh','Pd','Ag','Cd','In','Sn','Sb','Te','I','Xe',
  'Cs','Ba','La','Ce','Pr','Nd','Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu',
  'Hf','Ta','W','Re','Os','Ir','Pt','Au','Hg','Tl','Pb','Bi','Po','At','Rn',
  'Fr','Ra','Ac','Th','Pa','U','Np','Pu','Am','Cm','Bk','Cf','Es','Fm','Md','No','Lr',
  'Rf','Db','Sg','Bh','Hs','Mt','Ds','Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og',
]);

const DIATOMIC_ELEMENTS = new Set(['H', 'O', 'N', 'F', 'Cl', 'Br', 'I', 'S', 'P']);

const isChemicalFormulaToken = (token) => {
  if (!/\d/.test(token)) return false;
  // Single element diatomic/polyatomic like H2, O2, N2, Cl2, O3
  const singleMatch = token.match(/^([A-Z][a-z]?)([2-9])$/);
  if (singleMatch) {
    return DIATOMIC_ELEMENTS.has(singleMatch[1]) || (singleMatch[1] === 'O' && singleMatch[2] === '3');
  }
  // Multi-element / parenthesized chemical formula like H2O, H2SO4, Ca(OH)2, C6H12O6, CH3COOH
  const stripped = token.replace(/[()]/g, '');
  const parts = stripped.match(/[A-Z][a-z]?/g);
  if (!parts || parts.length < 2) return false;
  // Ensure every parsed symbol is a real element and the token consists only of elements + digits
  if (stripped.replace(/[A-Z][a-z]?\d*/g, '') !== '') return false;
  return parts.every((el) => PERIODIC_ELEMENTS.has(el));
};

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const formatPlainSegment = (segment) => {
  if (!segment) return '';

  // 1. Convert reaction/math arrows before escaping < and >
  let out = segment
    .replace(/<=>/g, '⇌')
    .replace(/<->/g, '↔')
    .replace(/-->/g, '→')
    .replace(/->/g, '→')
    .replace(/=>/g, '⇒');

  // 2. Escape remaining HTML special chars safely
  out = escapeHtml(out);

  // 3. Convert standalone LaTeX symbol commands (e.g. \alpha, \times, \Delta)
  out = out.replace(/\\([a-zA-Z]+)\b/g, (m, cmd) => LATEX_SYMBOL_MAP[cmd] ?? m);

  // 4. Convert Unicode superscripts/subscripts to crisp HTML <sup>/<sub>
  out = out.replace(UNICODE_SUP_RE, (m) => {
    const mapped = Array.from(m).map((ch) => UNICODE_SUPERSCRIPT_MAP[ch] ?? ch).join('');
    return `<sup>${mapped}</sup>`;
  });
  out = out.replace(UNICODE_SUB_RE, (m) => {
    const mapped = Array.from(m).map((ch) => UNICODE_SUBSCRIPT_MAP[ch] ?? ch).join('');
    return `<sub>${mapped}</sub>`;
  });

  // 5. Chemical formulas (before ^/_ formatting so SO4^2- -> SO<sub>4</sub><sup>2-</sup>)
  out = out.replace(/\b([A-Za-z0-9()]+)\b/g, (token) => {
    if (!isChemicalFormulaToken(token)) return token;
    return token
      .replace(/\)(\d+)/g, ')<sub>$1</sub>')
      .replace(/([A-Z][a-z]?)(\d+)/g, '$1<sub>$2</sub>');
  });

  // 6. Plain-text superscripts: x^{2n+1}, x^(n+1), 10^-5, 10^−5, min^-1, Fe^3+, Cl^-, e^-x, x^2, x^α
  out = out.replace(/\^\{((?:[^{}]|\{[^{}]*\})+)\}/g, '<sup>$1</sup>');
  out = out.replace(/\^\(([^()]+)\)/g, '<sup>$1</sup>');
  out = out.replace(
    /\^([−–-]?(?:\d+[a-zA-Z]+|\d+[+-]?|[a-zA-Z]+|[+-]|∞|′|\*|[α-ωΑ-Ω]))(?![A-Za-z0-9_])/g,
    '<sup>$1</sup>'
  );

  // 7. Plain-text subscripts: a_{ij}, a_(n-1), x_0, log_10, H_2O, x^2_1, ∫_0^1 (avoid snake_case_identifiers)
  out = out.replace(
    /(?<![\w/])([A-Za-z0-9)\]\u222B-\u222E\u2211\u220F]+|(?:<\/sup>))_\{((?:[^{}]|\{[^{}]*\})+)\}/g,
    '$1<sub>$2</sub>'
  );
  out = out.replace(
    /(?<![\w/])([A-Za-z0-9)\]\u222B-\u222E\u2211\u220F]+|(?:<\/sup>))_\(([^()]+)\)/g,
    '$1<sub>$2</sub>'
  );
  out = out.replace(
    /(?<![\w/])([A-Za-z0-9)\]\u222B-\u222E\u2211\u220F]+|(?:<\/sup>))_(\d+|[a-zA-Z])(?![a-zA-Z0-9_])/g,
    '$1<sub>$2</sub>'
  );

  return out;
};

const SAFE_HTML_TAG_RE = /^<\/?(sub|sup|b|i|br|u|strong|em|span|p)\b[^>]*>$/i;

const formatTextPartToHtml = (textPart) => {
  if (!textPart) return '';
  const hasHtml = /<\/?(sub|sup|b|i|br|u|strong|em|span|p)\b[^>]*>/i.test(textPart);

  if (!hasHtml) {
    return formatPlainSegment(textPart);
  }

  // Split by HTML tags so we preserve safe formatting tags and format text between them
  return textPart
    .split(/(<[^>]+>)/g)
    .map((chunk) => {
      if (!chunk) return '';
      if (chunk.startsWith('<') && chunk.endsWith('>')) {
        if (SAFE_HTML_TAG_RE.test(chunk)) {
          // Strip inline event handlers like onclick=
          return chunk.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
        }
        return escapeHtml(chunk);
      }
      return formatPlainSegment(chunk);
    })
    .join('');
};

const renderKaTeX = (latexStr, displayMode = false) => {
  try {
    return katex.renderToString(latexStr, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return latexStr;
  }
};

const parseFormattedText = (input) => {
  if (!input) return [];

  const text = normalizeMathText(input);

  // Match:
  // 1. $$...$$
  // 2. \[...\]
  // 3. \begin{env}...\end{env}
  // 4. \(...\)
  // 5. $...$ (escaped \$ ignored)
  // 6. Standalone \ce{...} or \pu{...}
  // 7. Standalone LaTeX commands with braces (\frac{a}{b}, \sqrt{x}, etc.)
  const mathRegex =
    /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\begin\{(equation\*?|align\*?|gather\*?|cases|pmatrix|bmatrix|vmatrix|Bmatrix|Vmatrix|matrix|array|split)\}[\s\S]*?\\end\{\2\}|\\\(.*?\\\)|(?<!\\)\$(?!\$)(?:\\.|[^$\\])+(?<!\\)\$|\\(?:ce|pu)\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|\\(?:frac|dfrac|tfrac|sqrt|vec|bar|hat|dot|ddot|overline|underline|binom|text|mathrm|mathbf|mathit|boldsymbol|mathbb|mathcal|mathfrak|operatorname|xrightarrow|xleftarrow|overset|underset|stackrel)\b(?:\[[^\]]*\])?(?:\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}){1,2})/gs;

  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = mathRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    const mathStr = match[0];
    let isBlock = false;
    let latex = mathStr;

    if (mathStr.startsWith('$$') && mathStr.endsWith('$$')) {
      isBlock = true;
      latex = mathStr.slice(2, -2);
    } else if (mathStr.startsWith('\\[') && mathStr.endsWith('\\]')) {
      isBlock = true;
      latex = mathStr.slice(2, -2);
    } else if (mathStr.startsWith('\\begin{')) {
      isBlock = true;
      latex = mathStr;
    } else if (mathStr.startsWith('\\(') && mathStr.endsWith('\\)')) {
      isBlock = false;
      latex = mathStr.slice(2, -2);
    } else if (mathStr.startsWith('$') && mathStr.endsWith('$')) {
      isBlock = false;
      latex = mathStr.slice(1, -1);
    }

    parts.push({ type: 'math', latex, isBlock });
    lastIndex = mathRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  return parts;
};

const FormattedText = ({ text, className = '' }) => {
  const parts = useMemo(() => parseFormattedText(text), [text]);

  if (!text) return null;

  return (
    <span
      className={`inline-formatted-text whitespace-pre-wrap ${className}`}
      style={{
        fontFamily:
          '"Outfit", "Segoe UI Symbol", "Cambria Math", "DejaVu Sans", "Noto Sans", Arial, sans-serif',
      }}
    >
      {parts.map((part, index) => {
        if (part.type === 'math') {
          const html = renderKaTeX(part.latex, part.isBlock);
          return (
            <span
              key={index}
              className={part.isBlock ? 'block my-2 text-center overflow-x-auto' : 'inline-block mx-0.5 align-middle'}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        const html = formatTextPartToHtml(part.content);
        return <span key={index} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </span>
  );
};

export default FormattedText;

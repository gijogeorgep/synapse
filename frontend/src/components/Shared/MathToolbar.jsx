import React, { useState } from 'react';

const PRIMARY_SYMBOLS = [
  { label: 'x²', title: 'Square (^{2})', snippet: '^{2}', cursorOffset: 4 },
  { label: 'xⁿ', title: 'Power / Exponent (^{})', snippet: '^{}', cursorOffset: 2 },
  { label: 'xₙ', title: 'Subscript (_{})', snippet: '_{}', cursorOffset: 2 },
  { label: 'a/b', title: 'Fraction ($\\frac{}{}$)', snippet: '$\\frac{}{}$', cursorOffset: 7 },
  { label: '√', title: 'Square Root ($\\sqrt{}$)', snippet: '$\\sqrt{}$', cursorOffset: 7 },
  { label: '∫', title: 'Integral (∫)', snippet: '∫' },
  { label: '∑', title: 'Summation (∑)', snippet: '∑' },
  { label: '→', title: 'Arrow (→)', snippet: '→' },
  { label: '⇌', title: 'Equilibrium (⇌)', snippet: '⇌' },
  { label: '≤', title: 'Less than or equal (≤)', snippet: '≤' },
  { label: '≥', title: 'Greater than or equal (≥)', snippet: '≥' },
  { label: '≠', title: 'Not equal (≠)', snippet: '≠' },
  { label: '±', title: 'Plus-Minus (±)', snippet: '±' },
  { label: '×', title: 'Multiply (×)', snippet: '×' },
  { label: '÷', title: 'Divide (÷)', snippet: '÷' },
  { label: '∞', title: 'Infinity (∞)', snippet: '∞' },
  { label: 'α', title: 'Alpha (α)', snippet: 'α' },
  { label: 'β', title: 'Beta (β)', snippet: 'β' },
  { label: 'γ', title: 'Gamma (γ)', snippet: 'γ' },
  { label: 'Δ', title: 'Delta (Δ)', snippet: 'Δ' },
  { label: 'θ', title: 'Theta (θ)', snippet: 'θ' },
  { label: 'π', title: 'Pi (π)', snippet: 'π' },
  { label: 'ℝ', title: 'Real Numbers (ℝ)', snippet: 'ℝ' },
  { label: '∈', title: 'Element of (∈)', snippet: '∈' },
];

const MORE_SYMBOLS = [
  { label: '∫ₐᵇ', title: 'Definite Integral ($\\int_{}^{}$)', snippet: '$\\int_{}^{}$', cursorOffset: 7 },
  { label: '∑ₐᵇ', title: 'Summation with limits ($\\sum_{}^{}$)', snippet: '$\\sum_{}^{}$', cursorOffset: 7 },
  { label: '$…$', title: 'LaTeX Math Block ($...$)', snippet: '$$', cursorOffset: 1 },
  { label: '↔', title: 'Double Arrow (↔)', snippet: '↔' },
  { label: '⇒', title: 'Implies (⇒)', snippet: '⇒' },
  { label: '≈', title: 'Approximately (≈)', snippet: '≈' },
  { label: '∝', title: 'Proportional to (∝)', snippet: '∝' },
  { label: '∂', title: 'Partial Derivative (∂)', snippet: '∂' },
  { label: '∇', title: 'Nabla / Del (∇)', snippet: '∇' },
  { label: '∀', title: 'For All (∀)', snippet: '∀' },
  { label: '∃', title: 'There Exists (∃)', snippet: '∃' },
  { label: '∪', title: 'Union (∪)', snippet: '∪' },
  { label: '∩', title: 'Intersection (∩)', snippet: '∩' },
  { label: '∅', title: 'Empty Set (∅)', snippet: '∅' },
  { label: '⊂', title: 'Subset (⊂)', snippet: '⊂' },
  { label: '⊆', title: 'Subset or Equal (⊆)', snippet: '⊆' },
  { label: '°', title: 'Degree (°)', snippet: '°' },
  { label: '′', title: 'Prime (′)', snippet: '′' },
  { label: 'λ', title: 'Lambda (λ)', snippet: 'λ' },
  { label: 'μ', title: 'Mu (μ)', snippet: 'μ' },
  { label: 'σ', title: 'Sigma (σ)', snippet: 'σ' },
  { label: 'ω', title: 'Omega (ω)', snippet: 'ω' },
  { label: 'φ', title: 'Phi (φ)', snippet: 'φ' },
  { label: 'ε', title: 'Epsilon (ε)', snippet: 'ε' },
  { label: 'Ω', title: 'Ohm / Omega (Ω)', snippet: 'Ω' },
];

const MathToolbar = ({ onInsert, className = '' }) => {
  const [showMore, setShowMore] = useState(false);

  const renderBtn = (item) => (
    <button
      key={item.label}
      type="button"
      title={item.title}
      onMouseDown={(e) => {
        e.preventDefault();
        onInsert(item.snippet, item.cursorOffset);
      }}
      className="px-2 py-1 text-xs font-semibold text-slate-700 bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 border border-slate-200 rounded-md transition-colors select-none leading-none"
    >
      {item.label}
    </button>
  );

  return (
    <div className={`p-2 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1 select-none">
          Math:
        </span>
        {PRIMARY_SYMBOLS.map(renderBtn)}
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            setShowMore((prev) => !prev);
          }}
          className="px-2 py-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md transition-colors select-none leading-none ml-auto"
        >
          {showMore ? 'Less' : '+ More'}
        </button>
      </div>
      {showMore && (
        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-200/70">
          {MORE_SYMBOLS.map(renderBtn)}
        </div>
      )}
    </div>
  );
};

export default MathToolbar;

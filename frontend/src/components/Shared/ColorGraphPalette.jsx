import React, { useState, useEffect, useRef } from 'react';
import { Palette, Check, RefreshCw, Eye, Sparkles } from 'lucide-react';
import { getThemeStyles, COLOR_PALETTE_CATEGORIES } from '../../utils/themeUtils';

/**
 * Interactive Color Graph Spectrum Diagram Picker & Palette Manager
 */
const ColorGraphPalette = ({ currentColor, onChange, previewName = 'Sample Classroom', previewProgram = 'PrimeOne', previewClass = '10', previewBoard = 'CBSE', previewSubjects = ['Mathematics', 'Science'] }) => {
    const [activeTab, setActiveTab] = useState('spectrum'); // 'spectrum', 'gradients', 'solids', 'pastels'
    const [hue, setHue] = useState(190);
    const [saturation, setSaturation] = useState(90);
    const [lightness, setLightness] = useState(45);
    const canvasRef = useRef(null);

    // Synchronize initial color if hex string
    useEffect(() => {
        if (currentColor && currentColor.startsWith('#')) {
            const hsl = hexToHSL(currentColor);
            if (hsl) {
                setHue(hsl.h);
                setSaturation(hsl.s);
                setLightness(hsl.l);
            }
        }
    }, [currentColor]);

    // Draw 2D Color Graph Spectrum Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Draw Saturation (X) and Lightness (Y) gradient box for current Hue
        for (let x = 0; x < width; x++) {
            const s = (x / width) * 100;
            const grad = ctx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, `hsl(${hue}, ${s}%, 90%)`);
            grad.addColorStop(0.5, `hsl(${hue}, ${s}%, 50%)`);
            grad.addColorStop(1, `hsl(${hue}, ${s}%, 15%)`);
            ctx.fillStyle = grad;
            ctx.fillRect(x, 0, 1, height);
        }
    }, [hue, activeTab]);

    const handleCanvasClick = (e) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

        const newSat = Math.round((x / rect.width) * 100);
        const newLight = Math.round(90 - (y / rect.height) * 75);

        setSaturation(newSat);
        setLightness(newLight);

        const hex = hslToHex(hue, newSat, newLight);
        onChange(hex);
    };

    const handleHueChange = (e) => {
        const newHue = parseInt(e.target.value, 10);
        setHue(newHue);
        const hex = hslToHex(newHue, saturation, lightness);
        onChange(hex);
    };

    const themeStyles = getThemeStyles(currentColor);

    return (
        <div className="space-y-4 bg-slate-50/80 p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wider">
                    <Palette className="w-4 h-4 text-cyan-600" />
                    <span>Color Graph & Palette Spectrum</span>
                </label>
                <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                    {[
                        { id: 'spectrum', label: 'Graph Spectrum' },
                        { id: 'gradients', label: 'Gradients' },
                        { id: 'solids', label: 'Solids' },
                        { id: 'pastels', label: 'Pastels' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${
                                activeTab === tab.id
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* TAB 1: 2D Color Graph Spectrum Diagram */}
            {activeTab === 'spectrum' && (
                <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in duration-200">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        <span>Click color graph box to pick exact shade</span>
                        <span>Hue: {hue}° | Sat: {saturation}% | Light: {lightness}%</span>
                    </div>

                    {/* 2D Interactive Graph Canvas */}
                    <div className="relative rounded-xl overflow-hidden border border-slate-300 shadow-inner cursor-crosshair">
                        <canvas
                            ref={canvasRef}
                            width={340}
                            height={120}
                            onClick={handleCanvasClick}
                            className="w-full h-28 block touch-none"
                        />
                        {/* Selector Pointer Node on Graph */}
                        <div
                            className="absolute w-4 h-4 rounded-full border-2 border-white shadow-md pointer-events-none -translate-x-1/2 -translate-y-1/2 ring-2 ring-slate-900/30"
                            style={{
                                left: `${saturation}%`,
                                top: `${Math.max(5, Math.min(95, ((90 - lightness) / 75) * 100))}%`,
                                backgroundColor: themeStyles.primaryHex
                            }}
                        />
                    </div>

                    {/* Rainbow Hue Graph Slider */}
                    <div className="space-y-1 pt-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rainbow Hue Spectrum Graph</span>
                        <input
                            type="range"
                            min="0"
                            max="360"
                            value={hue}
                            onChange={handleHueChange}
                            className="w-full h-3 rounded-lg appearance-none cursor-pointer outline-none shadow-inner"
                            style={{
                                background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
                            }}
                        />
                    </div>
                </div>
            )}

            {/* TAB 2, 3, 4: Swatch Categories */}
            {activeTab !== 'spectrum' && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in duration-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                        {activeTab === 'gradients' ? 'Vibrant Modern Gradients' : activeTab === 'solids' ? 'Rich Solid Colors' : 'Pastel & Subtle Tones'}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                        {(COLOR_PALETTE_CATEGORIES[activeTab === 'gradients' ? 'Gradients' : activeTab === 'solids' ? 'VibrantSolids' : 'Pastels'] || []).map((item) => {
                            const isSelected = currentColor === item.value;
                            return (
                                <button
                                    key={item.name}
                                    type="button"
                                    onClick={() => onChange(item.value)}
                                    className={`relative w-10 h-10 rounded-xl border-2 transition-all flex items-center justify-center group ${
                                        isSelected
                                            ? 'border-slate-900 scale-110 shadow-lg ring-2 ring-cyan-500/30'
                                            : 'border-white hover:scale-105 shadow-sm'
                                    }`}
                                    style={{ background: item.value }}
                                >
                                    {isSelected && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                                    <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-900 text-white text-[9px] font-bold rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-40">
                                        {item.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Color Value Readout & Custom Input */}
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                <div
                    className="relative w-10 h-10 rounded-xl overflow-hidden border border-slate-300 shadow-inner shrink-0"
                    style={{ background: currentColor }}
                >
                    <input
                        type="color"
                        value={currentColor?.startsWith('linear') ? '#0891b2' : (currentColor || '#0891b2')}
                        onChange={(e) => onChange(e.target.value)}
                        className="absolute inset-[-10px] w-[200%] h-[200%] cursor-pointer border-none bg-transparent opacity-0"
                        title="Open HTML5 color picker"
                    />
                </div>
                <div className="flex-1 min-w-0">
                    <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Selected Color Value</span>
                    <input
                        type="text"
                        value={currentColor}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Hex #0891b2 or CSS linear-gradient(...)"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-xs font-mono font-bold text-slate-800"
                    />
                </div>
            </div>

            {/* Live Card Preview Section */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                    <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        <Eye className="w-3.5 h-3.5 text-cyan-600" />
                        <span>Live Card Graph Preview</span>
                    </span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Live Sync
                    </span>
                </div>

                <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden max-w-sm mx-auto">
                    {/* Header Banner */}
                    <div className="h-28 p-4 relative overflow-hidden flex flex-col justify-between" style={themeStyles.bannerStyle}>
                        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
                        <div className="flex justify-between items-start relative z-10">
                            <span className="px-2 py-0.5 bg-white/20 backdrop-blur-md border border-white/30 text-[9px] font-black text-white rounded uppercase tracking-wider">
                                {previewProgram}
                            </span>
                            <span className="px-2 py-0.5 bg-emerald-500/80 backdrop-blur-md text-[9px] font-bold text-white rounded uppercase">
                                Live
                            </span>
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-lg font-black text-white tracking-tight drop-shadow-sm line-clamp-1">{previewName || 'Sample Classroom'}</h4>
                            <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">Class {previewClass} • {previewBoard}</p>
                        </div>
                    </div>
                    {/* Body */}
                    <div className="p-3 flex items-center justify-between">
                        <div className="flex gap-1 flex-wrap">
                            {(previewSubjects?.length ? previewSubjects : ['Mathematics', 'Science']).slice(0, 2).map((s) => (
                                <span key={s} className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                    {s}
                                </span>
                            ))}
                        </div>
                        <span className="text-[10px] font-bold transition-colors" style={themeStyles.textColorStyle}>
                            Theme Applied ✓
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper HSL / Hex converters
function hexToHSL(hex) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return null;
    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) {
        h = s = 0;
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
            default: break;
        }
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h, s, l) {
    l /= 100;
    const a = (s * Math.min(l, 1 - l)) / 100;
    const f = (n) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

export default ColorGraphPalette;

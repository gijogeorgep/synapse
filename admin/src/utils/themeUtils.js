/**
 * Classroom Theme Color Utility & Palette Diagram Definitions
 */

export const COLOR_PALETTE_CATEGORIES = {
    Gradients: [
        { name: 'Ocean Cyan', value: 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)' },
        { name: 'Emerald Cyan', value: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)' },
        { name: 'Royal Violet', value: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)' },
        { name: 'Sunset Flame', value: 'linear-gradient(135deg, #ea580c 0%, #d97706 100%)' },
        { name: 'Cosmic Indigo', value: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' },
        { name: 'Midnight Cyber', value: 'linear-gradient(135deg, #0f172a 0%, #2563eb 100%)' },
        { name: 'Crimson Rose', value: 'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)' },
        { name: 'Electric Teal', value: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)' },
        { name: 'Golden Amber', value: 'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)' },
        { name: 'Deep Emerald', value: 'linear-gradient(135deg, #065f46 0%, #10b981 100%)' }
    ],
    VibrantSolids: [
        { name: 'Deep Cyan', value: '#0891b2' },
        { name: 'Electric Indigo', value: '#4f46e5' },
        { name: 'Emerald Green', value: '#059669' },
        { name: 'Royal Violet', value: '#7c3aed' },
        { name: 'Crimson Pink', value: '#db2777' },
        { name: 'Flame Orange', value: '#ea580c' },
        { name: 'Golden Amber', value: '#d97706' },
        { name: 'Coral Red', value: '#ef4444' },
        { name: 'Slate Dark', value: '#334155' },
        { name: 'Sky Cyan', value: '#0284c7' },
        { name: 'Forest Teal', value: '#0d9488' },
        { name: 'Neon Fuchsia', value: '#c026d3' }
    ],
    Pastels: [
        { name: 'Soft Mint', value: '#10b981' },
        { name: 'Muted Blue', value: '#3b82f6' },
        { name: 'Soft Purple', value: '#8b5cf6' },
        { name: 'Rose Pink', value: '#f43f5e' },
        { name: 'Warm Amber', value: '#f59e0b' },
        { name: 'Teal Breeze', value: '#14b8a6' }
    ]
};

export const getThemeStyles = (themeColor) => {
    const defaultColor = '#0891b2';
    const colorStr = (themeColor && typeof themeColor === 'string' && themeColor.trim())
        ? themeColor.trim()
        : defaultColor;

    const isGradient = colorStr.includes('gradient');

    // Extract hex code for valid CSS text/border color properties
    const hexMatch = colorStr.match(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})/);
    const primaryHex = hexMatch ? hexMatch[0] : (isGradient ? '#0891b2' : colorStr);

    return {
        isGradient,
        colorStr,
        primaryHex,
        bannerStyle: { background: colorStr },
        textColorStyle: { color: primaryHex },
        borderStyle: { borderColor: `${primaryHex}33` },
        badgeStyle: isGradient 
            ? { background: 'rgba(255, 255, 255, 0.2)', color: '#ffffff' }
            : { background: `${primaryHex}15`, color: primaryHex },
        accentBgStyle: { background: `${primaryHex}15`, color: primaryHex },
        glowStyle: { boxShadow: `0 10px 25px -5px ${primaryHex}40` }
    };
};

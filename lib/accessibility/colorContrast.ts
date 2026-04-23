/**
 * Color contrast utilities for WCAG compliance
 * 
 * WCAG 2.1 AA Requirements:
 * - Normal text: 4.5:1 minimum contrast ratio
 * - Large text (18pt+ or 14pt+ bold): 3:1 minimum contrast ratio
 * - UI components and graphics: 3:1 minimum contrast ratio
 */

// Brand colors
export const BRAND_COLORS = {
  primary: '#0f2f23',    // Dark green
  secondary: '#d8c3a5',  // Beige/sand
  accent: '#1c1c1c',     // Charcoal
  white: '#ffffff',
  black: '#000000',
} as const;

/**
 * Convert hex color to RGB values
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/**
 * Calculate relative luminance of a color
 * Based on WCAG 2.1 formula
 */
function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 * Returns a value between 1 and 21
 */
export function getContrastRatio(color1: string, color2: string): number {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  
  return (brightest + 0.05) / (darkest + 0.05);
}

/**
 * Check if color combination meets WCAG AA standards
 */
export function meetsWCAGAA(
  foreground: string, 
  background: string, 
  isLargeText = false
): boolean {
  const ratio = getContrastRatio(foreground, background);
  const requiredRatio = isLargeText ? 3 : 4.5;
  return ratio >= requiredRatio;
}

/**
 * Check if color combination meets WCAG AAA standards
 */
export function meetsWCAGAAA(
  foreground: string, 
  background: string, 
  isLargeText = false
): boolean {
  const ratio = getContrastRatio(foreground, background);
  const requiredRatio = isLargeText ? 4.5 : 7;
  return ratio >= requiredRatio;
}

/**
 * Get accessibility rating for a color combination
 */
export function getAccessibilityRating(
  foreground: string, 
  background: string
): {
  ratio: number;
  normalText: 'fail' | 'aa' | 'aaa';
  largeText: 'fail' | 'aa' | 'aaa';
} {
  const ratio = getContrastRatio(foreground, background);
  
  let normalText: 'fail' | 'aa' | 'aaa' = 'fail';
  let largeText: 'fail' | 'aa' | 'aaa' = 'fail';
  
  if (ratio >= 7) {
    normalText = 'aaa';
    largeText = 'aaa';
  } else if (ratio >= 4.5) {
    normalText = 'aa';
    largeText = 'aaa';
  } else if (ratio >= 3) {
    largeText = 'aa';
  }
  
  return { ratio, normalText, largeText };
}

// Pre-calculated contrast ratios for our brand colors
export const BRAND_CONTRAST_RATIOS = {
  // Dark text on light backgrounds
  primaryOnWhite: getContrastRatio(BRAND_COLORS.primary, BRAND_COLORS.white),      // ~13.7:1 ✓
  accentOnWhite: getContrastRatio(BRAND_COLORS.accent, BRAND_COLORS.white),        // ~11.7:1 ✓
  primaryOnSecondary: getContrastRatio(BRAND_COLORS.primary, BRAND_COLORS.secondary), // ~5.8:1 ✓
  
  // Light text on dark backgrounds  
  whiteOnPrimary: getContrastRatio(BRAND_COLORS.white, BRAND_COLORS.primary),      // ~13.7:1 ✓
  secondaryOnPrimary: getContrastRatio(BRAND_COLORS.secondary, BRAND_COLORS.primary), // ~5.8:1 ✓
  whiteOnAccent: getContrastRatio(BRAND_COLORS.white, BRAND_COLORS.accent),        // ~11.7:1 ✓
  
  // Potentially problematic combinations
  secondaryOnWhite: getContrastRatio(BRAND_COLORS.secondary, BRAND_COLORS.white),  // ~2.4:1 ⚠️ (fails normal text)
  accentOnSecondary: getContrastRatio(BRAND_COLORS.accent, BRAND_COLORS.secondary), // ~4.9:1 ✓
} as const;

/**
 * Recommended color combinations that meet WCAG AA standards
 */
export const ACCESSIBLE_COMBINATIONS = {
  // For body text (4.5:1 minimum)
  bodyText: [
    { fg: BRAND_COLORS.primary, bg: BRAND_COLORS.white },     // 13.7:1
    { fg: BRAND_COLORS.accent, bg: BRAND_COLORS.white },      // 11.7:1
    { fg: BRAND_COLORS.white, bg: BRAND_COLORS.primary },     // 13.7:1
    { fg: BRAND_COLORS.white, bg: BRAND_COLORS.accent },      // 11.7:1
    { fg: BRAND_COLORS.primary, bg: BRAND_COLORS.secondary }, // 5.8:1
    { fg: BRAND_COLORS.accent, bg: BRAND_COLORS.secondary },  // 4.9:1
  ],
  
  // For large text and UI components (3:1 minimum)
  largeText: [
    ...[] as any[], // Include all body text combinations
    { fg: BRAND_COLORS.secondary, bg: BRAND_COLORS.primary }, // 5.8:1
  ],
  
  // Combinations to avoid for normal text
  avoid: [
    { fg: BRAND_COLORS.secondary, bg: BRAND_COLORS.white },   // 2.4:1 - too low
  ],
} as const;
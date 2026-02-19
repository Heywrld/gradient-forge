/**
 * lib/colorTheory.ts
 * Single source of truth for all color math and WCAG contrast calculations.
 * Components must NOT implement their own color math — call this library.
 */

import type { WcagLevel } from '@/types/gradient';

/**
 * Convert a hex color string to linear RGB values [0–1].
 */
export function hexToLinearRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return [toLinear(r), toLinear(g), toLinear(b)];
}

/**
 * Compute relative luminance of a hex color (WCAG 2.1 formula).
 * Result is in [0, 1]. White = 1, Black = 0.
 */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToLinearRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Compute WCAG contrast ratio between two hex colors.
 * Formula: (L1 + 0.05) / (L2 + 0.05) where L1 >= L2.
 */
export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Determine WCAG level for a given contrast ratio (normal-size text).
 * AAA >= 7:1 | AA >= 4.5:1 | A >= 3:1 | Fail < 3:1
 */
export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'A';
  return 'Fail';
}

/**
 * Determine the best text color (black or white) for a given background hex.
 * Returns '#000000' or '#ffffff'.
 */
export function recommendedTextColor(backgroundHex: string): string {
  const white = contrastRatio(backgroundHex, '#ffffff');
  const black = contrastRatio(backgroundHex, '#000000');
  return white >= black ? '#ffffff' : '#000000';
}

/**
 * Compute accessibility metadata for a gradient's representative color.
 * Used when storing gradients to DB or displaying WCAG badges.
 */
export function gradientAccessibility(representativeHex: string) {
  const contrastWhite = contrastRatio(representativeHex, '#ffffff');
  const contrastBlack = contrastRatio(representativeHex, '#000000');
  const bestContrast = Math.max(contrastWhite, contrastBlack);

  return {
    contrastWhite: parseFloat(contrastWhite.toFixed(2)),
    contrastBlack: parseFloat(contrastBlack.toFixed(2)),
    wcagLevel: wcagLevel(bestContrast),
    recommendedTextColor: recommendedTextColor(representativeHex),
  };
}

/**
 * Interpolate between two hex colors at a given ratio [0–1].
 * Simple linear interpolation in sRGB space.
 */
export function interpolateHex(hex1: string, hex2: string, t: number): string {
  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = parse(hex1);
  const [r2, g2, b2] = parse(hex2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Build the CSS `background` string from gradient stops and angle.
 */
export function buildGradientCss(
  stops: { color: string; position: number }[],
  angle: number
): string {
  const stopStr = stops.map((s) => `${s.color} ${s.position}%`).join(', ');
  return `linear-gradient(${angle}deg, ${stopStr})`;
}

/**
 * Build a Tailwind-compatible gradient class string.
 * Approximates to nearest Tailwind direction and uses arbitrary values for stops.
 */
export function buildTailwindGradient(
  stops: { color: string; position: number }[],
  angle: number
): string {
  const direction = angleToTailwindDirection(angle);
  const from = stops[0]?.color ?? '#000000';
  const to = stops[stops.length - 1]?.color ?? '#ffffff';
  const via = stops.length > 2 ? stops[Math.floor(stops.length / 2)]?.color : undefined;

  const parts = [`bg-gradient-to-${direction}`, `from-[${from}]`];
  if (via) parts.push(`via-[${via}]`);
  parts.push(`to-[${to}]`);
  return parts.join(' ');
}

function angleToTailwindDirection(angle: number): string {
  const normalized = ((angle % 360) + 360) % 360;
  if (normalized < 22.5 || normalized >= 337.5) return 't';    // 0°  → top
  if (normalized < 67.5) return 'tr';                           // 45° → top-right
  if (normalized < 112.5) return 'r';                          // 90° → right
  if (normalized < 157.5) return 'br';                         // 135° → bottom-right
  if (normalized < 202.5) return 'b';                          // 180° → bottom
  if (normalized < 247.5) return 'bl';                         // 225° → bottom-left
  if (normalized < 292.5) return 'l';                          // 270° → left
  return 'tl';                                                  // 315° → top-left
}

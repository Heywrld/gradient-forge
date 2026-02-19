/**
 * lib/prompts.ts
 * Claude prompt builders for gradient generation and palette analysis.
 * Keeping prompts here makes them easy to iterate without touching API routes.
 */

export function buildExtractPrompt(text: string, foundHexes: string[]): string {
  const hexList = foundHexes.length > 0
    ? foundHexes.slice(0, 20).join(', ')
    : 'none detected automatically';

  return `You are a brand analyst. Extract the core brand color palette and personality from this brand guide.

HEX CODES FOUND IN DOCUMENT TEXT: ${hexList}

BRAND GUIDE TEXT:
${text.slice(0, 5000)}

Your job:
1. Identify the PRIMARY color (main brand color — usually a button/CTA color)
2. Identify the SECONDARY color (supporting color)
3. Identify ACCENT and NEUTRAL if present (optional)
4. Determine the brand personality from the tone and color choices
5. Set confidence based on how clearly the guide specifies colors:
   - "high" = explicit hex values found and roles are clear
   - "medium" = hex values found but roles are ambiguous
   - "low" = had to infer colors from context or visuals described

Return ONLY valid JSON, no markdown, no explanation:
{
  "brandName": "brand name or null",
  "colors": {
    "primary": "#hexcode",
    "secondary": "#hexcode",
    "accent": "#hexcode or null",
    "neutral": "#hexcode or null"
  },
  "personality": "subtle | energetic | elegant | techy",
  "confidence": "high | medium | low",
  "reasoning": "1-2 sentences explaining your color role assignments"
}`;
}

import type { BrandPalette, GradientContext, GradientPersonality, GradientMode } from '@/types/gradient';

export function buildGeneratePrompt(
  palette: BrandPalette,
  context: GradientContext,
  personality: GradientPersonality,
  mode: GradientMode
): string {
  const contextDescriptions: Record<GradientContext, string> = {
    hero: 'a full-width hero section background — needs to be bold, immersive, and set the brand tone immediately',
    card: 'a UI card surface — should feel polished but not overwhelming, enhancing content readability',
    button: 'a CTA button fill — needs to be attention-grabbing, clear call-to-action, high contrast',
    accent: 'an accent element like a divider, badge, or highlight — can be more expressive and vibrant',
    loading: 'an animated loading skeleton or progress indicator — should feel smooth and purposeful',
  };

  const personalityDescriptions: Record<GradientPersonality, string> = {
    subtle: 'gentle, low-contrast, barely-there — like a whisper of color',
    energetic: 'bold, vivid, high-energy — makes people feel excited and motivated',
    elegant: 'sophisticated, refined, premium — like luxury materials or fine art',
    techy: 'precise, sharp, slightly futuristic — like clean interfaces and data',
  };

  const modeContext = mode === 'dark'
    ? 'The UI is in dark mode — use deeper, richer base colors and ensure stops work on dark backgrounds.'
    : 'The UI is in light mode — use lighter base values, avoid pure white stops that look flat.';

  // Build additional colors list if present
  const additionalColorsText = palette.additional && palette.additional.length > 0
    ? `\n- Additional colors:\n${palette.additional.map(c => `  - ${c.label}: ${c.color}`).join('\n')}`
    : '';

  return `You are an expert UI designer specializing in gradient systems for brand guidelines.

Generate a single CSS gradient for the following brand:

BRAND COLORS:
- Primary: ${palette.primary}
- Secondary: ${palette.secondary}${palette.accent ? `\n- Accent: ${palette.accent}` : ''}${palette.neutral ? `\n- Neutral: ${palette.neutral}` : ''}${additionalColorsText}

USE CASE: ${contextDescriptions[context]}
PERSONALITY: ${personalityDescriptions[personality]}
COLOR MODE: ${modeContext}

REQUIREMENTS:
1. Use the brand colors as inspiration — prioritize primary and secondary, but you may incorporate accent, neutral, or additional colors if they enhance the gradient
2. The gradient must have 2–4 color stops
3. Angle should be chosen intentionally (not just 90° by default)
4. Output must be valid CSS and production-ready

Respond with ONLY a JSON object (no markdown, no explanation) in this exact shape:
{
  "name": "string — short descriptive name like 'Midnight Surge' or 'Soft Dawn'",
  "stops": [
    { "color": "#hex", "position": 0 },
    { "color": "#hex", "position": 100 }
  ],
  "angle": 135,
  "reasoning": "1–2 sentences explaining the creative choices"
}`;
}

export function buildAnalyzePrompt(palette: BrandPalette): string {
  const additionalColorsText = palette.additional && palette.additional.length > 0
    ? `\n- Additional colors:\n${palette.additional.map(c => `  - ${c.label}: ${c.color}`).join('\n')}`
    : '';

  return `You are a brand strategist and color psychologist.

Analyze these brand colors and determine their personality:
- Primary: ${palette.primary}
- Secondary: ${palette.secondary}${palette.accent ? `\n- Accent: ${palette.accent}` : ''}${palette.neutral ? `\n- Neutral: ${palette.neutral}` : ''}${additionalColorsText}

Based on color psychology and design principles, respond with ONLY a JSON object (no markdown):
{
  "adjectives": ["3–5 adjectives describing the brand feel"],
  "industry": "most likely industry or sector for this palette",
  "tone": "overall emotional tone in one phrase",
  "recommendedPersonality": "subtle | energetic | elegant | techy",
  "reasoning": "2–3 sentences explaining your analysis"
}`;
}

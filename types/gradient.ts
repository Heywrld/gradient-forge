// Shared TypeScript types used by both components and API routes

export interface ExtractedBrand {
  brandName: string | null;
  colors: {
    primary: string;
    secondary: string;
    accent?: string | null;
    neutral?: string | null;
  };
  personality: 'subtle' | 'energetic' | 'elegant' | 'techy';
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
}

export type GradientContext = 'hero' | 'card' | 'button' | 'accent' | 'loading';
export type GradientPersonality = 'subtle' | 'energetic' | 'elegant' | 'techy';
export type GradientMode = 'light' | 'dark';
export type WcagLevel = 'AAA' | 'AA' | 'A' | 'Fail';

export interface ColorStop {
  color: string;   // hex e.g. "#3b82f6"
  position: number; // 0-100
}

export interface BrandPalette {
  primary: string;
  secondary: string;
  accent?: string;
  neutral?: string;
  // Additional colors beyond the standard 4
  additional?: Array<{ label: string; color: string }>;
}

export interface BrandPersonality {
  adjectives: string[];
  industry: string;
  tone: string;
  recommendedPersonality: GradientPersonality;
  reasoning: string;
}

export interface Gradient {
  id?: string;
  name: string;
  context: GradientContext;
  personality: GradientPersonality;
  mode: GradientMode;
  stops: ColorStop[];
  angle: number;
  css: string;
  tailwind: string;
  contrastWhite?: number;
  contrastBlack?: number;
  wcagLevel?: WcagLevel;
  recommendedTextColor?: string;
  aiGenerated: boolean;
  userEdited: boolean;
  createdAt?: Date;
}

export interface SavedPalette {
  id: string;
  userId: string;
  name: string;
  colors: BrandPalette;
  personality?: BrandPersonality;
  gradients?: Gradient[];
  createdAt: Date;
  updatedAt: Date;
}

// SSE streaming event shape from /api/generate
export interface GenerateStreamEvent {
  type: 'gradient' | 'done' | 'error';
  gradient?: Gradient;
  message?: string;
}

// Request body for /api/generate
export interface GenerateRequest {
  palette: BrandPalette;
  context: GradientContext;
  personality: GradientPersonality;
  mode: GradientMode;
}

// Request body for /api/palette/analyze
export interface AnalyzeRequest {
  palette: BrandPalette;
}

// Preview stored in Vercel KV
export interface PreviewPayload {
  gradient: Gradient;
  palette: BrandPalette;
  createdAt: string;
}

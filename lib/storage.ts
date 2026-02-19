/**
 * lib/storage.ts
 * localStorage wrapper for non-authenticated users.
 * Typed, safe, and handles SSR (no window access on server).
 */

import type { BrandPalette, Gradient, SavedPalette } from '@/types/gradient';

const KEYS = {
  PALETTE: 'gf:palette',
  GRADIENTS: 'gf:gradients',
  PALETTES: 'gf:palettes',
} as const;

function isClient(): boolean {
  return typeof window !== 'undefined';
}

function safeGet<T>(key: string): T | null {
  if (!isClient()) return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function safeSet<T>(key: string, value: T): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded — fail silently
  }
}

function safeRemove(key: string): void {
  if (!isClient()) return;
  localStorage.removeItem(key);
}

// Current active brand palette
export const storage = {
  getPalette: (): BrandPalette | null => safeGet<BrandPalette>(KEYS.PALETTE),
  setPalette: (palette: BrandPalette): void => safeSet(KEYS.PALETTE, palette),

  getGradients: (): Gradient[] => safeGet<Gradient[]>(KEYS.GRADIENTS) ?? [],
  addGradient: (gradient: Gradient): void => {
    const existing = storage.getGradients();
    safeSet(KEYS.GRADIENTS, [gradient, ...existing]);
  },
  clearGradients: (): void => safeRemove(KEYS.GRADIENTS),

  // Saved named palettes (pre-auth)
  getSavedPalettes: (): Omit<SavedPalette, 'userId'>[] =>
    safeGet<Omit<SavedPalette, 'userId'>[]>(KEYS.PALETTES) ?? [],
  savePalette: (palette: Omit<SavedPalette, 'userId'>): void => {
    const existing = storage.getSavedPalettes();
    const filtered = existing.filter((p) => p.id !== palette.id);
    safeSet(KEYS.PALETTES, [palette, ...filtered]);
  },
  deletePalette: (id: string): void => {
    const existing = storage.getSavedPalettes();
    safeSet(KEYS.PALETTES, existing.filter((p) => p.id !== id));
  },

  // Called during Clerk sign-up migration
  exportForMigration: () => ({
    palette: storage.getPalette(),
    gradients: storage.getGradients(),
    savedPalettes: storage.getSavedPalettes(),
  }),
  clearAll: (): void => {
    safeRemove(KEYS.PALETTE);
    safeRemove(KEYS.GRADIENTS);
    safeRemove(KEYS.PALETTES);
  },
};

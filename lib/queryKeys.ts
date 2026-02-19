/**
 * lib/queryKeys.ts
 * TanStack Query key factory — single source of truth for all query keys.
 * No inline string keys allowed in components or hooks.
 */

export const queryKeys = {
  palettes: {
    all: () => ['palettes'] as const,
    list: () => ['palettes', 'list'] as const,
    detail: (id: string) => ['palettes', 'detail', id] as const,
  },
  gradients: {
    all: () => ['gradients'] as const,
    byPalette: (paletteId: string) => ['gradients', 'palette', paletteId] as const,
  },
  preview: {
    detail: (id: string) => ['preview', id] as const,
  },
} as const;

'use client';

import type { Gradient, BrandPalette } from '@/types/gradient';

const WCAG_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  AAA:  { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' },
  AA:   { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' },
  A:    { bg: '#fefce8', text: '#ca8a04', border: '#fef08a' },
  Fail: { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' },
};

interface Props {
  gradient: Gradient;
  palette: BrandPalette;
}

export function GradientMeta({ gradient, palette: _palette }: Props) {
  const wcag = WCAG_STYLES[gradient.wcagLevel ?? 'Fail'];

  function copy(text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  return (
    <div className="w-full max-w-2xl space-y-4 animate-slide-up">
      {/* Badges row */}
      <div className="flex flex-wrap gap-2">
        {gradient.wcagLevel && (
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border"
            style={{ background: wcag.bg, color: wcag.text, borderColor: wcag.border }}
          >
            WCAG {gradient.wcagLevel}
          </span>
        )}
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-500">
          {gradient.angle}°
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-500">
          {gradient.stops.length} stops
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-500 capitalize">
          {gradient.context} · {gradient.personality}
        </span>
      </div>

      {/* Color stops */}
      <div className="flex flex-wrap gap-2">
        {gradient.stops.map((stop, i) => (
          <div
            key={i}
            className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2"
          >
            <span
              className="w-4 h-4 rounded-full border border-slate-200 shrink-0"
              style={{ background: stop.color }}
            />
            <span className="text-xs font-mono text-slate-600">{stop.color}</span>
            <span className="text-xs text-slate-400">{stop.position}%</span>
          </div>
        ))}
      </div>

      {/* CSS */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">css</span>
          <button
            onClick={() => copy(`background: ${gradient.css};`)}
            className="text-xs font-medium transition-colors"
            style={{ color: '#06b6d4' }}
          >
            copy
          </button>
        </div>
        <div className="px-4 py-3 font-mono text-xs text-slate-800 bg-slate-50 break-all">
          background: {gradient.css};
        </div>
      </div>

      {/* Tailwind */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">tailwind</span>
          <button
            onClick={() => copy(gradient.tailwind)}
            className="text-xs font-medium transition-colors"
            style={{ color: '#06b6d4' }}
          >
            copy
          </button>
        </div>
        <div className="px-4 py-3 font-mono text-xs text-slate-800 bg-slate-50 break-all">
          {gradient.tailwind}
        </div>
      </div>
    </div>
  );
}

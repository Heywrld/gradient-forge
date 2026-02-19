'use client';

import type { ExtractedBrand } from '@/types/gradient';

const CONFIDENCE_STYLES = {
  high:   { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0', label: 'high confidence' },
  medium: { bg: '#fefce8', text: '#ca8a04', border: '#fef08a', label: 'review colors' },
  low:    { bg: '#fff7ed', text: '#ea580c', border: '#fed7aa', label: 'verify manually' },
};

const PERSONALITY_LABELS = {
  subtle:    'subtle',
  energetic: 'energetic',
  elegant:   'elegant',
  techy:     'techy',
};

interface Props {
  result: ExtractedBrand;
  fileName: string;
  onConfirm: () => void;
  onEdit: () => void;
  onReset: () => void;
}

interface SwatchProps {
  color: string;
  label: string;
}

function Swatch({ color, label }: SwatchProps) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-6 h-6 rounded-md border border-slate-200 shrink-0 block"
        style={{ background: color }}
      />
      <div className="min-w-0">
        <p className="text-xs text-slate-400 leading-none mb-0.5">{label}</p>
        <p className="text-xs font-mono font-medium text-slate-700">{color}</p>
      </div>
    </div>
  );
}

export function ExtractedBrandConfirm({ result, fileName, onConfirm, onEdit, onReset }: Props) {
  const confidence = CONFIDENCE_STYLES[result.confidence];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <p className="text-sm font-semibold text-slate-700 truncate">
            {result.brandName ?? fileName}
          </p>
        </div>
        <button onClick={onReset} className="text-xs text-slate-400 hover:text-slate-600 shrink-0 ml-2">
          ✕
        </button>
      </div>

      {/* Colors */}
      <div className="px-4 py-3 space-y-2.5">
        <Swatch color={result.colors.primary} label="primary" />
        <Swatch color={result.colors.secondary} label="secondary" />
        {result.colors.accent && (
          <Swatch color={result.colors.accent} label="accent" />
        )}
        {result.colors.neutral && (
          <Swatch color={result.colors.neutral} label="neutral" />
        )}
      </div>

      {/* Meta row */}
      <div className="px-4 pb-3 flex items-center gap-2 flex-wrap">
        {/* Confidence badge */}
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border"
          style={{ background: confidence.bg, color: confidence.text, borderColor: confidence.border }}
        >
          {confidence.label}
        </span>

        {/* Personality badge */}
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-50 text-slate-600">
          {PERSONALITY_LABELS[result.personality]}
        </span>
      </div>

      {/* Reasoning */}
      {result.reasoning && (
        <div className="px-4 pb-3">
          <p className="text-xs text-slate-400 leading-relaxed">{result.reasoning}</p>
        </div>
      )}

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2">
        <button
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors"
          style={{ background: '#ff6b35' }}
          onMouseEnter={e => ((e.target as HTMLElement).style.background = '#f7522f')}
          onMouseLeave={e => ((e.target as HTMLElement).style.background = '#ff6b35')}
        >
          use these colors
        </button>
        <button
          onClick={onEdit}
          className="px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          edit
        </button>
      </div>
    </div>
  );
}

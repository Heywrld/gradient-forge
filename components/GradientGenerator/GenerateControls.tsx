'use client';

import type { GradientContext, GradientPersonality, GradientMode } from '@/types/gradient';

const CONTEXTS: { value: GradientContext; label: string }[] = [
  { value: 'hero', label: 'hero' },
  { value: 'card', label: 'card' },
  { value: 'button', label: 'button' },
  { value: 'accent', label: 'accent' },
  { value: 'loading', label: 'loading' },
];

const PERSONALITIES: { value: GradientPersonality; label: string; desc: string }[] = [
  { value: 'subtle',    label: 'subtle',    desc: 'gentle, barely-there' },
  { value: 'energetic', label: 'energetic', desc: 'bold and vivid' },
  { value: 'elegant',   label: 'elegant',   desc: 'refined, premium' },
  { value: 'techy',     label: 'techy',     desc: 'sharp, futuristic' },
];

interface Props {
  context: GradientContext;
  personality: GradientPersonality;
  mode: GradientMode;
  onContextChange: (v: GradientContext) => void;
  onPersonalityChange: (v: GradientPersonality) => void;
  onModeChange: (v: GradientMode) => void;
}

export function GenerateControls({
  context,
  personality,
  mode,
  onContextChange,
  onPersonalityChange,
  onModeChange,
}: Props) {
  return (
    <div className="space-y-5">
      {/* Use case */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          use case
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CONTEXTS.map((c) => (
            <button
              key={c.value}
              onClick={() => onContextChange(c.value)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border"
              style={
                context === c.value
                  ? { background: '#ff6b35', color: '#fff', borderColor: '#ff6b35' }
                  : { background: '#fff', color: '#64748b', borderColor: '#e2e8f0' }
              }
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Personality */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          personality
        </label>
        <div className="grid grid-cols-2 gap-2">
          {PERSONALITIES.map((p) => (
            <button
              key={p.value}
              onClick={() => onPersonalityChange(p.value)}
              className="p-2.5 rounded-lg text-left transition-colors border"
              style={
                personality === p.value
                  ? { background: 'rgba(255,107,53,0.06)', borderColor: '#ff6b35', color: '#0f172a' }
                  : { background: '#fff', borderColor: '#e2e8f0', color: '#64748b' }
              }
            >
              <p className="text-sm font-semibold">{p.label}</p>
              <p className="text-xs mt-0.5 opacity-70">{p.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Mode */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          color mode
        </label>
        <div className="flex gap-2">
          {(['light', 'dark'] as GradientMode[]).map((m) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors border"
              style={
                mode === m
                  ? { background: '#ff6b35', color: '#fff', borderColor: '#ff6b35' }
                  : { background: '#fff', color: '#64748b', borderColor: '#e2e8f0' }
              }
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

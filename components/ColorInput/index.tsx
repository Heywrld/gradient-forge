'use client';

import { useState, useEffect } from 'react';
import type { BrandPalette } from '@/types/gradient';

interface Props {
  palette: BrandPalette;
  onChange: (palette: BrandPalette) => void;
}

interface ColorFieldProps {
  label: string;
  value: string;
  required?: boolean;
  onChange: (v: string) => void;
}

function ColorField({ label, value, required, onChange }: ColorFieldProps) {
  const [text, setText] = useState(value);
  const isValid = /^#[0-9a-fA-F]{6}$/.test(text);

  // Sync internal state when value prop changes externally (e.g., from PDF extraction)
  useEffect(() => {
    setText(value);
  }, [value]);

  function handleBlur() {
    if (isValid) onChange(text);
    else setText(value);
  }

  // Provide a default color for the color input when value is empty (required by HTML spec)
  const colorInputValue = (isValid ? text : value) || '#000000';

  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={colorInputValue}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value);
        }}
        className="w-9 h-9 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <label className="block text-xs font-medium text-slate-500 mb-1">
          {label}
          {required && <span className="text-slate-400 ml-1">*</span>}
        </label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="#ff6b35"
          className="w-full bg-white border-2 rounded-lg px-3 py-1.5 text-sm font-mono outline-none transition-colors"
          style={{
            borderColor: !isValid && text ? '#fca5a5' : '#e2e8f0',
            color: !isValid && text ? '#dc2626' : '#0f172a',
          }}
          onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = '#ff6b35'; }}
          onBlur={(e) => {
            handleBlur();
            (e.target as HTMLInputElement).style.borderColor = isValid ? '#e2e8f0' : '#fca5a5';
          }}
        />
      </div>
    </div>
  );
}

export function ColorInput({ palette, onChange }: Props) {
  const [additionalColors, setAdditionalColors] = useState<Array<{ label: string; color: string }>>(
    palette.additional ?? []
  );

  // Sync additionalColors with palette prop when it changes externally (e.g., from PDF extraction)
  useEffect(() => {
    setAdditionalColors(palette.additional ?? []);
  }, [palette.additional]);

  function update(field: keyof BrandPalette, value: string) {
    onChange({ ...palette, [field]: value || undefined });
  }

  function addAdditionalColor() {
    const newColor = { label: `Color ${additionalColors.length + 1}`, color: '#000000' };
    const updated = [...additionalColors, newColor];
    setAdditionalColors(updated);
    onChange({ ...palette, additional: updated });
  }

  function removeAdditionalColor(index: number) {
    const updated = additionalColors.filter((_, i) => i !== index);
    setAdditionalColors(updated);
    onChange({ ...palette, additional: updated.length > 0 ? updated : undefined });
  }

  function updateAdditionalColor(index: number, field: 'label' | 'color', value: string) {
    const updated = additionalColors.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setAdditionalColors(updated);
    onChange({ ...palette, additional: updated });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">brand colors</h2>
      <div className="space-y-3">
        <ColorField
          label="primary"
          value={palette.primary}
          required
          onChange={(v) => update('primary', v)}
        />
        <ColorField
          label="secondary"
          value={palette.secondary}
          required
          onChange={(v) => update('secondary', v)}
        />
        <ColorField
          label="accent"
          value={palette.accent ?? ''}
          onChange={(v) => update('accent', v)}
        />
        <ColorField
          label="neutral"
          value={palette.neutral ?? ''}
          onChange={(v) => update('neutral', v)}
        />

        {/* Additional colors */}
        {additionalColors.map((item, index) => (
          <div key={index} className="flex items-start gap-2">
            <div className="flex-1">
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateAdditionalColor(index, 'label', e.target.value)}
                placeholder="Color name"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 outline-none transition-colors mb-1.5 focus:border-slate-400"
              />
              <ColorField
                label={item.label || `Color ${index + 1}`}
                value={item.color}
                onChange={(v) => updateAdditionalColor(index, 'color', v)}
              />
            </div>
            <button
              onClick={() => removeAdditionalColor(index)}
              className="mt-6 px-2 py-1 text-xs text-slate-400 hover:text-red-600 transition-colors"
              title="Remove color"
            >
              ✕
            </button>
          </div>
        ))}

        {/* Add color button */}
        <button
          onClick={addAdditionalColor}
          className="w-full py-2 px-3 rounded-lg border-2 border-dashed border-slate-300 text-xs font-medium text-slate-600 hover:border-slate-400 hover:text-slate-700 transition-colors flex items-center justify-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add color
        </button>
      </div>
    </div>
  );
}

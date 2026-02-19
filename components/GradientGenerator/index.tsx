'use client';

import { useState } from 'react';
import { ColorInput } from '@/components/ColorInput';
import { GradientCanvas } from '@/components/GradientGenerator/GradientCanvas';
import { GenerateControls } from '@/components/GradientGenerator/GenerateControls';
import { GradientMeta } from '@/components/GradientGenerator/GradientMeta';
import { PdfUpload } from '@/components/PdfUpload';
import { Preview } from '@/components/Preview';
import { Export } from '@/components/Export';
import type {
  BrandPalette,
  Gradient,
  GradientContext,
  GradientPersonality,
  GradientMode,
  GenerateStreamEvent,
  ExtractedBrand,
} from '@/types/gradient';

export function GradientGenerator() {
  const [palette, setPalette] = useState<BrandPalette>({
    primary: '#ff6b35',
    secondary: '#06b6d4',
  });
  const [context, setContext] = useState<GradientContext>('hero');
  const [personality, setPersonality] = useState<GradientPersonality>('elegant');
  const [mode, setMode] = useState<GradientMode>('light');
  const [gradient, setGradient] = useState<Gradient | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [colorsApplied, setColorsApplied] = useState(false);

  function handleBrandExtracted(brand: ExtractedBrand) {
    setPalette({
      primary: brand.colors.primary,
      secondary: brand.colors.secondary,
      accent: brand.colors.accent ?? undefined,
      neutral: brand.colors.neutral ?? undefined,
    });
    setPersonality(brand.personality);
    // Show success feedback
    setColorsApplied(true);
    setTimeout(() => setColorsApplied(false), 3000);
  }

  async function generate() {
    setIsGenerating(true);
    setError(null);
    setGradient(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ palette, context, personality, mode }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('no response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          const event = JSON.parse(raw) as GenerateStreamEvent;
          if (event.type === 'gradient' && event.gradient) {
            setGradient(event.gradient);
          } else if (event.type === 'error') {
            throw new Error(event.message ?? 'generation failed');
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'something went wrong');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg width="28" height="28" viewBox="0 0 160 76" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="h-bar1" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ff6b35"/>
                  <stop offset="100%" stopColor="#f59e0b"/>
                </linearGradient>
                <linearGradient id="h-bar2" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#10b981"/>
                  <stop offset="100%" stopColor="#06b6d4"/>
                </linearGradient>
                <linearGradient id="h-bar3" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#8b5cf6"/>
                  <stop offset="100%" stopColor="#f43f5e"/>
                </linearGradient>
              </defs>
              <rect x="0" y="0"  width="160" height="16" rx="8" fill="url(#h-bar1)"/>
              <rect x="0" y="30" width="160" height="16" rx="8" fill="url(#h-bar2)"/>
              <rect x="0" y="60" width="160" height="16" rx="8" fill="url(#h-bar3)"/>
            </svg>
            <span className="text-xl font-bold text-slate-900 tracking-tight">gradientforge</span>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 flex-col lg:flex-row max-w-7xl mx-auto w-full">
        {/* Left sidebar */}
        <aside className="w-full lg:w-80 shrink-0 p-6 flex flex-col gap-5 border-b lg:border-b-0 lg:border-r border-slate-200">

          {/* PDF import — sits above manual inputs */}
          <PdfUpload onConfirm={handleBrandExtracted} />

          <div className="border-t border-slate-200" />

          {/* Manual color inputs */}
          <div className="relative">
            {colorsApplied && (
              <div className="absolute -top-2 left-0 right-0 flex items-center justify-center animate-slide-up">
                <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-sm">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <span className="text-xs font-medium text-green-700">Colors applied</span>
                </div>
              </div>
            )}
            <ColorInput palette={palette} onChange={setPalette} />
          </div>

          <div className="border-t border-slate-200" />

          <GenerateControls
            context={context}
            personality={personality}
            mode={mode}
            onContextChange={setContext}
            onPersonalityChange={setPersonality}
            onModeChange={setMode}
          />

          <button
            onClick={generate}
            disabled={isGenerating}
            className="w-full py-3 px-4 rounded-lg font-semibold text-white text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: isGenerating ? '#f7522f' : '#ff6b35' }}
            onMouseEnter={e => !isGenerating && ((e.target as HTMLElement).style.background = '#f7522f')}
            onMouseLeave={e => !isGenerating && ((e.target as HTMLElement).style.background = '#ff6b35')}
          >
            {isGenerating ? 'generating…' : 'generate gradient'}
          </button>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </aside>

        {/* Main canvas */}
        <main className="flex-1 flex flex-col items-center p-8 gap-6 overflow-y-auto">
          <GradientCanvas gradient={gradient} isGenerating={isGenerating} />
          {gradient && (
            <div className="w-full space-y-6">
              <GradientMeta gradient={gradient} palette={palette} />
              <Preview gradient={gradient} palette={palette} />
              <Export gradient={gradient} palette={palette} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

'use client';

import type { Gradient } from '@/types/gradient';

interface Props {
  gradient: Gradient | null;
  isGenerating: boolean;
}

export function GradientCanvas({ gradient, isGenerating }: Props) {
  if (isGenerating) {
    return (
      <div className="w-full max-w-2xl">
        <div className="aspect-video rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
          <div className="text-center">
            <div
              className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-3"
              style={{ borderColor: '#ff6b35', borderTopColor: 'transparent' }}
            />
            <p className="text-sm text-slate-500">generating your gradient…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!gradient) {
    return (
      <div className="w-full max-w-2xl">
        <div
          className="aspect-video rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #fff5f1 0%, #f0fdfa 100%)' }}
        >
          <div className="text-center text-slate-400">
            {/* Three bars icon — matches the logo concept */}
            <div className="flex flex-col gap-1.5 mx-auto mb-4 w-12">
              <div className="h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg, #ff6b35, #f59e0b)' }} />
              <div className="h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg, #10b981, #06b6d4)' }} />
              <div className="h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg, #8b5cf6, #f43f5e)' }} />
            </div>
            <p className="text-sm font-medium text-slate-500">your gradient will appear here</p>
            <p className="text-xs mt-1 text-slate-400">enter brand colors and hit generate</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl animate-fade-in">
      <div
        className="aspect-video rounded-xl shadow-sm"
        style={{ background: gradient.css }}
      />
      <p className="text-center text-sm font-semibold text-slate-600 mt-3">{gradient.name}</p>
    </div>
  );
}

'use client';

import { useState } from 'react';
import type { Gradient, BrandPalette } from '@/types/gradient';

interface Props {
  gradient: Gradient;
  palette: BrandPalette;
  brandName?: string;
}

export function Export({ gradient, palette, brandName = 'Brand' }: Props) {
  const [isExporting, setIsExporting] = useState(false);

  async function exportPdf() {
    setIsExporting(true);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gradient, palette, brandName }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Export failed');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gradient-${gradient.name.toLowerCase().replace(/\s+/g, '-')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      alert(err instanceof Error ? err.message : 'Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Export</h3>
          <p className="text-sm text-slate-500 mt-1">
            Download a professional PDF style guide
          </p>
        </div>
        <button
          onClick={exportPdf}
          disabled={isExporting}
          className="px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white"
          style={{ background: isExporting ? '#06b6d4' : '#06b6d4' }}
        >
          {isExporting ? 'Generating...' : 'Export PDF'}
        </button>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <p className="text-xs text-slate-600">
          The PDF includes gradient preview, CSS/Tailwind code, color stops, accessibility metrics, and brand palette reference.
        </p>
      </div>
    </div>
  );
}

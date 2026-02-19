'use client';

import { useRef, useState } from 'react';
import type { ExtractedBrand } from '@/types/gradient';
import { ExtractedBrandConfirm } from './ExtractedBrandConfirm';

type UploadState =
  | { status: 'idle' }
  | { status: 'uploading'; fileName: string }
  | { status: 'extracted'; result: ExtractedBrand; fileName: string }
  | { status: 'error'; message: string };

interface Props {
  onConfirm: (brand: ExtractedBrand) => void;
}

export function PdfUpload({ onConfirm }: Props) {
  const [state, setState] = useState<UploadState>({ status: 'idle' });
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function processFile(file: File) {
    const validTypes = ['application/pdf', 'text/plain', 'text/markdown'];
    const validExts = ['.pdf', '.md', '.txt'];
    const hasValidType = validTypes.includes(file.type) || validExts.some(e => file.name.endsWith(e));

    if (!hasValidType) {
      setState({ status: 'error', message: 'drop a PDF or markdown brand guide' });
      return;
    }

    setState({ status: 'uploading', fileName: file.name });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/palette/extract', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setState({ status: 'error', message: data.error ?? 'extraction failed' });
        return;
      }

      setState({ status: 'extracted', result: data.extracted, fileName: file.name });
    } catch {
      setState({ status: 'error', message: 'network error — try again' });
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset so same file can be re-uploaded
    e.target.value = '';
  }

  function reset() {
    setState({ status: 'idle' });
  }

  // Confirmation state — show the extracted brand panel
  if (state.status === 'extracted') {
    return (
      <ExtractedBrandConfirm
        result={state.result}
        fileName={state.fileName}
        onConfirm={() => {
          onConfirm(state.result);
          reset(); // Close the card after applying colors
        }}
        onEdit={() => {
          // Apply colors and close so user can edit in ColorInput
          onConfirm(state.result);
          reset();
        }}
        onReset={reset}
      />
    );
  }

  return (
    <div className="space-y-2">
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className="relative cursor-pointer rounded-xl border-2 border-dashed transition-colors px-4 py-4 text-center"
        style={{
          borderColor: isDragging ? '#ff6b35' : '#e2e8f0',
          background: isDragging ? 'rgba(255,107,53,0.04)' : '#fff',
        }}
      >
        {state.status === 'uploading' ? (
          <div className="flex items-center justify-center gap-2">
            <div
              className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: '#ff6b35', borderTopColor: 'transparent' }}
            />
            <span className="text-sm text-slate-500">reading {state.fileName}…</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {/* PDF icon */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'rgba(255,107,53,0.1)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff6b35" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10,9 9,9 8,9"/>
              </svg>
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-slate-700">import brand guide</p>
              <p className="text-xs text-slate-400">pdf, md, or txt · max 20mb</p>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.md,.txt,text/plain,text/markdown,application/pdf"
          className="hidden"
          onChange={handleFileInput}
        />
      </div>

      {/* Error */}
      {state.status === 'error' && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <span className="text-red-500 text-xs mt-0.5">⚠</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-red-600">{state.message}</p>
          </div>
          <button onClick={reset} className="text-xs text-red-400 hover:text-red-600 shrink-0">
            retry
          </button>
        </div>
      )}
    </div>
  );
}

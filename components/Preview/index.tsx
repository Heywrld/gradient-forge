'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { Gradient, BrandPalette } from '@/types/gradient';

type DeviceType = 'iphone' | 'pixel' | 'ipad';

interface Props {
  gradient: Gradient;
  palette: BrandPalette;
}

export function Preview({ gradient, palette }: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>('iphone');

  async function createPreview() {
    setIsCreating(true);
    try {
      const res = await fetch('/api/preview/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gradient, palette }),
      });

      if (!res.ok) throw new Error('Failed to create preview');

      const { previewUrl: url } = await res.json();
      setPreviewUrl(url);
    } catch (err) {
      console.error('Failed to create preview:', err);
    } finally {
      setIsCreating(false);
    }
  }

  const deviceConfig = {
    iphone: { width: 375, height: 812, name: 'iPhone 14 Pro', scale: 0.8 },
    pixel: { width: 412, height: 915, name: 'Pixel 7', scale: 0.75 },
    ipad: { width: 810, height: 1080, name: 'iPad Pro', scale: 0.5 },
  };

  const config = deviceConfig[selectedDevice];

  return (
    <div className="w-full max-w-4xl space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Mobile Preview</h3>
          <p className="text-sm text-slate-500 mt-1">
            Test your gradient on real devices via QR code
          </p>
        </div>
        {!previewUrl && (
          <button
            onClick={createPreview}
            disabled={isCreating}
            className="px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white"
            style={{ background: isCreating ? '#06b6d4' : '#06b6d4' }}
          >
            {isCreating ? 'Creating...' : 'Generate Preview'}
          </button>
        )}
      </div>

      {previewUrl ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Device Frames */}
          <div className="space-y-4">
            {/* Device Selector */}
            <div className="flex gap-2">
              {(['iphone', 'pixel', 'ipad'] as DeviceType[]).map((device) => (
                <button
                  key={device}
                  onClick={() => setSelectedDevice(device)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedDevice === device
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {deviceConfig[device].name}
                </button>
              ))}
            </div>

            {/* Device Frame */}
            <div className="flex items-center justify-center p-8 bg-slate-100 rounded-2xl">
              <div
                className="relative rounded-[2.5rem] shadow-2xl overflow-hidden"
                style={{
                  width: config.width * config.scale,
                  height: config.height * config.scale,
                  background: gradient.css,
                  border: '8px solid #1a1a1a',
                }}
              >
                {/* Notch (iPhone) */}
                {selectedDevice === 'iphone' && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10" />
                )}

                {/* Status bar area */}
                <div className="absolute top-0 left-0 right-0 h-12 bg-black/20 backdrop-blur-sm flex items-center justify-between px-4 text-white text-xs font-medium">
                  <span>9:41</span>
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-2 border border-white rounded-sm">
                      <div className="w-3 h-1.5 bg-white rounded-sm m-0.5" />
                    </div>
                    <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
                      <rect x="0" y="0" width="16" height="12" rx="1" fill="white" />
                    </svg>
                  </div>
                </div>

                {/* Content area */}
                <div className="absolute inset-0 flex items-center justify-center pt-12">
                  <div className="text-center px-6">
                    <h4 className="text-white text-xl font-bold mb-2" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                      {gradient.name}
                    </h4>
                    <p className="text-white/80 text-sm" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>
                      {gradient.context} · {gradient.personality}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-2">Scan to Preview</h4>
              <p className="text-xs text-slate-500 mb-4">
                Scan this QR code with your phone to see the gradient on your device
              </p>
            </div>

            <div className="flex items-center justify-center p-6 bg-white border border-slate-200 rounded-xl">
              <QRCodeSVG
                value={previewUrl}
                size={200}
                level="M"
                includeMargin={true}
                fgColor="#0f172a"
                bgColor="#ffffff"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-xs font-medium text-slate-500 mb-1">Preview URL</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono text-slate-700 break-all">
                  {previewUrl}
                </code>
                <button
                  onClick={() => navigator.clipboard.writeText(previewUrl)}
                  className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-xs text-amber-800">
                <strong>Note:</strong> Preview links expire after 24 hours
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600">
            Click "Generate Preview" to create a shareable mobile preview link with QR code
          </p>
        </div>
      )}
    </div>
  );
}

import React, { useState, useCallback, useRef, useEffect } from 'react';

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

interface DevicePreset {
  name: string;
  shortName: string;
  width: number;
  height: number;
  type: 'phone' | 'tablet' | 'laptop' | 'desktop';
}

const PRESETS: DevicePreset[] = [
  { name: 'iPhone SE', shortName: 'SE', width: 375, height: 667, type: 'phone' },
  { name: 'iPhone 14', shortName: '14', width: 390, height: 844, type: 'phone' },
  { name: 'iPad', shortName: 'iPad', width: 768, height: 1024, type: 'tablet' },
  { name: 'iPad Pro', shortName: 'Pro', width: 1024, height: 1366, type: 'tablet' },
  { name: 'Laptop', shortName: 'Laptop', width: 1366, height: 768, type: 'laptop' },
  { name: 'Desktop', shortName: 'Desktop', width: 1920, height: 1080, type: 'desktop' },
  { name: 'Ultrawide', shortName: 'Ultra', width: 2560, height: 1080, type: 'desktop' },
];

const ZOOM_LEVELS = [50, 75, 100] as const;

// ---------------------------------------------------------------------------
// Small sub-components
// ---------------------------------------------------------------------------

function DeviceIcon({ type }: { type: DevicePreset['type'] }) {
  switch (type) {
    case 'phone':
      return (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
        </svg>
      );
    case 'tablet':
      return (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5h3m-6.75 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.5a2.25 2.25 0 0 0-2.25-2.25H6.75A2.25 2.25 0 0 0 4.5 4.5v15a2.25 2.25 0 0 0 2.25 2.25Z" />
        </svg>
      );
    case 'laptop':
      return (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25A2.25 2.25 0 0 1 5.25 3h13.5A2.25 2.25 0 0 1 21 5.25Z" />
        </svg>
      );
    case 'desktop':
      return (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25A2.25 2.25 0 0 1 5.25 3h13.5A2.25 2.25 0 0 1 21 5.25Z" />
        </svg>
      );
  }
}

function RotateIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.678 48.678 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3-3 3" />
    </svg>
  );
}

function CompareIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6Z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Device frame
// ---------------------------------------------------------------------------

interface DeviceFrameProps {
  width: number;
  height: number;
  type: DevicePreset['type'];
  url: string;
  zoom: number;
  label: string;
  onIframeError: () => void;
}

function DeviceFrame({ width, height, type, url, zoom, label, onIframeError }: DeviceFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loadError, setLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setLoadError(false);
    setIsLoading(true);
  }, [url]);

  const scale = zoom / 100;
  const isPhone = type === 'phone';
  const isTablet = type === 'tablet';
  const bezelPadding = isPhone ? 12 : isTablet ? 10 : 6;
  const borderRadius = isPhone ? 36 : isTablet ? 24 : 12;
  const notchWidth = isPhone ? 100 : 0;

  const scaledWidth = width * scale;
  const scaledHeight = height * scale;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Device label */}
      <div className="flex items-center gap-2 text-xs text-neutral-400">
        <span className="font-medium text-neutral-300">{label}</span>
        <span className="text-neutral-600">
          {width}&times;{height}
        </span>
      </div>

      {/* Device frame */}
      <div
        className="relative flex-shrink-0"
        style={{
          width: scaledWidth + bezelPadding * 2,
          height: scaledHeight + bezelPadding * 2 + (isPhone ? 4 : 0),
        }}
      >
        {/* Bezel */}
        <div
          className="absolute inset-0 border-2 border-neutral-700 bg-neutral-800 shadow-2xl shadow-black/40"
          style={{ borderRadius }}
        />

        {/* Notch (phones only) */}
        {isPhone && notchWidth > 0 && (
          <div
            className="absolute left-1/2 top-0 z-10 -translate-x-1/2 bg-neutral-800"
            style={{
              width: notchWidth * scale,
              height: 20 * scale,
              borderBottomLeftRadius: 12 * scale,
              borderBottomRightRadius: 12 * scale,
            }}
          />
        )}

        {/* Iframe container */}
        <div
          className="absolute overflow-hidden bg-white"
          style={{
            top: bezelPadding,
            left: bezelPadding,
            width: scaledWidth,
            height: scaledHeight,
            borderRadius: Math.max(borderRadius - bezelPadding, 4),
          }}
        >
          {loadError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-neutral-900 px-4 text-center">
              <div className="rounded-full bg-red-500/10 p-3">
                <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
              </div>
              <p className="text-xs font-medium text-neutral-300">Cannot load in iframe</p>
              <p className="text-[10px] text-neutral-500 leading-relaxed">
                This site blocks iframe embedding via X-Frame-Options or CSP headers.
              </p>
            </div>
          ) : (
            <>
              {isLoading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-neutral-900">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                </div>
              )}
              <iframe
                ref={iframeRef}
                src={url}
                title={`Preview at ${width}x${height}`}
                className="origin-top-left border-0"
                style={{
                  width: width,
                  height: height,
                  transform: `scale(${scale})`,
                }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                loading="lazy"
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setLoadError(true);
                  setIsLoading(false);
                  onIframeError();
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ResponsivePreview() {
  const [url, setUrl] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState('');
  const [activePresetIndex, setActivePresetIndex] = useState(0);
  const [isRotated, setIsRotated] = useState(false);
  const [zoom, setZoom] = useState<(typeof ZOOM_LEVELS)[number]>(75);
  const [compareMode, setCompareMode] = useState(false);
  const [comparePresets, setComparePresets] = useState<number[]>([0, 2, 4]); // SE, iPad, Laptop
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [iframeBlocked, setIframeBlocked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Current dimensions
  const activePreset = PRESETS[activePresetIndex];
  const baseWidth = isCustom ? (parseInt(customWidth) || 375) : activePreset.width;
  const baseHeight = isCustom ? (parseInt(customHeight) || 667) : activePreset.height;
  const currentWidth = isRotated ? baseHeight : baseWidth;
  const currentHeight = isRotated ? baseWidth : baseHeight;
  const currentType = isCustom ? 'laptop' as const : activePreset.type;

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }
    setSubmittedUrl(finalUrl);
    setIframeBlocked(false);
  }, [url]);

  const handlePresetClick = useCallback((index: number) => {
    if (compareMode) {
      setComparePresets(prev => {
        if (prev.includes(index)) {
          if (prev.length <= 2) return prev; // minimum 2
          return prev.filter(i => i !== index);
        }
        if (prev.length >= 3) return prev; // maximum 3
        return [...prev, index].sort((a, b) => a - b);
      });
    } else {
      setActivePresetIndex(index);
      setIsCustom(false);
    }
  }, [compareMode]);

  const handleCustomApply = useCallback(() => {
    if (customWidth && customHeight) {
      setIsCustom(true);
    }
  }, [customWidth, customHeight]);

  const toggleCompareMode = useCallback(() => {
    setCompareMode(prev => !prev);
    if (!compareMode) {
      // entering compare mode - reset to 3 sensible defaults
      setComparePresets([0, 2, 4]);
    }
  }, [compareMode]);

  // Auto-fit zoom for compare mode
  const getAutoZoom = useCallback((deviceWidth: number, containerWidth: number, deviceCount: number) => {
    const gap = 32;
    const availablePerDevice = (containerWidth - gap * (deviceCount - 1)) / deviceCount;
    const neededScale = availablePerDevice / (deviceWidth + 30); // 30 for bezel
    return Math.min(Math.max(Math.floor(neededScale * 100), 25), 100);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* URL Input */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
            <svg className="h-4 w-4 text-neutral-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
            </svg>
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter URL (e.g. example.com)"
            className="w-full rounded-xl border border-neutral-800 bg-neutral-900/80 py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 active:scale-[0.98]"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
          Preview
        </button>
      </form>

      {/* Controls bar */}
      <div className="flex flex-col gap-3">
        {/* Device presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-neutral-500 uppercase tracking-wider">Devices</span>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset, index) => {
              const isActive = compareMode
                ? comparePresets.includes(index)
                : (!isCustom && activePresetIndex === index);

              return (
                <button
                  key={preset.name}
                  onClick={() => handlePresetClick(index)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/40'
                      : 'bg-neutral-800/60 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
                  }`}
                  title={`${preset.name} (${preset.width}x${preset.height})`}
                >
                  <DeviceIcon type={preset.type} />
                  <span className="hidden sm:inline">{preset.name}</span>
                  <span className="sm:hidden">{preset.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Second row: Custom size, zoom, rotate, compare */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Custom dimensions */}
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-neutral-500 uppercase tracking-wider">Custom</span>
            <input
              type="number"
              value={customWidth}
              onChange={(e) => setCustomWidth(e.target.value)}
              placeholder="W"
              className="w-16 rounded-lg border border-neutral-800 bg-neutral-900/80 px-2 py-1.5 text-xs text-white placeholder-neutral-600 outline-none transition focus:border-violet-500/50"
            />
            <span className="text-xs text-neutral-600">&times;</span>
            <input
              type="number"
              value={customHeight}
              onChange={(e) => setCustomHeight(e.target.value)}
              placeholder="H"
              className="w-16 rounded-lg border border-neutral-800 bg-neutral-900/80 px-2 py-1.5 text-xs text-white placeholder-neutral-600 outline-none transition focus:border-violet-500/50"
            />
            <button
              onClick={handleCustomApply}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                isCustom
                  ? 'bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/40'
                  : 'bg-neutral-800/60 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
              }`}
            >
              Apply
            </button>
          </div>

          {/* Divider */}
          <div className="h-5 w-px bg-neutral-800" />

          {/* Zoom */}
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-neutral-500 uppercase tracking-wider">Zoom</span>
            {ZOOM_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => setZoom(level)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  zoom === level
                    ? 'bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/40'
                    : 'bg-neutral-800/60 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
                }`}
              >
                {level}%
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="h-5 w-px bg-neutral-800" />

          {/* Rotate */}
          <button
            onClick={() => setIsRotated(!isRotated)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              isRotated
                ? 'bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/40'
                : 'bg-neutral-800/60 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
            }`}
            title="Rotate (swap width and height)"
          >
            <RotateIcon />
            <span className="hidden sm:inline">Rotate</span>
          </button>

          {/* Compare */}
          <button
            onClick={toggleCompareMode}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              compareMode
                ? 'bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/40'
                : 'bg-neutral-800/60 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
            }`}
            title="Side-by-side comparison (select 2-3 devices)"
          >
            <CompareIcon />
            <span className="hidden sm:inline">Compare</span>
          </button>
        </div>

        {/* Compare mode hint */}
        {compareMode && (
          <div className="flex items-center gap-2 rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-300">
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
            </svg>
            <span>
              Compare mode: click 2-3 device presets to show them side by side. Currently showing {comparePresets.length} devices.
            </span>
          </div>
        )}
      </div>

      {/* X-Frame-Options warning */}
      {iframeBlocked && (
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
          <div className="flex items-start gap-3">
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-yellow-300">
                This site may block iframe embedding
              </p>
              <p className="text-xs text-yellow-400/70 leading-relaxed">
                Many sites use <code className="rounded bg-yellow-500/10 px-1 py-0.5 font-mono text-[11px]">X-Frame-Options</code> or{' '}
                <code className="rounded bg-yellow-500/10 px-1 py-0.5 font-mono text-[11px]">Content-Security-Policy</code> headers to prevent iframe embedding.
                Try your own sites, localhost URLs, or sites that allow embedding. Browser DevTools responsive mode is an alternative for restricted sites.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Preview area */}
      <div ref={containerRef} className="relative min-h-[400px] w-full">
        {!submittedUrl ? (
          /* Empty state */
          <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/30 text-center">
            <div className="rounded-2xl bg-neutral-800/50 p-5">
              <svg className="mx-auto h-10 w-10 text-neutral-600" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25A2.25 2.25 0 0 1 5.25 3h13.5A2.25 2.25 0 0 1 21 5.25Z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-300">Enter a URL to preview</p>
              <p className="mt-1 text-xs text-neutral-500">See how any website looks across different screen sizes</p>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {['example.com', 'tailwindcss.com', 'astro.build'].map((site) => (
                <button
                  key={site}
                  onClick={() => {
                    setUrl(site);
                    setSubmittedUrl('https://' + site);
                  }}
                  className="rounded-lg border border-neutral-800 bg-neutral-900/60 px-3 py-1.5 text-xs text-neutral-400 transition hover:border-neutral-700 hover:text-neutral-200"
                >
                  {site}
                </button>
              ))}
            </div>
          </div>
        ) : compareMode ? (
          /* Compare mode */
          <div className="flex flex-wrap items-start justify-center gap-8 overflow-x-auto pb-4">
            {comparePresets.map((presetIndex) => {
              const preset = PRESETS[presetIndex];
              const w = isRotated ? preset.height : preset.width;
              const h = isRotated ? preset.width : preset.height;
              // Auto-calculate zoom for compare mode to fit nicely
              const containerWidth = containerRef.current?.clientWidth || 1200;
              const autoZoom = getAutoZoom(w, containerWidth, comparePresets.length);
              const effectiveZoom = Math.min(zoom, autoZoom);

              return (
                <DeviceFrame
                  key={`${preset.name}-${w}x${h}`}
                  width={w}
                  height={h}
                  type={preset.type}
                  url={submittedUrl}
                  zoom={effectiveZoom}
                  label={preset.name}
                  onIframeError={() => setIframeBlocked(true)}
                />
              );
            })}
          </div>
        ) : (
          /* Single device mode */
          <div className="flex justify-center overflow-auto pb-4">
            <DeviceFrame
              width={currentWidth}
              height={currentHeight}
              type={currentType}
              url={submittedUrl}
              zoom={zoom}
              label={isCustom ? 'Custom' : activePreset.name}
              onIframeError={() => setIframeBlocked(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

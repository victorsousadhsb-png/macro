import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { KEY_BY_CODE, getKeyLabel } from '../data/keys';
import { CrosshairConfig, CrosshairProfileSettings } from '../types/macro';

interface CrosshairViewProps {
  config: CrosshairConfig;
  onChange: (next: CrosshairConfig) => void;
  onNotify: (msg: string) => void;
}

export const DEFAULT_CROSSHAIR_PROFILE: CrosshairProfileSettings = {
  r: 251,
  g: 182,
  b: 14,
  a: 255,
  scale: 100,
  offsetX: 0,
  offsetY: 0,
  visibilityKey: '',
  followTilt: false,
  thicknessBonus: 0,
};

export const DEFAULT_CROSSHAIR: CrosshairConfig = {
  ...DEFAULT_CROSSHAIR_PROFILE,
  selectedPreset: 4,
  ownProfilePerCrosshair: false,
  presetOverrides: {},
  fixedEnabled: false,
  rgbEnabled: false,
};

const COLOR_PRESETS: { label: string; r: number; g: number; b: number }[] = [
  { label: 'Dourado', r: 251, g: 182, b: 14 },
  { label: 'Branco', r: 255, g: 255, b: 255 },
  { label: 'Vermelho', r: 239, g: 68, b: 68 },
  { label: 'Verde', r: 34, g: 197, b: 94 },
  { label: 'Ciano', r: 6, g: 182, b: 212 },
  { label: 'Rosa', r: 244, g: 63, b: 158 },
];

export const CROSSHAIR_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;

export function getActiveCrosshairSettings(cfg: CrosshairConfig): CrosshairProfileSettings {
  if (cfg.ownProfilePerCrosshair && cfg.presetOverrides[cfg.selectedPreset]) {
    return cfg.presetOverrides[cfg.selectedPreset];
  }
  return {
    r: cfg.r,
    g: cfg.g,
    b: cfg.b,
    a: cfg.a,
    scale: cfg.scale,
    offsetX: cfg.offsetX,
    offsetY: cfg.offsetY,
    visibilityKey: cfg.visibilityKey,
    followTilt: cfg.followTilt,
    thicknessBonus: cfg.thicknessBonus,
  };
}

export function CrosshairGlyph({
  preset,
  color,
  size = 40,
  thicknessBonus = 0,
}: {
  preset: number;
  color: string;
  size?: number;
  thicknessBonus?: number;
}) {
  const b = thicknessBonus;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {preset === 1 && (
        // Thin classic cross with gap
        <g stroke={color} strokeWidth={1.8 + b} strokeLinecap="square">
          <line x1="20" y1="6" x2="20" y2="15" />
          <line x1="20" y1="25" x2="20" y2="34" />
          <line x1="6" y1="20" x2="15" y2="20" />
          <line x1="25" y1="20" x2="34" y2="20" />
        </g>
      )}
      {preset === 2 && (
        // Compact small cross with gap
        <g stroke={color} strokeWidth={1.8 + b} strokeLinecap="square">
          <line x1="20" y1="10" x2="20" y2="16" />
          <line x1="20" y1="24" x2="20" y2="30" />
          <line x1="10" y1="20" x2="16" y2="20" />
          <line x1="24" y1="20" x2="30" y2="20" />
        </g>
      )}
      {preset === 3 && (
        // Thick bold cross with gap
        <g stroke={color} strokeWidth={3.6 + b} strokeLinecap="square">
          <line x1="20" y1="8" x2="20" y2="15" />
          <line x1="20" y1="25" x2="20" y2="32" />
          <line x1="8" y1="20" x2="15" y2="20" />
          <line x1="25" y1="20" x2="32" y2="20" />
        </g>
      )}
      {preset === 4 && (
        // Fine dot
        <rect x={18.2 - b / 2} y={18.2 - b / 2} width={3.6 + b} height={3.6 + b} rx="0.6" fill={color} />
      )}
      {preset === 5 && (
        // Medium square dot
        <rect x={16.5 - b / 2} y={16.5 - b / 2} width={7 + b} height={7 + b} rx="0.8" fill={color} />
      )}
      {preset === 6 && (
        // Small tight plus (+)
        <g stroke={color} strokeWidth={2.2 + b} strokeLinecap="square">
          <line x1="20" y1="15" x2="20" y2="25" />
          <line x1="15" y1="20" x2="25" y2="20" />
        </g>
      )}
      {preset === 7 && (
        // Thin hollow circle
        <circle cx="20" cy="20" r="6.5" stroke={color} strokeWidth={1.6 + b} />
      )}
      {preset === 8 && (
        // Thick hollow circle
        <circle cx="20" cy="20" r="6.5" stroke={color} strokeWidth={3.4 + b} />
      )}
      {preset === 9 && (
        // Diagonal X cross with gap
        <g stroke={color} strokeWidth={1.8 + b} strokeLinecap="square">
          <line x1="10" y1="10" x2="16" y2="16" />
          <line x1="30" y1="10" x2="24" y2="16" />
          <line x1="10" y1="30" x2="16" y2="24" />
          <line x1="30" y1="30" x2="24" y2="24" />
        </g>
      )}
      {preset === 10 && (
        // Chevron inverted V
        <path
          d="M11 24L20 14L29 24"
          stroke={color}
          strokeWidth={2 + b}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {preset === 11 && (
        // T-shaped cross with gap
        <g stroke={color} strokeWidth={1.9 + b} strokeLinecap="square">
          <line x1="20" y1="24" x2="20" y2="33" />
          <line x1="7" y1="20" x2="16" y2="20" />
          <line x1="24" y1="20" x2="33" y2="20" />
        </g>
      )}
      {preset === 12 && (
        // Circle with inner cross
        <g stroke={color} strokeWidth={1.8 + b} strokeLinecap="square">
          <circle cx="20" cy="20" r="10" />
          <line x1="20" y1="13" x2="20" y2="27" />
          <line x1="13" y1="20" x2="27" y2="20" />
        </g>
      )}
      {preset === 13 && (
        // Medium hollow ring
        <circle cx="20" cy="20" r="5.8" stroke={color} strokeWidth={2.5 + b} />
      )}
    </svg>
  );
}

export function useRgbCycle(enabled: boolean): string | null {
  const [hue, setHue] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let last = performance.now();
    function tick(now: number) {
      const dt = now - last;
      last = now;
      setHue((h) => (h + dt * 0.14) % 360);
      raf = window.requestAnimationFrame(tick);
    }
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [enabled]);

  if (!enabled) return null;
  return `hsl(${Math.round(hue)}, 95%, 56%)`;
}

function clampByte(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function CrosshairView({ config, onChange, onNotify }: CrosshairViewProps) {
  const [capturingVisKey, setCapturingVisKey] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [tiltOffset, setTiltOffset] = useState(0);
  const rgbColor = useRgbCycle(config.rgbEnabled);

  const active = getActiveCrosshairSettings(config);
  const rgbaColor = `rgba(${active.r}, ${active.g}, ${active.b}, ${(active.a / 255).toFixed(2)})`;
  const renderColor = rgbColor ?? rgbaColor;

  // Capture visibility key
  useEffect(() => {
    if (!capturingVisKey) return;
    function onKey(e: KeyboardEvent) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        updateActive({ visibilityKey: '' });
        setCapturingVisKey(false);
        onNotify('Tecla de visibilidade removida.');
        return;
      }
      const def = KEY_BY_CODE[e.code];
      if (def) {
        updateActive({ visibilityKey: def.id });
        setCapturingVisKey(false);
        onNotify(`Tecla de visibilidade definida: ${def.label}`);
      } else {
        setCapturingVisKey(false);
      }
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturingVisKey, config]);

  // Q / E tilt preview
  useEffect(() => {
    if (!active.followTilt) {
      setTiltOffset(0);
      return;
    }
    function onDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'q') setTiltOffset(-14);
      if (e.key.toLowerCase() === 'e') setTiltOffset(14);
    }
    function onUp(e: KeyboardEvent) {
      if (e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'e') setTiltOffset(0);
    }
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [active.followTilt]);

  function updateActive(patch: Partial<CrosshairProfileSettings>) {
    if (config.ownProfilePerCrosshair) {
      const currentOverride = config.presetOverrides[config.selectedPreset] ?? {
        r: config.r,
        g: config.g,
        b: config.b,
        a: config.a,
        scale: config.scale,
        offsetX: config.offsetX,
        offsetY: config.offsetY,
        visibilityKey: config.visibilityKey,
        followTilt: config.followTilt,
        thicknessBonus: config.thicknessBonus,
      };
      onChange({
        ...config,
        presetOverrides: {
          ...config.presetOverrides,
          [config.selectedPreset]: { ...currentOverride, ...patch },
        },
      });
    } else {
      onChange({ ...config, ...patch });
    }
  }

  function handleDownloadPng() {
    const svgSize = 128;
    const svgMarkup = document.getElementById('mira-export-svg')?.outerHTML;
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = svgSize;
      canvas.height = svgSize;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, svgSize, svgSize);
        ctx.drawImage(img, 0, 0, svgSize, svgSize);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `mira-${config.selectedPreset}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        onNotify(`Mira ${config.selectedPreset} baixada em PNG transparente.`);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  const scalePct = ((active.scale - 25) / (300 - 25)) * 100;
  const offXPct = ((active.offsetX + 100) / 200) * 100;
  const offYPct = ((active.offsetY + 100) / 200) * 100;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-4 py-6 sm:px-7">
        <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Panel: 13 Crosshair Presets Grid */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-4 lg:col-span-5">
            <div className="grid grid-cols-3 gap-2.5">
              {CROSSHAIR_IDS.map((id) => {
                const selected = config.selectedPreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChange({ ...config, selectedPreset: id })}
                    className={`group flex flex-col items-center justify-between rounded-xl border p-2.5 transition-all cursor-pointer ${
                      selected
                        ? 'border-[#F5A623] bg-[var(--app-accent-soft)] shadow-[0_0_0_1px_rgba(245,166,35,0.3)]'
                        : 'border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] hover:border-[var(--app-border-strong)]'
                    }`}
                  >
                    <div className="flex h-14 w-full items-center justify-center rounded-lg border border-[var(--app-border-subtle)] bg-[#08080A]">
                      <CrosshairGlyph preset={id} color="#FFFFFF" size={38} />
                    </div>
                    <span
                      className={`mt-2 text-[11px] font-bold tracking-wide uppercase ${
                        selected ? 'text-[#F5A623]' : 'text-[#D4D4D8] group-hover:text-white'
                      }`}
                    >
                      MIRA {id}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Panel: Live Preview + RGBA + Scale + Offset + Visibility + Tilt */}
          <section className="flex flex-col rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 lg:col-span-7 space-y-5">
            {/* Live preview canvas box */}
            <div className="relative flex h-[160px] items-center justify-center overflow-hidden rounded-xl border border-[var(--app-border-card)] bg-[#08080A]">
              <div
                style={{
                  transform: `translate(${active.offsetX + tiltOffset}px, ${active.offsetY}px) scale(${
                    active.scale / 100
                  })`,
                  transition: 'transform 120ms ease-out',
                }}
              >
                <CrosshairGlyph
                  preset={config.selectedPreset}
                  color={renderColor}
                  size={40}
                  thicknessBonus={active.thicknessBonus}
                />
              </div>
              {/* Hidden clean export SVG at 128px */}
              <div className="sr-only" aria-hidden="true">
                <svg
                  id="mira-export-svg"
                  width="128"
                  height="128"
                  viewBox="0 0 40 40"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <CrosshairGlyph
                    preset={config.selectedPreset}
                    color={rgbaColor}
                    size={40}
                    thicknessBonus={active.thicknessBonus}
                  />
                </svg>
              </div>
            </div>

            {/* Own profile toggle */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-[var(--app-ink)]">
                Perfil próprio para esta mira
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={config.ownProfilePerCrosshair}
                aria-label="Perfil próprio para esta mira"
                onClick={() =>
                  onChange({
                    ...config,
                    ownProfilePerCrosshair: !config.ownProfilePerCrosshair,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  config.ownProfilePerCrosshair
                    ? 'border-[#F5A623] bg-[#F5A623]'
                    : 'border-[var(--app-border-strong)] bg-[var(--app-switch-off)]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    config.ownProfilePerCrosshair
                      ? 'translate-x-6 bg-[var(--app-canvas)]'
                      : 'translate-x-1 bg-[var(--app-switch-off-knob)]'
                  }`}
                />
              </button>
            </div>

            {/* MÁSCARA DE COR (RGBA) */}
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
                Máscara de cor (RGBA)
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {(
                  [
                    { key: 'r', label: 'R', value: active.r },
                    { key: 'g', label: 'G', value: active.g },
                    { key: 'b', label: 'B', value: active.b },
                    { key: 'a', label: 'A', value: active.a },
                  ] as const
                ).map((ch) => (
                  <label key={ch.key} className="flex flex-1 min-w-[66px] flex-col gap-1">
                    <span className="text-[11px] text-[var(--app-ink-faint)]">{ch.label}</span>
                    <input
                      type="number"
                      min={0}
                      max={255}
                      value={ch.value}
                      onChange={(e) =>
                        updateActive({ [ch.key]: clampByte(Number(e.target.value)) })
                      }
                      className="h-12 w-full rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-center font-mono text-sm font-semibold text-[var(--app-ink)] tabular-nums focus:border-[#F5A623] focus:outline-none"
                    />
                  </label>
                ))}
                <div className="flex flex-col gap-1 pt-5">
                  <div
                    style={{ backgroundColor: rgbaColor }}
                    className="h-8 w-8 rounded-lg border border-[#35353E]"
                    title={rgbaColor}
                  />
                </div>
              </div>

              {/* 6 color swatches */}
              <div className="mt-3 flex items-center gap-2.5">
                {COLOR_PRESETS.map((c) => {
                  const isCurrent =
                    active.r === c.r && active.g === c.g && active.b === c.b;
                  return (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => updateActive({ r: c.r, g: c.g, b: c.b, a: 255 })}
                      aria-label={c.label}
                      style={{ backgroundColor: `rgb(${c.r}, ${c.g}, ${c.b})` }}
                      className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                        isCurrent
                          ? 'border-white scale-110'
                          : 'border-transparent opacity-90 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* ESCALA DA IMAGEM (%) */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
                  Escala da imagem (%)
                </p>
                <button
                  type="button"
                  onClick={() => updateActive({ scale: 100 })}
                  className="h-8 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:border-[#F5A623]/50 cursor-pointer"
                >
                  Restaurar
                </button>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min={25}
                  max={300}
                  value={active.scale}
                  onChange={(e) =>
                    updateActive({
                      scale: Math.max(25, Math.min(300, Number(e.target.value) || 100)),
                    })
                  }
                  className="h-12 w-24 shrink-0 rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-center font-mono text-sm font-semibold text-[var(--app-ink)] tabular-nums focus:border-[#F5A623] focus:outline-none"
                />
                <input
                  type="range"
                  min={25}
                  max={300}
                  value={active.scale}
                  onChange={(e) => updateActive({ scale: Number(e.target.value) })}
                  style={{
                    background: `linear-gradient(to right, #F5A623 0%, #F5A623 ${scalePct}%, var(--app-slider-track) ${scalePct}%, var(--app-slider-track) 100%)`,
                  }}
                  className="gold-slider flex-1"
                />
              </div>
            </div>

            {/* DESLOCAMENTO DO CENTRO X / Y (px) */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
                  Deslocamento do centro X / Y (px)
                </p>
                <button
                  type="button"
                  onClick={() => updateActive({ offsetX: 0, offsetY: 0 })}
                  className="h-8 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:border-[#F5A623]/50 cursor-pointer"
                >
                  Restaurar
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    min={-100}
                    max={100}
                    value={active.offsetX}
                    onChange={(e) =>
                      updateActive({
                        offsetX: Math.max(-100, Math.min(100, Number(e.target.value) || 0)),
                      })
                    }
                    aria-label="Deslocamento X"
                    className="h-12 w-24 shrink-0 rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-center font-mono text-sm font-semibold text-[var(--app-ink)] tabular-nums focus:border-[#F5A623] focus:outline-none"
                  />
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={active.offsetX}
                    onChange={(e) => updateActive({ offsetX: Number(e.target.value) })}
                    style={{
                      background: `linear-gradient(to right, #F5A623 0%, #F5A623 ${offXPct}%, var(--app-slider-track) ${offXPct}%, var(--app-slider-track) 100%)`,
                    }}
                    className="gold-slider flex-1"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    min={-100}
                    max={100}
                    value={active.offsetY}
                    onChange={(e) =>
                      updateActive({
                        offsetY: Math.max(-100, Math.min(100, Number(e.target.value) || 0)),
                      })
                    }
                    aria-label="Deslocamento Y"
                    className="h-12 w-24 shrink-0 rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-center font-mono text-sm font-semibold text-[var(--app-ink)] tabular-nums focus:border-[#F5A623] focus:outline-none"
                  />
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={active.offsetY}
                    onChange={(e) => updateActive({ offsetY: Number(e.target.value) })}
                    style={{
                      background: `linear-gradient(to right, #F5A623 0%, #F5A623 ${offYPct}%, var(--app-slider-track) ${offYPct}%, var(--app-slider-track) 100%)`,
                    }}
                    className="gold-slider flex-1"
                  />
                </div>
              </div>
            </div>

            {/* TECLA DE VISIBILIDADE */}
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
                Tecla de visibilidade
              </p>
              <button
                type="button"
                onClick={() => setCapturingVisKey((v) => !v)}
                className={`h-11 w-full rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  capturingVisKey
                    ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]'
                    : 'border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] hover:border-[var(--app-border-strong)]'
                }`}
              >
                {capturingVisKey
                  ? 'Pressione uma tecla (Esc limpa)...'
                  : active.visibilityKey
                  ? getKeyLabel(active.visibilityKey)
                  : 'Não definida'}
              </button>
            </div>

            {/* Acompanhar inclinação (Q / E) */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <p className="text-sm font-semibold text-[var(--app-ink)]">
                  Acompanhar inclinação (Q / E)
                </p>
                <p className="text-xs text-[var(--app-ink-muted)]">
                  A mira desloca um pouco ao inclinar.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={active.followTilt}
                aria-label="Acompanhar inclinação (Q / E)"
                onClick={() => updateActive({ followTilt: !active.followTilt })}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  active.followTilt
                    ? 'border-[#F5A623] bg-[#F5A623]'
                    : 'border-[var(--app-border-strong)] bg-[var(--app-switch-off)]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    active.followTilt
                      ? 'translate-x-6 bg-[var(--app-canvas)]'
                      : 'translate-x-1 bg-[var(--app-switch-off-knob)]'
                  }`}
                />
              </button>
            </div>

            {/* Expandable Fine Editor */}
            {editorOpen && (
              <div className="rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#F5A623] uppercase">
                    Ajuste fino & Exportação
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F5A623] px-3 text-xs font-semibold text-[#070708] hover:bg-[#FFB940] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Baixar PNG
                  </button>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--app-ink-muted)]">Espessura extra do traço</span>
                    <span className="font-mono text-[var(--app-ink)] tabular-nums">
                      +{active.thicknessBonus.toFixed(1)} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={0.2}
                    value={active.thicknessBonus}
                    onChange={(e) =>
                      updateActive({ thicknessBonus: Number(e.target.value) })
                    }
                    className="gold-slider"
                    style={{
                      background: `linear-gradient(to right, #F5A623 0%, #F5A623 ${
                        (active.thicknessBonus / 3) * 100
                      }%, var(--app-slider-track) ${(active.thicknessBonus / 3) * 100}%, var(--app-slider-track) 100%)`,
                    }}
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Bottom Action Bar matching screenshot */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              const next = !config.fixedEnabled;
              onChange({ ...config, fixedEnabled: next });
              onNotify(next ? 'Mira fixa ativada na tela.' : 'Mira fixa desativada.');
            }}
            className={`h-10 rounded-lg px-5 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer ${
              config.fixedEnabled
                ? 'bg-[#F5A623] text-[#070708] hover:bg-[#FFB940]'
                : 'bg-[#F5A623] text-[#070708] hover:bg-[#FFB940]'
            }`}
          >
            {config.fixedEnabled ? 'DESATIVAR MIRA FIXA' : 'ATIVAR MIRA FIXA'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !config.rgbEnabled;
              onChange({ ...config, rgbEnabled: next });
              onNotify(next ? 'Modo RGB ativado.' : 'Modo RGB desativado.');
            }}
            className={`h-10 rounded-lg border px-5 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer ${
              config.rgbEnabled
                ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]'
                : 'border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] hover:border-[var(--app-border-strong)]'
            }`}
          >
            {config.rgbEnabled ? 'DESATIVAR MIRA RGB' : 'ATIVAR MIRA RGB'}
          </button>

          <button
            type="button"
            onClick={() => setEditorOpen((v) => !v)}
            className={`h-10 rounded-lg border px-5 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer ${
              editorOpen
                ? 'border-[#F5A623]/60 bg-[#1B160B] text-[#F5A623]'
                : 'border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] hover:border-[var(--app-border-strong)]'
            }`}
          >
            EDITOR
          </button>
        </div>
      </div>
    </div>
  );
}

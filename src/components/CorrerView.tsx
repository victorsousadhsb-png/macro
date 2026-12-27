import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Lock,
  Pencil,
  Unlock,
} from 'lucide-react';
import { KEY_BY_CODE, getAhkKey, getKeyLabel } from '../data/keys';
import { CorrerAction, CorrerConfig } from '../types/macro';
import { downloadTextFile } from '../utils/generators';

interface CorrerViewProps {
  config: CorrerConfig;
  onlyInMta: boolean;
  onChange: (next: CorrerConfig) => void;
  onNotify: (msg: string) => void;
}

export const DEFAULT_CORRER_CONFIG: CorrerConfig = {
  enabled: true,
  triggerKey: 'w',
  triggerLocked: true,
  action: 'wheel_up',
  intervalMs: 321,
};

const ACTION_OPTIONS: { id: CorrerAction; label: string; ahkSend: string }[] = [
  { id: 'wheel_up', label: 'Rolagem acima', ahkSend: 'WheelUp' },
  { id: 'wheel_down', label: 'Rolagem abaixo', ahkSend: 'WheelDown' },
  { id: 'space', label: 'Espaço', ahkSend: 'Space' },
  { id: 'lshift', label: 'Shift Esquerdo', ahkSend: 'LShift' },
];

const MIN_INTERVAL = 50;
const MAX_INTERVAL = 1000;

function generateCorrerAhk(cfg: CorrerConfig, version: 'v2' | 'v1', onlyInMta: boolean): string {
  const triggerAhk = getAhkKey(cfg.triggerKey);
  const act = ACTION_OPTIONS.find((o) => o.id === cfg.action) ?? ACTION_OPTIONS[0];
  const ms = Math.max(MIN_INTERVAL, Math.min(MAX_INTERVAL, Math.round(cfg.intervalMs)));

  if (version === 'v2') {
    const lines = [
      '; AutoHotkey v2.0 — Gerado com Macro (Correr)',
      '#Requires AutoHotkey v2.0',
      '#SingleInstance Force',
      '',
    ];
    if (onlyInMta) {
      lines.push('#HotIf WinActive("MTA: San Andreas") or WinActive("ahk_exe proxy_sa.exe")');
    }
    lines.push(
      `~*${triggerAhk}:: {`,
      `    while GetKeyState("${triggerAhk}", "P") {`,
      `        Send("{${act.ahkSend}}")`,
      `        Sleep(${ms})`,
      `    }`,
      `}`
    );
    if (onlyInMta) {
      lines.push('#HotIf');
    }
    return lines.join('\n');
  }

  const lines = [
    '; AutoHotkey v1.1 — Gerado com Macro (Correr)',
    '#NoEnv',
    '#SingleInstance, Force',
    'SendMode, Input',
    '',
  ];
  if (onlyInMta) {
    lines.push('#IfWinActive, MTA: San Andreas');
  }
  lines.push(
    `~*${triggerAhk}::`,
    `    while GetKeyState("${triggerAhk}", "P")`,
    `    {`,
    `        Send, {${act.ahkSend}}`,
    `        Sleep, ${ms}`,
    `    }`,
    `return`
  );
  if (onlyInMta) {
    lines.push('#IfWinActive');
  }
  return lines.join('\n');
}

export function CorrerView({ config, onlyInMta, onChange, onNotify }: CorrerViewProps) {
  const [capturingKey, setCapturingKey] = useState(false);
  const [editingMs, setEditingMs] = useState(false);
  const [msDraft, setMsDraft] = useState(String(config.intervalMs));
  const [exportOpen, setExportOpen] = useState(false);
  const [ahkVersion, setAhkVersion] = useState<'v2' | 'v1'>('v2');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMsDraft(String(config.intervalMs));
  }, [config.intervalMs]);

  useEffect(() => {
    if (!capturingKey) return;
    function onKeyDown(e: KeyboardEvent) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setCapturingKey(false);
        return;
      }
      const found = KEY_BY_CODE[e.code];
      if (found) {
        onChange({ ...config, triggerKey: found.id });
        onNotify(`Gatilho de corrida definido: tecla ${found.label}`);
      } else {
        onNotify('Tecla não suportada.');
      }
      setCapturingKey(false);
    }
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [capturingKey, config, onChange, onNotify]);

  function commitMsDraft() {
    const parsed = parseInt(msDraft, 10);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(MIN_INTERVAL, Math.min(MAX_INTERVAL, parsed));
      onChange({ ...config, intervalMs: clamped });
      setMsDraft(String(clamped));
    } else {
      setMsDraft(String(config.intervalMs));
    }
    setEditingMs(false);
  }

  function cycleAction() {
    const idx = ACTION_OPTIONS.findIndex((o) => o.id === config.action);
    const next = ACTION_OPTIONS[(idx + 1) % ACTION_OPTIONS.length];
    onChange({ ...config, action: next.id });
    onNotify(`Ação alterada para: ${next.label}`);
  }

  const actionMeta = ACTION_OPTIONS.find((o) => o.id === config.action) ?? ACTION_OPTIONS[0];
  const triggerLabel = getKeyLabel(config.triggerKey);
  const pct = ((config.intervalMs - MIN_INTERVAL) / (MAX_INTERVAL - MIN_INTERVAL)) * 100;
  const ahkCode = generateCorrerAhk(config, ahkVersion, onlyInMta);

  function handleCopy() {
    navigator.clipboard?.writeText(ahkCode).then(() => {
      setCopied(true);
      onNotify('Script AutoHotkey copiado.');
      window.setTimeout(() => setCopied(false), 1600);
    });
  }

  function handleDownload() {
    downloadTextFile(`correr-${ahkVersion}.ahk`, ahkCode);
    onNotify(`Arquivo correr-${ahkVersion}.ahk baixado.`);
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-7 sm:px-10 sm:py-9">
        <header className="mb-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--app-ink)] sm:text-4xl">
            Correr
          </h1>
          <p className="mt-2 text-sm text-[var(--app-ink-muted)]">
            Segure {triggerLabel} para correr mais rápido. Ao soltar, para.
          </p>
        </header>

        <div className="mx-auto max-w-xl space-y-5">
          {/* Card 1: Key -> Action + Interval ms + Slider */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-6 py-6 sm:px-7">
            {/* Flow strip */}
            <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-[var(--app-border-subtle)] bg-[var(--app-sidebar)] px-5 py-5 sm:justify-between">
              {/* Trigger key box with lock toggle */}
              <div className="flex h-12 min-w-[136px] items-center justify-between gap-3 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-4">
                <button
                  type="button"
                  disabled={config.triggerLocked}
                  onClick={() => setCapturingKey((v) => !v)}
                  title={
                    config.triggerLocked
                      ? 'Destrave o cadeado para alterar a tecla'
                      : 'Clique e pressione a nova tecla'
                  }
                  className={`font-mono text-sm font-bold text-[#F5A623] transition-opacity ${
                    config.triggerLocked ? 'cursor-default' : 'cursor-pointer hover:opacity-85'
                  }`}
                >
                  {capturingKey ? 'TECLA...' : triggerLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextLocked = !config.triggerLocked;
                    onChange({ ...config, triggerLocked: nextLocked });
                    if (nextLocked) setCapturingKey(false);
                    onNotify(
                      nextLocked
                        ? `Tecla ${triggerLabel} travada.`
                        : 'Tecla destravada — clique na letra para alterar.'
                    );
                  }}
                  aria-label={config.triggerLocked ? 'Destravar tecla' : 'Travar tecla'}
                  title={config.triggerLocked ? 'Destravar tecla' : 'Travar tecla'}
                  className="text-[var(--app-ink-muted)] transition-colors hover:text-[#F5A623] cursor-pointer"
                >
                  {config.triggerLocked ? (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Unlock className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
                  )}
                </button>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--app-ink-muted)]" aria-hidden="true" />

              {/* Action box */}
              <button
                type="button"
                onClick={cycleAction}
                title="Clique para alternar entre Rolagem acima, Rolagem abaixo, Espaço e Shift"
                className="flex h-12 min-w-[144px] items-center justify-center rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-4 text-sm font-bold text-[var(--app-ink)] transition-colors hover:border-[#F5A623]/60 hover:text-[var(--app-accent-text)] cursor-pointer whitespace-nowrap"
              >
                {actionMeta.label}
              </button>

              {/* Inline editable ms */}
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-2 border-b border-[#52525B] pb-0.5">
                  {editingMs ? (
                    <input
                      type="number"
                      autoFocus
                      min={MIN_INTERVAL}
                      max={MAX_INTERVAL}
                      value={msDraft}
                      onChange={(e) => setMsDraft(e.target.value)}
                      onBlur={commitMsDraft}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitMsDraft();
                        if (e.key === 'Escape') {
                          setMsDraft(String(config.intervalMs));
                          setEditingMs(false);
                        }
                      }}
                      aria-label="Intervalo em milissegundos"
                      className="w-16 bg-transparent font-mono text-2xl font-bold text-[var(--app-ink)] tabular-nums focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingMs(true)}
                      className="font-mono text-2xl font-bold text-[var(--app-ink)] tabular-nums hover:text-[#F5A623] transition-colors cursor-pointer"
                    >
                      {config.intervalMs}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingMs(true)}
                    aria-label="Editar intervalo"
                    className="text-[var(--app-ink-muted)] hover:text-[#F5A623] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <span className="mt-1 font-mono text-[11px] text-[var(--app-ink-muted)]">ms</span>
              </div>
            </div>

            {/* Interval slider */}
            <div className="mt-6">
              <p className="mb-3 text-center text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
                Intervalo da rolagem
              </p>
              <input
                type="range"
                min={MIN_INTERVAL}
                max={MAX_INTERVAL}
                step={1}
                value={config.intervalMs}
                onChange={(e) =>
                  onChange({ ...config, intervalMs: Number(e.target.value) })
                }
                aria-label="Intervalo da rolagem em milissegundos"
                style={{
                  background: `linear-gradient(to right, #F5A623 0%, #F5A623 ${pct}%, var(--app-slider-track) ${pct}%, var(--app-slider-track) 100%)`,
                }}
                className="gold-slider"
              />
            </div>
          </section>

          {/* Card 2: Status ON/OFF & Toggle Button */}
          <section className="flex flex-col items-center rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-6 py-7 sm:px-7">
            <div
              className={`mb-5 inline-flex items-center justify-center rounded-xl border px-7 py-2.5 font-mono text-sm font-bold tracking-wide transition-colors ${
                config.enabled
                  ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[#F5A623]'
                  : 'border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink-muted)]'
              }`}
            >
              Status: {config.enabled ? 'ON' : 'OFF'}
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !config.enabled;
                onChange({ ...config, enabled: next });
                onNotify(next ? 'Macro Correr ativado.' : 'Macro Correr desativado.');
              }}
              className={`h-12 w-full max-w-xs rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer ${
                config.enabled
                  ? 'border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] hover:border-[#42424E] hover:bg-[var(--app-border-subtle)]'
                  : 'border-[#F5A623]/60 bg-[var(--app-accent-soft)] text-[var(--app-accent-text)] hover:bg-[#33260D]'
              }`}
            >
              {config.enabled ? 'Desativar' : 'Ativar'}
            </button>

            <p className="mt-5 text-xs text-[var(--app-ink-muted)]">
              Gatilho:{' '}
              <strong className="font-semibold text-[var(--app-ink)]">
                tecla {triggerLabel}
              </strong>
            </p>
          </section>

          {/* Collapsible AHK Export Card */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] overflow-hidden">
            <button
              type="button"
              onClick={() => setExportOpen((v) => !v)}
              className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-[var(--app-surface-elevated)] cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#F5A623] uppercase">
                  Exportar script (.ahk)
                </p>
                <p className="mt-0.5 text-xs text-[var(--app-ink-muted)]">
                  Copiar ou baixar em AutoHotkey {ahkVersion.toUpperCase()}
                </p>
              </div>
              {exportOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--app-ink-muted)]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--app-ink-muted)]" aria-hidden="true" />
              )}
            </button>

            {exportOpen && (
              <div className="border-t border-[var(--app-border-subtle)] px-6 py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-lg border border-[var(--app-border-card)] bg-[var(--app-canvas)] p-0.5">
                    {(['v2', 'v1'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setAhkVersion(v)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          ahkVersion === v
                            ? 'bg-[var(--app-accent-soft)] text-[#F5A623]'
                            : 'text-[var(--app-ink-muted)] hover:text-[var(--app-ink)]'
                        }`}
                      >
                        AHK {v}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3 text-xs font-medium text-[var(--app-ink)] hover:border-[var(--app-border-strong)] cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copied ? 'Copiado' : 'Copiar'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F5A623] px-3 text-xs font-semibold text-[#070708] hover:bg-[#FFB940] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Baixar .ahk
                    </button>
                  </div>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[var(--app-canvas)] p-3.5 font-mono text-xs leading-5 text-[var(--app-ink-soft)]">
                  <code>{ahkCode}</code>
                </pre>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

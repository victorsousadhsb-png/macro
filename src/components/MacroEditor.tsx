import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Play,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { KEY_BY_CODE, KEY_DEFINITIONS, getKeyLabel } from '../data/keys';
import {
  BindState,
  ExportOptions,
  MACRO_CATEGORIES,
  MacroCategory,
  MacroItem,
  MacroKeySlot,
  MacroStep,
  STEP_TYPE_LABELS,
  StepType,
} from '../types/macro';
import {
  formatStepAsChatLine,
  generateAhkV1Export,
  generateAhkV2Export,
  generateSingleF8Command,
  isF8NativeCompatible,
} from '../utils/generators';

interface MacroEditorProps {
  macro: MacroItem;
  conflictNames: string[];
  exportOptions: ExportOptions;
  onUpdate: (updated: MacroItem) => void;
  onDuplicate: (macro: MacroItem) => void;
  onDelete: (id: string) => void;
  onNotify: (msg: string) => void;
}

interface ChatLogLine {
  id: string;
  type: 'say' | 'me' | 'do' | 'teamsay' | 'command' | 'key' | 'system';
  text: string;
  time: string;
}

const DEFAULT_SLOTS: MacroKeySlot[] = [
  { id: 'slot-1', key: '1', ms: 60 },
  { id: 'slot-2', key: '2', ms: 60 },
  { id: 'slot-3', key: '3', ms: 60 },
  { id: 'slot-4', key: '4', ms: 60 },
];

function nowTime(): string {
  const d = new Date();
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function MacroEditor({
  macro,
  conflictNames,
  exportOptions,
  onUpdate,
  onDuplicate,
  onDelete,
  onNotify,
}: MacroEditorProps) {
  const [capturingTarget, setCapturingTarget] = useState<'trigger' | string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('slot-4');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'code' | 'simulator'>('code');
  const [codeFormat, setCodeFormat] = useState<'f8' | 'ahk2' | 'ahk1'>('f8');
  const [copied, setCopied] = useState(false);

  const [simRunning, setSimRunning] = useState(false);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [chatLog, setChatLog] = useState<ChatLogLine[]>([]);
  const timersRef = useRef<number[]>([]);

  const keySlots: MacroKeySlot[] = useMemo(() => {
    if (macro.keySlots && macro.keySlots.length === 4) {
      return macro.keySlots;
    }
    return DEFAULT_SLOTS;
  }, [macro.keySlots]);

  const lowPcMode = Boolean(macro.lowPcMode);

  useEffect(() => {
    stopSimulation();
    if (!isF8NativeCompatible(macro) && codeFormat === 'f8') {
      setCodeFormat('ahk2');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [macro.id]);

  // Capture keyboard / wheel / right-click for trigger or slot remapping
  useEffect(() => {
    if (!capturingTarget) return;

    function applyCapturedKey(keyId: string, label: string) {
      if (capturingTarget === 'trigger') {
        onUpdate({ ...macro, key: keyId });
        onNotify(`Gatilho definido: ${label}`);
      } else {
        const nextSlots = keySlots.map((s) =>
          s.id === capturingTarget ? { ...s, key: keyId } : s
        );
        onUpdate({ ...macro, keySlots: nextSlots });
        onNotify(`Tecla do slot definida: ${label}`);
      }
      setCapturingTarget(null);
    }

    function handleKeyDown(e: KeyboardEvent) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setCapturingTarget(null);
        return;
      }
      const found = KEY_BY_CODE[e.code];
      if (found) {
        applyCapturedKey(found.id, found.label);
      } else {
        onNotify('Tecla não reconhecida — escolha pela lista abaixo.');
        setCapturingTarget(null);
      }
    }

    function handleWheel(e: WheelEvent) {
      e.preventDefault();
      if (e.deltaY > 0) {
        applyCapturedKey('wheel_down', 'SCR-DOWN');
      } else if (e.deltaY < 0) {
        applyCapturedKey('wheel_up', 'SCR-UP');
      }
    }

    function handleMouseDown(e: MouseEvent) {
      if (e.button === 2) {
        e.preventDefault();
        applyCapturedKey('mouse2', 'Mouse 2');
      } else if (e.button === 3) {
        e.preventDefault();
        applyCapturedKey('mouse4', 'Mouse 4');
      }
    }

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    window.addEventListener('mousedown', handleMouseDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('wheel', handleWheel, true);
      window.removeEventListener('mousedown', handleMouseDown, true);
    };
  }, [capturingTarget, macro, keySlots, onUpdate, onNotify]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  function updateSlotMs(slotId: string, ms: number) {
    if (lowPcMode) return;
    const clamped = Math.max(1, Math.min(60, ms));
    const nextSlots = keySlots.map((s) => (s.id === slotId ? { ...s, ms: clamped } : s));
    onUpdate({ ...macro, keySlots: nextSlots });
  }

  function toggleLowPcMode() {
    if (!lowPcMode) {
      const locked = keySlots.map((s) => ({
        ...s,
        savedMs: s.ms,
        ms: 60,
      }));
      onUpdate({ ...macro, lowPcMode: true, keySlots: locked });
      onNotify('PC fraco ativado: todos os atrasos travados em 60 ms.');
    } else {
      const restored = keySlots.map((s) => ({
        ...s,
        ms: typeof s.savedMs === 'number' ? s.savedMs : s.ms,
      }));
      onUpdate({ ...macro, lowPcMode: false, keySlots: restored });
      onNotify('PC fraco desativado: atrasos liberados para edição.');
    }
  }

  function toggleEnabled() {
    const next = !macro.enabled;
    onUpdate({ ...macro, enabled: next });
    onNotify(next ? `Macro "${macro.name}" ativado.` : `Macro "${macro.name}" desativado.`);
  }

  function stopSimulation() {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setSimRunning(false);
    setActiveStepId(null);
  }

  function runSimulation() {
    stopSimulation();
    setAdvancedOpen(true);
    setPreviewTab('simulator');
    setSimRunning(true);
    setChatLog((prev) => [
      ...prev.slice(-18),
      {
        id: `sim-start-${Date.now()}`,
        type: 'system',
        text: `Gatilho ${getKeyLabel(macro.key)} (${macro.bindState === 'up' ? 'AO SOLTAR' : 'AO PRESSIONAR'}) — executando "${macro.name}"`,
        time: nowTime(),
      },
    ]);

    let elapsed = 0;
    for (const step of macro.steps) {
      if (step.type === 'delay') {
        const ms = Math.max(0, parseInt(step.value, 10) || 0);
        const showTimer = window.setTimeout(() => setActiveStepId(step.id), elapsed);
        timersRef.current.push(showTimer);
        elapsed += ms;
      } else {
        const logType: ChatLogLine['type'] = step.type;
        const t = window.setTimeout(() => {
          setActiveStepId(step.id);
          const lineText =
            logType === 'key'
              ? `[Tecla enviada: ${step.value.toUpperCase()}]`
              : formatStepAsChatLine(step);
          if (lineText) {
            setChatLog((prev) => [
              ...prev.slice(-18),
              {
                id: `sim-${step.id}-${Date.now()}`,
                type: logType,
                text: lineText,
                time: nowTime(),
              },
            ]);
          }
        }, elapsed);
        timersRef.current.push(t);
        elapsed += 120;
      }
    }

    const endTimer = window.setTimeout(() => {
      setSimRunning(false);
      setActiveStepId(null);
    }, elapsed + 100);
    timersRef.current.push(endTimer);
  }

  function updateStep(stepId: string, patch: Partial<MacroStep>) {
    onUpdate({
      ...macro,
      steps: macro.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
    });
  }

  function addStep(type: StepType) {
    const defaultValue = type === 'delay' ? '800' : type === 'key' ? 'enter' : '';
    const newStep: MacroStep = {
      id: `step-${Math.random().toString(36).slice(2, 9)}`,
      type,
      value: defaultValue,
    };
    onUpdate({ ...macro, steps: [...macro.steps, newStep] });
  }

  function removeStep(stepId: string) {
    onUpdate({ ...macro, steps: macro.steps.filter((s) => s.id !== stepId) });
  }

  function moveStep(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= macro.steps.length) return;
    const next = [...macro.steps];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onUpdate({ ...macro, steps: next });
  }

  const f8Compatible = isF8NativeCompatible(macro);

  const generatedPreview =
    codeFormat === 'f8'
      ? generateSingleF8Command(macro)
      : codeFormat === 'ahk2'
      ? generateAhkV2Export([macro], exportOptions, macro.name)
      : generateAhkV1Export([macro], exportOptions, macro.name);

  function handleCopyPreview() {
    navigator.clipboard?.writeText(generatedPreview).then(() => {
      setCopied(true);
      onNotify('Código copiado para a área de transferência.');
      window.setTimeout(() => setCopied(false), 1600);
    });
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-7 sm:px-10 sm:py-9">
        {/* Title & helper subtitle */}
        <header className="mb-7">
          <div className="flex items-start justify-between gap-4">
            <input
              type="text"
              value={macro.name}
              onChange={(e) => onUpdate({ ...macro, name: e.target.value })}
              aria-label="Nome do macro"
              placeholder="Nome do macro"
              className="w-full bg-transparent font-display text-3xl font-extrabold tracking-tight text-[var(--app-ink)] placeholder-[var(--app-ink-faint)] focus:outline-none sm:text-4xl"
            />
            <button
              type="button"
              onClick={() => onDelete(macro.id)}
              title="Excluir macro"
              aria-label="Excluir macro"
              className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface)] text-[var(--app-ink-faint)] transition-colors hover:border-[#7F1D1D] hover:bg-[#2C1A1D] hover:text-[#F87171] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2 text-sm text-[var(--app-ink-muted)]">
            {lowPcMode
              ? 'PC fraco ativo: os 4 ms estão em 60 e travados. Clique em PC FRACO de novo para voltar.'
              : macro.description.trim() ||
                'Clique em qualquer tecla abaixo para capturar um novo atalho ou ajuste os tempos em milissegundos.'}
          </p>

          {conflictNames.length > 0 && macro.enabled && (
            <p className="mt-3 rounded-xl border border-[#F5A623]/40 bg-[var(--app-accent-soft)]/70 px-4 py-2 text-xs text-[var(--app-accent-text)]">
              Atenção: o gatilho <strong className="font-mono">{getKeyLabel(macro.key)}</strong> também está em uso por: {conflictNames.join(', ')}.
            </p>
          )}
        </header>

        {/* Centered 3-card stack matching the screenshot */}
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Card 1: TECLA / MS (1-60) */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-6 py-6 sm:px-7">
            <p className="mb-4 text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
              Tecla / MS (1–60)
            </p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
              {keySlots.map((slot) => {
                const isCapturing = capturingTarget === slot.id;
                const isSelected = selectedSlotId === slot.id;
                const pct = ((slot.ms - 1) / (60 - 1)) * 100;
                const trackColor = lowPcMode ? '#9A7222' : '#F5A623';

                return (
                  <div key={slot.id} className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setCapturingTarget(isCapturing ? null : slot.id);
                      }}
                      title="Clique e pressione uma tecla ou gire o scroll para definir"
                      className={`flex h-12 w-full items-center justify-center rounded-xl border px-3 font-mono text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                        isCapturing
                          ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]'
                          : isSelected
                          ? 'border-[#F5A623] bg-[var(--app-surface-elevated)] text-[#F5A623]'
                          : 'border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] hover:border-[var(--app-border-strong)]'
                      }`}
                    >
                      <span className="truncate">
                        {isCapturing ? 'TECLA...' : getKeyLabel(slot.key)}
                      </span>
                    </button>

                    <div className="mt-4 w-full px-0.5">
                      <input
                        type="range"
                        min={1}
                        max={60}
                        value={slot.ms}
                        disabled={lowPcMode}
                        onChange={(e) => updateSlotMs(slot.id, Number(e.target.value))}
                        aria-label={`Atraso da tecla ${getKeyLabel(slot.key)} em milissegundos`}
                        style={{
                          background: `linear-gradient(to right, ${trackColor} 0%, ${trackColor} ${pct}%, var(--app-slider-track) ${pct}%, var(--app-slider-track) 100%)`,
                        }}
                        className="gold-slider"
                      />
                    </div>

                    <span className="mt-2.5 font-mono text-xs font-semibold text-[#F5A623] tabular-nums">
                      {slot.ms} ms
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Card 2: QUANDO DISPARAR */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-6 py-6 sm:px-7">
            <p className="mb-3.5 text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
              Quando disparar ({getKeyLabel(macro.key)})
            </p>

            <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] p-1">
              {(
                [
                  { id: 'down', label: 'AO PRESSIONAR' },
                  { id: 'up', label: 'AO SOLTAR' },
                ] as { id: BindState; label: string }[]
              ).map((opt) => {
                const active = macro.bindState === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ ...macro, bindState: opt.id })}
                    className={`h-11 rounded-lg text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-b from-[#FFB940] to-[#F5A623] text-[#070708] shadow-sm'
                        : 'text-[var(--app-ink-soft)] hover:text-[var(--app-ink)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-[var(--app-ink-muted)]">
              Se não funcionar ao pressionar dentro do jogo, altere para AO SOLTAR.
            </p>
          </section>

          {/* Card 3: Status, DESATIVAR/ATIVAR, PC FRACO, Gatilho */}
          <section className="flex flex-col items-center rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-6 py-7 sm:px-7">
            <div
              className={`mb-5 inline-flex items-center justify-center rounded-xl border px-7 py-2.5 font-mono text-sm font-bold tracking-wide transition-colors ${
                macro.enabled
                  ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[#F5A623]'
                  : 'border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink-muted)]'
              }`}
            >
              Status: {macro.enabled ? 'ON' : 'OFF'}
            </div>

            <div className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={toggleEnabled}
                className={`h-12 flex-1 rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer ${
                  macro.enabled
                    ? 'border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] hover:border-[#42424E] hover:bg-[var(--app-border-subtle)]'
                    : 'border-[#F5A623]/60 bg-[var(--app-accent-soft)] text-[var(--app-accent-text)] hover:bg-[#33260D]'
                }`}
              >
                {macro.enabled ? 'Desativar' : 'Ativar'}
              </button>

              <button
                type="button"
                onClick={toggleLowPcMode}
                className={`h-12 sm:w-44 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  lowPcMode
                    ? 'bg-gradient-to-b from-[#FFB940] to-[#F5A623] text-[#070708] hover:brightness-105'
                    : 'border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink-soft)] hover:border-[#F5A623]/50 hover:text-[var(--app-accent-text)]'
                }`}
              >
                PC Fraco: {lowPcMode ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--app-ink-muted)]">
              <button
                type="button"
                onClick={() =>
                  setCapturingTarget(capturingTarget === 'trigger' ? null : 'trigger')
                }
                className="transition-colors hover:text-[#F5A623] cursor-pointer"
              >
                Gatilho:{' '}
                <strong className="font-semibold text-[var(--app-ink)]">
                  {capturingTarget === 'trigger'
                    ? 'Pressione uma tecla ou Mouse 2...'
                    : getKeyLabel(macro.key)}
                </strong>
              </button>
              <span aria-hidden="true" className="text-[#3A3A44]">
                ·
              </span>
              <button
                type="button"
                onClick={() => onDuplicate(macro)}
                className="hover:text-[#F5A623] transition-colors cursor-pointer"
              >
                Duplicar
              </button>
              <span aria-hidden="true" className="text-[#3A3A44]">
                ·
              </span>
              <button
                type="button"
                onClick={simRunning ? stopSimulation : runSimulation}
                className="inline-flex items-center gap-1 hover:text-[#F5A623] transition-colors cursor-pointer"
              >
                {simRunning ? (
                  <>
                    <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    Parar teste
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    Testar
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Collapsible Advanced Chat/RP Sequence + Code Export */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] overflow-hidden">
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-[var(--app-surface-elevated)] cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#F5A623] uppercase">
                  Configurações adicionais
                </p>
                <p className="mt-0.5 text-xs text-[var(--app-ink-muted)]">
                  Categoria, sequência de chat/RP (/me, /do, F8), simulador e código gerado
                </p>
              </div>
              {advancedOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--app-ink-muted)]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--app-ink-muted)]" aria-hidden="true" />
              )}
            </button>

            {advancedOpen && (
              <div className="border-t border-[var(--app-border-subtle)] px-6 py-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--app-ink-muted)]">
                      Categoria
                    </label>
                    <select
                      value={macro.category}
                      onChange={(e) =>
                        onUpdate({ ...macro, category: e.target.value as MacroCategory })
                      }
                      className="h-9 w-full rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-sm text-[var(--app-ink)] focus:border-[#F5A623] focus:outline-none cursor-pointer"
                    >
                      {MACRO_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-[var(--app-ink-muted)]">
                      Descrição
                    </label>
                    <input
                      type="text"
                      value={macro.description}
                      onChange={(e) => onUpdate({ ...macro, description: e.target.value })}
                      placeholder="Descrição curta exibida no painel inicial..."
                      className="h-9 w-full rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-sm text-[var(--app-ink)] placeholder-[var(--app-ink-faint)] focus:border-[#F5A623] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Chat / RP sequence steps */}
                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--app-ink-soft)]">
                      Ações de chat / comandos RP
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {(
                        [
                          { id: 'say', label: 'Chat' },
                          { id: 'me', label: '/me' },
                          { id: 'do', label: '/do' },
                          { id: 'delay', label: 'Pausa' },
                          { id: 'command', label: 'Cmd F8' },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => addStep(btn.id)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-2 text-[11px] font-medium text-[var(--app-ink-soft)] hover:border-[#F5A623]/50 hover:text-[var(--app-accent-text)] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-[var(--app-border-subtle)] rounded-xl border border-[var(--app-border-card)] bg-[var(--app-sidebar)]">
                    {macro.steps.length === 0 ? (
                      <p className="p-4 text-center text-xs text-[var(--app-ink-faint)]">
                        Nenhuma ação de chat configurada.
                      </p>
                    ) : (
                      macro.steps.map((step, index) => (
                        <div
                          key={step.id}
                          className={`flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center ${
                            activeStepId === step.id ? 'bg-[var(--app-accent-soft)]/60' : ''
                          }`}
                        >
                          <select
                            value={step.type}
                            onChange={(e) => {
                              const nextType = e.target.value as StepType;
                              updateStep(step.id, {
                                type: nextType,
                                value:
                                  nextType === 'delay'
                                    ? '800'
                                    : step.type === 'delay'
                                    ? ''
                                    : step.value,
                              });
                            }}
                            className="h-8 rounded-md border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-2 text-xs text-[var(--app-ink-soft)] sm:w-40 cursor-pointer"
                          >
                            {(Object.keys(STEP_TYPE_LABELS) as StepType[]).map((t) => (
                              <option key={t} value={t}>
                                {STEP_TYPE_LABELS[t]}
                              </option>
                            ))}
                          </select>

                          {step.type === 'delay' ? (
                            <div className="flex flex-1 items-center gap-2">
                              <input
                                type="number"
                                min={10}
                                max={15000}
                                value={step.value}
                                onChange={(e) => updateStep(step.id, { value: e.target.value })}
                                className="h-8 w-24 rounded-md border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-2 font-mono text-xs text-[var(--app-ink)] tabular-nums"
                              />
                              <span className="text-xs text-[var(--app-ink-faint)]">ms</span>
                            </div>
                          ) : step.type === 'key' ? (
                            <select
                              value={step.value.toLowerCase()}
                              onChange={(e) => updateStep(step.id, { value: e.target.value })}
                              className="h-8 flex-1 rounded-md border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-2 font-mono text-xs text-[var(--app-ink)] cursor-pointer"
                            >
                              {KEY_DEFINITIONS.map((k) => (
                                <option key={k.id} value={k.id}>
                                  {k.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={step.value}
                              onChange={(e) => updateStep(step.id, { value: e.target.value })}
                              className="h-8 min-w-0 flex-1 rounded-md border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-2.5 text-xs text-[var(--app-ink)] focus:border-[#F5A623] focus:outline-none"
                            />
                          )}

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => moveStep(index, -1)}
                              disabled={index === 0}
                              aria-label="Mover para cima"
                              className="p-1 text-[var(--app-ink-muted)] hover:text-[var(--app-ink)] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveStep(index, 1)}
                              disabled={index === macro.steps.length - 1}
                              aria-label="Mover para baixo"
                              className="p-1 text-[var(--app-ink-muted)] hover:text-[var(--app-ink)] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeStep(step.id)}
                              aria-label="Remover"
                              className="p-1 text-[var(--app-ink-muted)] hover:text-[#F87171] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Live Code / Simulator */}
                <div className="rounded-xl border border-[var(--app-border-card)] bg-[var(--app-sidebar)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--app-border-subtle)] px-3 py-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreviewTab('code')}
                        className={`text-xs font-semibold cursor-pointer ${
                          previewTab === 'code' ? 'text-[#F5A623]' : 'text-[var(--app-ink-muted)]'
                        }`}
                      >
                        Código gerado
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTab('simulator')}
                        className={`text-xs font-semibold cursor-pointer ${
                          previewTab === 'simulator' ? 'text-[#F5A623]' : 'text-[var(--app-ink-muted)]'
                        }`}
                      >
                        Simulador
                      </button>
                    </div>

                    {previewTab === 'code' && (
                      <div className="flex items-center gap-1.5">
                        {(['f8', 'ahk2', 'ahk1'] as const).map((fmt) => (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => setCodeFormat(fmt)}
                            className={`rounded px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                              codeFormat === fmt
                                ? 'bg-[var(--app-accent-soft)] text-[#F5A623]'
                                : 'text-[var(--app-ink-muted)] hover:text-[var(--app-ink)]'
                            }`}
                          >
                            {fmt === 'f8' ? 'F8' : fmt === 'ahk2' ? 'AHK v2' : 'AHK v1'}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleCopyPreview}
                          className="ml-1 inline-flex h-6 items-center gap-1 rounded border border-[var(--app-border-strong)] px-2 text-[11px] text-[var(--app-ink)] hover:border-[#F5A623]/50 cursor-pointer"
                        >
                          {copied ? <Check className="h-3 w-3 text-[#34D399]" /> : <Copy className="h-3 w-3" />}
                          <span>{copied ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {previewTab === 'code' ? (
                    <div className="p-3">
                      {codeFormat === 'f8' && !f8Compatible && (
                        <p className="mb-2 text-[11px] text-[#F5A623]">
                          Este macro possui múltiplas etapas. Use AHK v2 ou v1 para a sequência completa.
                        </p>
                      )}
                      <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-[var(--app-ink-soft)]">
                        <code>{generatedPreview}</code>
                      </pre>
                    </div>
                  ) : (
                    <div className="min-h-[110px] max-h-[180px] overflow-y-auto p-3 font-mono text-[11px] leading-5 space-y-1">
                      {chatLog.length === 0 ? (
                        <p className="text-[#62626C]">
                          Clique em "Testar" acima para simular a execução.
                        </p>
                      ) : (
                        chatLog.map((line) => {
                          const colorClass =
                            line.type === 'me'
                              ? 'text-[#E879F9]'
                              : line.type === 'do'
                              ? 'text-[#67E8F9]'
                              : line.type === 'teamsay'
                              ? 'text-[#60A5FA]'
                              : line.type === 'system'
                              ? 'text-[#F5A623]'
                              : line.type === 'command'
                              ? 'text-[#86EFAC]'
                              : 'text-[var(--app-ink)]';
                          return (
                            <div key={line.id} className="flex gap-2">
                              <span className="text-[#52525B] tabular-nums">{line.time}</span>
                              <span className={colorClass}>{line.text}</span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

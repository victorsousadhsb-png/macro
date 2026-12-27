import { Crown, Download, Pencil, Plus, ShieldCheck } from 'lucide-react';
import { getKeyLabel } from '../data/keys';
import { CorrerConfig, MacroItem, MacroProfile, UserPreferences } from '../types/macro';

interface HomeDashboardProps {
  profile: MacroProfile;
  preferences: UserPreferences;
  correr: CorrerConfig;
  conflictCount: number;
  onToggleCorrer: () => void;
  onOpenCorrer: () => void;
  onToggleMacro: (macroId: string) => void;
  onEditMacro: (macroId: string) => void;
  onCreateMacro: () => void;
  onOpenExport: () => void;
}

export function HomeDashboard({
  profile,
  preferences,
  correr,
  conflictCount,
  onToggleCorrer,
  onOpenCorrer,
  onToggleMacro,
  onEditMacro,
  onCreateMacro,
  onOpenExport,
}: HomeDashboardProps) {
  const total = profile.macros.length;
  const activeCount = profile.macros.filter((m) => m.enabled).length;
  const ratio = total > 0 ? activeCount / total : 0;

  // Circular progress ring math
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8 space-y-5">
        {/* Hero Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-6 py-7 sm:px-9 sm:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#F5A623]/[0.06] blur-3xl"
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
                Painel {preferences.panelTitle} · MTA:SA
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--app-ink)] sm:text-4xl">
                Olá, <span className="text-[#F5A623]">{preferences.displayName}</span>
              </h1>
              <p className="mt-2.5 max-w-xl text-sm text-[var(--app-ink-muted)]">
                Que bom ter você de volta. Seus macros e atalhos estão prontos — é só ativar o que for usar e exportar para o jogo.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenExport}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5A623] px-4 text-sm font-semibold text-[#070708] transition-colors hover:bg-[#FFB940] cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Exportar Script / F8
                </button>
                <button
                  type="button"
                  onClick={onCreateMacro}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3.5 text-sm font-medium text-[var(--app-ink)] transition-colors hover:border-[#F5A623]/50 hover:text-[var(--app-accent-text)] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Litefood
                </button>
              </div>
            </div>

            <div className="hidden shrink-0 sm:block">
              <div className="h-36 w-36 overflow-hidden rounded-full select-none pointer-events-none">
                <img
                  src="/assets/aistudio/686838deca1af74a95b65737db572338_a2b86eab.gif"
                  alt="Emblema animado yin-yang"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.24] object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Metrics Row matching screenshot */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card 1: Profile */}
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-5 py-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--app-accent-soft)] text-[#F5A623]">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-wider text-[var(--app-ink-faint)] uppercase">
                Perfil ativo
              </p>
              <p className="mt-0.5 truncate text-lg font-bold text-[var(--app-ink)]">
                {profile.name}
              </p>
            </div>
          </div>

          {/* Card 2: Circular Gold Ring - Active macros */}
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-5 py-4">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  stroke="var(--app-border-card)"
                  strokeWidth="5"
                  fill="none"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  stroke="#F5A623"
                  strokeWidth="5"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <span className="absolute font-mono text-xs font-bold text-[var(--app-ink)] tabular-nums">
                {activeCount}/{total}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-wider text-[var(--app-ink-faint)] uppercase">
                Macros ativos
              </p>
              <p className="mt-0.5 text-lg font-bold text-[var(--app-ink)] tabular-nums">
                {Math.round(ratio * 100)}% ligados
              </p>
            </div>
          </div>

          {/* Card 3: Conflict / Ready state */}
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-5 py-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--app-accent-soft)] text-[#F5A623]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-wider text-[var(--app-ink-faint)] uppercase">
                Conflitos
              </p>
              <p className={`mt-0.5 text-lg font-bold tabular-nums ${conflictCount > 0 ? 'text-[#F5A623]' : 'text-[var(--app-ink)]'}`}>
                {conflictCount === 0 ? 'Nenhum' : `${conflictCount} tecla(s)`}
              </p>
            </div>
          </div>
        </section>

        {/* Macros Quick-Toggle Grid */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
              Macros
            </p>
            <button
              type="button"
              onClick={onCreateMacro}
              className="text-xs font-medium text-[var(--app-ink-muted)] hover:text-[#F5A623] transition-colors cursor-pointer"
            >
              + Adicionar novo
            </button>
          </div>

          {profile.macros.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--app-border-strong)] p-8 text-center">
              <p className="text-sm text-[var(--app-ink-muted)]">
                Nenhum macro neste perfil ainda. Crie seu primeiro atalho para começar.
              </p>
              <button
                type="button"
                onClick={onCreateMacro}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 text-sm font-semibold text-[#070708] hover:bg-[#FFB940] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Criar macro
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Dedicated Correr quick toggle card */}
              <div
                className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors ${
                  correr.enabled
                    ? 'border-[#3D2F14] bg-[var(--app-accent-soft)]'
                    : 'border-[var(--app-border-card)] bg-[var(--app-surface)] hover:border-[var(--app-border-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={onOpenCorrer}
                  className="min-w-0 flex-1 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--app-ink)] group-hover:text-[#F5A623] transition-colors">
                      Correr
                    </span>
                    <span className="font-mono text-[11px] text-[var(--app-ink-faint)] shrink-0">
                      {getKeyLabel(correr.triggerKey)}
                    </span>
                    <Pencil
                      className="h-3 w-3 text-[var(--app-ink-faint)] opacity-0 transition-opacity group-hover:opacity-100 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[var(--app-ink-muted)]">
                    Segure {getKeyLabel(correr.triggerKey)} para correr rápido · {correr.intervalMs} ms
                  </p>
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={correr.enabled}
                  aria-label="Ativar ou desativar Correr"
                  onClick={onToggleCorrer}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] ${
                    correr.enabled
                      ? 'border-[#F5A623] bg-[#F5A623]'
                      : 'border-[var(--app-border-strong)] bg-[var(--app-switch-off)]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                      correr.enabled
                        ? 'translate-x-6 bg-[var(--app-canvas)]'
                        : 'translate-x-1 bg-[var(--app-switch-off-knob)]'
                    }`}
                  />
                </button>
              </div>

              {profile.macros.map((m: MacroItem) => {
                const subtitle =
                  m.description.trim() ||
                  m.steps.find((s) => s.type !== 'delay')?.value ||
                  `Tecla ${getKeyLabel(m.key)}`;
                return (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors ${
                      m.enabled
                        ? 'border-[#3D2F14] bg-[var(--app-accent-soft)]'
                        : 'border-[var(--app-border-card)] bg-[var(--app-surface)] hover:border-[var(--app-border-strong)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onEditMacro(m.id)}
                      className="min-w-0 flex-1 text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--app-ink)] group-hover:text-[#F5A623] transition-colors">
                          {m.name}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--app-ink-faint)] shrink-0">
                          {getKeyLabel(m.key)}
                        </span>
                        <Pencil
                          className="h-3 w-3 text-[var(--app-ink-faint)] opacity-0 transition-opacity group-hover:opacity-100 shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--app-ink-muted)]">
                        {subtitle}
                      </p>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={m.enabled}
                      aria-label={`Ativar ou desativar ${m.name}`}
                      onClick={() => onToggleMacro(m.id)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] ${
                        m.enabled
                          ? 'border-[#F5A623] bg-[#F5A623]'
                          : 'border-[var(--app-border-strong)] bg-[var(--app-switch-off)]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                          m.enabled
                            ? 'translate-x-6 bg-[var(--app-canvas)]'
                            : 'translate-x-1 bg-[var(--app-switch-off-knob)]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

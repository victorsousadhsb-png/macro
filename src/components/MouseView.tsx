import { useState } from 'react';
import { MousePointerClick, RotateCcw } from 'lucide-react';
import { MouseConfig } from '../types/macro';

interface MouseViewProps {
  config: MouseConfig;
  onChange: (next: MouseConfig) => void;
}

export const DEFAULT_MOUSE_CONFIG: MouseConfig = {
  dpi: 800,
  mtaSensitivity: 0.45,
  pollingHz: 1000,
  mouse4Action: '/trancar',
  wheelAction: 'Alternar slot',
};

export function MouseView({ config, onChange }: MouseViewProps) {
  const [clicks, setClicks] = useState(0);
  const [lastButton, setLastButton] = useState<string>('Nenhum');
  const [wheelDelta, setWheelDelta] = useState<string>('—');

  const edpi = Math.round(config.dpi * config.mtaSensitivity);
  // Rough 360 estimate in cm for standard GTA/MTA sensitivity scale
  const cm360 = edpi > 0 ? Math.max(4, (14000 / edpi)).toFixed(1) : '—';

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8 space-y-6">
        <div className="border-b border-[var(--app-border-subtle)] pb-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Periférico
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--app-ink)] sm:text-3xl">
            Configurações de Mouse
          </h1>
          <p className="mt-1 text-sm text-[var(--app-ink-muted)]">
            Calcule sua sensibilidade efetiva (eDPI), organize os botões laterais e teste cliques e rolagem.
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-5 py-4">
            <p className="text-[11px] font-medium tracking-wider text-[var(--app-ink-faint)] uppercase">
              eDPI estimado
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#F5A623] tabular-nums">
              {edpi}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-5 py-4">
            <p className="text-[11px] font-medium tracking-wider text-[var(--app-ink-faint)] uppercase">
              Giro de 360° (aprox.)
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--app-ink)] tabular-nums">
              {cm360} cm
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-5 py-4">
            <p className="text-[11px] font-medium tracking-wider text-[var(--app-ink-faint)] uppercase">
              Taxa de polling
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--app-ink)] tabular-nums">
              {config.pollingHz} Hz
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Sensitivity Controls */}
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 space-y-5">
            <h2 className="text-sm font-semibold text-[var(--app-ink)]">
              Sensibilidade e DPI
            </h2>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[var(--app-ink-muted)]">DPI do mouse</span>
                <span className="font-mono text-[var(--app-ink)] tabular-nums">{config.dpi} DPI</span>
              </div>
              <input
                type="range"
                min={200}
                max={3200}
                step={50}
                value={config.dpi}
                onChange={(e) => onChange({ ...config, dpi: Number(e.target.value) })}
                className="w-full accent-[#F5A623] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[var(--app-ink-muted)]">Sensibilidade no MTA</span>
                <span className="font-mono text-[var(--app-ink)] tabular-nums">
                  {config.mtaSensitivity.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1.0}
                step={0.05}
                value={config.mtaSensitivity}
                onChange={(e) =>
                  onChange({ ...config, mtaSensitivity: Number(e.target.value) })
                }
                className="w-full accent-[#F5A623] cursor-pointer"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--app-ink-muted)]">
                Taxa de atualização (Hz)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[125, 250, 500, 1000].map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => onChange({ ...config, pollingHz: hz })}
                    className={`rounded-lg border py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                      config.pollingHz === hz
                        ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[#F5A623]'
                        : 'border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] text-[var(--app-ink-muted)] hover:text-[var(--app-ink)]'
                    }`}
                  >
                    {hz}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-[var(--app-border-subtle)] pt-4">
              <h3 className="text-xs font-semibold tracking-wider text-[var(--app-ink-faint)] uppercase">
                Atalhos rápidos anotados
              </h3>
              <div>
                <label className="mb-1 block text-xs text-[var(--app-ink-muted)]">Mouse 4 (lateral)</label>
                <input
                  type="text"
                  value={config.mouse4Action}
                  onChange={(e) => onChange({ ...config, mouse4Action: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-sm text-[var(--app-ink)] focus:border-[#F5A623] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Interactive Click / Scroll Tester */}
          <section className="flex flex-col rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[var(--app-ink)]">
                Área de teste de botões
              </h2>
              <button
                type="button"
                onClick={() => {
                  setClicks(0);
                  setLastButton('Nenhum');
                  setWheelDelta('—');
                }}
                className="inline-flex items-center gap-1 text-xs text-[var(--app-ink-muted)] hover:text-[var(--app-ink)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Zerar
              </button>
            </div>

            <div
              role="button"
              tabIndex={0}
              onMouseDown={(e) => {
                e.preventDefault();
                setClicks((c) => c + 1);
                const map: Record<number, string> = {
                  0: 'Esquerdo',
                  1: 'Meio (Scroll)',
                  2: 'Direito',
                  3: 'Mouse 4',
                };
                setLastButton(map[e.button] ?? `Botão ${e.button}`);
              }}
              onContextMenu={(e) => e.preventDefault()}
              onWheel={(e) => {
                setWheelDelta(e.deltaY < 0 ? 'Scroll Cima' : 'Scroll Baixo');
              }}
              className="flex flex-1 min-h-[210px] select-none flex-col items-center justify-center rounded-xl border border-dashed border-[var(--app-border-strong)] bg-[#0A0A0D] p-6 text-center transition-colors hover:border-[#F5A623]/50 focus:outline-none focus:border-[#F5A623] cursor-pointer"
            >
              <MousePointerClick className="h-8 w-8 text-[#F5A623]" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-[var(--app-ink)]">
                Clique ou gire o scroll aqui
              </p>
              <p className="mt-1 text-xs text-[var(--app-ink-faint)]">
                Testa botão esquerdo, direito, scroll e botões laterais.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-[var(--app-border-subtle)] bg-[var(--app-surface-elevated)] py-2.5">
                <p className="text-[11px] text-[var(--app-ink-faint)]">Cliques</p>
                <p className="font-mono text-sm font-bold text-[var(--app-ink)] tabular-nums">{clicks}</p>
              </div>
              <div className="rounded-lg border border-[var(--app-border-subtle)] bg-[var(--app-surface-elevated)] py-2.5">
                <p className="text-[11px] text-[var(--app-ink-faint)]">Último botão</p>
                <p className="truncate px-2 font-mono text-xs font-semibold text-[#F5A623]">
                  {lastButton}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--app-border-subtle)] bg-[var(--app-surface-elevated)] py-2.5">
                <p className="text-[11px] text-[var(--app-ink-faint)]">Rolagem</p>
                <p className="truncate px-2 font-mono text-xs font-semibold text-[var(--app-ink)]">
                  {wheelDelta}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

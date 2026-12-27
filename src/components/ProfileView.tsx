import { useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import { MacroProfile, UserPreferences } from '../types/macro';

interface ProfileViewProps {
  profiles: MacroProfile[];
  activeProfile: MacroProfile;
  preferences: UserPreferences;
  onChangePreferences: (next: UserPreferences) => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onNotify: (msg: string) => void;
}

export function ProfileView({
  profiles,
  activeProfile,
  preferences,
  onChangePreferences,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onNotify,
}: ProfileViewProps) {
  const [newProfileName, setNewProfileName] = useState('');

  function submitProfile() {
    const trimmed = newProfileName.trim();
    if (!trimmed) return;
    onCreateProfile(trimmed);
    setNewProfileName('');
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 sm:py-8 space-y-6">
        <div className="border-b border-[var(--app-border-subtle)] pb-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Conta local
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--app-ink)] sm:text-3xl">
            Perfil e Identidade
          </h1>
          <p className="mt-1 text-sm text-[var(--app-ink-muted)]">
            Personalize o nome exibido no painel e alterne entre perfis de personagens ou servidores.
          </p>
        </div>

        {/* Display Identity */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5A623] font-display text-2xl font-extrabold text-[#070708]">
              {(preferences.displayName.trim()[0] || 'B').toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--app-ink)]">
                {preferences.displayName}
              </h2>
              <p className="text-xs text-[var(--app-ink-muted)]">
                Salvo localmente neste navegador
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--app-ink-muted)]">
                Nome de saudação ("Olá, ...")
              </label>
              <input
                type="text"
                value={preferences.displayName}
                onChange={(e) =>
                  onChangePreferences({ ...preferences, displayName: e.target.value })
                }
                placeholder="Ex.: Seu Nick"
                className="h-10 w-full rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-sm text-[var(--app-ink)] focus:border-[#F5A623] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--app-ink-muted)]">
                Nome do painel (menu lateral)
              </label>
              <input
                type="text"
                value={preferences.panelTitle}
                onChange={(e) =>
                  onChangePreferences({ ...preferences, panelTitle: e.target.value })
                }
                placeholder="Ex.: Macro"
                className="h-10 w-full rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-sm text-[var(--app-ink)] focus:border-[#F5A623] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--app-border-subtle)] pt-4">
            <div>
              <p className="text-sm font-medium text-[var(--app-ink)]">Efeito de neve caindo</p>
              <p className="text-xs text-[var(--app-ink-muted)]">Flocos suaves em segundo plano no painel.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.snowEnabled}
              aria-label="Efeito de neve caindo"
              onClick={() =>
                onChangePreferences({
                  ...preferences,
                  snowEnabled: !preferences.snowEnabled,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                preferences.snowEnabled
                  ? 'border-[#F5A623] bg-[#F5A623]'
                  : 'border-[var(--app-border-strong)] bg-[var(--app-switch-off)]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                  preferences.snowEnabled
                    ? 'translate-x-6 bg-[var(--app-canvas)]'
                    : 'translate-x-1 bg-[var(--app-switch-off-knob)]'
                }`}
              />
            </button>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNotify('Alterações do perfil salvas automaticamente.')}
              className="inline-flex h-9 items-center rounded-lg bg-[#F5A623] px-4 text-sm font-semibold text-[#070708] hover:bg-[#FFB940] cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </section>

        {/* Profiles List */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-sm font-semibold text-[var(--app-ink)]">
              Perfis de macros ({profiles.length})
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitProfile();
                }}
                placeholder="Novo perfil (ex.: Polícia)"
                className="h-9 rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-3 text-sm text-[var(--app-ink)] placeholder-[var(--app-ink-faint)] focus:border-[#F5A623] focus:outline-none"
              />
              <button
                type="button"
                onClick={submitProfile}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F5A623] px-3.5 text-sm font-semibold text-[#070708] hover:bg-[#FFB940] whitespace-nowrap cursor-pointer"
              >
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                Criar
              </button>
            </div>
          </div>

          <div className="divide-y divide-[var(--app-border-subtle)] rounded-xl border border-[var(--app-border-card)]">
            {profiles.map((p) => {
              const isActive = p.id === activeProfile.id;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--app-ink)]">
                      {p.name}
                    </p>
                    <p className="text-xs text-[var(--app-ink-faint)] tabular-nums">
                      {p.macros.filter((m) => m.enabled).length} ativos · {p.macros.length} total
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(p.id)}
                      className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--app-accent-soft)] text-[#F5A623] border border-[#F5A623]/40'
                          : 'border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink-soft)] hover:text-[var(--app-ink)]'
                      }`}
                    >
                      {isActive ? 'Ativo' : 'Usar perfil'}
                    </button>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(p.id)}
                        aria-label={`Excluir perfil ${p.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-[var(--app-ink-muted)] hover:border-[#7F1D1D] hover:text-[#F87171] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

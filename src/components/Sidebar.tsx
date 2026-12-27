import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  HardDrive,
  Headphones,
  Home,
  Keyboard,
  Mouse,
  Plus,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { AppView, MacroItem, MacroProfile, UserPreferences } from '../types/macro';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeView: AppView;
  profile: MacroProfile;
  selectedMacroId: string | null;
  preferences: UserPreferences;
  correrEnabled: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: AppView) => void;
  onSelectMacro: (macroId: string) => void;
  onCreateMacro: () => void;
}

export function Sidebar({
  activeView,
  profile,
  selectedMacroId,
  preferences,
  correrEnabled,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onSelectMacro,
  onCreateMacro,
}: SidebarProps) {
  const [macrosExpanded, setMacrosExpanded] = useState(true);

  const initial = (preferences.displayName.trim()[0] || 'B').toUpperCase();

  function go(view: AppView) {
    onNavigate(view);
    onCloseMobile();
  }

  function pickMacro(id: string) {
    onSelectMacro(id);
    onCloseMobile();
  }

  const content = (
    <div className="flex h-full flex-col bg-[var(--app-sidebar)] border-r border-[var(--app-border-subtle)]">
      {/* Brand Title */}
      <div className="flex items-center justify-between px-5 pt-6 pb-5">
        <button
          type="button"
          onClick={() => go('home')}
          className="font-display text-xl font-extrabold tracking-tight text-[#F5A623] hover:text-[#FFB940] transition-colors text-left cursor-pointer"
        >
          {preferences.panelTitle || 'Macro'}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu"
          className="rounded-md p-1 text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)] lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav Scroll Area */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-6" aria-label="Menu lateral">
        {/* PRINCIPAL */}
        <div>
          <p className="mb-2 px-2.5 text-[11px] font-semibold tracking-wider text-[var(--app-ink-faint)] uppercase">
            Principal
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => go('home')}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'home'
                  ? 'sidebar-active-gold text-[#F5A623]'
                  : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
              }`}
            >
              {activeView === 'home' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
                />
              )}
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Início</span>
            </button>

            {/* Expandable Macros */}
            <div>
              <button
                type="button"
                onClick={() => setMacrosExpanded((v) => !v)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  activeView === 'editor' || activeView === 'correr'
                    ? 'text-[var(--app-ink)]'
                    : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Keyboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Macros</span>
                </span>
                {macrosExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[var(--app-ink-faint)]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--app-ink-faint)]" aria-hidden="true" />
                )}
              </button>

              {macrosExpanded && (
                <div className="mt-1 space-y-0.5 pl-6 pr-1">
                  {profile.macros.slice(0, 7).map((m: MacroItem) => {
                    const selected = activeView === 'editor' && selectedMacroId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => pickMacro(m.id)}
                        className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'sidebar-active-gold text-[#F5A623] font-semibold'
                            : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
                        }`}
                      >
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="absolute right-0 top-1.5 bottom-1.5 w-[3px] rounded-l-full bg-[#F5A623]"
                          />
                        )}
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              selected || m.enabled ? 'bg-[#F5A623]' : 'bg-[#3F3F46]'
                            }`}
                          />
                          <span className="truncate">{m.name}</span>
                        </span>
                      </button>
                    );
                  })}

                  {/* Dedicated Correr item */}
                  <button
                    type="button"
                    onClick={() => go('correr')}
                    className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                      activeView === 'correr'
                        ? 'sidebar-active-gold text-[#F5A623] font-semibold'
                        : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
                    }`}
                  >
                    {activeView === 'correr' && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 top-1.5 bottom-1.5 w-[3px] rounded-l-full bg-[#F5A623]"
                      />
                    )}
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          activeView === 'correr' || correrEnabled ? 'bg-[#F5A623]' : 'bg-[#3F3F46]'
                        }`}
                      />
                      <span className="truncate">Correr</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onCreateMacro();
                      onCloseMobile();
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-[#F5A623]/90 hover:text-[#FFB940] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Litefood</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => go('crosshair')}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'crosshair'
                  ? 'sidebar-active-gold text-[#F5A623]'
                  : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
              }`}
            >
              {activeView === 'crosshair' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
                />
              )}
              <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mira</span>
            </button>

            <button
              type="button"
              onClick={() => go('mouse')}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'mouse'
                  ? 'sidebar-active-gold text-[#F5A623]'
                  : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
              }`}
            >
              {activeView === 'mouse' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
                />
              )}
              <Mouse className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mouse</span>
            </button>
          </div>
        </div>

        {/* CONTA */}
        <div>
          <p className="mb-2 px-2.5 text-[11px] font-semibold tracking-wider text-[var(--app-ink-faint)] uppercase">
            Conta
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => go('profile')}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'profile'
                  ? 'sidebar-active-gold text-[#F5A623]'
                  : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
              }`}
            >
              {activeView === 'profile' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
                />
              )}
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Perfil</span>
            </button>
            <button
              type="button"
              onClick={() => go('settings')}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'settings'
                  ? 'sidebar-active-gold text-[#F5A623]'
                  : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
              }`}
            >
              {activeView === 'settings' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
                />
              )}
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ajustes</span>
            </button>
            <button
              type="button"
              onClick={() => go('drive')}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'drive'
                  ? 'sidebar-active-gold text-[#F5A623]'
                  : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
              }`}
            >
              {activeView === 'drive' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
                />
              )}
              <HardDrive className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Google Drive</span>
            </button>
          </div>
        </div>

        {/* AJUDA */}
        <div>
          <p className="mb-2 px-2.5 text-[11px] font-semibold tracking-wider text-[var(--app-ink-faint)] uppercase">
            Ajuda
          </p>
          <button
            type="button"
            onClick={() => go('support')}
            className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              activeView === 'support'
                ? 'sidebar-active-gold text-[#F5A623]'
                : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
            }`}
          >
            {activeView === 'support' && (
              <span
                aria-hidden="true"
                className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[#F5A623]"
              />
            )}
            <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Suporte</span>
          </button>
        </div>
      </nav>

      {/* Bottom Profile Card */}
      <div className="p-3 space-y-2 border-t border-[var(--app-border-subtle)]">
        <PWAInstallButton variant="compact" />
        <button
          type="button"
          onClick={() => go('profile')}
          className="flex w-full items-center gap-3 rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-3 py-2.5 text-left transition-colors hover:border-[var(--app-border-strong)] cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5A623] text-sm font-bold text-[#070708]">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-[var(--app-ink)]">
              {preferences.displayName || profile.name}
            </div>
            <div className="truncate text-xs text-[#F5A623]">
              {profile.name}
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-[248px] shrink-0 lg:block lg:h-screen lg:sticky lg:top-0">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[264px] max-w-[85vw]">{content}</div>
        </div>
      )}
    </>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { User } from 'firebase/auth';
import { Sidebar } from './components/Sidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { MacroEditor } from './components/MacroEditor';
import { ExportView } from './components/ExportView';
import { GoogleDriveView } from './components/GoogleDriveView';
import {
  CrosshairGlyph,
  CrosshairView,
  DEFAULT_CROSSHAIR,
  getActiveCrosshairSettings,
  useRgbCycle,
} from './components/CrosshairView';
import { DEFAULT_MOUSE_CONFIG, MouseView } from './components/MouseView';
import { ProfileView } from './components/ProfileView';
import { SupportView } from './components/SupportView';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CorrerView, DEFAULT_CORRER_CONFIG } from './components/CorrerView';
import { SplashIntro } from './components/SplashIntro';
import {
  clearAccessToken,
  formatAuthError,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './lib/firebaseAuth';
import { createDefaultProfiles } from './data/presets';
import { getKeyLabel, RECOMMENDED_EXTRA_KEYS } from './data/keys';
import {
  AppView,
  CorrerConfig,
  CrosshairConfig,
  ExportOptions,
  MacroItem,
  MacroProfile,
  MouseConfig,
  UserPreferences,
} from './types/macro';
import { detectKeyConflicts } from './utils/generators';

const STORAGE_KEY = 'bindcraft_mta_profiles_v1';
const OPTIONS_KEY = 'bindcraft_mta_export_opts_v1';
const PREFS_KEY = 'bindcraft_mta_prefs_v1';
const CROSSHAIR_KEY = 'bindcraft_mta_crosshair_v1';
const MOUSE_KEY = 'bindcraft_mta_mouse_v1';
const CORRER_KEY = 'bindcraft_mta_correr_v1';

const DEFAULT_OPTIONS: ExportOptions = {
  chatKey: 't',
  onlyInMta: true,
  useClipboard: true,
  includeUnbind: false,
  f8Separator: 'newline',
};

const DEFAULT_PREFS: UserPreferences = {
  displayName: 'MTA Player',
  panelTitle: 'Macro',
  snowEnabled: true,
  theme: 'dark',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Ignore storage parse failures
  }
  return fallback;
}

function loadInitialProfiles(): MacroProfile[] {
  const loaded = loadJson<MacroProfile[]>(STORAGE_KEY, []);
  if (!Array.isArray(loaded) || loaded.length === 0) {
    return createDefaultProfiles();
  }
  return loaded.map((profile) => ({
    ...profile,
    macros: (profile.macros ?? []).map((m) => ({
      ...m,
      name: m.name.replace(/\s*\(?\s*mouse\s*5\s*\)?/gi, '').trim() || 'Litefood',
      key: m.key === 'mouse5' ? 'mouse4' : m.key,
    })),
  }));
}

export default function App() {
  const [profiles, setProfiles] = useState<MacroProfile[]>(loadInitialProfiles);
  const [activeProfileId, setActiveProfileId] = useState<string>(
    () => loadInitialProfiles()[0]?.id ?? 'profile-default'
  );
  const [selectedMacroId, setSelectedMacroId] = useState<string | null>(
    () => loadInitialProfiles()[0]?.macros[0]?.id ?? null
  );
  const [activeView, setActiveView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [exportOptions, setExportOptions] = useState<ExportOptions>(() => ({
    ...DEFAULT_OPTIONS,
    ...loadJson<Partial<ExportOptions>>(OPTIONS_KEY, {}),
  }));
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = loadJson<Partial<UserPreferences>>(PREFS_KEY, {});
    const panelTitle =
      !saved.panelTitle || saved.panelTitle === 'BindCraft MTA'
        ? 'Macro'
        : saved.panelTitle;
    return {
      ...DEFAULT_PREFS,
      ...saved,
      panelTitle,
      snowEnabled: typeof saved.snowEnabled === 'boolean' ? saved.snowEnabled : true,
      theme: saved.theme === 'light' ? 'light' : 'dark',
    };
  });
  const [showSplash, setShowSplash] = useState(false);
  const [crosshair, setCrosshair] = useState<CrosshairConfig>(() => {
    const saved = loadJson<Partial<CrosshairConfig>>(CROSSHAIR_KEY, {});
    if (typeof saved.selectedPreset !== 'number' || typeof saved.r !== 'number') {
      return DEFAULT_CROSSHAIR;
    }
    return {
      ...DEFAULT_CROSSHAIR,
      ...saved,
      presetOverrides: saved.presetOverrides ?? {},
    };
  });
  const [fixedHiddenByKey, setFixedHiddenByKey] = useState(false);
  const fixedRgbColor = useRgbCycle(crosshair.fixedEnabled && crosshair.rgbEnabled);
  const [mouseConfig, setMouseConfig] = useState<MouseConfig>(() => ({
    ...DEFAULT_MOUSE_CONFIG,
    ...loadJson<Partial<MouseConfig>>(MOUSE_KEY, {}),
  }));
  const [correrConfig, setCorrerConfig] = useState<CorrerConfig>(() => ({
    ...DEFAULT_CORRER_CONFIG,
    ...loadJson<Partial<CorrerConfig>>(CORRER_KEY, {}),
  }));
  const [toast, setToast] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(() => getAccessToken());
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const notify = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    const unsubscribe = initAuth((user) => {
      setAuthUser(user);
      if (!user) {
        setDriveAccessToken(null);
      }
      setIsCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const { user, accessToken } = await googleSignIn();
      setAuthUser(user);
      setDriveAccessToken(accessToken);
      notify('Google Drive conectado com sucesso.');
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setIsSigningIn(false);
    }
  }, [notify]);

  const handleGoogleSignOut = useCallback(async () => {
    try {
      await logout();
      setAuthUser(null);
      setDriveAccessToken(null);
      setAuthError(null);
      notify('Conta Google desconectada.');
    } catch {
      setAuthError('Não foi possível sair da conta Google.');
    }
  }, [notify]);

  const handleTokenExpired = useCallback(() => {
    clearAccessToken();
    setDriveAccessToken(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Global visibility toggle key for fixed crosshair
  useEffect(() => {
    const activeCfg = getActiveCrosshairSettings(crosshair);
    if (!crosshair.fixedEnabled || !activeCfg.visibilityKey) {
      setFixedHiddenByKey(false);
      return;
    }
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const targetKey = activeCfg.visibilityKey.toLowerCase();
      if (e.code.toLowerCase() === targetKey || e.key.toLowerCase() === targetKey) {
        setFixedHiddenByKey((v) => !v);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [crosshair]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch {
      // Ignore quota errors
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem(OPTIONS_KEY, JSON.stringify(exportOptions));
    } catch {
      // Ignore quota errors
    }
  }, [exportOptions]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore quota errors
    }
    const root = document.documentElement;
    if (preferences.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('theme-light');
    } else {
      root.classList.remove('theme-light');
      root.classList.add('dark');
    }
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem(CROSSHAIR_KEY, JSON.stringify(crosshair));
    } catch {
      // Ignore quota errors
    }
  }, [crosshair]);

  useEffect(() => {
    try {
      localStorage.setItem(MOUSE_KEY, JSON.stringify(mouseConfig));
    } catch {
      // Ignore quota errors
    }
  }, [mouseConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(CORRER_KEY, JSON.stringify(correrConfig));
    } catch {
      // Ignore quota errors
    }
  }, [correrConfig]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId]
  );

  const selectedMacro = useMemo(
    () =>
      activeProfile.macros.find((m) => m.id === selectedMacroId) ??
      activeProfile.macros[0] ??
      null,
    [activeProfile, selectedMacroId]
  );

  const conflicts = useMemo(
    () => detectKeyConflicts(activeProfile.macros),
    [activeProfile.macros]
  );

  function updateActiveProfile(updater: (p: MacroProfile) => MacroProfile) {
    setProfiles((prev) => prev.map((p) => (p.id === activeProfile.id ? updater(p) : p)));
  }

  function findNextFreeKey(existingMacros: MacroItem[]): string {
    const used = new Set(existingMacros.map((m) => m.key));
    for (const k of RECOMMENDED_EXTRA_KEYS) {
      if (!used.has(k)) return k;
    }
    return 'f9';
  }

  function handleCreateMacro(preferredKey?: string) {
    const key = preferredKey ?? findNextFreeKey(activeProfile.macros);
    const newMacro: MacroItem = {
      id: `macro-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: 'Litefood',
      key,
      bindState: 'down',
      category: 'Geral',
      description: '',
      enabled: true,
      createdAt: Date.now(),
      steps: [{ id: `step-${Date.now()}`, type: 'say', value: '/me realiza uma ação.' }],
    };
    updateActiveProfile((p) => ({ ...p, macros: [newMacro, ...p.macros] }));
    setSelectedMacroId(newMacro.id);
    setActiveView('editor');
    notify(`Macro criado na tecla ${getKeyLabel(key)}.`);
  }

  function handleToggleMacro(macroId: string) {
    updateActiveProfile((p) => ({
      ...p,
      macros: p.macros.map((m) => (m.id === macroId ? { ...m, enabled: !m.enabled } : m)),
    }));
  }

  function handleUpdateMacro(updated: MacroItem) {
    updateActiveProfile((p) => ({
      ...p,
      macros: p.macros.map((m) => (m.id === updated.id ? updated : m)),
    }));
  }

  function handleDuplicateMacro(macro: MacroItem) {
    const freeKey = findNextFreeKey(activeProfile.macros);
    const copy: MacroItem = {
      ...macro,
      id: `macro-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${macro.name} (cópia)`,
      key: freeKey,
      createdAt: Date.now(),
      steps: macro.steps.map((s) => ({
        ...s,
        id: `step-${Math.random().toString(36).slice(2, 9)}`,
      })),
    };
    updateActiveProfile((p) => ({ ...p, macros: [copy, ...p.macros] }));
    setSelectedMacroId(copy.id);
    notify(`Duplicado na tecla ${getKeyLabel(freeKey)}.`);
  }

  function handleDeleteMacro(id: string) {
    const remaining = activeProfile.macros.filter((m) => m.id !== id);
    updateActiveProfile((p) => ({ ...p, macros: remaining }));
    if (selectedMacroId === id) {
      setSelectedMacroId(remaining[0]?.id ?? null);
      if (remaining.length === 0) {
        setActiveView('home');
      }
    }
    notify('Macro removido.');
  }

  function handleSelectProfile(profileId: string) {
    setActiveProfileId(profileId);
    const found = profiles.find((p) => p.id === profileId);
    setSelectedMacroId(found?.macros[0]?.id ?? null);
    notify(`Perfil "${found?.name ?? ''}" ativado.`);
  }

  function handleCreateProfile(name: string) {
    const next: MacroProfile = {
      id: `profile-${Date.now()}`,
      name,
      serverName: '',
      macros: [],
    };
    setProfiles((prev) => [...prev, next]);
    setActiveProfileId(next.id);
    setSelectedMacroId(null);
    notify(`Perfil "${name}" criado.`);
  }

  function handleDeleteProfile(profileId: string) {
    if (profiles.length <= 1) return;
    const remaining = profiles.filter((p) => p.id !== profileId);
    setProfiles(remaining);
    setActiveProfileId(remaining[0].id);
    setSelectedMacroId(remaining[0].macros[0]?.id ?? null);
    notify('Perfil excluído.');
  }

  function handleImportJsonProfile(imported: MacroProfile) {
    setProfiles((prev) => [...prev, imported]);
    setActiveProfileId(imported.id);
    setSelectedMacroId(imported.macros[0]?.id ?? null);
    setActiveView('home');
    notify(`Perfil "${imported.name}" importado com sucesso.`);
  }

  const conflictNamesForSelected = selectedMacro
    ? (conflicts[selectedMacro.key] ?? [])
        .filter((m) => m.id !== selectedMacro.id)
        .map((m) => m.name)
    : [];

  return (
    <div className="flex min-h-screen bg-[var(--app-canvas)] text-[var(--app-ink)]">
      <Sidebar
        activeView={activeView}
        profile={activeProfile}
        selectedMacroId={selectedMacro?.id ?? null}
        preferences={preferences}
        correrEnabled={correrConfig.enabled}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={setActiveView}
        onSelectMacro={(id) => {
          setSelectedMacroId(id);
          setActiveView('editor');
        }}
        onCreateMacro={() => handleCreateMacro()}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal mobile header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--app-border-subtle)] bg-[var(--app-sidebar)]/95 px-4 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] text-[var(--app-ink)] cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-lg font-extrabold text-[#F5A623]">
            {preferences.panelTitle}
          </span>
          <div className="w-9" aria-hidden="true" />
        </header>

        <main className="flex flex-1 flex-col min-w-0">
          {activeView === 'home' && (
            <HomeDashboard
              profile={activeProfile}
              preferences={preferences}
              correr={correrConfig}
              conflictCount={Object.keys(conflicts).length}
              onToggleCorrer={() =>
                setCorrerConfig((prev) => {
                  const next = !prev.enabled;
                  notify(next ? 'Correr ativado.' : 'Correr desativado.');
                  return { ...prev, enabled: next };
                })
              }
              onOpenCorrer={() => setActiveView('correr')}
              onToggleMacro={handleToggleMacro}
              onEditMacro={(id) => {
                setSelectedMacroId(id);
                setActiveView('editor');
              }}
              onCreateMacro={() => handleCreateMacro()}
              onOpenExport={() => setActiveView('settings')}
            />
          )}

          {activeView === 'correr' && (
            <CorrerView
              config={correrConfig}
              onlyInMta={exportOptions.onlyInMta}
              onChange={setCorrerConfig}
              onNotify={notify}
            />
          )}

          {activeView === 'editor' &&
            (selectedMacro ? (
              <MacroEditor
                macro={selectedMacro}
                conflictNames={conflictNamesForSelected}
                exportOptions={exportOptions}
                onUpdate={handleUpdateMacro}
                onDuplicate={handleDuplicateMacro}
                onDelete={handleDeleteMacro}
                onNotify={notify}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <h1 className="font-display text-xl font-bold text-[var(--app-ink)]">
                  Nenhum macro selecionado
                </h1>
                <p className="mt-2 max-w-md text-sm text-[var(--app-ink-muted)]">
                  Clique abaixo para criar um novo macro personalizado.
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCreateMacro()}
                    className="inline-flex h-10 items-center rounded-lg bg-[#F5A623] px-4 text-sm font-semibold text-[#070708] hover:bg-[#FFB940] cursor-pointer"
                  >
                    Criar Litefood
                  </button>
                </div>
              </div>
            ))}

          {activeView === 'crosshair' && (
            <CrosshairView
              config={crosshair}
              onChange={setCrosshair}
              onNotify={notify}
            />
          )}

          {activeView === 'mouse' && (
            <MouseView config={mouseConfig} onChange={setMouseConfig} />
          )}

          {activeView === 'profile' && (
            <ProfileView
              profiles={profiles}
              activeProfile={activeProfile}
              preferences={preferences}
              onChangePreferences={setPreferences}
              onSelectProfile={handleSelectProfile}
              onCreateProfile={handleCreateProfile}
              onDeleteProfile={handleDeleteProfile}
              onNotify={notify}
            />
          )}

          {activeView === 'settings' && (
            <ExportView
              profile={activeProfile}
              theme={preferences.theme}
              options={exportOptions}
              onChangeTheme={(theme) => setPreferences((prev) => ({ ...prev, theme }))}
              onReplayIntro={() => setShowSplash(true)}
              onChangeOptions={setExportOptions}
              onImportJsonProfile={handleImportJsonProfile}
              onNotify={notify}
            />
          )}

          {activeView === 'drive' && (
            <GoogleDriveView
              user={authUser}
              accessToken={driveAccessToken}
              isCheckingAuth={isCheckingAuth}
              authError={authError}
              isSigningIn={isSigningIn}
              activeProfile={activeProfile}
              onSignIn={() => void handleGoogleSignIn()}
              onSignOut={() => void handleGoogleSignOut()}
              onTokenExpired={handleTokenExpired}
              onImportProfile={handleImportJsonProfile}
              onNotify={notify}
            />
          )}

          {activeView === 'support' && <SupportView />}
        </main>
      </div>

      <SnowfallOverlay enabled={preferences.snowEnabled} theme={preferences.theme} />
      <OfflineIndicator />
      <SplashIntro
        visible={showSplash}
        title={preferences.panelTitle}
        onFinish={() => setShowSplash(false)}
      />

      {crosshair.fixedEnabled && !fixedHiddenByKey && (() => {
        const activeCfg = getActiveCrosshairSettings(crosshair);
        const color =
          fixedRgbColor ??
          `rgba(${activeCfg.r}, ${activeCfg.g}, ${activeCfg.b}, ${(activeCfg.a / 255).toFixed(2)})`;
        return (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          >
            <div
              style={{
                transform: `translate(${activeCfg.offsetX}px, ${activeCfg.offsetY}px) scale(${
                  activeCfg.scale / 100
                })`,
              }}
            >
              <CrosshairGlyph
                preset={crosshair.selectedPreset}
                color={color}
                size={40}
                thicknessBonus={activeCfg.thicknessBonus}
              />
            </div>
          </div>
        );
      })()}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#3D2F14] bg-[var(--app-accent-soft)] px-4 py-2.5 text-sm font-medium text-[var(--app-accent-text)] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

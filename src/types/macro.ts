export type MacroCategory =
  | 'Geral'
  | 'Polícia'
  | 'SAMU'
  | 'Mecânico'
  | 'Veículo'
  | 'Admin';

export type BindState = 'down' | 'up';

export type StepType = 'say' | 'me' | 'do' | 'teamsay' | 'command' | 'delay' | 'key';

export interface MacroStep {
  id: string;
  type: StepType;
  value: string;
}

export interface MacroKeySlot {
  id: string;
  key: string;
  ms: number;
  savedMs?: number;
}

export interface MacroItem {
  id: string;
  name: string;
  key: string; // Internal canonical key ID matching src/data/keys.ts
  bindState: BindState;
  category: MacroCategory;
  description: string;
  enabled: boolean;
  lowPcMode?: boolean;
  keySlots?: MacroKeySlot[];
  steps: MacroStep[];
  createdAt: number;
}

export interface MacroProfile {
  id: string;
  name: string;
  serverName: string;
  macros: MacroItem[];
}

export interface PresetPack {
  id: string;
  name: string;
  category: MacroCategory;
  description: string;
  macros: Omit<MacroItem, 'id' | 'createdAt'>[];
}

export type ExportFormat = 'f8' | 'ahk2' | 'ahk1' | 'xml' | 'json';

export interface ExportOptions {
  chatKey: 't' | 'y';
  onlyInMta: boolean;
  useClipboard: boolean;
  includeUnbind: boolean;
  f8Separator: 'newline' | 'semicolon';
}

export interface CrosshairProfileSettings {
  r: number;
  g: number;
  b: number;
  a: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  visibilityKey: string;
  followTilt: boolean;
  thicknessBonus: number;
}

export interface CrosshairConfig extends CrosshairProfileSettings {
  selectedPreset: number; // 1..13
  ownProfilePerCrosshair: boolean;
  presetOverrides: Record<number, CrosshairProfileSettings>;
  fixedEnabled: boolean;
  rgbEnabled: boolean;
}

export interface MouseConfig {
  dpi: number;
  mtaSensitivity: number; // 0.1 - 1.0 typical
  pollingHz: number;
  mouse4Action: string;
  wheelAction: string;
}

export type AppTheme = 'dark' | 'light';

export interface UserPreferences {
  displayName: string;
  panelTitle: string;
  snowEnabled: boolean;
  theme: AppTheme;
}

export type CorrerAction = 'wheel_up' | 'wheel_down' | 'space' | 'lshift';

export interface CorrerConfig {
  enabled: boolean;
  triggerKey: string;
  triggerLocked: boolean;
  action: CorrerAction;
  intervalMs: number;
}

export type AppView =
  | 'home'
  | 'editor'
  | 'correr'
  | 'crosshair'
  | 'mouse'
  | 'profile'
  | 'drive'
  | 'settings'
  | 'support';

export const MACRO_CATEGORIES: MacroCategory[] = [
  'Geral',
  'Polícia',
  'SAMU',
  'Mecânico',
  'Veículo',
  'Admin',
];

export const STEP_TYPE_LABELS: Record<StepType, string> = {
  say: 'Chat normal (say)',
  me: 'Ação RP (/me)',
  do: 'Ambiente RP (/do)',
  teamsay: 'Rádio / Equipe',
  command: 'Comando F8 / Servidor',
  delay: 'Pausa (ms)',
  key: 'Enviar tecla',
};

export const STEP_TYPE_SHORT: Record<StepType, string> = {
  say: 'Chat',
  me: '/me',
  do: '/do',
  teamsay: 'Rádio',
  command: 'Cmd',
  delay: 'Pausa',
  key: 'Tecla',
};

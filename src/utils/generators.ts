import { getAhkKey, getMtaKey } from '../data/keys';
import { ExportOptions, MacroItem, MacroProfile, MacroStep } from '../types/macro';

export function getTotalDelay(macro: MacroItem): number {
  return macro.steps.reduce((acc, s) => {
    if (s.type === 'delay') {
      const ms = parseInt(s.value, 10);
      return acc + (Number.isFinite(ms) && ms > 0 ? ms : 0);
    }
    return acc;
  }, 0);
}

export function getActionCount(macro: MacroItem): number {
  return macro.steps.filter((s) => s.type !== 'delay').length;
}

export function formatStepAsChatLine(step: MacroStep): string {
  const val = step.value.trim();
  if (!val) return '';
  switch (step.type) {
    case 'say':
      return val;
    case 'me':
      return val.startsWith('/me ') ? val : `/me ${val}`;
    case 'do':
      return val.startsWith('/do ') ? val : `/do ${val}`;
    case 'teamsay':
      return val.startsWith('/r ') ? val : `/r ${val}`;
    case 'command':
      return val;
    default:
      return '';
  }
}

export function generateSingleF8Command(macro: MacroItem): string {
  const mtaKey = getMtaKey(macro.key);
  const firstAction = macro.steps.find((s) => s.type !== 'delay' && s.type !== 'key');
  if (!firstAction) {
    return `; Sem ação de texto/comando compatível com F8 para "${macro.name}"`;
  }

  const val = firstAction.value.trim();
  const statePrefix = macro.bindState === 'up' ? 'up ' : '';

  if (firstAction.type === 'command') {
    const cleanCmd = val.startsWith('/') ? val.slice(1) : val;
    return `bind ${mtaKey} ${statePrefix}${cleanCmd}`;
  }
  if (firstAction.type === 'me') {
    const clean = val.startsWith('/me ') ? val.slice(4) : val;
    return `bind ${mtaKey} ${statePrefix}me ${clean}`;
  }
  if (firstAction.type === 'do') {
    const clean = val.startsWith('/do ') ? val.slice(4) : val;
    return `bind ${mtaKey} ${statePrefix}say /do ${clean}`;
  }
  if (firstAction.type === 'teamsay') {
    const clean = val.startsWith('/r ') ? val.slice(3) : val;
    return `bind ${mtaKey} ${statePrefix}teamsay ${clean}`;
  }
  // say
  return `bind ${mtaKey} ${statePrefix}say ${val}`;
}

export function isF8NativeCompatible(macro: MacroItem): boolean {
  const actionSteps = macro.steps.filter((s) => s.type !== 'delay');
  return (
    actionSteps.length === 1 &&
    actionSteps[0].type !== 'key'
  );
}

export function generateF8Export(macros: MacroItem[], options: ExportOptions): string {
  const enabled = macros.filter((m) => m.enabled);
  if (enabled.length === 0) {
    return '# Nenhum macro ativo neste perfil.';
  }

  const lines: string[] = [];
  for (const m of enabled) {
    const mtaKey = getMtaKey(m.key);
    if (options.includeUnbind) {
      lines.push(`unbind ${mtaKey}`);
    }
    const cmd = generateSingleF8Command(m);
    if (!cmd.startsWith(';')) {
      lines.push(cmd);
    }
  }

  if (options.f8Separator === 'semicolon') {
    return lines.join('; ');
  }
  return lines.join('\n');
}

function escapeAhkV2String(str: string): string {
  return str.replace(/`/g, '``').replace(/"/g, '`"');
}

function escapeAhkV1Send(str: string): string {
  return str.replace(/([#!^+{}])/g, '{$1}');
}

function stepToAhkV2Lines(step: MacroStep, options: ExportOptions): string[] {
  const val = step.value.trim();
  if (step.type === 'delay') {
    const ms = Math.max(0, parseInt(val, 10) || 0);
    return ms > 0 ? [`    Sleep(${ms})`] : [];
  }
  if (step.type === 'key') {
    const keyName = getAhkKey(val.toLowerCase());
    return val ? [`    Send("{${keyName}}")`] : [];
  }

  const text = formatStepAsChatLine(step);
  if (!text) return [];

  const chatKey = step.type === 'teamsay' ? 'y' : options.chatKey;
  const openKey = chatKey === 'y' ? 'y' : options.chatKey;

  if (options.useClipboard) {
    return [
      `    Send("${openKey}")`,
      `    Sleep(120)`,
      `    A_Clipboard := "${escapeAhkV2String(text)}"`,
      `    ClipWait(1)`,
      `    Send("^v")`,
      `    Sleep(80)`,
      `    Send("{Enter}")`,
    ];
  }

  return [
    `    Send("${openKey}")`,
    `    Sleep(120)`,
    `    SendText("${escapeAhkV2String(text)}")`,
    `    Sleep(80)`,
    `    Send("{Enter}")`,
  ];
}

function stepToAhkV1Lines(step: MacroStep, options: ExportOptions): string[] {
  const val = step.value.trim();
  if (step.type === 'delay') {
    const ms = Math.max(0, parseInt(val, 10) || 0);
    return ms > 0 ? [`    Sleep, ${ms}`] : [];
  }
  if (step.type === 'key') {
    const keyName = getAhkKey(val.toLowerCase());
    return val ? [`    Send, {${keyName}}`] : [];
  }

  const text = formatStepAsChatLine(step);
  if (!text) return [];

  const openKey = step.type === 'teamsay' ? 'y' : options.chatKey;

  if (options.useClipboard) {
    return [
      `    Send, ${openKey}`,
      `    Sleep, 120`,
      `    Clipboard := "${text.replace(/"/g, '""')}"`,
      `    ClipWait, 1`,
      `    Send, ^v`,
      `    Sleep, 80`,
      `    Send, {Enter}`,
    ];
  }

  return [
    `    Send, ${openKey}`,
    `    Sleep, 120`,
    `    SendInput, {Raw}${escapeAhkV1Send(text)}`,
    `    Sleep, 80`,
    `    Send, {Enter}`,
  ];
}

export function generateAhkV2Export(macros: MacroItem[], options: ExportOptions, profileName?: string): string {
  const enabled = macros.filter((m) => m.enabled);
  const header: string[] = [
    '; AutoHotkey v2.0 — Gerado com Macro',
    profileName ? `; Perfil: ${profileName}` : '; Perfil personalizado',
    '; Compatível apenas com macros de texto, comandos RP e atalhos de teclado.',
    '#Requires AutoHotkey v2.0',
    '#SingleInstance Force',
    '',
  ];

  if (options.onlyInMta) {
    header.push('#HotIf WinActive("MTA: San Andreas") or WinActive("ahk_exe proxy_sa.exe")');
    header.push('');
  }

  if (enabled.length === 0) {
    header.push('; Nenhum macro ativo neste perfil.');
    if (options.onlyInMta) {
      header.push('#HotIf');
    }
    return header.join('\n');
  }

  const blocks: string[] = [];
  for (const m of enabled) {
    const ahkKey = getAhkKey(m.key);
    const suffix = m.bindState === 'up' ? ' up' : '';
    const lines: string[] = [];
    lines.push(`; ${m.name} (${m.category})`);
    lines.push(`$${ahkKey}${suffix}:: {`);
    if (options.useClipboard) {
      lines.push('    savedClip := ClipboardAll()');
    }
    for (const s of m.steps) {
      lines.push(...stepToAhkV2Lines(s, options));
    }
    if (options.useClipboard) {
      lines.push('    Sleep(100)');
      lines.push('    A_Clipboard := savedClip');
    }
    lines.push('}');
    blocks.push(lines.join('\n'));
  }

  const body = blocks.join('\n\n');
  const footer = options.onlyInMta ? '\n\n#HotIf\n' : '\n';
  return header.join('\n') + body + footer;
}

export function generateAhkV1Export(macros: MacroItem[], options: ExportOptions, profileName?: string): string {
  const enabled = macros.filter((m) => m.enabled);
  const header: string[] = [
    '; AutoHotkey v1.1 — Gerado com Macro',
    profileName ? `; Perfil: ${profileName}` : '; Perfil personalizado',
    '#NoEnv',
    '#SingleInstance, Force',
    'SendMode, Input',
    '',
  ];

  if (options.onlyInMta) {
    header.push('#IfWinActive, MTA: San Andreas');
    header.push('');
  }

  if (enabled.length === 0) {
    header.push('; Nenhum macro ativo neste perfil.');
    if (options.onlyInMta) {
      header.push('#IfWinActive');
    }
    return header.join('\n');
  }

  const blocks: string[] = [];
  for (const m of enabled) {
    const ahkKey = getAhkKey(m.key);
    const suffix = m.bindState === 'up' ? ' up' : '';
    const lines: string[] = [];
    lines.push(`; ${m.name} (${m.category})`);
    lines.push(`$${ahkKey}${suffix}::`);
    if (options.useClipboard) {
      lines.push('    SavedClip := ClipboardAll');
    }
    for (const s of m.steps) {
      lines.push(...stepToAhkV1Lines(s, options));
    }
    if (options.useClipboard) {
      lines.push('    Sleep, 100');
      lines.push('    Clipboard := SavedClip');
    }
    lines.push('return');
    blocks.push(lines.join('\n'));
  }

  const body = blocks.join('\n\n');
  const footer = options.onlyInMta ? '\n\n#IfWinActive\n' : '\n';
  return header.join('\n') + body + footer;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateCoreConfigXml(macros: MacroItem[]): string {
  const enabled = macros.filter((m) => m.enabled);
  const lines: string[] = ['<!-- Cole dentro da tag <binds> em MTA San Andreas 1.6\\MTA\\coreconfig.xml -->'];

  for (const m of enabled) {
    const firstAction = m.steps.find((s) => s.type !== 'delay' && s.type !== 'key');
    if (!firstAction) continue;
    const mtaKey = getMtaKey(m.key);
    const val = firstAction.value.trim();

    let command = 'say';
    let args = val;
    if (firstAction.type === 'command') {
      const clean = val.startsWith('/') ? val.slice(1) : val;
      const spaceIdx = clean.indexOf(' ');
      if (spaceIdx === -1) {
        command = clean;
        args = '';
      } else {
        command = clean.slice(0, spaceIdx);
        args = clean.slice(spaceIdx + 1);
      }
    } else if (firstAction.type === 'me') {
      command = 'me';
      args = val.startsWith('/me ') ? val.slice(4) : val;
    } else if (firstAction.type === 'do') {
      command = 'say';
      args = val.startsWith('/do ') ? val : `/do ${val}`;
    } else if (firstAction.type === 'teamsay') {
      command = 'teamsay';
      args = val.startsWith('/r ') ? val.slice(3) : val;
    }

    const argsAttr = args ? ` arguments="${escapeXml(args)}"` : '';
    lines.push(`<bind key="${escapeXml(mtaKey)}" state="${m.bindState}" command="${escapeXml(command)}"${argsAttr} />`);
  }

  return lines.join('\n');
}

export function generateJsonBackup(profile: MacroProfile): string {
  return JSON.stringify(profile, null, 2);
}

export function detectKeyConflicts(macros: MacroItem[]): Record<string, MacroItem[]> {
  const byKey: Record<string, MacroItem[]> = {};
  for (const m of macros) {
    if (!m.enabled) continue;
    if (!byKey[m.key]) byKey[m.key] = [];
    byKey[m.key].push(m);
  }
  const conflicts: Record<string, MacroItem[]> = {};
  for (const [k, list] of Object.entries(byKey)) {
    if (list.length > 1) {
      conflicts[k] = list;
    }
  }
  return conflicts;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

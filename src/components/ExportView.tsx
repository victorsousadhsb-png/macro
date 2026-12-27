import { useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Download, Upload } from 'lucide-react';
import { AppTheme, ExportFormat, ExportOptions, MacroProfile } from '../types/macro';
import { PWAInstallButton } from './PWAInstallButton';
import {
  downloadTextFile,
  generateAhkV1Export,
  generateAhkV2Export,
  generateCoreConfigXml,
  generateF8Export,
  generateJsonBackup,
  isF8NativeCompatible,
} from '../utils/generators';

interface ExportViewProps {
  profile: MacroProfile;
  theme: AppTheme;
  options: ExportOptions;
  onChangeTheme: (theme: AppTheme) => void;
  onReplayIntro: () => void;
  onChangeOptions: (next: ExportOptions) => void;
  onImportJsonProfile: (profile: MacroProfile) => void;
  onNotify: (msg: string) => void;
}

const FORMATS: { id: ExportFormat; label: string; ext: string; note: string }[] = [
  {
    id: 'f8',
    label: 'Console F8 (MTA)',
    ext: 'txt',
    note: 'Cole direto no console F8 dentro do MTA. Sem instalar nada.',
  },
  {
    id: 'ahk2',
    label: 'AutoHotkey v2',
    ext: 'ahk',
    note: 'Recomendado para sequências de chat com pausas e múltiplas ações.',
  },
  {
    id: 'ahk1',
    label: 'AutoHotkey v1.1',
    ext: 'ahk',
    note: 'Para quem já utiliza a versão clássica 1.1 do AutoHotkey.',
  },
  {
    id: 'xml',
    label: 'coreconfig.xml',
    ext: 'xml',
    note: 'Tags <bind> para colar diretamente na pasta do MTA San Andreas.',
  },
  {
    id: 'json',
    label: 'Backup JSON',
    ext: 'json',
    note: 'Salve ou compartilhe este perfil completo com todas as sequências.',
  },
];

export function ExportView({
  profile,
  theme,
  options,
  onChangeTheme,
  onReplayIntro,
  onChangeOptions,
  onImportJsonProfile,
  onNotify,
}: ExportViewProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>('ahk2');
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const enabledMacros = profile.macros.filter((m) => m.enabled);
  const multiStepCount = enabledMacros.filter((m) => !isF8NativeCompatible(m)).length;

  const output =
    format === 'f8'
      ? generateF8Export(profile.macros, options)
      : format === 'ahk2'
      ? generateAhkV2Export(profile.macros, options, profile.name)
      : format === 'ahk1'
      ? generateAhkV1Export(profile.macros, options, profile.name)
      : format === 'xml'
      ? generateCoreConfigXml(profile.macros)
      : generateJsonBackup(profile);

  const currentMeta = FORMATS.find((f) => f.id === format)!;
  const safeSlug =
    profile.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'mta-macros';

  function handleCopy() {
    navigator.clipboard?.writeText(output).then(() => {
      setCopied(true);
      onNotify('Código copiado para a área de transferência.');
      window.setTimeout(() => setCopied(false), 1600);
    });
  }

  function handleDownload() {
    const filename = `${safeSlug}.${currentMeta.ext}`;
    downloadTextFile(filename, output);
    onNotify(`Arquivo ${filename} baixado.`);
  }

  function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<MacroProfile>;
        if (!parsed || !Array.isArray(parsed.macros) || typeof parsed.name !== 'string') {
          onNotify('Arquivo JSON inválido. Use um backup exportado pelo painel.');
          return;
        }
        onImportJsonProfile({
          id: `profile-${Date.now()}`,
          name: `${parsed.name} (Importado)`,
          serverName: parsed.serverName ?? '',
          macros: parsed.macros,
        });
      } catch {
        onNotify('Não foi possível ler o arquivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8 space-y-5">
        {/* Header matching screenshot */}
        <header>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--app-ink)] sm:text-4xl">
            Ajustes
          </h1>
          <p className="mt-1.5 text-sm text-[var(--app-ink-muted)]">
            Aparência e abertura do launcher.
          </p>
        </header>

        {/* Card 1: TEMA */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 sm:p-6">
          <p className="mb-4 text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Tema
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Preto e dourado */}
            <button
              type="button"
              onClick={() => {
                onChangeTheme('dark');
                onNotify('Tema alterado para Preto e dourado.');
              }}
              className={`group flex flex-col rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#F5A623] bg-[#11100C]'
                  : 'border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] hover:border-[#3D3D48]'
              }`}
            >
              <div className="flex h-20 w-full items-end gap-2 rounded-xl border border-[var(--app-border-card)] bg-[#040405] p-3">
                <span className="h-2 w-16 rounded-full bg-[#F5A623]" />
                <span className="h-2 w-9 rounded-full bg-[#8E6214]" />
              </div>
              <span className="mt-3 text-sm font-bold text-[var(--app-ink)]">
                Preto e dourado
              </span>
            </button>

            {/* Branco e dourado */}
            <button
              type="button"
              onClick={() => {
                onChangeTheme('light');
                onNotify('Tema alterado para Branco e dourado.');
              }}
              className={`group flex flex-col rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                theme === 'light'
                  ? 'border-[#F5A623] bg-[#FFF8E8]'
                  : 'border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] hover:border-[#3D3D48]'
              }`}
            >
              <div className="flex h-20 w-full items-end gap-2 rounded-xl border border-[#DCDCE2] bg-white p-3">
                <span className="h-2 w-16 rounded-full bg-[#E5980E]" />
                <span className="h-2 w-9 rounded-full bg-[#EFC36B]" />
              </div>
              <span className="mt-3 text-sm font-bold text-[var(--app-ink)]">
                Branco e dourado
              </span>
            </button>
          </div>
        </section>

        {/* Card 2: ABERTURA */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 sm:p-6">
          <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Abertura
          </p>
          <p className="mb-4 text-sm text-[var(--app-ink-muted)]">
            Rever a animação de abertura do launcher.
          </p>
          <button
            type="button"
            onClick={onReplayIntro}
            className="h-11 w-full rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] text-sm font-bold text-[var(--app-ink)] transition-colors hover:border-[#F5A623]/60 hover:text-[#F5A623] cursor-pointer"
          >
            Rever abertura
          </button>
        </section>

        {/* Card 3: INSTALAR COMO APP */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 sm:p-6">
          <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Aplicativo desktop / celular
          </p>
          <p className="mb-4 text-sm text-[var(--app-ink-muted)]">
            Salve o painel na Área de Trabalho ou Tela de Início para abrir em janela própria, sem abas do navegador.
          </p>
          <PWAInstallButton variant="card" onNotify={onNotify} />
        </section>

        {/* Collapsible Card 3: Exportação de scripts e backups */}
        <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] overflow-hidden">
          <button
            type="button"
            onClick={() => setExportOpen((v) => !v)}
            className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-[var(--app-surface-elevated)] cursor-pointer"
          >
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
                Exportar scripts e backups
              </p>
              <p className="mt-0.5 text-xs text-[var(--app-ink-muted)] tabular-nums">
                {profile.name} · {enabledMacros.length} macros ativos · F8, AutoHotkey v2/v1, XML e JSON
              </p>
            </div>
            {exportOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--app-ink-muted)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--app-ink-muted)]" aria-hidden="true" />
            )}
          </button>

          {exportOpen && (
            <div className="border-t border-[var(--app-border-subtle)] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FORMATS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        format === f.id
                          ? 'bg-[var(--app-accent-soft)] text-[#F5A623]'
                          : 'text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3 text-xs font-medium text-[var(--app-ink-soft)] hover:border-[#3D3D48] hover:text-[var(--app-ink)] whitespace-nowrap cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Importar JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3 text-xs font-medium text-[var(--app-ink)] hover:border-[#3D3D48] whitespace-nowrap cursor-pointer"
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
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F5A623] px-3 text-xs font-semibold text-[#070708] hover:bg-[#FFB940] whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Baixar .{currentMeta.ext}
                  </button>
                </div>
              </div>

              <p className="text-xs text-[var(--app-ink-muted)]">{currentMeta.note}</p>

              {(format === 'ahk2' || format === 'ahk1') && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-elevated)] px-4 py-3 text-xs text-[var(--app-ink-soft)]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-[var(--app-ink-muted)]">Tecla do chat</span>
                    <select
                      value={options.chatKey}
                      onChange={(e) =>
                        onChangeOptions({ ...options, chatKey: e.target.value as 't' | 'y' })
                      }
                      className="h-7 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-canvas)] px-2 font-mono text-xs text-[var(--app-ink)] cursor-pointer"
                    >
                      <option value="t">T (Chat geral)</option>
                      <option value="y">Y (Chat equipe)</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.onlyInMta}
                      onChange={(e) =>
                        onChangeOptions({ ...options, onlyInMta: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#F5A623] cursor-pointer"
                    />
                    <span>Somente com MTA aberto</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.useClipboard}
                      onChange={(e) =>
                        onChangeOptions({ ...options, useClipboard: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#F5A623] cursor-pointer"
                    />
                    <span>Preservar acentos via Ctrl+V</span>
                  </label>
                </div>
              )}

              {format === 'f8' && multiStepCount > 0 && (
                <p className="rounded-xl border border-[#F5A623]/40 bg-[var(--app-accent-soft)]/70 px-4 py-2.5 text-xs text-[var(--app-accent-text)]">
                  {multiStepCount} macro(s) possuem mais de uma etapa. No formato F8 apenas a primeira ação de texto é incluída — use AutoHotkey v2 para sequências completas.
                </p>
              )}

              <pre className="max-h-[380px] overflow-auto rounded-xl border border-[var(--app-border-card)] bg-[var(--app-sidebar)] p-4 font-mono text-xs leading-6 text-[var(--app-ink-soft)]">
                <code>{output}</code>
              </pre>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

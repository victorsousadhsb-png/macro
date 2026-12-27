import { BookOpen, Keyboard, ShieldAlert, Terminal } from 'lucide-react';

export function SupportView() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 sm:py-8 space-y-6">
        <div className="border-b border-[var(--app-border-subtle)] pb-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Ajuda
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--app-ink)] sm:text-3xl">
            Guia e Suporte
          </h1>
          <p className="mt-1 text-sm text-[var(--app-ink-muted)]">
            Como aplicar seus binds no console F8, rodar scripts AutoHotkey e usar a mira personalizada.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-[#F5A623]">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--app-ink)]">
                Usando no Console F8 (Nativo)
              </h2>
            </div>
            <ol className="space-y-2 text-sm text-[var(--app-ink-muted)] list-decimal list-inside">
              <li>Abra o menu <strong className="text-[var(--app-ink)]">Ajustes</strong> e escolha <strong className="text-[var(--app-ink)]">Console F8</strong>.</li>
              <li>Copie os comandos gerados dos seus macros ativos.</li>
              <li>Dentro do MTA:SA, pressione <kbd className="font-mono text-xs text-[#F5A623]">F8</kbd>.</li>
              <li>Cole os comandos e pressione Enter para salvar no jogo.</li>
            </ol>
          </section>

          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-[#F5A623]">
              <Keyboard className="h-4 w-4" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--app-ink)]">
                Usando com AutoHotkey v2
              </h2>
            </div>
            <ol className="space-y-2 text-sm text-[var(--app-ink-muted)] list-decimal list-inside">
              <li>Instale o AutoHotkey v2.0 pelo site oficial.</li>
              <li>Em <strong className="text-[var(--app-ink)]">Ajustes</strong>, baixe o arquivo <span className="font-mono text-xs text-[#F5A623]">.ahk</span>.</li>
              <li>Execute com dois cliques (deixe o filtro MTA ativo ligado).</li>
              <li>A opção Ctrl+V preserva acentos em português no chat.</li>
            </ol>
          </section>

          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-[#F5A623]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--app-ink)]">
                Como usar a Mira em PNG
              </h2>
            </div>
            <p className="text-sm text-[var(--app-ink-muted)]">
              No menu <strong className="text-[var(--app-ink)]">Mira</strong>, personalize estilo, tamanho e cor. Clique em <strong className="text-[var(--app-ink)]">Baixar PNG</strong> para obter uma imagem 128×128 com fundo transparente pronta para HUDs de servidor, Crosshair X ou ReShade.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-[#F5A623]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--app-ink)]">
                Segurança e Compatibilidade
              </h2>
            </div>
            <p className="text-sm text-[var(--app-ink-muted)]">
              Este painel gera exclusivamente binds de texto, comandos RP e atalhos de teclado/mouse convencionais. Não incluímos compensação de recuo, exploits de combate ou modificação de memória.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { MonitorDown, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'card' | 'compact';
  onNotify?: (message: string) => void;
}

export function PWAInstallButton({ variant = 'card', onNotify }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      const ok = await install();
      if (ok && onNotify) {
        onNotify('Painel instalado! Agora ele abre em janela própria.');
      }
      return;
    }
    setShowGuide(true);
  }

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 text-sm font-bold text-[#070708] transition-colors hover:bg-[#FFB940] cursor-pointer"
        >
          <MonitorDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isInstallable ? 'Instalar painel no PC' : 'Como instalar como app'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="flex w-full items-center gap-2.5 rounded-lg border border-[#F5A623]/35 bg-[var(--app-accent-soft)] px-3 py-2 text-xs font-semibold text-[#F5A623] transition-colors hover:border-[#F5A623] cursor-pointer"
        >
          <MonitorDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Instalar como app</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setShowGuide(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Fechar instruções"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h2
              id="pwa-guide-title"
              className="font-display text-lg font-bold text-[var(--app-ink)] pr-8"
            >
              {isIOS ? 'Instalar no iPhone / iPad' : 'Instalar painel como app'}
            </h2>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--app-ink-muted)] list-decimal list-inside">
                <li>
                  Toque no botão <strong className="text-[var(--app-ink)]">Compartilhar</strong> do Safari.
                </li>
                <li>
                  Role para baixo e toque em{' '}
                  <strong className="text-[var(--app-ink)]">Adicionar à Tela de Início</strong>.
                </li>
              </ol>
            ) : (
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--app-ink-muted)]">
                <p>
                  Se o botão automático de instalar não aparecer no navegador, faça assim para salvar na Área de Trabalho em janela própria:
                </p>
                <div className="space-y-2.5 rounded-xl border border-[var(--app-border-subtle)] bg-[var(--app-surface-deep)] p-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#F5A623]">No Google Chrome</p>
                    <p className="mt-0.5 text-[var(--app-ink-soft)]">
                      Clique nos <strong>3 pontinhos (⋮)</strong> → <strong>Transmitir, salvar e compartilhar</strong> → <strong>Instalar página como aplicativo</strong> (ou <strong>Criar atalho…</strong> marcando <strong>Abrir como janela</strong>).
                    </p>
                  </div>
                  <div className="border-t border-[var(--app-border-subtle)] pt-2">
                    <p className="font-semibold text-[#F5A623]">No Microsoft Edge</p>
                    <p className="mt-0.5 text-[var(--app-ink-soft)]">
                      Clique nos <strong>3 pontinhos (…)</strong> → <strong>Aplicativos</strong> → <strong>Instalar este site como um aplicativo</strong>.
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[var(--app-ink-faint)]">
                  Dica: abra o link publicado fora da janela de edição do AI Studio antes de clicar nos 3 pontinhos.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 h-10 w-full rounded-lg bg-[#F5A623] text-sm font-semibold text-[#070708] hover:bg-[#FFB940] cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}

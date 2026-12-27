import { useEffect } from 'react';
import { CrownEmblem } from './CrownEmblem';

interface SplashIntroProps {
  visible: boolean;
  title: string;
  onFinish: () => void;
}

export function SplashIntro({ visible, title, onFinish }: SplashIntroProps) {
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => onFinish(), 2200);
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onFinish();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, onFinish]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Animação de abertura"
      onClick={onFinish}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--app-canvas)] px-6 cursor-pointer select-none"
    >
      <div className="animate-splash-fade-up flex flex-col items-center text-center">
        <CrownEmblem className="h-32 w-36 drop-shadow-[0_0_28px_rgba(245,166,35,0.28)]" />
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-[#F5A623] sm:text-5xl">
          {title || 'Macro'}
        </h1>
        <p className="mt-2 text-xs font-medium tracking-[0.22em] text-[var(--app-ink-muted)] uppercase">
          Painel MTA:SA
        </p>

        <div className="mt-8 h-1 w-56 overflow-hidden rounded-full bg-[var(--app-border-card)]">
          <div className="animate-splash-bar h-full w-full rounded-full bg-gradient-to-r from-[#D9820B] via-[#F5A623] to-[#FFE099]" />
        </div>
      </div>
    </div>
  );
}

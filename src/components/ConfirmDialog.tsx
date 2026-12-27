import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) {
        onCancel();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={() => {
          if (!busy) onCancel();
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Fechar diálogo"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-elevated)] hover:text-[var(--app-ink)] disabled:opacity-50 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3.5 pr-6">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              destructive
                ? 'border-red-500/30 bg-red-500/10 text-red-400'
                : 'border-[#F5A623]/30 bg-[var(--app-accent-soft)] text-[#F5A623]'
            }`}
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="confirm-dialog-title"
              className="font-display text-lg font-bold text-[var(--app-ink)]"
            >
              {title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--app-ink-muted)]">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-9 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-4 text-sm font-medium text-[var(--app-ink)] transition-colors hover:border-[#F5A623]/50 disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`h-9 rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer ${
              destructive
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-[#F5A623] text-[#070708] hover:bg-[#FFB940]'
            }`}
          >
            {busy ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

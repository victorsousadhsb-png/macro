import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl border border-[#F5A623]/40 bg-[var(--app-accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--app-accent-text)] shadow-xl"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#F5A623]" aria-hidden="true" />
      <span>Modo offline — dados salvos localmente em uso.</span>
    </div>
  );
}

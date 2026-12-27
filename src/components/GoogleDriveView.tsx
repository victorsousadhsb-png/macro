import { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  FileJson,
  FileText,
  Folder,
  HardDrive,
  Image as ImageIcon,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UploadCloud,
  AlertCircle,
  X,
} from 'lucide-react';
import { MacroProfile } from '../types/macro';
import {
  DriveApiError,
  DriveFile,
  downloadDriveFileLocally,
  downloadDriveFileText,
  formatDriveDate,
  formatDriveFileSize,
  isJsonDriveFile,
  listDriveFiles,
  parseProfileFromJson,
  trashDriveFile,
  updateJsonFileInDrive,
  uploadJsonFileToDrive,
} from '../lib/googleDrive';
import { ConfirmDialog } from './ConfirmDialog';

interface GoogleDriveViewProps {
  user: User | null;
  accessToken: string | null;
  isCheckingAuth: boolean;
  authError: string | null;
  isSigningIn: boolean;
  activeProfile: MacroProfile;
  onSignIn: () => void;
  onSignOut: () => void;
  onTokenExpired: () => void;
  onImportProfile: (profile: MacroProfile) => void;
  onNotify: (message: string) => void;
}

type PendingAction =
  | { type: 'trash'; file: DriveFile }
  | { type: 'overwrite'; file: DriveFile }
  | null;

function GoogleGLogo() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function DriveFileIcon({ file }: { file: DriveFile }) {
  if (file.mimeType === 'application/vnd.google-apps.folder') {
    return <Folder className="h-5 w-5 text-[#F5A623]" aria-hidden="true" />;
  }
  if (isJsonDriveFile(file)) {
    return <FileJson className="h-5 w-5 text-[#F5A623]" aria-hidden="true" />;
  }
  if (file.mimeType.startsWith('image/')) {
    return <ImageIcon className="h-5 w-5 text-[var(--app-ink-muted)]" aria-hidden="true" />;
  }
  return <FileText className="h-5 w-5 text-[var(--app-ink-muted)]" aria-hidden="true" />;
}

export function GoogleDriveView({
  user,
  accessToken,
  isCheckingAuth,
  authError,
  isSigningIn,
  activeProfile,
  onSignIn,
  onSignOut,
  onTokenExpired,
  onImportProfile,
  onNotify,
}: GoogleDriveViewProps) {
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [onlyJson, setOnlyJson] = useState(false);

  const [busyFileId, setBusyFileId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [backupFileName, setBackupFileName] = useState('');
  const [savingBackup, setSavingBackup] = useState(false);

  const needsAuth = !user || !accessToken;

  const fetchFiles = useCallback(
    async (opts?: { pageToken?: string; append?: boolean }) => {
      if (!accessToken) return;
      if (opts?.append) {
        setLoadingMore(true);
      } else {
        setLoadingFiles(true);
      }
      setDriveError(null);

      try {
        const res = await listDriveFiles(accessToken, {
          search: activeSearch,
          onlyJson,
          pageToken: opts?.pageToken,
          pageSize: 25,
        });
        setFiles((prev) => (opts?.append ? [...prev, ...res.files] : res.files));
        setNextPageToken(res.nextPageToken);
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          onTokenExpired();
          setDriveError(err.message);
        } else {
          setDriveError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar seus arquivos do Google Drive.'
          );
        }
      } finally {
        setLoadingFiles(false);
        setLoadingMore(false);
      }
    },
    [accessToken, activeSearch, onlyJson, onTokenExpired]
  );

  useEffect(() => {
    if (!accessToken) {
      setFiles([]);
      setNextPageToken(undefined);
      return;
    }
    void fetchFiles();
  }, [accessToken, fetchFiles]);

  function openSaveDialog() {
    const slug = activeProfile.name
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '');
    setBackupFileName(`macro-backup-${slug || 'perfil'}.json`);
    setSaveDialogOpen(true);
  }

  async function handleConfirmSaveBackup() {
    if (!accessToken || !backupFileName.trim()) return;
    setSavingBackup(true);
    setDriveError(null);
    try {
      const jsonContent = JSON.stringify(activeProfile, null, 2);
      const created = await uploadJsonFileToDrive(
        accessToken,
        backupFileName.trim(),
        jsonContent
      );
      setSaveDialogOpen(false);
      onNotify(`Backup "${created.name}" salvo no Google Drive.`);
      await fetchFiles();
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        onTokenExpired();
      }
      setDriveError(
        err instanceof Error
          ? err.message
          : 'Falha ao salvar backup no Google Drive.'
      );
    } finally {
      setSavingBackup(false);
    }
  }

  async function handleImportFromDrive(file: DriveFile) {
    if (!accessToken) return;
    setBusyFileId(file.id);
    setDriveError(null);
    try {
      const raw = await downloadDriveFileText(accessToken, file.id);
      const profile = parseProfileFromJson(raw, file.name);
      onImportProfile(profile);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        onTokenExpired();
      }
      setDriveError(
        err instanceof Error
          ? err.message
          : 'Não foi possível importar este arquivo JSON.'
      );
    } finally {
      setBusyFileId(null);
    }
  }

  async function handleDownloadFile(file: DriveFile) {
    if (!accessToken) return;
    setBusyFileId(file.id);
    setDriveError(null);
    try {
      await downloadDriveFileLocally(accessToken, file);
      onNotify(`Download de "${file.name}" iniciado.`);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        onTokenExpired();
      }
      setDriveError(
        err instanceof Error ? err.message : 'Falha ao baixar arquivo do Google Drive.'
      );
    } finally {
      setBusyFileId(null);
    }
  }

  async function handleExecuteConfirmedAction() {
    if (!pendingAction || !accessToken) return;
    setConfirmBusy(true);
    setDriveError(null);

    try {
      if (pendingAction.type === 'trash') {
        await trashDriveFile(accessToken, pendingAction.file.id);
        setFiles((prev) => prev.filter((f) => f.id !== pendingAction.file.id));
        onNotify(`"${pendingAction.file.name}" movido para a lixeira do Google Drive.`);
      } else if (pendingAction.type === 'overwrite') {
        const jsonContent = JSON.stringify(activeProfile, null, 2);
        const updated = await updateJsonFileInDrive(
          accessToken,
          pendingAction.file.id,
          pendingAction.file.name,
          jsonContent
        );
        setFiles((prev) =>
          prev.map((f) => (f.id === updated.id ? { ...f, ...updated } : f))
        );
        onNotify(`"${updated.name}" atualizado com o perfil "${activeProfile.name}".`);
      }
      setPendingAction(null);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        onTokenExpired();
      }
      setDriveError(
        err instanceof Error ? err.message : 'Não foi possível concluir a ação no Google Drive.'
      );
    } finally {
      setConfirmBusy(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setActiveSearch(searchInput.trim());
  }

  if (isCheckingAuth) {
    return (
      <div className="mx-auto w-full max-w-4xl px-5 py-8 md:px-10 md:py-10 space-y-6">
        <div className="space-y-2">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-[var(--app-surface-elevated)]" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-[var(--app-surface-elevated)]" />
        </div>
        <div className="h-56 animate-pulse rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)]" />
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-10 md:px-10">
        <div className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-7 md:p-10">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#F5A623]/30 bg-[var(--app-accent-soft)] text-[#F5A623]">
                <HardDrive className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--app-ink)] md:text-3xl">
                Google Drive
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--app-ink-muted)]">
                {user
                  ? 'Por segurança, o acesso ao Google Drive precisa ser confirmado novamente nesta sessão. Conecte sua conta para continuar.'
                  : 'Conecte sua conta do Google Drive para salvar backups dos seus perfis de macro, importar arquivos JSON da nuvem e gerenciar seus arquivos diretamente no painel.'}
              </p>

              <ul className="mt-5 space-y-2 text-sm text-[var(--app-ink-soft)]">
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5A623]" />
                  <span>Salvar e atualizar backups em JSON do perfil ativo</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5A623]" />
                  <span>Pesquisar, baixar e importar arquivos reais do seu Drive</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5A623]" />
                  <span>Confirmação obrigatória antes de sobrescrever ou excluir arquivos</span>
                </li>
              </ul>

              {authError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  className="inline-flex h-11 items-center gap-3 rounded-lg border border-[#DADCE0] bg-white px-5 text-sm font-medium text-[#1F1F1F] shadow-sm transition-colors hover:bg-[#F7F8F8] disabled:opacity-65 cursor-pointer"
                >
                  <GoogleGLogo />
                  <span>{isSigningIn ? 'Conectando...' : 'Sign in with Google'}</span>
                </button>

                {user && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-4 text-sm font-medium text-[var(--app-ink-muted)] hover:text-[var(--app-ink)] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Trocar conta</span>
                  </button>
                )}
              </div>
            </div>

            <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-[var(--app-border-card)] bg-[var(--app-surface-deep)] md:flex">
              <Cloud className="h-14 w-14 text-[#F5A623]/80" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-7 md:px-10 md:py-10 space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--app-ink)] md:text-3xl">
            Google Drive
          </h1>
          <p className="mt-1 text-sm text-[var(--app-ink-muted)]">
            Gerencie seus arquivos e backups de perfis em JSON direto da nuvem.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface)] px-3 py-1.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName ?? 'Conta Google'}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5A623] text-xs font-bold text-[#070708]">
                {(user.displayName?.[0] ?? user.email?.[0] ?? 'G').toUpperCase()}
              </div>
            )}
            <div className="min-w-0 max-w-[180px]">
              <div className="truncate text-xs font-semibold text-[var(--app-ink)]">
                {user.displayName || 'Conta Google'}
              </div>
              <div className="truncate text-[11px] text-[var(--app-ink-muted)]">
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface)] px-3.5 text-xs font-medium text-[var(--app-ink-muted)] transition-colors hover:border-[#F5A623]/40 hover:text-[var(--app-ink)] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <section className="rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-ink-faint)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Buscar arquivos no Google Drive..."
                className="h-10 w-full rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-deep)] pl-9 pr-9 text-sm text-[var(--app-ink)] placeholder:text-[var(--app-ink-faint)] focus:border-[#F5A623] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setActiveSearch('');
                  }}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--app-ink-muted)] hover:text-[var(--app-ink)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-10 shrink-0 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-3.5 text-sm font-medium text-[var(--app-ink)] hover:border-[#F5A623]/50 cursor-pointer"
            >
              Buscar
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyJson((v) => !v)}
              className={`h-10 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                onlyJson
                  ? 'border-[#F5A623] bg-[var(--app-accent-soft)] text-[#F5A623]'
                  : 'border-[var(--app-border-card)] bg-[var(--app-surface-deep)] text-[var(--app-ink-muted)] hover:text-[var(--app-ink)]'
              }`}
            >
              Apenas JSON
            </button>
            <button
              type="button"
              onClick={() => void fetchFiles()}
              disabled={loadingFiles}
              aria-label="Atualizar lista"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-deep)] text-[var(--app-ink-muted)] hover:border-[#F5A623]/50 hover:text-[var(--app-ink)] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingFiles ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={openSaveDialog}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5A623] px-4 text-sm font-semibold text-[#070708] transition-colors hover:bg-[#FFB940] cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              <span>Salvar perfil no Drive</span>
            </button>
          </div>
        </div>
      </section>

      {/* Error banner */}
      {driveError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{driveError}</span>
          </span>
          <button
            type="button"
            onClick={() => void fetchFiles()}
            className="rounded-lg border border-red-500/40 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-500/15 cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* File List */}
      <section className="overflow-hidden rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--app-border-subtle)] px-5 py-3.5">
          <span className="text-[11px] font-semibold tracking-wider text-[#F5A623] uppercase">
            Arquivos no Google Drive
          </span>
          {!loadingFiles && (
            <span className="text-xs text-[var(--app-ink-muted)]">
              {files.length} {files.length === 1 ? 'arquivo exibido' : 'arquivos exibidos'}
            </span>
          )}
        </div>

        {loadingFiles ? (
          <div className="divide-y divide-[var(--app-border-subtle)]">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="h-9 w-9 animate-pulse rounded-lg bg-[var(--app-surface-elevated)]" />
                  <div className="space-y-2 flex-1 max-w-xs">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--app-surface-elevated)]" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--app-surface-elevated)]" />
                  </div>
                </div>
                <div className="h-8 w-24 animate-pulse rounded-lg bg-[var(--app-surface-elevated)]" />
              </div>
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--app-border-card)] bg-[var(--app-surface-deep)] text-[var(--app-ink-muted)]">
              <Cloud className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[var(--app-ink)]">
              Nenhum arquivo encontrado
            </p>
            <p className="mt-1 max-w-md text-xs text-[var(--app-ink-muted)]">
              {activeSearch || onlyJson
                ? 'Nenhum arquivo corresponde aos filtros atuais. Limpe a busca ou salve um backup do perfil ativo.'
                : 'Seu Google Drive ainda não tem arquivos visíveis aqui. Salve seu perfil atual para criar o primeiro backup.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--app-border-subtle)]">
            {files.map((file) => {
              const isJson = isJsonDriveFile(file);
              const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
              const isBusy = busyFileId === file.id;

              return (
                <li
                  key={file.id}
                  className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-[var(--app-surface-elevated)]/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-deep)]">
                      <DriveFileIcon file={file} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--app-ink)]">
                        {file.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--app-ink-muted)]">
                        {formatDriveDate(file.modifiedTime)}
                        {!isFolder && ` • ${formatDriveFileSize(file.size)}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    {isJson && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleImportFromDrive(file)}
                          disabled={isBusy}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#F5A623]/40 bg-[var(--app-accent-soft)] px-2.5 text-xs font-semibold text-[#F5A623] hover:border-[#F5A623] disabled:opacity-50 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Importar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingAction({ type: 'overwrite', file })}
                          disabled={isBusy}
                          title="Sobrescrever com o perfil ativo"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-deep)] px-2.5 text-xs font-medium text-[var(--app-ink)] hover:border-[#F5A623]/50 disabled:opacity-50 cursor-pointer"
                        >
                          <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Sobrescrever</span>
                        </button>
                      </>
                    )}
                    {!isFolder && (
                      <button
                        type="button"
                        onClick={() => void handleDownloadFile(file)}
                        disabled={isBusy}
                        aria-label={`Baixar ${file.name}`}
                        title="Baixar arquivo"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-deep)] text-[var(--app-ink-muted)] hover:border-[#F5A623]/50 hover:text-[var(--app-ink)] disabled:opacity-50 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPendingAction({ type: 'trash', file })}
                      disabled={isBusy}
                      aria-label={`Mover ${file.name} para a lixeira`}
                      title="Mover para a lixeira"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--app-border-card)] bg-[var(--app-surface-deep)] text-[var(--app-ink-muted)] hover:border-red-500/50 hover:text-red-400 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {nextPageToken && !loadingFiles && (
          <div className="border-t border-[var(--app-border-subtle)] px-5 py-3 text-center">
            <button
              type="button"
              onClick={() => void fetchFiles({ pageToken: nextPageToken, append: true })}
              disabled={loadingMore}
              className="h-9 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-4 text-xs font-semibold text-[var(--app-ink)] hover:border-[#F5A623]/50 disabled:opacity-50 cursor-pointer"
            >
              {loadingMore ? 'Carregando...' : 'Carregar mais arquivos'}
            </button>
          </div>
        )}
      </section>

      {/* Save Backup Confirmation Modal */}
      {saveDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-backup-title"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => {
              if (!savingBackup) setSaveDialogOpen(false);
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--app-border-card)] bg-[var(--app-surface)] p-6 shadow-2xl">
            <h2
              id="save-backup-title"
              className="font-display text-lg font-bold text-[var(--app-ink)]"
            >
              Salvar perfil no Google Drive
            </h2>
            <p className="mt-1.5 text-sm text-[var(--app-ink-muted)]">
              Será criado um novo arquivo JSON com o perfil ativo{' '}
              <strong className="text-[var(--app-ink)]">{activeProfile.name}</strong> (
              {activeProfile.macros.length}{' '}
              {activeProfile.macros.length === 1 ? 'macro' : 'macros'}).
            </p>

            <label className="mt-4 block">
              <span className="text-[11px] font-semibold tracking-wider text-[var(--app-ink-muted)] uppercase">
                Nome do arquivo
              </span>
              <input
                type="text"
                value={backupFileName}
                onChange={(e) => setBackupFileName(e.target.value)}
                disabled={savingBackup}
                className="mt-1.5 h-10 w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-deep)] px-3 text-sm text-[var(--app-ink)] focus:border-[#F5A623] focus:outline-none"
              />
            </label>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                disabled={savingBackup}
                className="h-9 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-surface-elevated)] px-4 text-sm font-medium text-[var(--app-ink)] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSaveBackup()}
                disabled={savingBackup || !backupFileName.trim()}
                className="h-9 rounded-lg bg-[#F5A623] px-4 text-sm font-semibold text-[#070708] hover:bg-[#FFB940] disabled:opacity-60 cursor-pointer"
              >
                {savingBackup ? 'Salvando...' : 'Confirmar e salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Confirm Dialog for Trash / Overwrite */}
      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.type === 'trash'
            ? 'Mover arquivo para a lixeira?'
            : 'Sobrescrever arquivo no Google Drive?'
        }
        description={
          pendingAction?.type === 'trash'
            ? `O arquivo "${pendingAction.file.name}" será enviado para a lixeira do seu Google Drive.`
            : pendingAction
              ? `O conteúdo de "${pendingAction.file.name}" será substituído pelo perfil ativo "${activeProfile.name}".`
              : ''
        }
        confirmLabel={
          pendingAction?.type === 'trash' ? 'Mover para a lixeira' : 'Sobrescrever arquivo'
        }
        destructive={pendingAction?.type === 'trash'}
        busy={confirmBusy}
        onConfirm={() => void handleExecuteConfirmedAction()}
        onCancel={() => {
          if (!confirmBusy) setPendingAction(null);
        }}
      />
    </div>
  );
}

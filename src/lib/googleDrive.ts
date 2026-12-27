import { MacroItem, MacroProfile } from '../types/macro';

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  iconLink?: string;
  trashed?: boolean;
}

export interface ListDriveFilesResult {
  files: DriveFile[];
  nextPageToken?: string;
}

export class DriveApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';

function escapeQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function parseErrorResponse(res: Response): Promise<DriveApiError> {
  let detail = '';
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    detail = body?.error?.message ?? '';
  } catch {
    // Ignore non-JSON error body
  }

  if (res.status === 401) {
    return new DriveApiError(
      'Sua sessão do Google Drive expirou. Reconecte sua conta para continuar.',
      401
    );
  }
  if (res.status === 403) {
    return new DriveApiError(
      detail || 'Sem permissão para acessar este recurso no Google Drive.',
      403
    );
  }
  if (res.status === 404) {
    return new DriveApiError('Arquivo não encontrado no Google Drive.', 404);
  }
  return new DriveApiError(
    detail || `Erro ao comunicar com o Google Drive (HTTP ${res.status}).`,
    res.status
  );
}

export async function listDriveFiles(
  accessToken: string,
  options: {
    search?: string;
    onlyJson?: boolean;
    pageSize?: number;
    pageToken?: string;
  } = {}
): Promise<ListDriveFilesResult> {
  const filters: string[] = ['trashed = false'];

  if (options.onlyJson) {
    filters.push("(mimeType = 'application/json' or name contains '.json')");
  }

  const trimmedSearch = options.search?.trim();
  if (trimmedSearch) {
    filters.push(`name contains '${escapeQueryValue(trimmedSearch)}'`);
  }

  const params = new URLSearchParams({
    q: filters.join(' and '),
    pageSize: String(options.pageSize ?? 25),
    orderBy: 'modifiedTime desc',
    fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,size,iconLink,trashed)',
  });

  if (options.pageToken) {
    params.set('pageToken', options.pageToken);
  }

  const res = await fetch(`${DRIVE_API_BASE}/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const data = (await res.json()) as {
    files?: DriveFile[];
    nextPageToken?: string;
  };

  return {
    files: Array.isArray(data.files) ? data.files : [],
    nextPageToken: data.nextPageToken,
  };
}

function buildMultipartBody(
  metadata: Record<string, unknown>,
  content: string,
  contentType: string
): { body: string; boundary: string } {
  const boundary = `macro_drive_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const body = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    `Content-Type: ${contentType}; charset=UTF-8`,
    '',
    content,
    `--${boundary}--`,
  ].join('\r\n');

  return { body, boundary };
}

export async function uploadJsonFileToDrive(
  accessToken: string,
  fileName: string,
  jsonContent: string
): Promise<DriveFile> {
  const safeName = fileName.trim().toLowerCase().endsWith('.json')
    ? fileName.trim()
    : `${fileName.trim()}.json`;

  const { body, boundary } = buildMultipartBody(
    { name: safeName, mimeType: 'application/json' },
    jsonContent,
    'application/json'
  );

  const res = await fetch(
    `${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as DriveFile;
}

export async function updateJsonFileInDrive(
  accessToken: string,
  fileId: string,
  fileName: string,
  jsonContent: string
): Promise<DriveFile> {
  const { body, boundary } = buildMultipartBody(
    { name: fileName, mimeType: 'application/json' },
    jsonContent,
    'application/json'
  );

  const res = await fetch(
    `${DRIVE_UPLOAD_BASE}/files/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return (await res.json()) as DriveFile;
}

export async function downloadDriveFileText(
  accessToken: string,
  fileId: string
): Promise<string> {
  const res = await fetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return await res.text();
}

const GOOGLE_EXPORT_MIME: Record<string, { mimeType: string; extension: string }> = {
  'application/vnd.google-apps.document': {
    mimeType: 'application/pdf',
    extension: '.pdf',
  },
  'application/vnd.google-apps.spreadsheet': {
    mimeType: 'text/csv',
    extension: '.csv',
  },
  'application/vnd.google-apps.presentation': {
    mimeType: 'application/pdf',
    extension: '.pdf',
  },
};

export async function downloadDriveFileLocally(
  accessToken: string,
  file: DriveFile
): Promise<void> {
  const exportTarget = GOOGLE_EXPORT_MIME[file.mimeType];
  const url = exportTarget
    ? `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}/export?mimeType=${encodeURIComponent(
        exportTarget.mimeType
      )}`
    : `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}?alt=media`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = exportTarget ? `${file.name}${exportTarget.extension}` : file.name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function trashDriveFile(accessToken: string, fileId: string): Promise<void> {
  const res = await fetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
}

export function isJsonDriveFile(file: DriveFile): boolean {
  return (
    file.mimeType === 'application/json' ||
    file.name.toLowerCase().endsWith('.json')
  );
}

export function formatDriveFileSize(sizeStr?: string): string {
  if (!sizeStr) return '—';
  const bytes = Number(sizeStr);
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDriveDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function parseProfileFromJson(raw: string, fallbackName: string): MacroProfile {
  const parsed = JSON.parse(raw) as unknown;
  const candidate =
    typeof parsed === 'object' && parsed !== null
      ? (parsed as Partial<MacroProfile> & { profile?: Partial<MacroProfile> }).profile ??
        (parsed as Partial<MacroProfile>)
      : null;

  if (!candidate || !Array.isArray(candidate.macros)) {
    throw new Error('O arquivo selecionado não contém um perfil de macros válido.');
  }

  const sanitizedMacros: MacroItem[] = candidate.macros.map((m, idx) => ({
    id: `macro-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    name:
      typeof m.name === 'string' && m.name.trim()
        ? m.name.replace(/\s*\(?\s*mouse\s*5\s*\)?/gi, '').trim() || 'Litefood'
        : 'Litefood',
    key: typeof m.key === 'string' && m.key !== 'mouse5' ? m.key : 'mouse4',
    bindState: m.bindState === 'up' ? 'up' : 'down',
    category: m.category ?? 'Geral',
    description: typeof m.description === 'string' ? m.description : '',
    enabled: Boolean(m.enabled),
    lowPcMode: Boolean(m.lowPcMode),
    keySlots: Array.isArray(m.keySlots) ? m.keySlots : undefined,
    steps: Array.isArray(m.steps) ? m.steps : [],
    createdAt: typeof m.createdAt === 'number' ? m.createdAt : Date.now(),
  }));

  return {
    id: `profile-drive-${Date.now()}`,
    name:
      typeof candidate.name === 'string' && candidate.name.trim()
        ? candidate.name.trim()
        : fallbackName.replace(/\.json$/i, ''),
    serverName: typeof candidate.serverName === 'string' ? candidate.serverName : '',
    macros: sanitizedMacros,
  };
}

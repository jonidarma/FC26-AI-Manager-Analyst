/**
 * FC26 AI Manager — Phase 3.0.4A Shared IPC & Storage Request Contracts
 *
 * Pure TypeScript module (zero Node.js built-ins) shared across:
 *   Renderer (src/) -> DesktopBridge -> Electron Preload -> Electron Main -> Local Backend
 *
 * Security & Reliability Guarantees:
 * - Single authoritative object contracts for diagnostics, trusted folder, and segment IPCs
 * - Strict runtime type validation (ZERO arbitrary string coercion; rejects nested objects)
 * - Safe identifier validation (blocks traversal, null bytes, path separators, malformed IDs)
 * - Unified TrustedFolderKind and TrustedFolderResolutionResult contracts
 */

export const SAFE_IDENTIFIER_PATTERN = /^[a-zA-Z0-9_-]{4,96}$/;

export const TRUSTED_FOLDER_KINDS = [
  'storage_root',
  'legacy_recordings_root',
  'career_root',
  'match',
  'first_half',
  'second_half',
  'session',
  'evidence',
  'diagnostics',
  'ai_analysis',
] as const;

export type TrustedFolderKind = (typeof TRUSTED_FOLDER_KINDS)[number];

export type IpcValidationErrorCode =
  | 'IPC_INVALID_PAYLOAD'
  | 'IPC_NESTED_PAYLOAD'
  | 'IPC_INVALID_IDENTIFIER'
  | 'IPC_INVALID_FOLDER_KIND'
  | 'IPC_INVALID_PATH';

export class IpcValidationError extends Error {
  public readonly code: IpcValidationErrorCode;
  public readonly field?: string;

  constructor(code: IpcValidationErrorCode, message: string, field?: string) {
    super(message);
    this.name = 'IpcValidationError';
    this.code = code;
    this.field = field;
  }
}

export function isIpcValidationError(err: unknown): err is IpcValidationError {
  return (
    err instanceof IpcValidationError ||
    (typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      typeof (err as { code?: unknown }).code === 'string' &&
      (err as { code: string }).code.startsWith('IPC_'))
  );
}

export interface ExportSessionDiagnosticsRequest {
  sessionId?: string;
  matchId?: string;
}

export interface ExportSessionDiagnosticsResponse {
  exported: boolean;
  path: string;
  directory: string;
  sessionId: string | null;
  matchId: string | null;
  storageLayoutVersion: 1 | 2 | null;
}

export interface OpenDiagnosticsFolderRequest {
  sessionId?: string;
  matchId?: string;
}

export interface OpenTrustedFolderRequest {
  kind: TrustedFolderKind;
  matchId?: string;
  sessionId?: string;
}

export interface OpenFolderResponse {
  opened: boolean;
  path: string;
  storageLayoutVersion?: 1 | 2 | null;
}

export interface OpenRecordingSegmentRequest {
  segmentId?: string;
  sessionId?: string;
  matchId?: string;
  filePath?: string;
}

export interface OpenSegmentResponse {
  opened: boolean;
  path: string;
  storageLayoutVersion?: 1 | 2 | null;
}

export interface TrustedFolderResolutionResult {
  resolvedPath: string;
  /** Canonical alias equal to resolvedPath so consumers cannot drift on property name. */
  folderPath: string;
  exists: boolean;
  storageLayoutVersion: 1 | 2 | null;
  strategy: string;
  matchId?: string;
  sessionId?: string;
  manifestPath?: string | null;
  manifestExists?: boolean;
  existingSegmentCount?: number;
  expectedSegmentCount?: number;
  missingMediaFiles?: string[];
}

export interface ResolvedSegmentPlaybackResult {
  resolvedPath: string;
  sessionDirectory: string;
  storageLayoutVersion: 1 | 2;
  resolutionStrategy: string;
  matchId: string;
  sessionId: string;
  segmentId?: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Strictly validates an identifier without any type coercion.
 * Rejects nested objects, arrays, numbers, booleans, null bytes, traversal, and path separators.
 */
export function validateSafeIdentifier(value: unknown, fieldName: string): string {
  if (typeof value !== 'string') {
    if (typeof value === 'object' && value !== null) {
      throw new IpcValidationError(
        'IPC_NESTED_PAYLOAD',
        `Invalid ${fieldName}: expected string identifier, received nested object payload.`,
        fieldName
      );
    }
    throw new IpcValidationError(
      'IPC_INVALID_IDENTIFIER',
      `Invalid ${fieldName}: expected a string identifier.`,
      fieldName
    );
  }

  if (value.includes('\0')) {
    throw new IpcValidationError(
      'IPC_INVALID_IDENTIFIER',
      `Invalid ${fieldName}: null bytes are prohibited.`,
      fieldName
    );
  }

  const trimmed = value.trim();
  if (!trimmed || !SAFE_IDENTIFIER_PATTERN.test(trimmed)) {
    throw new IpcValidationError(
      'IPC_INVALID_IDENTIFIER',
      `Invalid ${fieldName}: identifier must be 4–96 characters using only letters, digits, hyphens, or underscores.`,
      fieldName
    );
  }

  return trimmed;
}

function validateOptionalIdentifier(value: unknown, fieldName: string): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return undefined;
  }
  return validateSafeIdentifier(value, fieldName);
}

/**
 * Validates ExportSessionDiagnosticsRequest strictly.
 * Rejects nested payloads such as `{ sessionId: { sessionId: '...' } }`, non-object primitives,
 * unexpected fields, and invalid session/match identifiers.
 */
export function validateExportSessionDiagnosticsRequest(
  raw: unknown
): ExportSessionDiagnosticsRequest {
  if (raw === undefined || raw === null) {
    return {};
  }

  if (!isPlainObject(raw)) {
    throw new IpcValidationError(
      'IPC_INVALID_PAYLOAD',
      'Invalid diagnostics export request: expected a plain object payload with optional sessionId and matchId.'
    );
  }

  const allowedKeys = new Set(['sessionId', 'matchId']);
  for (const key of Object.keys(raw)) {
    if (!allowedKeys.has(key)) {
      throw new IpcValidationError(
        'IPC_INVALID_PAYLOAD',
        `Invalid diagnostics export request: unexpected property "${key}".`,
        key
      );
    }
  }

  const sessionId = validateOptionalIdentifier(raw.sessionId, 'sessionId');
  const matchId = validateOptionalIdentifier(raw.matchId, 'matchId');

  return {
    ...(sessionId ? { sessionId } : {}),
    ...(matchId ? { matchId } : {}),
  };
}

export function validateOpenDiagnosticsFolderRequest(
  raw: unknown
): OpenDiagnosticsFolderRequest {
  if (raw === undefined || raw === null) {
    return {};
  }
  if (!isPlainObject(raw)) {
    throw new IpcValidationError(
      'IPC_INVALID_PAYLOAD',
      'Invalid open diagnostics folder request: expected a plain object payload.'
    );
  }
  const allowedKeys = new Set(['sessionId', 'matchId']);
  for (const key of Object.keys(raw)) {
    if (!allowedKeys.has(key)) {
      throw new IpcValidationError(
        'IPC_INVALID_PAYLOAD',
        `Invalid open diagnostics folder request: unexpected property "${key}".`,
        key
      );
    }
  }

  const sessionId = validateOptionalIdentifier(raw.sessionId, 'sessionId');
  const matchId = validateOptionalIdentifier(raw.matchId, 'matchId');

  return {
    ...(sessionId ? { sessionId } : {}),
    ...(matchId ? { matchId } : {}),
  };
}

const TRUSTED_FOLDER_KIND_SET = new Set<string>(TRUSTED_FOLDER_KINDS);

export function validateOpenTrustedFolderRequest(raw: unknown): OpenTrustedFolderRequest {
  if (!isPlainObject(raw)) {
    throw new IpcValidationError(
      'IPC_INVALID_PAYLOAD',
      'Invalid trusted folder request: expected a plain object payload.'
    );
  }

  const allowedKeys = new Set(['kind', 'matchId', 'sessionId']);
  for (const key of Object.keys(raw)) {
    if (!allowedKeys.has(key)) {
      throw new IpcValidationError(
        'IPC_INVALID_PAYLOAD',
        `Invalid trusted folder request: unexpected property "${key}".`,
        key
      );
    }
  }

  if (typeof raw.kind !== 'string' || !TRUSTED_FOLDER_KIND_SET.has(raw.kind)) {
    throw new IpcValidationError(
      'IPC_INVALID_FOLDER_KIND',
      `Invalid trusted folder kind "${typeof raw.kind === 'string' ? raw.kind : typeof raw.kind}".`,
      'kind'
    );
  }

  const matchId = validateOptionalIdentifier(raw.matchId, 'matchId');
  const sessionId = validateOptionalIdentifier(raw.sessionId, 'sessionId');

  return {
    kind: raw.kind as TrustedFolderKind,
    ...(matchId ? { matchId } : {}),
    ...(sessionId ? { sessionId } : {}),
  };
}

export function validateOpenRecordingSegmentRequest(raw: unknown): OpenRecordingSegmentRequest {
  // Support canonical object payload (preferred) AND single string filePath for backward compatibility
  if (typeof raw === 'string') {
    if (!raw.trim() || raw.includes('\0')) {
      throw new IpcValidationError(
        'IPC_INVALID_PATH',
        'Invalid recording segment path.',
        'filePath'
      );
    }
    return { filePath: raw.trim() };
  }

  if (!isPlainObject(raw)) {
    throw new IpcValidationError(
      'IPC_INVALID_PAYLOAD',
      'Invalid open recording segment request: expected a segment request object or file path.'
    );
  }

  const allowedKeys = new Set(['segmentId', 'sessionId', 'matchId', 'filePath']);
  for (const key of Object.keys(raw)) {
    if (!allowedKeys.has(key)) {
      throw new IpcValidationError(
        'IPC_INVALID_PAYLOAD',
        `Invalid open recording segment request: unexpected property "${key}".`,
        key
      );
    }
  }

  const segmentId = validateOptionalIdentifier(raw.segmentId, 'segmentId');
  const sessionId = validateOptionalIdentifier(raw.sessionId, 'sessionId');
  const matchId = validateOptionalIdentifier(raw.matchId, 'matchId');

  let filePath: string | undefined;
  if (raw.filePath !== undefined && raw.filePath !== null) {
    if (typeof raw.filePath !== 'string') {
      throw new IpcValidationError(
        typeof raw.filePath === 'object' ? 'IPC_NESTED_PAYLOAD' : 'IPC_INVALID_PATH',
        'Invalid filePath: expected a string.',
        'filePath'
      );
    }
    if (raw.filePath.includes('\0')) {
      throw new IpcValidationError(
        'IPC_INVALID_PATH',
        'Invalid filePath: null bytes are prohibited.',
        'filePath'
      );
    }
    if (raw.filePath.trim()) {
      filePath = raw.filePath.trim();
    }
  }

  if (!segmentId && !filePath) {
    throw new IpcValidationError(
      'IPC_INVALID_PAYLOAD',
      'Open recording segment request requires either segmentId or filePath.'
    );
  }

  return {
    ...(segmentId ? { segmentId } : {}),
    ...(sessionId ? { sessionId } : {}),
    ...(matchId ? { matchId } : {}),
    ...(filePath ? { filePath } : {}),
  };
}

/**
 * Normalizes Electron IPC error messages by removing the internal
 * "Error invoking remote method '<channel>': Error: " wrapper while keeping
 * actionable error details intact.
 */
export function formatActionableErrorMessage(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const cleaned = raw
    .replace(/^Error invoking remote method '[^']+':\s*(?:Error:\s*)*/i, '')
    .replace(/^MediaPathError:\s*/i, '')
    .replace(/^IpcValidationError:\s*/i, '')
    .trim();
  return cleaned || fallback;
}

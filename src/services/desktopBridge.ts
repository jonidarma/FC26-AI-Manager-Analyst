import type {
  AiAnalysisAssetRecord,
  AiAnalysisJobRecord,
  AiMatchTacticalContext,
  AiRecommendationDecisionRecord,
  AnalysisCheckpointResumeSummary,
  AnalysisLanguage,
  AnalysisPreflightResult,
  AnalysisStrategy,
  ApiUsageLog,
  ApplicationSettings,
  CapabilityProbeType,
  CaptureManifest,
  CaptureSourceInfo,
  CatalogClub,
  CatalogCompatibilityRow,
  CatalogCoverageReport,
  CatalogDatasetType,
  CatalogFocus,
  CatalogFormation,
  CatalogImportRun,
  CatalogLeague,
  CatalogNation,
  CatalogOverview,
  CatalogPlayer,
  CatalogPosition,
  CatalogReconcilePreview,
  CatalogReconcileResult,
  CatalogRole,
  CatalogSource,
  ClubCoachRecord,
  ClubWithProfile,
  ConfidenceLevel,
  DashboardSummary,
  DatasetCompleteness,
  DefaultRosterImportResult,
  DefaultRosterPreview,
  DesktopBridgeCapabilities,
  DiskSpaceInfo,
  EffectiveModelRouting,
  FeedbackChoice,
  GeminiConnectionTestResult,
  GeminiModelCapability,
  GeminiServiceStatus,
  HalftimeReportData,
  ImportExecuteResult,
  ImportPreviewResult,
  MatchAnalysisBundle,
  MatchRecord,
  MatchRecordingStoragePreview,
  MatchSessionWithSegments,
  MatchStatus,
  MatchStorageFoldersInfo,
  MatchTacticalSnapshot,
  MatchVenue,
  ModelHealthRecord,
  Opponent,
  PaginatedResult,
  Player,
  PlayerAvailability,
  PlayerRoleAssignment,
  PlayerRoleFamiliarityRecord,
  PostMatchReportRecord,
  RecommendationDecisionStatus,
  RecommendationFeedbackRecord,
  RecoverableSessionSummary,
  RecordingChunkSendResult,
  RecordingDiagnosticsRecord,
  RecordingTelemetry,
  RecoveryExecutionResult,
  RendererCaptureDiagnostics,
  RoleFamiliarityTier,
  RoleFocusValidationResult,
  SanitizedGeminiErrorDiagnostic,
  SquadStatus,
  StorageOverviewInfo,
  TacticalCatalogItem,
  TacticalFlexibility,
  TacticalMemoryEntry,
  TacticalPreset,
  TacticalPresetAssignment,
  TacticalPresetStatus,
  TacticalVisionCatalogResponse,
  TacticalVisionRecord,
  ThreeLayerTacticalEvaluation,
  ExportSessionDiagnosticsRequest,
  ExportSessionDiagnosticsResponse,
  OpenDiagnosticsFolderRequest,
  OpenFolderResponse,
  OpenRecordingSegmentRequest,
  OpenSegmentResponse,
  OpenTrustedFolderRequest,
  TrustedFolderKind,
  VideoAnalysisMode,
  VisionOptimizationMode,
  VisionOptimizationResult,
} from '../types/domain';
import {
  validateExportSessionDiagnosticsRequest,
  validateOpenDiagnosticsFolderRequest,
  validateOpenRecordingSegmentRequest,
  validateOpenTrustedFolderRequest,
} from '../../shared/ipcContracts';

interface ElectronBackendConnection {
  baseUrl: string;
  apiToken: string;
}

export interface StartRecordingPayload {
  matchId: string;
  half: 'first_half' | 'second_half';
  sourceId: string;
  sourceName: string;
  sourceType: 'window' | 'screen';
  resolution: '1280x720' | '1920x1080';
  fps: 20 | 30;
  bitrateKbps: number;
  segmentDurationMinutes: number;
  maxRecordingMinutes: number;
  audioRequested: boolean;
  audioActive: boolean;
  inputMimeType?: string;
}

interface ElectronPreloadApi {
  getBackendConnection: () => Promise<ElectronBackendConnection>;
  getCapabilities: () => Promise<DesktopBridgeCapabilities>;
  listCaptureSources: () => Promise<CaptureSourceInfo[]>;
  selectCaptureSource: (payload: {
    sourceId: string;
    sourceName: string;
    sourceType: 'window' | 'screen';
    audioRequested: boolean;
  }) => Promise<{
    authorized: boolean;
    sourceId?: string;
    sourceName?: string;
    sourceType?: 'window' | 'screen';
    reason?: string;
  }>;
  startRecordingSession: (req: StartRecordingPayload) => Promise<{
    sessionId: string;
    manifest: CaptureManifest;
    telemetry: RecordingTelemetry;
  }>;
  pauseRecordingSession: (sessionId: string) => Promise<RecordingTelemetry>;
  resumeRecordingSession: (payload: {
    sessionId: string;
    inputMimeType?: string;
  }) => Promise<RecordingTelemetry>;
  stopRecordingSession: (payload: {
    sessionId?: string;
    reason?: string;
  }) => Promise<{
    stopped: boolean;
    manifest: CaptureManifest | null;
    telemetry: RecordingTelemetry;
  }>;
  reportStreamInterrupted: (payload: {
    sessionId: string;
    reason: string;
  }) => Promise<{
    interrupted?: boolean;
    manifest?: CaptureManifest | null;
    telemetry?: RecordingTelemetry;
  }>;
  reportRendererDiagnostics: (payload: {
    sessionId: string;
    renderer: Partial<RendererCaptureDiagnostics>;
  }) => Promise<{ updated: boolean }>;
  reportWatchdogFailure: (payload: {
    sessionId: string;
    reason: string;
  }) => Promise<{ failed: boolean }>;
  discardRecordingSession: (payload: {
    sessionId: string;
    matchId?: string;
  }) => Promise<{ discarded: boolean; removedFiles: number }>;
  getRecordingStatus: () => Promise<RecordingTelemetry>;
  getDiskSpace: (targetDir: string) => Promise<DiskSpaceInfo>;
  getRecoverableSessions: () => Promise<RecoverableSessionSummary[]>;
  recoverSession: (sessionId: string) => Promise<RecoveryExecutionResult>;
  openRecordingSegment: (
    request: string | OpenRecordingSegmentRequest
  ) => Promise<OpenSegmentResponse>;
  openSessionFolder: (folderPath: string) => Promise<OpenFolderResponse>;
  openTrustedFolder: (payload: OpenTrustedFolderRequest) => Promise<OpenFolderResponse>;
  openDiagnosticsFolder: (payload?: OpenDiagnosticsFolderRequest) => Promise<OpenFolderResponse>;
  exportSessionDiagnostics: (
    payload?: ExportSessionDiagnosticsRequest
  ) => Promise<ExportSessionDiagnosticsResponse>;
  minimizeWindow: () => Promise<void>;
  isTransportPortReady: (sessionId: string) => boolean;
  sendRecordingChunk: (sessionId: string, chunk: ArrayBuffer | Uint8Array) => RecordingChunkSendResult;
  endRecordingTransport: (sessionId: string) => void;
  onTransportControl: (
    cb: (
      msg:
        | {
            type: 'backpressure';
            active: boolean;
            queuedBytes: number;
            queuedChunks: number;
          }
        | {
            type: 'port-ready';
            sessionId: string;
          }
    ) => void
  ) => () => void;
  onRecordingTelemetry: (cb: (telemetry: RecordingTelemetry) => void) => () => void;
}

declare global {
  interface Window {
    fc26Desktop?: ElectronPreloadApi;
  }
}

export interface SystemStatusResponse {
  runtime: string;
  boundHost: string;
  database: {
    dbFileName: string;
    storageMode: 'electron-user-data' | 'workspace-preview';
    dbDirectory: string;
    sizeBytes: number;
    schemaVersion: number;
    tableCounts: Record<string, number>;
  };
  gemini: {
    configured: boolean;
    defaultModel: string;
    supportedModels: string[];
    phaseNote: string;
  };
}

class DesktopBridgeService {
  // Held strictly in JS memory (never written to localStorage or sessionStorage)
  private apiBaseUrl = '';
  private apiToken: string | null = null;
  private authPromise: Promise<void> | null = null;
  private inFlightDesktopActions = new Map<string, Promise<unknown>>();

  private runDeduplicatedDesktopAction<T>(key: string, action: () => Promise<T>): Promise<T> {
    const existing = this.inFlightDesktopActions.get(key) as Promise<T> | undefined;
    if (existing) return existing;
    const promise = action().finally(() => {
      this.inFlightDesktopActions.delete(key);
    });
    this.inFlightDesktopActions.set(key, promise);
    return promise;
  }

  public isElectron(): boolean {
    return typeof window !== 'undefined' && typeof window.fc26Desktop !== 'undefined';
  }

  private async ensureAuth(): Promise<void> {
    if (this.apiToken) return;
    if (this.authPromise) {
      await this.authPromise;
      return;
    }

    this.authPromise = (async () => {
      if (this.isElectron() && window.fc26Desktop) {
        const conn = await window.fc26Desktop.getBackendConnection();
        this.apiBaseUrl = conn.baseUrl.replace(/\/$/, '');
        this.apiToken = conn.apiToken;
      } else {
        const res = await fetch('/api/auth/session', {
          method: 'GET',
          headers: { 'X-Requested-With': 'FC26-AI-Manager' },
        });
        if (!res.ok) {
          throw new Error(`Failed to initialize backend session (${res.status})`);
        }
        const data = (await res.json()) as { token: string };
        this.apiBaseUrl = '';
        this.apiToken = data.token;
      }
    })();

    try {
      await this.authPromise;
    } finally {
      this.authPromise = null;
    }
  }

  private async authorizedFetch(pathUrl: string, options?: RequestInit): Promise<Response> {
    await this.ensureAuth();
    const targetUrl = `${this.apiBaseUrl}${pathUrl}`;
    const headers: Record<string, string> = {
      'X-Requested-With': 'FC26-AI-Manager',
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options?.headers as Record<string, string> | undefined),
    };
    if (this.apiToken) {
      headers.Authorization = `Bearer ${this.apiToken}`;
    }

    const response = await fetch(targetUrl, {
      ...options,
      headers,
    });

    // If backend restarted in dev preview and rotated its ephemeral token, refresh once
    if (response.status === 401 && !this.isElectron()) {
      this.apiToken = null;
      await this.ensureAuth();
      const retryHeaders: Record<string, string> = {
        ...headers,
        Authorization: `Bearer ${this.apiToken ?? ''}`,
      };
      return fetch(targetUrl, {
        ...options,
        headers: retryHeaders,
      });
    }

    return response;
  }

  private async apiFetch<T>(pathUrl: string, options?: RequestInit): Promise<T> {
    const response = await this.authorizedFetch(pathUrl, options);

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const errBody = (await response.json()) as { error?: string };
        if (errBody.error) message = errBody.error;
      } catch {
        // keep status error
      }
      throw new Error(message);
    }

    return (await response.json()) as T;
  }

  public async getCapabilities(): Promise<DesktopBridgeCapabilities> {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.getCapabilities();
    }

    return {
      environment: 'browser-preview',
      nativeWindowCapture: false,
      localFfmpegRecording: false,
      nativeDiskInspection: false,
      safeStorageAvailable: false,
      platform: 'browser',
      notice:
        'Browser Preview Environment active. Local SQLite database and tactical workspace are live; native Windows FC26 window capture and FFmpeg segmented recording require the packaged Windows Electron desktop application.',
    };
  }

  public async listCaptureSources(): Promise<{
    supported: boolean;
    sources: CaptureSourceInfo[];
    reason?: string;
  }> {
    if (this.isElectron() && window.fc26Desktop) {
      const sources = await window.fc26Desktop.listCaptureSources();
      return { supported: true, sources };
    }

    return {
      supported: false,
      sources: [],
      reason:
        'Native Windows display and FC26 window enumeration via Electron desktopCapturer is unavailable in Browser Preview.',
    };
  }

  public async selectCaptureSource(payload: {
    sourceId: string;
    sourceName: string;
    sourceType: 'window' | 'screen';
    audioRequested: boolean;
  }): Promise<{
    authorized: boolean;
    sourceId?: string;
    sourceName?: string;
    sourceType?: 'window' | 'screen';
    reason?: string;
  }> {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.selectCaptureSource(payload);
    }
    return {
      authorized: false,
      reason: 'Native capture source authorization is unavailable in Browser Preview.',
    };
  }

  public async startRecordingSession(req: StartRecordingPayload): Promise<{
    sessionId: string;
    manifest: CaptureManifest;
    telemetry: RecordingTelemetry;
  }> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Local FFmpeg video recording requires the Windows Electron desktop application.');
    }
    return window.fc26Desktop.startRecordingSession(req);
  }

  public async pauseRecordingSession(sessionId: string): Promise<RecordingTelemetry> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Native capture unavailable in Browser Preview.');
    }
    return window.fc26Desktop.pauseRecordingSession(sessionId);
  }

  public async resumeRecordingSession(payload: {
    sessionId: string;
    inputMimeType?: string;
  }): Promise<RecordingTelemetry> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Native capture unavailable in Browser Preview.');
    }
    return window.fc26Desktop.resumeRecordingSession(payload);
  }

  public async stopRecordingSession(payload: {
    sessionId?: string;
    reason?: string;
  }): Promise<{
    stopped: boolean;
    manifest: CaptureManifest | null;
    telemetry: RecordingTelemetry;
  }> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Native capture unavailable in Browser Preview.');
    }
    return window.fc26Desktop.stopRecordingSession(payload);
  }

  public async reportStreamInterrupted(payload: {
    sessionId: string;
    reason: string;
  }): Promise<{
    interrupted?: boolean;
    manifest?: CaptureManifest | null;
    telemetry?: RecordingTelemetry;
  }> {
    if (!this.isElectron() || !window.fc26Desktop) {
      return {};
    }
    return window.fc26Desktop.reportStreamInterrupted(payload);
  }

  public async discardRecordingSession(payload: {
    sessionId: string;
    matchId?: string;
  }): Promise<{ discarded: boolean; removedFiles: number }> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Native capture unavailable in Browser Preview.');
    }
    return window.fc26Desktop.discardRecordingSession(payload);
  }

  public async getRecordingStatus(): Promise<RecordingTelemetry> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Native capture unavailable in Browser Preview.');
    }
    return window.fc26Desktop.getRecordingStatus();
  }

  public isTransportPortReady(sessionId: string): boolean {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.isTransportPortReady(sessionId);
    }
    return false;
  }

  public sendRecordingChunk(
    sessionId: string,
    chunk: ArrayBuffer | Uint8Array
  ): RecordingChunkSendResult {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.sendRecordingChunk(sessionId, chunk);
    }
    return { ok: false, buffered: false, bytes: 0, error: 'Desktop transport unavailable.' };
  }

  public async reportRendererDiagnostics(payload: {
    sessionId: string;
    renderer: Partial<RendererCaptureDiagnostics>;
  }): Promise<{ updated: boolean }> {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.reportRendererDiagnostics(payload);
    }
    return { updated: false };
  }

  public async reportWatchdogFailure(payload: {
    sessionId: string;
    reason: string;
  }): Promise<{ failed: boolean }> {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.reportWatchdogFailure(payload);
    }
    return { failed: false };
  }

  public endRecordingTransport(sessionId: string): void {
    if (this.isElectron() && window.fc26Desktop) {
      window.fc26Desktop.endRecordingTransport(sessionId);
    }
  }

  public onTransportControl(
    cb: (
      msg:
        | {
            type: 'backpressure';
            active: boolean;
            queuedBytes: number;
            queuedChunks: number;
          }
        | {
            type: 'port-ready';
            sessionId: string;
          }
    ) => void
  ): () => void {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.onTransportControl(cb);
    }
    return () => undefined;
  }

  public onRecordingTelemetry(cb: (telemetry: RecordingTelemetry) => void): () => void {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.onRecordingTelemetry(cb);
    }
    return () => undefined;
  }

  public async openDiagnosticsFolder(
    payload?: OpenDiagnosticsFolderRequest
  ): Promise<OpenFolderResponse> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Opening local diagnostics folder requires the Windows Electron desktop application.');
    }
    const validated = validateOpenDiagnosticsFolderRequest(payload);
    const key = `openDiagnosticsFolder:${validated.matchId ?? ''}:${validated.sessionId ?? ''}`;
    return this.runDeduplicatedDesktopAction(key, () =>
      window.fc26Desktop!.openDiagnosticsFolder(validated)
    );
  }

  public async exportSessionDiagnostics(
    payload?: ExportSessionDiagnosticsRequest
  ): Promise<ExportSessionDiagnosticsResponse> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Exporting local capture diagnostics requires the Windows Electron desktop application.');
    }
    const validated = validateExportSessionDiagnosticsRequest(payload);
    const key = `exportSessionDiagnostics:${validated.matchId ?? ''}:${validated.sessionId ?? ''}`;
    return this.runDeduplicatedDesktopAction(key, () =>
      window.fc26Desktop!.exportSessionDiagnostics(validated)
    );
  }

  public async getDiskSpace(targetDir: string): Promise<DiskSpaceInfo> {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.getDiskSpace(targetDir);
    }

    return {
      path: targetDir,
      availableBytes: null,
      totalBytes: null,
      isEstimate: true,
    };
  }

  public async getRecoverableSessions(): Promise<RecoverableSessionSummary[]> {
    if (this.isElectron() && window.fc26Desktop) {
      return window.fc26Desktop.getRecoverableSessions();
    }
    return [];
  }

  public async recoverSession(sessionId: string): Promise<RecoveryExecutionResult> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Crash recovery requires the Windows Electron desktop application.');
    }
    return window.fc26Desktop.recoverSession(sessionId);
  }

  public async openRecordingSegment(
    request: string | OpenRecordingSegmentRequest
  ): Promise<OpenSegmentResponse> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Local recording playback requires the Windows Electron desktop application.');
    }
    const validated = validateOpenRecordingSegmentRequest(request);
    const key = `openRecordingSegment:${validated.segmentId ?? validated.filePath ?? ''}`;
    return this.runDeduplicatedDesktopAction(key, () =>
      window.fc26Desktop!.openRecordingSegment(validated)
    );
  }

  public async openSessionFolder(folderPath: string): Promise<OpenFolderResponse> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error('Opening local folders requires the Windows Electron desktop application.');
    }
    const trimmed = typeof folderPath === 'string' ? folderPath.trim() : '';
    const key = `openSessionFolder:${trimmed}`;
    return this.runDeduplicatedDesktopAction(key, () =>
      window.fc26Desktop!.openSessionFolder(trimmed)
    );
  }

  public async openTrustedFolder(payload: OpenTrustedFolderRequest): Promise<OpenFolderResponse> {
    if (!this.isElectron() || !window.fc26Desktop) {
      throw new Error(
        'Opening local recording folders in File Explorer requires the Windows Electron desktop application.'
      );
    }
    const validated = validateOpenTrustedFolderRequest(payload);
    const key = `openTrustedFolder:${validated.kind}:${validated.matchId ?? ''}:${validated.sessionId ?? ''}`;
    return this.runDeduplicatedDesktopAction(key, () =>
      window.fc26Desktop!.openTrustedFolder(validated)
    );
  }

  public async minimizeWindow(): Promise<boolean> {
    if (this.isElectron() && window.fc26Desktop) {
      await window.fc26Desktop.minimizeWindow();
      return true;
    }
    return false;
  }

  // Backend SQLite persistence methods
  public getSystemStatus(): Promise<SystemStatusResponse> {
    return this.apiFetch<SystemStatusResponse>('/api/system/status');
  }

  public getDashboardSummary(): Promise<DashboardSummary> {
    return this.apiFetch<DashboardSummary>('/api/dashboard');
  }

  public listClubs(): Promise<ClubWithProfile[]> {
    return this.apiFetch<ClubWithProfile[]>('/api/clubs');
  }

  public createClub(payload: {
    name: string;
    league: string;
    nation?: string;
    catalogClubId?: string | null;
    season: string;
    managerName: string;
    preferredPhilosophy: string;
    primaryFormation: string;
    alternativeFormation: string;
    preferredAttackingStyle: string;
    preferredDefensiveStyle: string;
    primaryTacticalVisionKey?: string;
    alternativeTacticalVisionKey?: string | null;
    preferredBuildUpStyle?: string;
    preferredDefensiveApproach?: string;
    preferredDefensiveLineHeight?: number;
    tacticalPhilosophyNotes?: string;
    tacticalFlexibility?: TacticalFlexibility;
    setActive?: boolean;
    rosterInitMode?: 'default_roster' | 'empty';
  }): Promise<ClubWithProfile & { defaultRosterImport?: DefaultRosterImportResult | null }> {
    return this.apiFetch<ClubWithProfile & { defaultRosterImport?: DefaultRosterImportResult | null }>(
      '/api/clubs',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public previewDefaultRosterByCatalogClub(catalogClubId: string): Promise<DefaultRosterPreview> {
    return this.apiFetch<DefaultRosterPreview>(
      `/api/catalog/clubs/${encodeURIComponent(catalogClubId)}/default-roster-preview`
    );
  }

  public previewClubDefaultRoster(clubId: string): Promise<DefaultRosterPreview> {
    return this.apiFetch<DefaultRosterPreview>(
      `/api/clubs/${encodeURIComponent(clubId)}/default-roster/preview`
    );
  }

  public importClubDefaultRoster(clubId: string): Promise<DefaultRosterImportResult> {
    return this.apiFetch<DefaultRosterImportResult>(
      `/api/clubs/${encodeURIComponent(clubId)}/default-roster/import`,
      { method: 'POST' }
    );
  }

  public updateClub(
    clubId: string,
    payload: Partial<{
      name: string;
      league: string;
      nation: string;
      catalogClubId: string | null;
      season: string;
      managerName: string;
      preferredPhilosophy: string;
      primaryFormation: string;
      alternativeFormation: string;
      preferredAttackingStyle: string;
      preferredDefensiveStyle: string;
      primaryTacticalVisionKey: string;
      alternativeTacticalVisionKey: string | null;
      preferredBuildUpStyle: string;
      preferredDefensiveApproach: string;
      preferredDefensiveLineHeight: number;
      tacticalPhilosophyNotes: string;
      tacticalFlexibility: TacticalFlexibility;
    }>
  ): Promise<ClubWithProfile> {
    return this.apiFetch<ClubWithProfile>(`/api/clubs/${clubId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public activateClub(clubId: string): Promise<ClubWithProfile> {
    return this.apiFetch<ClubWithProfile>(`/api/clubs/${clubId}/activate`, { method: 'POST' });
  }

  public deleteClub(clubId: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(`/api/clubs/${clubId}`, { method: 'DELETE' });
  }

  public listPlayers(clubId: string): Promise<Player[]> {
    return this.apiFetch<Player[]>(`/api/clubs/${clubId}/players`);
  }

  public createPlayer(payload: {
    clubId: string;
    catalogPlayerId?: string | null;
    name: string;
    displayNameOverride?: string | null;
    shortName?: string | null;
    fullName?: string | null;
    position: string;
    secondaryPositions?: string[];
    squadNumber?: number | null;
    squadStatus?: SquadStatus;
    availability?: PlayerAvailability;
    seniorSelectionAuthorized?: boolean;
    injuryStatus?: string | null;
    suspensionStatus?: string | null;
    membershipStartDate?: string | null;
    membershipEndDate?: string | null;
    overallRating: number | null;
    potentialRating?: number | null;
    age?: number | null;
    preferredFoot: 'Right' | 'Left' | 'Both';
    playerRole: string;
    playerFocus?: string;
    contractExpiry?: string | null;
    marketValueEur?: number | null;
    wageEur?: number | null;
    strengths: string;
    weaknesses: string;
    preferredInstructions: string;
    notes?: string;
  }): Promise<Player> {
    return this.apiFetch<Player>('/api/players', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public importPlayerFromCatalog(
    clubId: string,
    payload: {
      catalogPlayerId: string;
      position?: string;
      displayNameOverride?: string | null;
      squadNumber?: number | null;
      squadStatus?: SquadStatus;
      availability?: PlayerAvailability;
      membershipStartDate?: string | null;
      overallRating?: number | null;
      potentialRating?: number | null;
      age?: number | null;
      playerRole?: string;
      playerFocus?: string;
      contractExpiry?: string | null;
      strengths?: string;
      weaknesses?: string;
      preferredInstructions?: string;
      notes?: string;
    }
  ): Promise<Player> {
    return this.apiFetch<Player>(`/api/clubs/${clubId}/players/from-catalog`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public updatePlayer(
    playerId: string,
    payload: Partial<Omit<Player, 'id' | 'clubId' | 'createdAt' | 'updatedAt'>>
  ): Promise<Player> {
    return this.apiFetch<Player>(`/api/players/${playerId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public deletePlayer(playerId: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(`/api/players/${playerId}`, { method: 'DELETE' });
  }

  // Phase 2.1 — Club Tactical Presets
  public listTacticalPresets(clubId: string): Promise<TacticalPreset[]> {
    return this.apiFetch<TacticalPreset[]>(`/api/clubs/${encodeURIComponent(clubId)}/tactical-presets`);
  }

  public createTacticalPreset(
    clubId: string,
    payload: {
      name: string;
      formationId?: string | null;
      formationName: string;
      tacticalVisionKey?: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLineHeight: number;
      isDefault?: boolean;
      presetStatus?: TacticalPresetStatus;
      benchPlayerIds?: string[];
      confirmedDoubtfulPlayerIds?: string[];
      notes?: string;
      assignments: TacticalPresetAssignment[];
    }
  ): Promise<TacticalPreset> {
    return this.apiFetch<TacticalPreset>(`/api/clubs/${encodeURIComponent(clubId)}/tactical-presets`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public updateTacticalPreset(
    presetId: string,
    payload: Partial<{
      name: string;
      formationId: string | null;
      formationName: string;
      tacticalVisionKey: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLineHeight: number;
      isDefault: boolean;
      presetStatus: TacticalPresetStatus;
      benchPlayerIds: string[];
      confirmedDoubtfulPlayerIds: string[];
      notes: string;
      assignments: TacticalPresetAssignment[];
    }>
  ): Promise<TacticalPreset> {
    return this.apiFetch<TacticalPreset>(`/api/tactical-presets/${encodeURIComponent(presetId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public duplicateTacticalPreset(presetId: string, newName?: string): Promise<TacticalPreset> {
    return this.apiFetch<TacticalPreset>(
      `/api/tactical-presets/${encodeURIComponent(presetId)}/duplicate`,
      {
        method: 'POST',
        body: JSON.stringify({ name: newName }),
      }
    );
  }

  public setDefaultTacticalPreset(presetId: string): Promise<TacticalPreset> {
    return this.apiFetch<TacticalPreset>(
      `/api/tactical-presets/${encodeURIComponent(presetId)}/set-default`,
      { method: 'POST' }
    );
  }

  public deleteTacticalPreset(presetId: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(
      `/api/tactical-presets/${encodeURIComponent(presetId)}`,
      { method: 'DELETE' }
    );
  }

  public listOpponents(): Promise<Opponent[]> {
    return this.apiFetch<Opponent[]>('/api/opponents');
  }

  public createOpponent(payload: {
    name: string;
    league: string;
    catalogClubId?: string | null;
    typicalFormation: string;
    strengths: string;
    weaknesses: string;
    dangerousChannels: string;
    notes: string;
  }): Promise<Opponent> {
    return this.apiFetch<Opponent>('/api/opponents', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public updateOpponent(
    opponentId: string,
    payload: Partial<Omit<Opponent, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Opponent> {
    return this.apiFetch<Opponent>(`/api/opponents/${opponentId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public deleteOpponent(opponentId: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(`/api/opponents/${opponentId}`, {
      method: 'DELETE',
    });
  }

  public listMatches(clubId?: string): Promise<MatchRecord[]> {
    const query = clubId ? `?clubId=${encodeURIComponent(clubId)}` : '';
    return this.apiFetch<MatchRecord[]>(`/api/matches${query}`);
  }

  public createMatch(payload: {
    clubId: string;
    careerProfileId: string;
    opponentId?: string;
    opponentName?: string;
    competition: string;
    venue: MatchVenue;
    matchDate: string;
    sourcePresetId?: string | null;
    startingFormation: string;
    startingXiIds: string[];
    benchIds: string[];
    confirmedDoubtfulPlayerIds?: string[];
    objective: string;
    preMatchNotes: string;
    tacticalSetup: {
      formationId?: string | null;
      tacticalVisionKey?: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLineHeight: number;
      playerAssignments: PlayerRoleAssignment[];
    };
  }): Promise<MatchRecord> {
    return this.apiFetch<MatchRecord>('/api/matches', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public listMatchTacticalSnapshots(matchId: string): Promise<MatchTacticalSnapshot[]> {
    return this.apiFetch<MatchTacticalSnapshot[]>(
      `/api/matches/${encodeURIComponent(matchId)}/tactical-snapshots`
    );
  }

  public updateMatchPreMatchSnapshot(
    matchId: string,
    payload: {
      sourcePresetId?: string | null;
      formationId?: string | null;
      formationName: string;
      tacticalVisionKey?: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLineHeight: number;
      playerAssignments: PlayerRoleAssignment[];
      benchIds?: string[];
      confirmedDoubtfulPlayerIds?: string[];
      notes?: string;
    }
  ): Promise<MatchTacticalSnapshot> {
    return this.apiFetch<MatchTacticalSnapshot>(
      `/api/matches/${encodeURIComponent(matchId)}/tactical-snapshot`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
  }

  public createInMatchTacticalAdjustment(
    matchId: string,
    payload: {
      formationId?: string | null;
      formationName: string;
      tacticalVisionKey?: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLineHeight: number;
      playerAssignments: PlayerRoleAssignment[];
      benchIds?: string[];
      confirmedDoubtfulPlayerIds?: string[];
      appliedInGameConfirmed?: boolean;
      notes?: string;
    }
  ): Promise<MatchTacticalSnapshot> {
    return this.apiFetch<MatchTacticalSnapshot>(
      `/api/matches/${encodeURIComponent(matchId)}/tactical-adjustments`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public updateMatch(
    matchId: string,
    payload: {
      status?: MatchStatus;
      halftimeScoreFor?: number | null;
      halftimeScoreAgainst?: number | null;
      finalScoreFor?: number | null;
      finalScoreAgainst?: number | null;
      preMatchNotes?: string;
      objective?: string;
    }
  ): Promise<MatchRecord> {
    return this.apiFetch<MatchRecord>(`/api/matches/${matchId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  public deleteMatch(matchId: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(`/api/matches/${matchId}`, { method: 'DELETE' });
  }

  public listHalftimeReports(): Promise<
    Array<{
      matchId: string;
      opponentName: string;
      competition: string;
      matchDate: string;
      report: HalftimeReportData;
    }>
  > {
    return this.apiFetch('/api/reports/halftime');
  }

  public async getHalftimeReport(matchId: string): Promise<HalftimeReportData | null> {
    const res = await this.authorizedFetch(`/api/matches/${matchId}/halftime-report`, {
      method: 'GET',
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to load half-time report');
    return (await res.json()) as HalftimeReportData;
  }

  public listPostMatchReports(clubId?: string): Promise<PostMatchReportRecord[]> {
    const query = clubId ? `?clubId=${encodeURIComponent(clubId)}` : '';
    return this.apiFetch<PostMatchReportRecord[]>(`/api/reports/post-match${query}`);
  }

  public listFeedback(clubId?: string): Promise<RecommendationFeedbackRecord[]> {
    const query = clubId ? `?clubId=${encodeURIComponent(clubId)}` : '';
    return this.apiFetch<RecommendationFeedbackRecord[]>(`/api/feedback${query}`);
  }

  public saveFeedback(
    matchId: string,
    choice: FeedbackChoice,
    notes: string
  ): Promise<RecommendationFeedbackRecord> {
    return this.apiFetch<RecommendationFeedbackRecord>(`/api/matches/${matchId}/feedback`, {
      method: 'POST',
      body: JSON.stringify({ choice, notes }),
    });
  }

  public listTacticalMemory(clubId: string): Promise<TacticalMemoryEntry[]> {
    return this.apiFetch<TacticalMemoryEntry[]>(`/api/clubs/${clubId}/tactical-memory`);
  }

  public createTacticalMemory(payload: {
    clubId: string;
    matchId?: string | null;
    opponentId?: string | null;
    category: TacticalMemoryEntry['category'];
    title: string;
    detail: string;
    confidence: ConfidenceLevel;
  }): Promise<TacticalMemoryEntry> {
    return this.apiFetch<TacticalMemoryEntry>('/api/tactical-memory', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public deleteTacticalMemory(id: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(`/api/tactical-memory/${id}`, { method: 'DELETE' });
  }

  public listTacticalCatalog(): Promise<TacticalCatalogItem[]> {
    return this.apiFetch<TacticalCatalogItem[]>('/api/tactical-catalog');
  }

  public createTacticalCatalogItem(payload: {
    category: TacticalCatalogItem['category'];
    name: string;
    description: string;
  }): Promise<TacticalCatalogItem> {
    return this.apiFetch<TacticalCatalogItem>('/api/tactical-catalog', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public deleteTacticalCatalogItem(id: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(`/api/tactical-catalog/${id}`, {
      method: 'DELETE',
    });
  }

  public getSettings(): Promise<ApplicationSettings> {
    return this.apiFetch<ApplicationSettings>('/api/settings');
  }

  public updateSettings(patch: {
    capture?: Partial<ApplicationSettings['capture']>;
    ai?: Partial<ApplicationSettings['ai']>;
    activeClubId?: string | null;
  }): Promise<ApplicationSettings> {
    return this.apiFetch<ApplicationSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
  }

  public listApiUsageLogs(): Promise<ApiUsageLog[]> {
    return this.apiFetch<ApiUsageLog[]>('/api/usage-logs');
  }

  public async exportBackup(): Promise<Blob> {
    const res = await this.authorizedFetch('/api/database/backup', { method: 'GET' });
    if (!res.ok) throw new Error('Failed to export database backup');
    return res.blob();
  }

  public restoreBackup(payload: unknown): Promise<{ restored: boolean }> {
    return this.apiFetch<{ restored: boolean }>('/api/database/restore', {
      method: 'POST',
      headers: {
        'X-FC26-Confirm-Destructive': 'true',
      },
      body: JSON.stringify(payload),
    });
  }

  public deleteAllData(): Promise<{ cleared: boolean }> {
    return this.apiFetch<{ cleared: boolean }>('/api/database/all', {
      method: 'DELETE',
      headers: {
        'X-FC26-Confirm-Destructive': 'true',
      },
      body: JSON.stringify({ confirmation: 'DELETE' }),
    });
  }

  // Phase 1.2 — FC 26 Master Reference Catalog API
  public getCatalogOverview(): Promise<CatalogOverview> {
    return this.apiFetch<CatalogOverview>('/api/catalog/overview');
  }

  public listCatalogSources(): Promise<CatalogSource[]> {
    return this.apiFetch<CatalogSource[]>('/api/catalog/sources');
  }

  public listCatalogImportRuns(): Promise<CatalogImportRun[]> {
    return this.apiFetch<CatalogImportRun[]>('/api/catalog/import-runs');
  }

  public listCatalogPositions(): Promise<CatalogPosition[]> {
    return this.apiFetch<CatalogPosition[]>('/api/catalog/positions');
  }

  public listCatalogNations(params?: { q?: string; region?: string }): Promise<CatalogNation[]> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.region) qs.set('region', params.region);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<CatalogNation[]>(`/api/catalog/nations${suffix}`);
  }

  public listCatalogLeagues(params?: {
    q?: string;
    countryId?: string;
    category?: string;
  }): Promise<CatalogLeague[]> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.countryId) qs.set('countryId', params.countryId);
    if (params?.category) qs.set('category', params.category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<CatalogLeague[]>(`/api/catalog/leagues${suffix}`);
  }

  public searchCatalogClubs(params?: {
    q?: string;
    leagueId?: string;
    nationId?: string;
    teamCategory?: 'mens' | 'womens' | '';
    sortBy?: 'name' | 'code' | 'category' | 'league' | 'nation' | 'players';
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResult<CatalogClub>> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.leagueId) qs.set('leagueId', params.leagueId);
    if (params?.nationId) qs.set('nationId', params.nationId);
    if (params?.teamCategory) qs.set('teamCategory', params.teamCategory);
    if (params?.sortBy) qs.set('sortBy', params.sortBy);
    if (params?.sortDir) qs.set('sortDir', params.sortDir);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<PaginatedResult<CatalogClub>>(`/api/catalog/clubs${suffix}`);
  }

  public searchCatalogPlayers(params?: {
    q?: string;
    positions?: string[];
    clubId?: string;
    leagueId?: string;
    nationId?: string;
    minOvr?: number;
    maxOvr?: number;
    minPot?: number;
    maxPot?: number;
    minAge?: number;
    maxAge?: number;
    preferredFoot?: 'Right' | 'Left' | 'Both' | '';
    sortBy?:
      | 'overall'
      | 'potential'
      | 'growth'
      | 'age'
      | 'name'
      | 'pace'
      | 'market_value'
      | 'position'
      | 'club';
    sortDir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResult<CatalogPlayer>> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.positions?.length) qs.set('positions', params.positions.join(','));
    if (params?.clubId) qs.set('clubId', params.clubId);
    if (params?.leagueId) qs.set('leagueId', params.leagueId);
    if (params?.nationId) qs.set('nationId', params.nationId);
    if (params?.minOvr !== undefined) qs.set('minOvr', String(params.minOvr));
    if (params?.maxOvr !== undefined) qs.set('maxOvr', String(params.maxOvr));
    if (params?.minPot !== undefined) qs.set('minPot', String(params.minPot));
    if (params?.maxPot !== undefined) qs.set('maxPot', String(params.maxPot));
    if (params?.minAge !== undefined) qs.set('minAge', String(params.minAge));
    if (params?.maxAge !== undefined) qs.set('maxAge', String(params.maxAge));
    if (params?.preferredFoot) qs.set('preferredFoot', params.preferredFoot);
    if (params?.sortBy) qs.set('sortBy', params.sortBy);
    if (params?.sortDir) qs.set('sortDir', params.sortDir);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<PaginatedResult<CatalogPlayer>>(`/api/catalog/players${suffix}`);
  }

  public getCatalogPlayerById(id: string): Promise<CatalogPlayer> {
    return this.apiFetch<CatalogPlayer>(`/api/catalog/players/${id}`);
  }

  public listCatalogFormations(params?: {
    q?: string;
    category?: string;
  }): Promise<CatalogFormation[]> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.category) qs.set('category', params.category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<CatalogFormation[]>(`/api/catalog/formations${suffix}`);
  }

  public updateFormationSlotCoordinates(
    formationId: string,
    slots: Array<{ slotOrder: number; x: number; y: number }>
  ): Promise<CatalogFormation> {
    return this.apiFetch<CatalogFormation>(`/api/catalog/formations/${formationId}/slots`, {
      method: 'PUT',
      body: JSON.stringify({ slots }),
    });
  }

  public listCatalogRoles(positionCode?: string): Promise<CatalogRole[]> {
    const suffix = positionCode ? `?positionCode=${encodeURIComponent(positionCode)}` : '';
    return this.apiFetch<CatalogRole[]>(`/api/catalog/roles${suffix}`);
  }

  public listCatalogFocuses(params?: {
    roleName?: string;
    positionCode?: string;
  }): Promise<CatalogFocus[]> {
    const qs = new URLSearchParams();
    if (params?.roleName) qs.set('roleName', params.roleName);
    if (params?.positionCode) qs.set('positionCode', params.positionCode);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<CatalogFocus[]>(`/api/catalog/focuses${suffix}`);
  }

  public getRoleFocusCompatibility(params?: {
    positionCode?: string;
    roleName?: string;
  }): Promise<CatalogCompatibilityRow[]> {
    const qs = new URLSearchParams();
    if (params?.positionCode) qs.set('positionCode', params.positionCode);
    if (params?.roleName) qs.set('roleName', params.roleName);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<CatalogCompatibilityRow[]>(`/api/catalog/compatibility${suffix}`);
  }

  public validateRoleFocus(
    positionCode: string,
    role: string,
    focus: string
  ): Promise<RoleFocusValidationResult> {
    return this.apiFetch<RoleFocusValidationResult>('/api/catalog/validate-role-focus', {
      method: 'POST',
      body: JSON.stringify({ positionCode, role, focus }),
    });
  }

  public previewCatalogImport(payload: {
    datasetType: CatalogDatasetType;
    format: 'json' | 'csv';
    rawContent: string;
  }): Promise<ImportPreviewResult> {
    return this.apiFetch<ImportPreviewResult>('/api/catalog/import/preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public executeCatalogImport(payload: {
    datasetType: CatalogDatasetType;
    format: 'json' | 'csv';
    rawContent: string;
    fileName?: string;
    sourceKey?: string;
    datasetVersion?: string;
    completeness?: DatasetCompleteness;
    mode?: 'upsert' | 'insert_only' | 'replace_dataset';
  }): Promise<ImportExecuteResult> {
    return this.apiFetch<ImportExecuteResult>('/api/catalog/import/execute', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public rollbackCatalogImportRun(
    runId: string
  ): Promise<{ rolledBack: boolean; deletedRows: number }> {
    return this.apiFetch<{ rolledBack: boolean; deletedRows: number }>(
      `/api/catalog/import-runs/${runId}/rollback`,
      { method: 'POST' }
    );
  }

  public async exportCatalogDataset(datasetType: CatalogDatasetType): Promise<Blob> {
    const res = await this.authorizedFetch(`/api/catalog/export/${datasetType}`, { method: 'GET' });
    if (!res.ok) throw new Error(`Failed to export ${datasetType} catalog`);
    return res.blob();
  }

  public getCatalogCoverageReport(): Promise<CatalogCoverageReport> {
    return this.apiFetch<CatalogCoverageReport>('/api/catalog/coverage-report');
  }

  public previewCatalogReconciliation(): Promise<CatalogReconcilePreview> {
    return this.apiFetch<CatalogReconcilePreview>('/api/catalog/reconcile/preview', {
      method: 'POST',
    });
  }

  public executeCatalogReconciliation(): Promise<CatalogReconcileResult> {
    return this.apiFetch<CatalogReconcileResult>('/api/catalog/reconcile/execute', {
      method: 'POST',
    });
  }

  public getMatchAiContext(matchId: string): Promise<AiMatchTacticalContext> {
    return this.apiFetch<AiMatchTacticalContext>(`/api/matches/${matchId}/ai-context`);
  }

  // Phase 2 — Persisted Recording Sessions & Segments
  public listRecordingSessions(params?: {
    matchId?: string;
    clubId?: string;
  }): Promise<MatchSessionWithSegments[]> {
    const qs = new URLSearchParams();
    if (params?.matchId) qs.set('matchId', params.matchId);
    if (params?.clubId) qs.set('clubId', params.clubId);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return this.apiFetch<MatchSessionWithSegments[]>(`/api/recording-sessions${suffix}`);
  }

  public getRecordingSession(sessionId: string): Promise<MatchSessionWithSegments> {
    return this.apiFetch<MatchSessionWithSegments>(
      `/api/recording-sessions/${encodeURIComponent(sessionId)}`
    );
  }

  public async getRecordingSessionDiagnostics(
    sessionId: string
  ): Promise<RecordingDiagnosticsRecord | null> {
    const res = await this.authorizedFetch(
      `/api/recording-sessions/${encodeURIComponent(sessionId)}/diagnostics`,
      { method: 'GET' }
    );
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to load recording diagnostics');
    return (await res.json()) as RecordingDiagnosticsRecord;
  }

  // ============================================================
  // Phase 3 — Tactical Vision Engine, Coaching Staff & Familiarity
  // ============================================================

  public getTacticalVisionCatalog(): Promise<TacticalVisionCatalogResponse> {
    return this.apiFetch<TacticalVisionCatalogResponse>('/api/tactical-visions');
  }

  public getTacticalVisionByKey(key: string): Promise<TacticalVisionRecord> {
    return this.apiFetch<TacticalVisionRecord>(
      `/api/tactical-visions/${encodeURIComponent(key)}`
    );
  }

  public evaluateThreeLayerTactics(payload: {
    clubId?: string | null;
    tacticalVisionKey?: string | null;
    formationName: string;
    buildUpStyle: string;
    defensiveApproach: string;
    defensiveLineHeight: number;
    assignments: Array<{
      slotOrder: number;
      slotId?: string | null;
      positionCode: string;
      playerId: string | null;
      playerDisplayName?: string | null;
      role: string;
      focus: string;
    }>;
    benchPlayerIds?: string[];
    confirmedDoubtfulPlayerIds?: string[];
  }): Promise<ThreeLayerTacticalEvaluation> {
    return this.apiFetch<ThreeLayerTacticalEvaluation>('/api/tactical-visions/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public compareTacticalVisions(payload: {
    visionKeyA: string;
    visionKeyB: string;
    config: {
      clubId?: string | null;
      formationName: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLineHeight: number;
      assignments: Array<{
        slotOrder: number;
        slotId?: string | null;
        positionCode: string;
        playerId: string | null;
        playerDisplayName?: string | null;
        role: string;
        focus: string;
      }>;
      benchPlayerIds?: string[];
      confirmedDoubtfulPlayerIds?: string[];
    };
  }): Promise<{
    visionA: ThreeLayerTacticalEvaluation;
    visionB: ThreeLayerTacticalEvaluation;
    roleAffinityDelta: number;
    summary: string;
  }> {
    return this.apiFetch('/api/tactical-visions/compare', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public optimizeForTacticalVision(payload: {
    clubId?: string | null;
    tacticalVisionKey?: string | null;
    targetVisionKey: string;
    mode: VisionOptimizationMode;
    formationName: string;
    buildUpStyle: string;
    defensiveApproach: string;
    defensiveLineHeight: number;
    assignments: Array<{
      slotOrder: number;
      slotId?: string | null;
      positionCode: string;
      playerId: string | null;
      playerDisplayName?: string | null;
      role: string;
      focus: string;
    }>;
    benchPlayerIds?: string[];
    confirmedDoubtfulPlayerIds?: string[];
  }): Promise<VisionOptimizationResult> {
    return this.apiFetch<VisionOptimizationResult>('/api/tactical-visions/optimize', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public listClubCoaches(clubId: string): Promise<ClubCoachRecord[]> {
    return this.apiFetch<ClubCoachRecord[]>(
      `/api/clubs/${encodeURIComponent(clubId)}/coaches`
    );
  }

  public saveClubCoach(
    clubId: string,
    payload: {
      id?: string;
      name: string;
      department: ClubCoachRecord['department'];
      tacticalVisionKey: string;
      qualificationLevel: ClubCoachRecord['qualificationLevel'];
      starRating: number;
      notes?: string;
    }
  ): Promise<ClubCoachRecord> {
    return this.apiFetch<ClubCoachRecord>(
      `/api/clubs/${encodeURIComponent(clubId)}/coaches`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public deleteClubCoach(coachId: string): Promise<{ deleted: boolean }> {
    return this.apiFetch<{ deleted: boolean }>(
      `/api/coaches/${encodeURIComponent(coachId)}`,
      { method: 'DELETE' }
    );
  }

  public listClubRoleFamiliarities(clubId: string): Promise<PlayerRoleFamiliarityRecord[]> {
    return this.apiFetch<PlayerRoleFamiliarityRecord[]>(
      `/api/clubs/${encodeURIComponent(clubId)}/role-familiarities`
    );
  }

  public savePlayerRoleFamiliarity(
    playerId: string,
    payload: {
      positionCode: string;
      roleName: string;
      baseFamiliarity?: RoleFamiliarityTier;
      potentialCoachFamiliarity?: RoleFamiliarityTier;
      confirmedFamiliarity?: RoleFamiliarityTier;
      notes?: string;
    }
  ): Promise<PlayerRoleFamiliarityRecord> {
    return this.apiFetch<PlayerRoleFamiliarityRecord>(
      `/api/players/${encodeURIComponent(playerId)}/role-familiarities`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
  }

  public confirmSnapshotAppliedInGame(
    matchId: string,
    snapshotId: string,
    confirmed = true
  ): Promise<MatchTacticalSnapshot> {
    return this.apiFetch<MatchTacticalSnapshot>(
      `/api/matches/${encodeURIComponent(matchId)}/tactical-snapshots/${encodeURIComponent(snapshotId)}/confirm-applied`,
      {
        method: 'POST',
        body: JSON.stringify({ confirmed }),
      }
    );
  }

  // ============================================================
  // Phase 3 — Gemini Video Intelligence & Half-Time Analyst API
  // ============================================================

  public getAiModelRegistry(): Promise<{
    models: GeminiModelCapability[];
    status: GeminiServiceStatus;
    routing?: EffectiveModelRouting;
    discoveredAt?: string | null;
    fromCache?: boolean;
    discoveryError?: SanitizedGeminiErrorDiagnostic | null;
  }> {
    return this.apiFetch('/api/ai/models');
  }

  public refreshAiModels(): Promise<{
    models: GeminiModelCapability[];
    status: GeminiServiceStatus;
    routing: EffectiveModelRouting;
    discoveredAt: string | null;
    fromCache: boolean;
    discoveryError: SanitizedGeminiErrorDiagnostic | null;
  }> {
    return this.apiFetch('/api/ai/models/refresh', {
      method: 'POST',
    });
  }

  public testGeminiModel(modelId?: string): Promise<GeminiConnectionTestResult> {
    return this.apiFetch<GeminiConnectionTestResult>('/api/ai/models/test', {
      method: 'POST',
      body: JSON.stringify({ modelId }),
    });
  }

  public testGeminiModelVideo(modelId?: string): Promise<GeminiConnectionTestResult> {
    return this.apiFetch<GeminiConnectionTestResult>('/api/ai/models/test-video', {
      method: 'POST',
      body: JSON.stringify({ modelId }),
    });
  }

  public testGeminiModelProbe(
    probeType: CapabilityProbeType,
    modelId?: string
  ): Promise<GeminiConnectionTestResult> {
    return this.apiFetch<GeminiConnectionTestResult>('/api/ai/models/test-probe', {
      method: 'POST',
      body: JSON.stringify({ probeType, modelId, forceRefresh: true }),
    });
  }

  public getGeminiModelHealth(): Promise<{ health: ModelHealthRecord[] }> {
    return this.apiFetch<{ health: ModelHealthRecord[] }>('/api/ai/model-health');
  }

  public resetGeminiModelHealth(
    modelId?: string
  ): Promise<{ resetCount: number; health: ModelHealthRecord[] }> {
    return this.apiFetch<{ resetCount: number; health: ModelHealthRecord[] }>(
      '/api/ai/model-health/reset',
      {
        method: 'POST',
        body: JSON.stringify(modelId ? { modelId } : {}),
      }
    );
  }

  public testGeminiConnection(
    modelId?: string,
    testVideo = false
  ): Promise<GeminiConnectionTestResult> {
    return this.apiFetch<GeminiConnectionTestResult>('/api/ai/test-connection', {
      method: 'POST',
      body: JSON.stringify({ modelId, testVideo }),
    });
  }

  public getEffectiveModelRouting(mode?: VideoAnalysisMode): Promise<EffectiveModelRouting> {
    const qs = mode ? `?mode=${encodeURIComponent(mode)}` : '';
    return this.apiFetch<EffectiveModelRouting>(`/api/ai/model-routing${qs}`);
  }

  public runMatchAnalysisPreflight(
    matchId: string,
    payload: {
      sessionId?: string | null;
      half: 'first_half' | 'second_half';
      analysisMode?: VideoAnalysisMode;
      privacyAuthorized?: boolean;
      entireDisplayAcknowledged?: boolean;
      verifyLiveModelAccess?: boolean;
    }
  ): Promise<AnalysisPreflightResult> {
    return this.apiFetch<AnalysisPreflightResult>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis/preflight`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public getAiBudgetSummary(): Promise<{
    datePrefix: string;
    spentUsd: number;
    requestCount: number;
    dailyBudgetUsd: number;
    perMatchBudgetUsd: number;
    remainingDailyUsd: number;
  }> {
    return this.apiFetch('/api/ai/budget-summary');
  }

  public getMatchAnalysisBundle(
    matchId: string,
    jobId?: string
  ): Promise<MatchAnalysisBundle> {
    const qs = jobId ? `?jobId=${encodeURIComponent(jobId)}` : '';
    return this.apiFetch<MatchAnalysisBundle>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis${qs}`
    );
  }

  public getMatchAnalysisCheckpoints(
    matchId: string,
    half: 'first_half' | 'second_half',
    options?: { sessionId?: string | null; analysisMode?: VideoAnalysisMode }
  ): Promise<AnalysisCheckpointResumeSummary> {
    const params = new URLSearchParams({ half });
    if (options?.sessionId) params.set('sessionId', options.sessionId);
    if (options?.analysisMode) params.set('analysisMode', options.analysisMode);
    return this.apiFetch<AnalysisCheckpointResumeSummary>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis/checkpoints?${params.toString()}`
    );
  }

  public invalidateMatchAnalysisCheckpoints(
    matchId: string,
    half: 'first_half' | 'second_half'
  ): Promise<{ invalidatedCount: number }> {
    return this.apiFetch<{ invalidatedCount: number }>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis/checkpoints/invalidate`,
      {
        method: 'POST',
        body: JSON.stringify({ half }),
      }
    );
  }

  public startMatchVideoAnalysis(
    matchId: string,
    payload: {
      sessionId?: string | null;
      half: 'first_half' | 'second_half';
      analysisMode?: VideoAnalysisMode;
      language?: AnalysisLanguage;
      privacyAuthorized: boolean;
      entireDisplayAcknowledged?: boolean;
      forceReanalyze?: boolean;
      resumeFromCheckpoint?: boolean;
      analysisStrategy?: AnalysisStrategy;
    }
  ): Promise<{ job: AiAnalysisJobRecord; reusedFromCache: boolean }> {
    return this.apiFetch(`/api/matches/${encodeURIComponent(matchId)}/analysis/start`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public getAnalysisJob(jobId: string): Promise<AiAnalysisJobRecord> {
    return this.apiFetch<AiAnalysisJobRecord>(
      `/api/analysis-jobs/${encodeURIComponent(jobId)}`
    );
  }

  public cancelAnalysisJob(jobId: string): Promise<AiAnalysisJobRecord> {
    return this.apiFetch<AiAnalysisJobRecord>(
      `/api/analysis-jobs/${encodeURIComponent(jobId)}/cancel`,
      { method: 'POST' }
    );
  }

  public retryAnalysisRemoteCleanup(
    jobId: string
  ): Promise<{ assets: AiAnalysisAssetRecord[] }> {
    return this.apiFetch(`/api/analysis-jobs/${encodeURIComponent(jobId)}/retry-cleanup`, {
      method: 'POST',
    });
  }

  public saveRecommendationDecision(
    matchId: string,
    recommendationId: string,
    payload: {
      decisionStatus: RecommendationDecisionStatus;
      modifiedValue?: string | null;
      appliedInGame?: boolean;
      userNotes?: string;
    }
  ): Promise<AiRecommendationDecisionRecord> {
    return this.apiFetch<AiRecommendationDecisionRecord>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis/recommendations/${encodeURIComponent(recommendationId)}/decision`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public applyAcceptedRecommendationsToAdjustment(
    matchId: string,
    payload: {
      jobId: string;
      recommendationIds: string[];
      appliedInGameConfirmed?: boolean;
      notes?: string;
    }
  ): Promise<MatchTacticalSnapshot> {
    return this.apiFetch<MatchTacticalSnapshot>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis/apply-adjustment`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public saveAdjustmentAsNewClubPreset(
    matchId: string,
    payload: {
      snapshotId: string;
      presetName: string;
    }
  ): Promise<TacticalPreset> {
    return this.apiFetch<TacticalPreset>(
      `/api/matches/${encodeURIComponent(matchId)}/analysis/save-preset`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  }

  public async importBrowserPreviewTestClip(
    matchId: string,
    half: 'first_half' | 'second_half',
    file: File
  ): Promise<{
    sessionId: string;
    segmentId: string;
    filePath: string;
    durationSeconds: number;
    sizeBytes: number;
    resolution: string | null;
  }> {
    const buffer = await file.arrayBuffer();
    const res = await this.authorizedFetch(
      `/api/matches/${encodeURIComponent(matchId)}/test-video-import?half=${encodeURIComponent(half)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'video/mp4',
          'X-File-Name': file.name || 'test-clip.mp4',
        },
        body: buffer,
      }
    );
    if (!res.ok) {
      let msg = `Import failed (${res.status})`;
      try {
        const errBody = (await res.json()) as { error?: string };
        if (errBody.error) msg = errBody.error;
      } catch {
        // ignore
      }
      throw new Error(msg);
    }
    return res.json();
  }

  public async fetchEvidenceFrameObjectUrl(
    matchId: string,
    fileName: string
  ): Promise<string> {
    const res = await this.authorizedFetch(
      `/api/evidence-frames/${encodeURIComponent(matchId)}/${encodeURIComponent(fileName)}`,
      { method: 'GET' }
    );
    if (!res.ok) {
      throw new Error(`Failed to load evidence frame (${res.status})`);
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }

  // ============================================================
  // Phase 3.0.1 — Structured Career Mode Recording Storage API
  // ============================================================

  public getStorageInfo(): Promise<StorageOverviewInfo> {
    return this.apiFetch<StorageOverviewInfo>('/api/storage/info');
  }

  public previewMatchStoragePlan(payload: {
    clubId?: string;
    clubName: string;
    opponentName: string;
    competition: string;
    matchDate: string;
    formationName: string;
    half?: 'first_half' | 'second_half';
  }): Promise<MatchRecordingStoragePreview> {
    return this.apiFetch<MatchRecordingStoragePreview>('/api/storage/preview-match-plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public getMatchStorageFolders(matchId: string): Promise<MatchStorageFoldersInfo> {
    return this.apiFetch<MatchStorageFoldersInfo>(
      `/api/matches/${encodeURIComponent(matchId)}/storage-folders`
    );
  }
}

export const desktopBridge = new DesktopBridgeService();

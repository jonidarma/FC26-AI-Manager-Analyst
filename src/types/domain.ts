export type NavigationSection =
  | 'dashboard'
  | 'clubs'
  | 'squad-management'
  | 'tactical-setup'
  | 'match-prep'
  | 'match-capture'
  | 'halftime-briefing'
  | 'tactical-board'
  | 'database-center'
  | 'opposition'
  | 'match-reports'
  | 'match-history'
  | 'tactical-memory'
  | 'settings';

export type RuntimeEnvironment = 'electron-native' | 'browser-preview';

export type MatchVenue = 'home' | 'away' | 'neutral';

export type MatchStatus =
  | 'scheduled'
  | 'first_half_recording'
  | 'halftime_ready'
  | 'second_half_recording'
  | 'completed';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';
export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type FeedbackChoice =
  | 'applied_all'
  | 'applied_some'
  | 'not_applied'
  | 'custom_changes';

export interface Club {
  id: string;
  name: string;
  league: string;
  nation: string;
  catalogClubId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CareerProfile {
  id: string;
  clubId: string;
  season: string;
  managerName: string;
  preferredPhilosophy: string;
  primaryTacticalVisionKey?: TacticalVisionKey | 'unspecified' | null;
  alternativeTacticalVisionKey?: TacticalVisionKey | 'unspecified' | null;
  primaryFormation: string;
  alternativeFormation: string;
  preferredAttackingStyle: string;
  preferredDefensiveStyle: string;
  preferredBuildUpStyle?: string;
  preferredDefensiveApproach?: string;
  preferredDefensiveLineHeight?: number;
  tacticalPhilosophyNotes?: string;
  tacticalFlexibility?: 'strict' | 'balanced' | 'pragmatic';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClubWithProfile extends Club {
  profile: CareerProfile;
  playerCount: number;
  matchCount: number;
}

export type SquadStatus =
  | 'active'
  | 'loaned_in'
  | 'loaned_out'
  | 'transferred_out'
  | 'youth_academy'
  | 'released';

export type PlayerAvailability =
  | 'available'
  | 'injured'
  | 'suspended'
  | 'doubtful'
  | 'unavailable';

export interface Player {
  id: string;
  clubId: string;
  catalogPlayerId: string | null;
  name: string;
  displayName: string;
  displayNameOverride: string | null;
  shortName: string | null;
  fullName: string;
  position: string;
  secondaryPositions: string[];
  squadNumber: number | null;
  squadStatus: SquadStatus;
  seniorSelectionAuthorized?: boolean;
  availability: PlayerAvailability;
  injuryStatus: string | null;
  suspensionStatus: string | null;
  membershipStartDate: string | null;
  membershipEndDate: string | null;
  overallRating: number | null;
  potentialRating: number | null;
  age: number | null;
  preferredFoot: 'Right' | 'Left' | 'Both';
  playerRole: string;
  playerFocus: string;
  contractExpiry: string | null;
  marketValueEur: number | null;
  wageEur: number | null;
  strengths: string;
  weaknesses: string;
  preferredInstructions: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DefaultRosterPreview {
  status: 'linked_with_players' | 'linked_no_players' | 'unlinked_club';
  catalogClubId: string | null;
  catalogClubName: string | null;
  totalMatchedPlayers: number;
  alreadyInSquadCount: number;
  newToImportCount: number;
  samplePlayers: Array<{
    id: string;
    displayName: string;
    fullName: string;
    primaryPosition: string;
    overallRating: number | null;
    age: number | null;
  }>;
  message: string;
}

export interface DefaultRosterImportResult {
  clubId: string;
  catalogClubId: string | null;
  matchedCount: number;
  importedCount: number;
  skippedDuplicatesCount: number;
  status: DefaultRosterPreview['status'];
  message: string;
}

export type PlayerEligibilityStatus = 'eligible' | 'conditional_doubtful' | 'ineligible';

export interface PlayerEligibilityEvaluation {
  eligible: boolean;
  status: PlayerEligibilityStatus;
  requiresConfirmation: boolean;
  reasons: string[];
  shortBadge: string;
}

export interface LineupEligibilityIssue {
  scope: 'starting_xi' | 'bench';
  slotOrder: number | null;
  slotId: string | null;
  positionCode: string | null;
  playerId: string;
  playerDisplayName: string;
  code: 'ineligible_player' | 'doubtful_player' | 'duplicate_assignment' | 'foreign_or_missing_player';
  reason: string;
}

export interface LineupEligibilityReport {
  validForMatchReady: boolean;
  hasBlockingIssues: boolean;
  hasUnconfirmedDoubtful: boolean;
  assignedStartersCount: number;
  issues: LineupEligibilityIssue[];
  doubtfulUnconfirmed: LineupEligibilityIssue[];
  doubtfulConfirmed: LineupEligibilityIssue[];
}

export type TacticalPresetStatus = 'draft' | 'match_ready';

export interface TacticalPresetAssignment {
  id?: string;
  slotOrder: number;
  slotId?: string | null;
  positionCode: string;
  playerId: string | null;
  playerDisplayName?: string | null;
  role: string;
  focus: string;
}

export interface TacticalPreset {
  id: string;
  clubId: string;
  name: string;
  presetStatus?: TacticalPresetStatus;
  tacticalVisionKey?: TacticalVisionKey | 'unspecified' | null;
  formationId: string | null;
  formationName: string;
  buildUpStyle: string;
  defensiveApproach: string;
  defensiveLineHeight: number;
  isDefault: boolean;
  benchPlayerIds: string[];
  notes: string;
  assignments: TacticalPresetAssignment[];
  createdAt: string;
  updatedAt: string;
}

export interface MatchTacticalSnapshotAssignment {
  slotOrder: number;
  slotId?: string | null;
  positionCode: string;
  playerId: string | null;
  playerDisplayName: string | null;
  playerFullName: string | null;
  role: string;
  focus: string;
  squadStatusAtSnapshot?: string | null;
  availabilityAtSnapshot?: string | null;
}

export interface MatchTacticalSnapshotBenchEntry {
  playerId: string;
  displayName: string;
  fullName: string;
  position: string;
  overallRating: number | null;
}

export interface MatchTacticalSnapshot {
  id: string;
  matchId: string;
  sourcePresetId: string | null;
  sourcePresetName: string | null;
  snapshotType: 'pre_match' | 'in_match_adjustment';
  isLocked: boolean;
  tacticalVisionKey?: TacticalVisionKey | 'unspecified' | null;
  tacticalVisionDatasetVersion?: string | null;
  appliedInGameConfirmed?: boolean;
  appliedInGameAt?: string | null;
  formationId: string | null;
  formationName: string;
  buildUpStyle: string;
  defensiveApproach: string;
  defensiveLineHeight: number;
  assignments: MatchTacticalSnapshotAssignment[];
  benchPlayers: MatchTacticalSnapshotBenchEntry[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Opponent {
  id: string;
  name: string;
  league: string;
  catalogClubId: string | null;
  typicalFormation: string;
  strengths: string;
  weaknesses: string;
  dangerousChannels: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlayerRoleAssignment {
  slotIndex: number;
  slotId?: string | null;
  positionCode: string;
  playerId: string | null;
  playerName: string | null;
  role: string;
  focus: string;
}

export interface TacticalConfiguration {
  id: string;
  matchId: string | null;
  clubId: string;
  label: string;
  phase: 'pre_match' | 'halftime_recommended' | 'second_half_applied';
  formation: string;
  tacticalVisionKey?: TacticalVisionKey | 'unspecified';
  buildUpStyle: string;
  defensiveApproach: string;
  defensiveLineHeight: number;
  playerAssignments: PlayerRoleAssignment[];
  customParameters: Record<string, string>;
  createdAt: string;
}

export interface MatchRecord {
  id: string;
  clubId: string;
  careerProfileId: string;
  opponentId: string;
  opponentName: string;
  competition: string;
  venue: MatchVenue;
  matchDate: string;
  status: MatchStatus;
  startingFormation: string;
  startingXiIds: string[];
  benchIds: string[];
  objective: string;
  preMatchNotes: string;
  halftimeScoreFor: number | null;
  halftimeScoreAgainst: number | null;
  finalScoreFor: number | null;
  finalScoreAgainst: number | null;
  hasSecondHalfRecording: boolean;
  storageLayoutVersion?: number;
  storageCareerDirectory?: string | null;
  storageMatchDirectory?: string | null;
  createdAt: string;
  updatedAt: string;
  tacticalConfiguration?: TacticalConfiguration | null;
  tacticalSnapshot?: MatchTacticalSnapshot | null;
  hasHalftimeReport?: boolean;
  hasPostMatchReport?: boolean;
}

export type RecordingIntegrityStatus =
  | 'pending'
  | 'verified'
  | 'partial'
  | 'corrupted'
  | 'unverified';

export type RecordingAnalysisState =
  | 'not_ready'
  | 'verified_awaiting_phase3'
  | 'queued_for_analysis'
  | 'analysis_completed';

export type FootageSegmentCategory =
  | 'live_gameplay'
  | 'tactical_setup_screen'
  | 'match_stats_screen'
  | 'replay'
  | 'cutscene'
  | 'pause_menu'
  | 'non_gameplay';

export interface FootageClassificationPlaceholder {
  status: 'unclassified_phase3_pending';
  supportedCategories: FootageSegmentCategory[];
  classifiedAt: string | null;
}

export interface MatchSession {
  id: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  status:
    | 'idle'
    | 'recording'
    | 'paused'
    | 'finalizing'
    | 'completed'
    | 'partial'
    | 'recovered'
    | 'failed'
    | 'discarded';
  captureSourceId: string | null;
  captureSourceName: string | null;
  resolution: string;
  fps: number;
  durationSeconds: number;
  totalBytes: number;
  encoder?: string | null;
  audioEnabled?: boolean;
  outputDirectory?: string | null;
  storageLayoutVersion?: number;
  careerDirectory?: string | null;
  matchDirectory?: string | null;
  sessionDirectory?: string | null;
  recordedFormationName?: string | null;
  tacticalSnapshotId?: string | null;
  integrityStatus?: RecordingIntegrityStatus;
  /** True ONLY when media files passed FFprobe/size integrity checks; does NOT mean AI analysis completed. */
  aiEligible?: boolean;
  analysisState?: RecordingAnalysisState;
  failureReason?: string | null;
  diagnosticsPath?: string | null;
  recoveryNotes?: string | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface RecordingSegment {
  id: string;
  sessionId: string;
  matchId: string;
  segmentIndex: number;
  filePath: string;
  relativeMediaPath?: string | null;
  originalFileName?: string | null;
  displayFileName?: string | null;
  durationSeconds: number;
  sizeBytes: number;
  checksum: string | null;
  status: 'writing' | 'finalized' | 'corrupted' | 'recovered';
  resolution?: string | null;
  fps?: number | null;
  codec?: string | null;
  hasAudio?: boolean;
  integrityStatus?: RecordingIntegrityStatus;
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
}

export interface MatchSessionWithSegments extends MatchSession {
  opponentName?: string;
  competition?: string;
  matchDate?: string;
  segments: RecordingSegment[];
}

export interface MatchObservation {
  id: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  timestampLabel: string;
  category: string;
  frameReference: string | null;
  description: string;
  tacticalInterpretation: string;
  confidence: ConfidenceLevel;
  createdAt: string;
}

export interface StructuredTacticalRecommendation {
  id: string;
  matchId: string;
  halftimeReportId: string;
  currentTactic: string;
  recommendedChange: string;
  whyNecessary: string;
  expectedBenefit: string;
  potentialRisk: string;
  whenToApply: string;
  confidence: ConfidenceLevel;
  priority: PriorityLevel;
  isUnverifiedGameOption?: boolean;
}

export interface HalftimeReportData {
  id: string;
  matchId: string;
  generatedAt: string;
  modelUsed: string;
  section1MatchSituation: {
    clubName: string;
    opponentName: string;
    scoreLabel: string;
    halftimeStatus: string;
    startingFormation: string;
    observedOpponentFormation: string;
    matchObjective: string;
    overallAssessment: string;
    tacticalRatingLabel: string;
  };
  section2ManagersVerdict: string;
  section3FirstHalfPerformance: {
    attacking: string;
    defending: string;
    transitions: string;
  };
  section4WhatIsWorking: Array<{
    observation: string;
    whyEffective: string;
    continueDoing: string;
    confidence: ConfidenceLevel;
  }>;
  section5WhatIsNotWorking: Array<{
    rank: number;
    problem: string;
    evidence: string;
    tacticalExplanation: string;
    consequence: string;
    proposedSolution: string;
    confidence: ConfidenceLevel;
  }>;
  section6OpponentWeaknesses: Array<{
    strategy: string;
    evidence: string;
    executionDetail: string;
    confidence: ConfidenceLevel;
  }>;
  section7SecondHalfPlan: {
    planA: {
      formation: string;
      buildUpStyle: string;
      defensiveApproach: string;
      defensiveLine: string;
      roleChanges: string[];
      focusChanges: string[];
      pressingInstructions: string;
      attackingStrategy: string;
    };
    planB: {
      triggerCondition: string;
      adjustmentSummary: string;
    };
    planC: {
      ifLeading: string;
      ifDrawing: string;
      ifLosing: string;
    };
  };
  section8PlayerInstructions: Array<{
    playerLabel: string;
    currentRole: string;
    proposedRole: string;
    reasoning: string;
    expectedResult: string;
    downside: string;
  }>;
  section9Substitutions: Array<{
    playerOut: string;
    playerIn: string;
    tacticalReason: string;
    desiredImpact: string;
    staminaNote: string;
  }>;
  section10PriorityActions: [string, string, string];
  section11FinalInstruction: string;
  limitations: string[];
  recommendations: StructuredTacticalRecommendation[];
}

export interface RecommendationFeedbackRecord {
  id: string;
  matchId: string;
  choice: FeedbackChoice;
  notes: string;
  createdAt: string;
}

export interface PostMatchReportRecord {
  id: string;
  matchId: string;
  hasSecondHalfEvidence: boolean;
  summary: string;
  tacticalComparison: string;
  lessonsLearned: string;
  createdAt: string;
}

export interface TacticalMemoryEntry {
  id: string;
  clubId: string;
  matchId: string | null;
  opponentId: string | null;
  category: 'recurring_weakness' | 'successful_pattern' | 'formation_insight' | 'opponent_tendency';
  title: string;
  detail: string;
  evidenceCount: number;
  confidence: ConfidenceLevel;
  createdAt: string;
  updatedAt: string;
}

export interface CaptureSettings {
  resolution: '1920x1080' | '1280x720';
  fallbackResolution: '1280x720';
  fps: number;
  bitrateKbps: number;
  format: 'mp4';
  codec: 'h264';
  audioEnabled: boolean;
  microphoneEnabled: false;
  segmentDurationMinutes: number;
  maxRecordingMinutes: number;
  storageDirectory: string;
  autoRecoveryEnabled: boolean;
}

export interface AiSettings {
  modelId: string;
  usePrimaryModelForAllStages?: boolean;
  quickAnalysisModelId?: string;
  balancedAnalysisModelId?: string;
  deepAnalysisModelId?: string;
  tacticalSynthesisModelId?: string;
  defaultAnalysisMode?: VideoAnalysisMode;
  defaultLanguage?: AnalysisLanguage;
  analysisQuality: 'balanced' | 'detailed' | 'compact';
  maxEvidenceFrames: number;
  samplingFpsQuick?: number;
  samplingFpsBalanced?: number;
  samplingFpsDeep?: number;
  downscaleForAnalysis?: boolean;
  proxyEnabled?: boolean;
  proxyAudioInBalanced?: boolean;
  proxyAudioInDeep?: boolean;
  maxConcurrentRequests?: number;
  maxAnalysisDurationSeconds?: number;
  uploadTimeoutSeconds?: number;
  processingTimeoutSeconds?: number;
  inferenceTimeoutSeconds?: number;
  maxRetryAttempts?: number;
  perMatchBudgetUsd?: number;
  dailyBudgetUsd?: number;
  minLiveGameplaySeconds?: number;
  autoAnalyzeAfterStop?: boolean;
  removeDuplicateFrames: boolean;
  requireUploadConfirmation: boolean;
  deleteRemoteAfterAnalysis: boolean;
  // Phase 3.0.3 — Adaptive Model Failover & Sequential Frame Fallback
  autoFailoverEnabled?: boolean;
  fallbackModelChain?: string[];
  allowHigherCostFailover?: boolean;
  allowSequentialFrameFallback?: boolean;
  frameFallbackIntervalSeconds?: number;
  maxFallbackFramesPerSegment?: number;
}

export interface ApplicationSettings {
  capture: CaptureSettings;
  ai: AiSettings;
  activeClubId: string | null;
  updatedAt: string;
}

export interface TacticalCatalogItem {
  id: string;
  category: 'formation' | 'build_up' | 'defensive_approach' | 'player_role' | 'player_focus';
  name: string;
  description: string;
  metadataJson: string | null;
  isDefault: boolean;
  createdAt: string;
}

export interface ApiUsageLog {
  id: string;
  matchId: string | null;
  analysisJobId?: string | null;
  modelId: string;
  stage: string;
  inputTokens: number;
  outputTokens: number;
  evidenceFramesCount: number;
  fileSizeBytes?: number | null;
  videoDurationSeconds?: number | null;
  requestDurationMs?: number | null;
  estimatedCostUsd?: number | null;
  pricingSource?: string | null;
  isEstimate?: boolean;
  status: 'success' | 'error';
  errorMessage: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  activeClub: ClubWithProfile | null;
  totalMatches: number;
  analyzedMatches: number;
  record: {
    wins: number;
    draws: number;
    losses: number;
  };
  mostUsedFormation: string | null;
  upcomingFixtures: MatchRecord[];
  recentMatches: MatchRecord[];
  recurringWeaknesses: TacticalMemoryEntry[];
  latestRecommendations: StructuredTacticalRecommendation[];
  formationBreakdown: Array<{
    formation: string;
    matches: number;
    wins: number;
    draws: number;
    losses: number;
  }>;
}

export interface CaptureSourceInfo {
  id: string;
  name: string;
  type: 'window' | 'screen';
  thumbnailDataUrl?: string;
  isFc26Candidate?: boolean;
  available?: boolean;
}

export interface DiskSpaceInfo {
  path: string;
  availableBytes: number | null;
  totalBytes: number | null;
  isEstimate: boolean;
}

export interface CapturePrerequisiteCheck {
  key: string;
  label: string;
  ok: boolean;
  detail: string;
}

export interface CaptureEngineCapabilities {
  ffmpegAvailable: boolean;
  ffprobeAvailable: boolean;
  ffmpegVersion: string | null;
  ffmpegPathSource: 'packaged-resource' | 'dev-resource' | 'env-override' | 'system-path' | 'missing';
  h264Encoders: string[];
  preferredEncoder: string | null;
  supportedInputFormats: string[];
  aacAudioAvailable: boolean;
  recordingsRootDir: string | null;
  recordingsDirWritable: boolean;
  transportReady: boolean;
  ipcHandlersReady: boolean;
  prerequisites: CapturePrerequisiteCheck[];
  blockingReason: string | null;
  licenseNotice: string;
}

export interface DesktopBridgeCapabilities {
  environment: RuntimeEnvironment;
  nativeWindowCapture: boolean;
  localFfmpegRecording: boolean;
  nativeDiskInspection: boolean;
  safeStorageAvailable: boolean;
  platform: string;
  isPackaged?: boolean;
  notice: string;
  captureDiagnostics?: CaptureEngineCapabilities;
}

export type RecordingUiStatus =
  | 'idle'
  | 'initializing'
  | 'recording'
  | 'paused'
  | 'finalizing'
  | 'completed'
  | 'partial'
  | 'interrupted'
  | 'recoverable'
  | 'recovered'
  | 'failed'
  | 'discarded';

export interface RecordingChunkSendResult {
  ok: boolean;
  buffered: boolean;
  bytes: number;
  error?: string;
}

export interface RendererCaptureDiagnostics {
  mediaStreamActive: boolean;
  videoTrackState: 'none' | 'live' | 'ended';
  videoTrackLabel: string | null;
  audioTrackState: 'none' | 'live' | 'ended';
  mediaRecorderState: 'none' | 'inactive' | 'recording' | 'paused';
  negotiatedMimeType: string | null;
  transportPortReady: boolean;
  chunksGenerated: number;
  bytesGenerated: number;
  chunksTransmitted: number;
  bytesTransmitted: number;
  chunksFailedTransport: number;
  lastChunkGeneratedAt: string | null;
  lastRendererError: string | null;
}

export interface RecordingPipelineDiagnostics {
  sessionId: string | null;
  matchId: string | null;
  transportPortAttached: boolean;
  transportPortReadyAck: boolean;
  chunksReceivedMain: number;
  bytesReceivedMain: number;
  ffmpegPid: number | null;
  ffmpegState: 'idle' | 'starting' | 'running' | 'paused' | 'finalizing' | 'stopped' | 'error';
  /** Cumulative FFmpeg stdin bytes written across the entire session (preserved across pause/resume & stop). */
  ffmpegStdinBytesWritten: number;
  /** Current active FFmpeg child process stdin bytes (0 when paused or stopped). */
  currentProcessStdinBytesWritten?: number;
  /** Lifetime FFmpeg stdin bytes across all spawned FFmpeg processes in this session. */
  lifetimeSessionStdinBytesWritten?: number;
  ffmpegExitCode: number | null;
  ffmpegExitSignal: string | null;
  queueSizeChunks: number;
  queueSizeBytes: number;
  backpressureEvents: number;
  droppedChunks: number;
  currentOutputFileBytes: number;
  completedSegmentsCount: number;
  lastChunkReceivedAt: string | null;
  startupWatchdogState: 'idle' | 'armed' | 'satisfied' | 'triggered';
  stallWatchdogState: 'idle' | 'monitoring' | 'paused' | 'triggered';
  startupTimeoutSeconds: number;
  stallTimeoutSeconds: number;
  lastFfmpegError: string | null;
  lastPipelineError: string | null;
  diagnosticsLogPath: string | null;
  renderer: RendererCaptureDiagnostics;
}

export interface RecordingDiagnosticsRecord {
  id: string;
  sessionId: string;
  matchId: string;
  failureReason: string | null;
  payload: RecordingPipelineDiagnostics;
  createdAt: string;
  updatedAt: string;
}

export interface CaptureManifestSegment {
  index: number;
  fileName: string;
  filePath: string;
  relativeMediaPath?: string | null;
  originalFileName?: string | null;
  displayFileName?: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  sizeBytes: number;
  checksum: string | null;
  resolution: string | null;
  fps: number | null;
  codec: string | null;
  hasAudio: boolean;
  finalized: boolean;
  status: 'writing' | 'finalized' | 'corrupted' | 'recovered';
  integrityStatus: RecordingIntegrityStatus;
}

export interface CaptureManifest {
  manifestVersion: number;
  storageLayoutVersion?: number;
  sessionId: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  sourceId: string;
  sourceName: string;
  sourceType: 'window' | 'screen';
  resolution: string;
  fps: number;
  bitrateKbps: number;
  encoder: string;
  audioRequested: boolean;
  audioActive: boolean;
  segmentDurationMinutes: number;
  maxRecordingMinutes: number;
  outputDirectory: string;
  careerDirectory?: string | null;
  matchDirectory?: string | null;
  sessionDirectory?: string | null;
  recordedFormationName?: string | null;
  tacticalSnapshotId?: string | null;
  status:
    | 'recording'
    | 'paused'
    | 'finalizing'
    | 'completed'
    | 'partial'
    | 'recovered'
    | 'failed'
    | 'discarded';
  integrityStatus: RecordingIntegrityStatus;
  aiEligible: boolean;
  failureReason: string | null;
  diagnosticsPath: string | null;
  activeDurationSeconds: number;
  totalBytes: number;
  nextSegmentIndex: number;
  segments: CaptureManifestSegment[];
  recoveryLog: string[];
  startedAt: string;
  endedAt: string | null;
  updatedAt: string;
}

export interface RecordingTelemetry {
  uiStatus: RecordingUiStatus;
  sessionId: string | null;
  matchId: string | null;
  half: 'first_half' | 'second_half' | null;
  sourceId: string | null;
  sourceName: string | null;
  sourceType: 'window' | 'screen' | null;
  sourceAvailable: boolean;
  sessionElapsedSeconds: number;
  activeDurationSeconds: number;
  currentFps: number | null;
  captureResolution: string | null;
  encoder: string | null;
  currentSegmentIndex: number;
  completedSegmentCount: number;
  totalBytes: number;
  availableDiskBytes: number | null;
  diskLowWarning: boolean;
  audioRequested: boolean;
  audioActive: boolean;
  audioStatusLabel: string;
  ffmpegStatus: 'idle' | 'starting' | 'running' | 'paused' | 'finalizing' | 'stopped' | 'error';
  ffmpegPid: number | null;
  queuedChunks: number;
  queuedBytes: number;
  backpressureActive: boolean;
  outputDirectory: string | null;
  storageLayoutVersion?: number | null;
  careerDirectory?: string | null;
  matchDirectory?: string | null;
  sessionDirectory?: string | null;
  recordedFormationName?: string | null;
  currentFileName?: string | null;
  integrityStatus: RecordingIntegrityStatus;
  aiEligible: boolean;
  failureReason: string | null;
  maxRecordingWarning: boolean;
  lastWarning: string | null;
  lastError: string | null;
  segments: CaptureManifestSegment[];
  diagnostics: RecordingPipelineDiagnostics;
}

export interface RecoverableSessionSummary {
  sessionId: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  sourceName: string;
  previousStatus: CaptureManifest['status'];
  startedAt: string;
  updatedAt: string;
  outputDirectory: string;
  manifestPath: string;
  completedSegmentsFound: number;
  partialSegmentsFound: number;
  corruptedSegmentsFound: number;
  totalBytesOnDisk: number;
  estimatedDurationSeconds: number;
  recoveryClassification: 'recoverable' | 'partially_recoverable' | 'corrupted';
  notes: string[];
}

export interface RecoveryExecutionResult {
  sessionId: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  status: 'recovered' | 'failed' | 'discarded';
  integrityStatus: RecordingIntegrityStatus;
  classification: 'recovered' | 'partially_recovered' | 'corrupted';
  recoveredSegments: CaptureManifestSegment[];
  corruptedSegments: CaptureManifestSegment[];
  totalDurationSeconds: number;
  totalBytes: number;
  recoveryLog: string[];
}

export interface PitchNodePosition {
  slotIndex: number;
  slotId?: string;
  positionCode: string;
  positionLabel?: string;
  x: number; // 0 to 100 (left to right across pitch width)
  y: number; // 0 to 100 (top = opponent goal, bottom = own goal)
  defaultRole: string;
  defaultFocus: string;
  isUserAdjusted?: boolean;
}

export type CatalogDatasetType =
  | 'nations'
  | 'leagues'
  | 'clubs'
  | 'players'
  | 'formations'
  | 'positions'
  | 'roles'
  | 'focuses'
  | 'sources';

export type DatasetCompleteness =
  | 'verified_complete'
  | 'partial_baseline'
  | 'user_imported'
  | 'empty_awaiting_user_import';

export interface CatalogSource {
  id: string;
  sourceKey: string;
  name: string;
  url: string;
  edition: string;
  licenseNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogImportRun {
  id: string;
  datasetType: CatalogDatasetType;
  sourceId: string | null;
  sourceName: string | null;
  fileName: string;
  format: 'json' | 'csv';
  datasetVersion: string;
  completeness: DatasetCompleteness;
  checksum: string;
  mode: 'upsert' | 'insert_only' | 'replace_dataset';
  status: 'completed' | 'failed' | 'rolled_back';
  totalRows: number;
  insertedCount: number;
  updatedCount: number;
  rejectedCount: number;
  errors: Array<{ row: number; field: string; message: string }>;
  startedAt: string;
  completedAt: string | null;
}

export interface CatalogNation {
  id: string;
  externalSourceId: string;
  sourceName: string;
  displayName: string;
  isoCode: string;
  region: string;
  clubCount?: number;
  leagueCount?: number;
  playerCount?: number;
}

export interface CatalogLeague {
  id: string;
  externalSourceId: string;
  name: string;
  countryId: string | null;
  countryName: string;
  region?: string;
  tier: number | null;
  category: 'mens' | 'womens' | 'mixed';
  modeAvailability?: string;
  datasetVersion?: string | null;
  verificationStatus?: string;
  clubCount?: number;
  playerCount?: number;
}

export interface CatalogClub {
  id: string;
  externalSourceId: string;
  sourceNamespace?: string;
  externalTeamId?: string | null;
  name: string;
  canonicalName?: string;
  displayName?: string;
  shortName: string;
  aliases?: string[];
  leagueId: string | null;
  leagueName: string | null;
  nationId: string | null;
  nationName: string | null;
  region?: string;
  teamCategory: 'mens' | 'womens';
  modeAvailability?: string;
  sourceUrl?: string | null;
  datasetVersion?: string | null;
  importedAt?: string | null;
  verificationStatus?: string;
  playerCount?: number;
}

export interface CatalogPosition {
  code: string;
  label: string;
  category: string;
  tacticalLine: 'GK' | 'DEF' | 'MID' | 'ATT';
  sortOrder: number;
}

export interface CatalogPlayer {
  id: string;
  externalSourceId: string;
  fullName: string;
  shortName: string;
  displayNameOverride?: string | null;
  clubId: string | null;
  clubName: string | null;
  leagueId: string | null;
  leagueName: string | null;
  nationId: string | null;
  nationName: string | null;
  primaryPosition: string;
  secondaryPositions: string[];
  age: number | null;
  overallRating: number | null;
  potentialRating: number | null;
  growth: number | null;
  pace: number | null;
  shooting: number | null;
  passing: number | null;
  dribbling: number | null;
  defending: number | null;
  physicality: number | null;
  preferredFoot: 'Right' | 'Left' | 'Both' | null;
  weakFoot: number | null;
  skillMoves: number | null;
  heightCm: number | null;
  weightKg: number | null;
  marketValueEur: number | null;
  wageEur: number | null;
  contractExpiry: string | null;
  attributes: Record<string, unknown> | null;
  sourceName: string | null;
}

export interface CatalogFormationSlot {
  id: string;
  formationId: string;
  slotOrder: number;
  slotId?: string;
  positionCode: string;
  positionLabel: string;
  x: number;
  y: number;
  tacticalLine: 'GK' | 'DEF' | 'MID' | 'ATT';
  isUserAdjusted: boolean;
}

export interface CatalogFormation {
  id: string;
  externalSourceId: string;
  name: string;
  code: string;
  category: string;
  defensiveShape: string;
  attackingShape: string;
  tacticalSummary: string;
  gameModes: string[];
  careerModeStatus: 'verified' | 'unverified' | 'fut_only';
  layoutVerified: boolean;
  isUserAdjusted: boolean;
  slots: CatalogFormationSlot[];
}

export interface CatalogRole {
  id: string;
  externalSourceId: string;
  name: string;
  description: string;
  positionCategory: string;
  tacticalBehavior: string;
  attackingBehavior: string;
  defensiveBehavior: string;
  isFc26New: boolean;
  verificationStatus: 'verified' | 'unverified';
  sourceReference: string;
  eligiblePositions: string[];
  compatibleFocusesByPosition: Record<string, string[]>;
}

export interface CatalogFocus {
  id: string;
  externalSourceId: string;
  name: string;
  description: string;
  tacticalPurpose: string;
  isFc26Updated: boolean;
  verificationStatus: 'verified' | 'unverified';
  sourceReference: string;
  compatibleRolesCount?: number;
}

export interface CatalogCompatibilityRow {
  roleId: string;
  roleName: string;
  positionCode: string;
  focusId: string;
  focusName: string;
  verificationStatus: 'verified' | 'unverified';
  evidence: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CatalogOverview {
  schemaVersion: number;
  counts: {
    players: number;
    clubs: number;
    mensClubs: number;
    womensClubs: number;
    leagues: number;
    nations: number;
    formations: number;
    positions: number;
    roles: number;
    focuses: number;
    rolePositionPairs: number;
    roleFocusPairs: number;
    sources: number;
    importRuns: number;
  };
  completeness: Record<
    'positions' | 'roles' | 'focuses' | 'formations' | 'nations' | 'leagues' | 'clubs' | 'players',
    DatasetCompleteness
  >;
  lastImportAt: string | null;
  sources: CatalogSource[];
  warnings: string[];
}

export interface ImportValidationError {
  row: number;
  field: string;
  message: string;
}

export type PlayerSourceProfileId =
  | 'fc26_standard_csv'
  | 'eafc26_datahub_csv'
  | 'fc26_standard_json'
  | 'eafc26_datahub_json'
  | 'unknown_schema';

export interface ImportFieldMappingInfo {
  sourceColumn: string;
  targetField: string;
  note?: string;
}

export interface ImportSchemaDiagnostics {
  profileId: PlayerSourceProfileId | string;
  profileLabel: string;
  detectedSourceKey: string | null;
  columnCount: number;
  detectedColumns: string[];
  recognizedMappings: ImportFieldMappingInfo[];
  requiredFieldsMapped: {
    name: boolean;
    position: boolean;
    nameSource: string | null;
    positionSource: string | null;
  };
  extendedAttributeColumns: string[];
  ignoredMediaColumns: string[];
  unrecognizedColumns: string[];
  schemaWarnings: string[];
}

export interface ImportPreviewResult {
  datasetType: CatalogDatasetType;
  format: 'json' | 'csv';
  checksum: string;
  totalRows: number;
  validCount: number;
  insertCount: number;
  updateCount: number;
  rejectedCount: number;
  duplicatesInFile: number;
  sampleRows: Array<Record<string, unknown>>;
  validationErrors: ImportValidationError[];
  schemaDiagnostics?: ImportSchemaDiagnostics;
}

export interface ImportExecuteResult {
  run: CatalogImportRun;
}

export interface RoleFocusValidationResult {
  valid: boolean;
  reason?: string;
  allowedRoles: string[];
  allowedFocuses: string[];
}

export interface AiMatchTacticalContext {
  matchId: string;
  clubId?: string;
  clubName: string;
  opponentName: string;
  competition?: string;
  venue?: string;
  scoreline?: string | null;
  snapshotId?: string | null;
  tacticalVisionKey?: TacticalVisionKey | 'unspecified';
  tacticalVisionName?: string;
  buildUpStyle?: string;
  defensiveApproach?: string;
  defensiveLineHeight?: number;
  clubTacticalIdentity?: {
    primaryTacticalVisionKey: TacticalVisionKey | 'unspecified';
    alternativeTacticalVisionKey: TacticalVisionKey | 'unspecified';
    tacticalFlexibility: 'strict' | 'balanced' | 'pragmatic';
    philosophyNotes: string;
  };
  formation: {
    name: string;
    careerModeStatus: string;
    layoutVerified: boolean;
    slots: CatalogFormationSlot[];
  } | null;
  startingXi: Array<{
    slotIndex: number;
    slotId?: string;
    positionCode: string;
    playerId?: string | null;
    playerName: string | null;
    assignedRole: string;
    assignedFocus: string;
    roleFocusValid: boolean;
    careerModeOverall: number | null;
    masterCatalogOverall: number | null;
    potentialRating: number | null;
    preferredFoot: string | null;
    secondaryPositions: string[];
    faceStats: {
      pace: number | null;
      shooting: number | null;
      passing: number | null;
      dribbling: number | null;
      defending: number | null;
      physicality: number | null;
    } | null;
  }>;
  benchPlayers?: Array<{
    playerId: string;
    displayName: string;
    position: string;
    secondaryPositions: string[];
    overallRating: number | null;
    squadStatus: SquadStatus;
    availability: PlayerAvailability;
    eligibleForMatch: boolean;
  }>;
  validRolesByPosition: Record<string, Record<string, string[]>>;
}

export interface CatalogCoverageReport {
  generatedAt: string;
  datasetVersion: string | null;
  counts: {
    nations: number;
    leagues: number;
    mensLeagues: number;
    womensLeagues: number;
    clubs: number;
    mensClubs: number;
    womensClubs: number;
    clubAliases: number;
    players: number;
    linkedPlayersToClub: number;
    linkedPlayersToLeague: number;
    linkedPlayersToNation: number;
    freeAgentPlayers: number;
    unresolvedClubPlayers: number;
    unresolvedLeaguePlayers: number;
    unresolvedNationPlayers: number;
  };
  premierLeagueVerification: {
    leagueId: string | null;
    leagueName: string | null;
    clubCount: number;
    expectedClubCount: number;
    complete20Of20: boolean;
    evertonPresent: boolean;
    evertonClubId: string | null;
    evertonPlayerCount: number;
    clubs: Array<{
      id: string;
      name: string;
      externalTeamId: string | null;
      playerCount: number;
    }>;
  };
  coverageByRegion: Array<{
    region: string;
    leagueCount: number;
    clubCount: number;
    playerCount: number;
  }>;
  leagueBreakdown: Array<{
    leagueId: string;
    externalSourceId: string;
    name: string;
    countryName: string;
    region: string;
    category: 'mens' | 'womens' | 'mixed';
    tier: number | null;
    clubCount: number;
    playerCount: number;
  }>;
  unresolvedClubMappings: Array<{
    clubTeamId: string | null;
    clubNameRaw: string;
    leagueIdRaw: string | null;
    leagueNameRaw: string;
    playerCount: number;
  }>;
  duplicateClubChecks: Array<{
    name: string;
    leagueName: string | null;
    count: number;
  }>;
  sourceCoverageNotices: string[];
}

export interface CatalogReconcilePreview {
  sourcePlayerCount: number;
  distinctNationsInPlayers: number;
  distinctLeaguesInPlayers: number;
  distinctClubsInPlayers: number;
  freeAgentPlayers: number;
  nationsToInsert: number;
  nationsToUpdate: number;
  leaguesToInsert: number;
  leaguesToUpdate: number;
  clubsToInsert: number;
  clubsToUpdate: number;
  clubAliasesToInsert: number;
  playersToRelinkClub: number;
  playersToRelinkLeague: number;
  playersToRelinkNation: number;
  premierLeagueClubsAfter: number;
  evertonFoundInSource: boolean;
  sampleNewClubs: Array<{
    externalTeamId: string;
    name: string;
    leagueName: string;
    playerCount: number;
  }>;
  warnings: string[];
}

export interface CatalogReconcileResult {
  runId: string;
  executedAt: string;
  nationsInserted: number;
  nationsUpdated: number;
  leaguesInserted: number;
  leaguesUpdated: number;
  clubsInserted: number;
  clubsUpdated: number;
  clubAliasesInserted: number;
  playersRelinkedClub: number;
  playersRelinkedLeague: number;
  playersRelinkedNation: number;
  playersPreservedCount: number;
  coverageAfter: CatalogCoverageReport;
}

// ============================================================
// Phase 3 — Tactical Vision Engine, Coaching & AI Video Intelligence
// ============================================================

export type TacticalVisionKey =
  | 'standard'
  | 'wing_play'
  | 'possession'
  | 'high_pressing'
  | 'park_the_bus'
  | 'counter_attack'
  | 'kick_and_rush';

export type TacticalVisionShortCode = 'S' | 'W' | 'P' | 'H' | 'B' | 'C' | 'K';

export type TacticalFlexibility = 'strict' | 'balanced' | 'pragmatic';

export type TacticalVisionSourceType =
  | 'official_ea_documentation'
  | 'user_provided_matrix'
  | 'in_game_verification'
  | 'internal_tactical_recommendation'
  | 'unverified_assumption';

export type RoleAffinityStatus = 'associated' | 'not_associated' | 'unknown';

export interface TacticalVisionAliasRecord {
  id: string;
  visionId: string;
  aliasKey: string;
  aliasLabel: string;
  aliasType: string;
  notes: string;
}

export interface TacticalVisionRequirementRecord {
  id: string;
  visionId: string;
  parameterType: 'build_up_style' | 'defensive_approach';
  allowedValues: string[];
  canonicalInGameLabels: string[];
  isMandatory: boolean;
  sourceType: TacticalVisionSourceType;
  sourceReference: string;
  verificationStatus: string;
  conflictNotes: string;
}

export interface TacticalVisionRoleAffinityRecord {
  id: string;
  visionId: string;
  visionKey: TacticalVisionKey;
  positionCode: string;
  roleId: string | null;
  roleName: string;
  affinityStatus: RoleAffinityStatus;
  sourceType: TacticalVisionSourceType;
  sourceReference: string;
  datasetVersion: string;
  verificationStatus: string;
}

export interface TacticalVisionSettingAffinityRecord {
  id: string;
  visionId: string;
  visionKey: TacticalVisionKey;
  settingType: 'build_up_style' | 'defensive_height';
  settingValue: string;
  isAssociated: boolean;
  sourceType: TacticalVisionSourceType;
  sourceReference: string;
  conflictWithOfficial: boolean;
  conflictNote: string;
  datasetVersion: string;
}

export interface TacticalVisionSourceRecord {
  id: string;
  sourceKey: string;
  title: string;
  url: string;
  sourceType: TacticalVisionSourceType;
  reliabilityTier: string;
  notes: string;
  conflictResolutions: Array<{
    topic: string;
    conflict: string;
    resolution: string;
  }>;
  verifiedAt: string;
}

export interface TacticalVisionRecord {
  id: string;
  internalKey: TacticalVisionKey;
  shortCode: TacticalVisionShortCode;
  displayName: string;
  description: string;
  attackingPrinciples: string[];
  defensivePrinciples: string[];
  transitionPrinciples: string[];
  strengths: string[];
  weaknesses: string[];
  evaluationCriteria: string[];
  sourceType: TacticalVisionSourceType;
  sourceReferences: string[];
  datasetVersion: string;
  verificationStatus: string;
  lastVerifiedAt: string;
  aliases: TacticalVisionAliasRecord[];
  officialRequirements: TacticalVisionRequirementRecord[];
}

export interface TacticalVisionCatalogResponse {
  datasetVersion: string;
  lastVerifiedAt: string;
  visions: TacticalVisionRecord[];
  roleAffinities: TacticalVisionRoleAffinityRecord[];
  settingAffinities: TacticalVisionSettingAffinityRecord[];
  sources: TacticalVisionSourceRecord[];
}

export type RoleFamiliarityTier = 'none' | 'role_plus' | 'role_plus_plus' | 'unknown';

export interface ClubCoachRecord {
  id: string;
  clubId: string;
  name: string;
  department: 'attack' | 'midfield' | 'defense' | 'goalkeeping' | 'head_coach';
  tacticalVisionKey: TacticalVisionKey;
  qualificationLevel: 'bronze' | 'silver' | 'gold' | 'standard';
  starRating: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlayerRoleFamiliarityRecord {
  id: string;
  playerId: string;
  positionCode: string;
  roleName: string;
  baseFamiliarity: RoleFamiliarityTier;
  potentialCoachFamiliarity: RoleFamiliarityTier;
  confirmedFamiliarity: RoleFamiliarityTier;
  confirmedAt: string | null;
  notes: string;
}

export interface ThreeLayerTacticalEvaluation {
  tacticalVisionKey: TacticalVisionKey | 'unspecified';
  tacticalVisionName: string;
  datasetVersion: string;
  layer1FcIqLegality: {
    valid: boolean;
    blockingIssues: Array<{
      slotOrder: number | null;
      slotId: string | null;
      positionCode: string | null;
      code: string;
      message: string;
    }>;
  };
  layer2OfficialRequirements: {
    status: 'compliant' | 'conflict' | 'unspecified';
    verifiedVisionCompliant: boolean;
    conflicts: Array<{
      parameterType: 'build_up_style' | 'defensive_approach';
      currentValue: string;
      allowedValues: string[];
      canonicalInGameLabels: string[];
      explanation: string;
      suggestedCorrectionValue: string;
      sourceType: TacticalVisionSourceType;
    }>;
    advisoryNotes: string[];
  };
  layer3RoleAffinity: {
    status: 'evaluated' | 'unspecified';
    matchedCount: number;
    assignedRoleCount: number;
    notAssociatedCount: number;
    unknownCount: number;
    summaryLabel: string;
    disclaimer: string;
    slotAffinities: Array<{
      slotOrder: number;
      slotId: string;
      positionCode: string;
      role: string;
      focus: string;
      affinityStatus: RoleAffinityStatus;
      legalForPosition: boolean;
      playerId: string | null;
      playerDisplayName: string | null;
      baseFamiliarity: RoleFamiliarityTier;
      potentialCoachFamiliarity: RoleFamiliarityTier;
      confirmedFamiliarity: RoleFamiliarityTier;
      coachBonusNote: string | null;
    }>;
    coachPotentialSummary: {
      configuredCoachCount: number;
      matchingVisionCoachCount: number;
      silverOrGoldMatchingCoaches: number;
      note: string;
    };
  };
  squadSuitability: {
    naturalPositionCount: number;
    secondaryPositionCount: number;
    outOfPositionCount: number;
    unassignedCount: number;
    tradeOffs: string[];
  };
}

export type VisionOptimizationMode =
  | 'minimal_adjustment'
  | 'role_optimization'
  | 'squad_optimization'
  | 'full_tactical_optimization';

export interface VisionOptimizationProposalItem {
  id: string;
  category: 'build_up_style' | 'defensive_approach' | 'defensive_line_height' | 'formation' | 'role_focus' | 'player_swap';
  slotOrder?: number;
  slotId?: string;
  positionCode?: string;
  currentValue: string;
  proposedValue: string;
  proposedRole?: string;
  proposedFocus?: string;
  proposedPlayerId?: string | null;
  proposedPlayerName?: string | null;
  mandatoryForOfficialVision: boolean;
  explanation: string;
  expectedBenefit: string;
  potentialDownside: string;
  evidenceBasis: string;
}

export interface VisionOptimizationResult {
  mode: VisionOptimizationMode;
  targetVisionKey: TacticalVisionKey;
  targetVisionName: string;
  beforeEvaluation: ThreeLayerTacticalEvaluation;
  afterPreview: {
    formationName: string;
    buildUpStyle: string;
    defensiveApproach: string;
    defensiveLineHeight: number;
    assignments: Array<{
      slotOrder: number;
      slotId: string;
      positionCode: string;
      playerId: string | null;
      playerName: string | null;
      role: string;
      focus: string;
    }>;
    evaluation: ThreeLayerTacticalEvaluation;
  };
  proposals: VisionOptimizationProposalItem[];
  summaryNote: string;
}

// --- Gemini Model Capability Registry & Video Intelligence ---

export type VideoAnalysisMode = 'quick' | 'balanced' | 'deep';
export type AnalysisLanguage = 'en' | 'id';

export type AnalysisStrategy = 'native_video' | 'sequential_frames';

export type CapabilityProbeType =
  | 'text_json'
  | 'image'
  | 'inline_video'
  | 'files_api_video';

export type ErrorDomain =
  | 'gemini_api'
  | 'network'
  | 'ffmpeg'
  | 'ai_validation'
  | 'database'
  | 'internal';

export type GeminiErrorCode =
  | 'INVALID_API_KEY'
  | 'API_KEY_REVOKED'
  | 'MODEL_NOT_FOUND'
  | 'MODEL_ACCESS_DENIED'
  | 'MODEL_VIDEO_UNSUPPORTED'
  | 'MODEL_STRUCTURED_OUTPUT_UNSUPPORTED'
  | 'BILLING_REQUIRED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'QUOTA_EXCEEDED'
  | 'VIDEO_UPLOAD_FAILED'
  | 'VIDEO_UPLOAD_TIMEOUT'
  | 'VIDEO_PROCESSING_FAILED'
  | 'VIDEO_PROCESSING_TIMEOUT'
  | 'INFERENCE_TIMEOUT'
  | 'NETWORK_CONNECTION_FAILED'
  | 'UPSTREAM_SERVICE_UNAVAILABLE'
  | 'INVALID_MODEL_RESPONSE'
  | 'AI_RESPONSE_SCHEMA_INVALID'
  | 'AI_RESPONSE_ENUM_INVALID'
  | 'AI_RESPONSE_REPAIR_FAILED'
  | 'DATABASE_CONSTRAINT_VIOLATION'
  | 'DATABASE_PERSISTENCE_FAILED'
  | 'ANALYSIS_STAGE_VALIDATION_FAILED'
  | 'ANALYSIS_CANCELLED'
  | 'ANALYSIS_INTERRUPTED';

export interface SanitizedGeminiErrorDiagnostic {
  code: GeminiErrorCode;
  errorDomain?: ErrorDomain;
  httpStatus: number | null;
  apiStatus: string | null;
  upstreamMessage: string;
  stage: string | null;
  modelId: string | null;
  segmentIndex: number | null;
  attemptNumber: number | null;
  elapsedMs: number | null;
  retryable: boolean;
  retryAfterMs: number | null;
  fieldName?: string | null;
  expectedValues?: string[] | null;
  receivedValuePreview?: string | null;
  sqliteCode?: string | null;
  occurredAt: string;
}

export type GeminiModelAccessStatus =
  | 'verified'
  | 'unverified'
  | 'inaccessible'
  | 'unsupported';

export type ModelHealthStatus = 'healthy' | 'degraded' | 'cooldown' | 'unsupported';

export interface ModelHealthRecord {
  modelId: string;
  capability: CapabilityProbeType | 'video' | 'synthesis';
  stage: string;
  status: ModelHealthStatus;
  consecutiveFailures: number;
  lastSuccessAt: string | null;
  lastFailureAt: string | null;
  lastErrorCode: GeminiErrorCode | null;
  lastErrorMessage: string | null;
  cooldownUntil: string | null;
  updatedAt: string;
}

export interface ModelFailoverEvent {
  stage: string;
  segmentIndex: number | null;
  fromModelId: string;
  toModelId: string;
  reasonCode: GeminiErrorCode;
  reasonMessage: string;
  reusedRemoteMedia: boolean;
  costDeltaAuthorized: boolean;
  occurredAt: string;
}

export interface ValidationFieldNormalization {
  stage: string;
  segmentIndex: number | null;
  itemIndex: number | null;
  fieldName: string;
  rawPreview: string;
  normalizedValue: string;
}

export interface ValidationRejectedItem {
  stage: string;
  segmentIndex: number | null;
  itemIndex: number;
  code: GeminiErrorCode;
  fieldName: string;
  expectedValues: string[] | null;
  receivedValuePreview: string;
  reason: string;
}

export interface ValidationAuditSummary {
  totalValidatedItems: number;
  validItemsCount: number;
  rejectedItemsCount: number;
  repairedAttemptsCount: number;
  normalizedFields: ValidationFieldNormalization[];
  rejectedItems: ValidationRejectedItem[];
  warnings: string[];
  databaseErrors: Array<{
    stage: string;
    code: GeminiErrorCode;
    sqliteCode: string | null;
    message: string;
    occurredAt: string;
  }>;
}

export interface AnalysisCheckpointRecord {
  id: string;
  jobId: string;
  matchId: string;
  sessionId: string | null;
  half: 'first_half' | 'second_half';
  stageName: 'classifying_gameplay' | 'analyzing_gameplay' | 'generating_briefing';
  segmentId: string | null;
  segmentIndex: number;
  segmentChecksum: string;
  proxySignature: string;
  modelUsed: string;
  promptVersion: string;
  schemaVersion: string;
  analysisStrategy: AnalysisStrategy;
  remoteFileName: string | null;
  remoteFileUri: string | null;
  status: 'valid' | 'invalidated';
  createdAt: string;
  updatedAt: string;
}

export interface AnalysisCheckpointResumeSummary {
  canResume: boolean;
  sourceJobId: string | null;
  completedStageCount: number;
  completedSegmentIndices: number[];
  analysisStrategy: AnalysisStrategy;
  requiresReuploadAuthorization: boolean;
  invalidationReasons: string[];
  checkpoints: AnalysisCheckpointRecord[];
}

export interface GeminiModelCapability {
  modelId: string;
  displayName: string;
  availability: 'available_default' | 'available_optional' | 'requires_paid_tier';
  source?: 'discovered' | 'configured' | 'registry';
  accessStatus?: GeminiModelAccessStatus;
  modelListed?: boolean;
  supportsGenerateContent?: boolean;
  supportsVideoInput: boolean;
  supportsStructuredOutput: boolean;
  textVerified?: boolean;
  textVerifiedAt?: string | null;
  structuredJsonVerified?: boolean;
  structuredJsonVerifiedAt?: string | null;
  imageVerified?: boolean;
  imageVerifiedAt?: string | null;
  videoVerified?: boolean;
  inlineVideoVerified?: boolean;
  inlineVideoVerifiedAt?: string | null;
  filesApiVideoVerified?: boolean;
  filesApiVideoVerifiedAt?: string | null;
  inputTokenLimit?: number | null;
  outputTokenLimit?: number | null;
  recommendedStages: Array<'classification' | 'quick' | 'balanced' | 'deep' | 'synthesis'>;
  estimatedInputPricePer1MTokensUsd: number | null;
  estimatedOutputPricePer1MTokensUsd: number | null;
  pricingVerified: boolean;
  pricingNote: string;
  description: string;
  lastVerifiedAt?: string | null;
  lastErrorCode?: GeminiErrorCode | null;
  lastErrorMessage?: string | null;
  health?: ModelHealthRecord[];
}

export interface EffectiveModelRouting {
  analysisMode: VideoAnalysisMode;
  usePrimaryModelForAllStages: boolean;
  primaryModelId: string;
  classificationModelId: string;
  quickVideoModelId: string;
  balancedVideoModelId: string;
  deepVideoModelId: string;
  synthesisModelId: string;
  comparisonModelId: string;
  effectiveVideoModelId: string;
  effectiveSynthesisModelId: string;
  routingSource: 'primary_override' | 'stage_specific';
  warnings: string[];
}

export interface GeminiModelDiscoveryResult {
  configured: boolean;
  discoveredAt: string | null;
  fromCache: boolean;
  models: GeminiModelCapability[];
  discoveryError?: SanitizedGeminiErrorDiagnostic | null;
}

export interface GeminiServiceStatus {
  configured: boolean;
  defaultModel: string;
  supportedModels: string[];
  models: GeminiModelCapability[];
  routing?: EffectiveModelRouting;
  discoveredAt?: string | null;
  health?: ModelHealthRecord[];
  phaseNote: string;
}

export interface GeminiConnectionTestResult {
  ok: boolean;
  configured: boolean;
  modelId: string;
  probeType?: CapabilityProbeType;
  latencyMs: number;
  textVerified?: boolean;
  imageVerified?: boolean;
  inlineVideoVerified?: boolean;
  filesApiVideoVerified?: boolean;
  videoSupported: boolean;
  videoTested?: boolean;
  structuredOutputSupported: boolean;
  visualRecognitionDetail?: string | null;
  remoteCleanupConfirmed?: boolean | null;
  accessStatus?: GeminiModelAccessStatus;
  verifiedAt?: string | null;
  listedModelsCount?: number;
  attemptsUsed?: number;
  cooldownUntil?: string | null;
  message: string;
  errorCode?: string;
  diagnostic?: SanitizedGeminiErrorDiagnostic | null;
}

export interface AnalysisPreflightCheck {
  key:
    | 'api_key'
    | 'model_routing'
    | 'model_access'
    | 'model_capabilities'
    | 'session_ownership'
    | 'local_media_integrity'
    | 'budget_guardrails'
    | 'upload_authorization';
  label: string;
  ok: boolean;
  blocking: boolean;
  detail: string;
  errorCode?: string | null;
}

export interface AnalysisPreflightResult {
  ok: boolean;
  matchId: string;
  sessionId: string | null;
  half: 'first_half' | 'second_half';
  analysisMode: VideoAnalysisMode;
  routing: EffectiveModelRouting;
  estimatedCostUsd: number;
  perMatchBudgetUsd: number;
  dailyBudgetUsd: number;
  segmentCount: number;
  totalDurationSeconds: number;
  totalBytes: number;
  checks: AnalysisPreflightCheck[];
  blockingErrorCode: string | null;
  blockingMessage: string | null;
  diagnostic?: SanitizedGeminiErrorDiagnostic | null;
}

export type AnalysisJobStatus =
  | 'not_requested'
  | 'queued'
  | 'validating_recording'
  | 'preprocessing'
  | 'uploading'
  | 'waiting_for_media_processing'
  | 'classifying_gameplay'
  | 'analyzing_gameplay'
  | 'evaluating_tactics'
  | 'generating_briefing'
  | 'validating_results'
  | 'completed'
  | 'insufficient_gameplay'
  | 'completed_with_limitations'
  | 'failed'
  | 'cancelled'
  | 'interrupted';

export type VideoContentType =
  | 'live_gameplay'
  | 'set_piece'
  | 'replay'
  | 'cutscene'
  | 'pre_match_menu'
  | 'tactical_setup'
  | 'squad_management'
  | 'pause_menu'
  | 'halftime_statistics'
  | 'fulltime_statistics'
  | 'loading_screen'
  | 'non_game_content'
  | 'obscured_or_black_screen'
  | 'unknown';

export type ObservationEvidenceType =
  | 'directly_observed'
  | 'hud_or_statistics_screen'
  | 'user_confirmed'
  | 'tactical_inference'
  | 'master_database_attribute';

export type RecommendationPriorityGroup =
  | 'immediate_correction'
  | 'player_change'
  | 'structural_adjustment'
  | 'gameplay_coaching'
  | 'contingency_plan';

export type RecommendationDecisionStatus =
  | 'ai_recommended'
  | 'user_accepted'
  | 'user_modified'
  | 'user_rejected'
  | 'applied_in_game'
  | 'unable_to_verify';

export interface AnalysisTimingBreakdown {
  recordingDurationSeconds: number;
  validationMs: number;
  preprocessingMs: number;
  uploadMs: number;
  mediaProcessingMs: number;
  classificationMs: number;
  observationAnalysisMs: number;
  tacticalSynthesisMs: number;
  resultValidationMs: number;
  totalElapsedMs: number;
}

export type RemoteCleanupStatus =
  | 'not_uploaded'
  | 'uploaded'
  | 'cleanup_pending'
  | 'deleting'
  | 'deleted'
  | 'cleanup_failed'
  | 'retained_by_policy'
  | 'pending';

export interface AiAnalysisJobRecord {
  id: string;
  matchId: string;
  sessionId: string | null;
  half: 'first_half' | 'second_half';
  analysisMode: VideoAnalysisMode;
  language: AnalysisLanguage;
  status: AnalysisJobStatus;
  currentStage: string;
  progressDetail: {
    segmentsTotal: number;
    segmentsProcessed: number;
    currentSegmentIndex?: number | null;
    stageLabel: string;
    uploadBytesSent?: number;
    uploadBytesTotal?: number;
    uploadIndeterminate?: boolean;
    retryAttempt?: number;
    maxRetries?: number;
    proxyAppliedCount?: number;
    originalBytesTotal?: number;
    processedBytesTotal?: number;
    note?: string;
  };
  modelVideoId: string;
  modelSynthesisId: string;
  analysisStrategy?: AnalysisStrategy;
  stageModelsUsed?: Record<string, string>;
  fallbackHistory?: ModelFailoverEvent[];
  validationSummary?: ValidationAuditSummary | null;
  checkpointResumedFromJobId?: string | null;
  promptVersion: string;
  schemaVersion: string;
  tacticalVisionDatasetVersion: string;
  requestFingerprint: string;
  privacyAuthorized: boolean;
  entireDisplayAcknowledged: boolean;
  estimatedCostUsd: number;
  actualCostUsd: number | null;
  budgetCapUsd: number;
  segmentsTotal: number;
  segmentsProcessed: number;
  currentSegmentIndex?: number | null;
  samplingFps: number;
  coverageSummary: string;
  startedAt: string | null;
  completedAt: string | null;
  lastHeartbeatAt?: string | null;
  lastActivityAt?: string | null;
  stageStartedAt?: string | null;
  elapsedMs: number;
  timingBreakdown: AnalysisTimingBreakdown | null;
  errorCode: string | null;
  errorMessage: string | null;
  diagnostics?: SanitizedGeminiErrorDiagnostic | null;
  retryCount: number;
  retryAttempt?: number;
  cancelRequested: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AiAnalysisAssetRecord {
  id: string;
  jobId: string;
  matchId: string;
  sessionId: string | null;
  segmentId: string | null;
  localFilePath: string;
  preparedFilePath: string | null;
  isTempAsset: boolean;
  sha256Hash: string;
  fileSizeBytes: number;
  originalSizeBytes?: number | null;
  processedSizeBytes?: number | null;
  preprocessingMs?: number | null;
  durationSeconds: number;
  width: number | null;
  height: number | null;
  remoteFileName: string | null;
  remoteFileUri: string | null;
  remoteState: string | null;
  cleanupStatus: RemoteCleanupStatus;
  cleanupAttempts?: number;
  cleanupAttemptedAt: string | null;
  cleanupConfirmedAt: string | null;
  cleanupError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiVideoClassificationRecord {
  id: string;
  jobId: string;
  matchId: string;
  segmentId: string | null;
  startSeconds: number;
  endSeconds: number;
  sessionStartSeconds: number;
  sessionEndSeconds: number;
  contentType: VideoContentType;
  confidence: ConfidenceLevel;
  evidenceDescription: string;
  inGameClock: string | null;
  createdAt: string;
}

export interface AiGameplayObservationRecord {
  id: string;
  jobId: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  segmentId: string | null;
  startSeconds: number;
  endSeconds: number;
  sessionStartSeconds: number;
  sessionEndSeconds: number;
  inGameClock: string | null;
  categoryGroup: 'attacking' | 'defensive' | 'possession' | 'match_events';
  category: string;
  teamAttribution: 'user_team' | 'opponent' | 'both' | 'unknown';
  playerAttribution: string;
  description: string;
  supportingVisualEvidence: string;
  evidenceType: ObservationEvidenceType;
  confidence: ConfidenceLevel;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Positive';
  limitations: string;
  evidenceFramePath: string | null;
  isFromReplay: boolean;
  createdAt: string;
}

export interface AiTacticalVisionAssessmentRecord {
  id: string;
  jobId: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  intendedVisionKey: TacticalVisionKey | 'unspecified';
  observedPlayingStyle: {
    primaryTendency: string;
    mixedTendencies: string[];
    evidenceSummary: string;
    isInsufficientEvidence: boolean;
  };
  recommendedVisionKey: TacticalVisionKey | 'retain_current' | 'unspecified';
  recommendationStance: 'retain_and_refine' | 'adapt_vision' | 'insufficient_evidence';
  recommendationRationale: string;
  officialComplianceStatus: 'compliant' | 'conflict' | 'unspecified';
  roleAffinityMatchedCount: number;
  roleAffinityTotalCount: number;
  roleAffinityUnknownCount: number;
  executionAssessmentLabel: string;
  internalAssessmentScore: number | null;
  scoreMethodologyNote: string;
  criteriaBreakdown: Array<{
    criterion: string;
    assessment: 'strong' | 'mixed' | 'weak' | 'unknown';
    evidenceNote: string;
  }>;
  confidence: ConfidenceLevel;
  limitations: string;
  createdAt: string;
}

export interface AiTacticalRecommendationRecord {
  id: string;
  jobId: string;
  matchId: string;
  priorityGroup: RecommendationPriorityGroup;
  priorityRank: number;
  title: string;
  actionType:
    | 'build_up_style'
    | 'defensive_approach'
    | 'defensive_line_height'
    | 'player_role'
    | 'player_focus'
    | 'substitution'
    | 'formation_change'
    | 'tactical_vision_change'
    | 'gameplay_coaching'
    | 'contingency_rule';
  targetSlotId: string | null;
  targetPositionCode: string | null;
  currentValue: string;
  proposedValue: string;
  targetPlayerOutId: string | null;
  targetPlayerInId: string | null;
  reason: string;
  expectedBenefit: string;
  potentialRisk: string;
  evidenceObservationIds: string[];
  evidenceTimestamps: Array<{
    segmentId: string | null;
    startSeconds: number;
    endSeconds: number;
    inGameClock: string | null;
  }>;
  confidence: ConfidenceLevel;
  validationStatus: 'valid' | 'corrected' | 'invalid_unsupported';
  validationErrors: string[];
  rawAiProposal: Record<string, unknown> | null;
  decision?: AiRecommendationDecisionRecord | null;
  createdAt: string;
}

export interface AiRecommendationDecisionRecord {
  id: string;
  recommendationId: string;
  matchId: string;
  jobId: string;
  decisionStatus: RecommendationDecisionStatus;
  modifiedValue: string | null;
  appliedInGame: boolean;
  appliedConfirmedAt: string | null;
  adjustmentSnapshotId: string | null;
  userNotes: string;
  updatedAt: string;
}

export interface AiHalftimeBriefingPayload {
  id: string;
  jobId: string;
  matchId: string;
  half: 'first_half' | 'second_half';
  language: AnalysisLanguage;
  modelUsed: string;
  promptVersion: string;
  schemaVersion: string;
  evidenceQuality: 'high' | 'moderate' | 'limited' | 'insufficient';
  managerVerdict: {
    whatIsWorking: string[];
    whatIsNotWorking: string[];
    whyTacticStruggling: string;
    firstPriorityChange: string;
    conciseSummary: string;
  };
  readableHudStats: {
    scoreline: string | null;
    matchClock: string | null;
    possessionLabel: string | null;
    shotsLabel: string | null;
    otherVerifiedStats: Array<{ label: string; value: string; source: 'hud_or_statistics_screen' }>;
  };
  gameplayCoaching: Array<{
    instruction: string;
    triggerSituation: string;
    evidenceNote: string;
  }>;
  contingencyPlan: Array<{
    scenario: string;
    trigger: string;
    tacticalAction: string;
  }>;
  limitations: string[];
  createdAt: string;
}

export interface AiSecondHalfComparisonPayload {
  id: string;
  jobId: string;
  matchId: string;
  firstHalfJobId: string | null;
  modelUsed: string;
  summary: string;
  appliedAdjustmentsReviewed: Array<{
    recommendationTitle: string;
    userConfirmedAppliedInGame: boolean;
    observedSecondHalfPattern: string;
    outcomeAssessment: 'improved' | 'unchanged' | 'worsened' | 'insufficient_evidence';
    causationCaveat: string;
  }>;
  attackingComparison: string;
  defensiveComparison: string;
  tacticalVisionComparison: string;
  recurringWeaknesses: string[];
  limitations: string[];
  createdAt: string;
}

export interface MatchAnalysisBundle {
  matchId: string;
  jobs: AiAnalysisJobRecord[];
  activeJob: AiAnalysisJobRecord | null;
  latestFirstHalfJob: AiAnalysisJobRecord | null;
  latestSecondHalfJob: AiAnalysisJobRecord | null;
  briefing: AiHalftimeBriefingPayload | null;
  visionAssessment: AiTacticalVisionAssessmentRecord | null;
  classifications: AiVideoClassificationRecord[];
  observations: AiGameplayObservationRecord[];
  recommendations: AiTacticalRecommendationRecord[];
  assets: AiAnalysisAssetRecord[];
  secondHalfComparison: AiSecondHalfComparisonPayload | null;
  checkpoints?: AnalysisCheckpointRecord[];
  resumableCheckpoint?: AnalysisCheckpointResumeSummary | null;
}

// ============================================================
// Phase 3.0.1 — Structured Career Mode Recording Storage & Path Resolution
// ============================================================

export type {
  ExportSessionDiagnosticsRequest,
  ExportSessionDiagnosticsResponse,
  OpenDiagnosticsFolderRequest,
  OpenFolderResponse,
  OpenRecordingSegmentRequest,
  OpenSegmentResponse,
  OpenTrustedFolderRequest,
  ResolvedSegmentPlaybackResult,
  TrustedFolderKind,
  TrustedFolderResolutionResult,
} from '../../shared/ipcContracts';

export interface MatchRecordingStoragePreview {
  appStorageRoot: string;
  careerFolderName: string;
  matchFolderName: string;
  firstHalfFolderRel: string;
  secondHalfFolderRel: string;
  exampleFirstHalfFileName: string;
  exampleSecondHalfFileName: string;
  matchDateValid: boolean;
  warnings: string[];
}

export interface MatchStorageFoldersInfo {
  matchId: string;
  storageLayoutVersion: number;
  appStorageRoot: string;
  careerDirectory: string | null;
  matchDirectory: string | null;
  matchFolderExists: boolean;
  firstHalfDirectory: string | null;
  firstHalfExists: boolean;
  secondHalfDirectory: string | null;
  secondHalfExists: boolean;
  evidenceFramesDirectory: string | null;
  evidenceFramesExists: boolean;
  aiAnalysisDirectory: string | null;
  aiAnalysisExists: boolean;
  diagnosticsDirectory: string | null;
  diagnosticsExists: boolean;
  primaryDisplayPath: string | null;
}

export interface StorageOverviewInfo {
  appStorageRoot: string;
  legacyRecordingsRoot: string;
  databaseDirectory: string;
  storageMode: 'electron-user-data' | 'workspace-preview';
  structuredLayoutVersion: number;
  namingConventions: {
    careerFolderTemplate: string;
    matchFolderTemplate: string;
    videoFileTemplate: string;
  };
  exampleTree: string[];
  stats: {
    structuredSessionsCount: number;
    legacySessionsCount: number;
    totalSegmentsCount: number;
  };
}

/**
 * Phase 3.0.4A Automated Regression Test Suite — IPC & Recording Storage Reliability
 *
 * Strictly isolated in an OS temp directory — NEVER modifies /data/fc26_manager.db
 * or any real user recordings.
 *
 * Covers all Phase 3.0.4A tasks:
 *  1. Valid Export Diagnostics object payloads
 *  2. Nested payload rejection (the confirmed Windows `raw.trim is not a function` bug)
 *  3. Invalid session / match identifier rejection (zero string coercion)
 *  4. Match/session ownership mismatch enforcement across diagnostics, folder & playback resolvers
 *  5. Legacy v1 recording storage resolution (manifest.json, 3 MP4s, relative paths, failed-session non-masking)
 *  6. Structured v2 recording storage resolution (recording-manifest.json, Part N.mp4, subdirs)
 *  7. Missing manifest handling (read-only resolution without mutating or recreating manifest)
 *  8. Missing media & missing folder handling (preserves SQLite metadata, never recreates folders)
 *  9. Path traversal, non-MP4 & symlink escape rejection
 * 10. Sanitized diagnostics export (zero API keys, Bearer tokens, cookies, or auth headers leaked)
 * 11. Historical media & segment timestamp preservation + actionable IPC error formatting
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate packaged-Electron-style userData layout BEFORE importing server modules:
const sandboxRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fc26-phase304a-test-'));
const appUserDataRoot = path.join(sandboxRoot, 'fc26-ai-manager');
const dbDataDir = path.join(appUserDataRoot, 'database');
const legacyRecordingsRoot = path.join(appUserDataRoot, 'recordings');
const outsideRoot = path.join(sandboxRoot, 'outside-untrusted');

fs.mkdirSync(dbDataDir, { recursive: true });
fs.mkdirSync(legacyRecordingsRoot, { recursive: true });
fs.mkdirSync(outsideRoot, { recursive: true });

process.env.FC26_APP_USER_DATA_ROOT = appUserDataRoot;
process.env.FC26_USER_DATA_DIR = dbDataDir;
process.env.FC26_RECORDINGS_DIR = legacyRecordingsRoot;
delete process.env.GEMINI_API_KEY;

import { CaptureSessionEngine } from '../../electron/captureEngine.ts';
import type { CaptureManifest } from '../../electron/captureTypes.ts';
import {
  formatActionableErrorMessage,
  isIpcValidationError,
  validateExportSessionDiagnosticsRequest,
  validateOpenDiagnosticsFolderRequest,
  validateOpenRecordingSegmentRequest,
  validateOpenTrustedFolderRequest,
} from '../../shared/ipcContracts.ts';
import { isMediaPathError, scrubSecretsFromText } from '../../shared/recordingStorage.ts';
import { closeDb, getDb } from '../../server/db/database.ts';
import {
  buildMatchStoragePlan,
  getMatchStorageFoldersInfo,
  resolveRecordingSegmentForPlayback,
  resolveRecordingSessionStorage,
  resolveTrustedFolderPath,
} from '../../server/services/recordingMediaResolver.ts';
import {
  createClub,
  createMatch,
  createOpponent,
  createOrUpsertMatchSession,
  updateMatchSession,
  upsertRecordingSegment,
} from '../../server/services/repository.ts';

interface TestCase {
  name: string;
  run: () => Promise<void> | void;
}

const tests: TestCase[] = [];
function test(name: string, run: () => Promise<void> | void) {
  tests.push({ name, run });
}

/**
 * Writes a tiny valid-header synthetic ISO BMFF MP4 fixture (ftyp box) so tests remain
 * fast, deterministic, and completely self-contained without large video blobs.
 */
function writeSyntheticMp4(filePath: string, tag = 'fc26'): number {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const ftyp = Buffer.from([
    0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, // size=24, 'ftyp'
    0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00, // 'isom', minor
    0x69, 0x73, 0x6f, 0x6d, 0x6d, 0x70, 0x34, 0x31, // 'isom', 'mp41'
  ]);
  const payload = Buffer.from(`synthetic-mp4-${tag}-${'0'.repeat(64)}`, 'utf8');
  const buf = Buffer.concat([ftyp, payload]);
  fs.writeFileSync(filePath, buf);
  return buf.byteLength;
}

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function makeFixtureMatch(label: string) {
  const club = createClub({
    name: `Club ${label}`,
    league: 'Premier League',
    nation: 'England',
    season: '2025/26',
    managerName: 'Test Manager',
    preferredPhilosophy: 'Possession',
    primaryFormation: '4-3-3 Holding',
    alternativeFormation: '4-2-3-1 Wide',
    preferredAttackingStyle: 'Short Passing',
    preferredDefensiveStyle: 'High Press',
    setActive: true,
    rosterInitMode: 'empty',
  });
  const opponent = createOpponent({
    name: `Opponent ${label}`,
    league: 'Premier League',
    typicalFormation: '4-4-2',
    strengths: 'Transitions',
    weaknesses: 'Wide channels',
    dangerousChannels: 'Left flank',
    notes: '',
  });
  const match = createMatch({
    clubId: club.id,
    careerProfileId: club.profile.id,
    opponentId: opponent.id,
    competition: 'Premier League',
    venue: 'home',
    matchDate: '2025-11-15',
    startingFormation: '4-3-3 Holding',
    startingXiIds: [],
    benchIds: [],
    objective: 'Win',
    preMatchNotes: 'Phase 3.0.4A fixture',
    tacticalSetup: {
      buildUpStyle: 'Short Passing',
      defensiveApproach: 'High',
      defensiveLineHeight: 65,
      playerAssignments: [],
    },
  });
  return { club, opponent, match };
}

function createCaptureEngine(): CaptureSessionEngine {
  return new CaptureSessionEngine(legacyRecordingsRoot, appUserDataRoot);
}

function makeManifestFixture(opts: {
  sessionId: string;
  matchId: string;
  outputDirectory: string;
  storageLayoutVersion: 1 | 2;
  startedAt: string;
  endedAt: string;
  segments: CaptureManifest['segments'];
  sessionDirectory?: string | null;
  matchDirectory?: string | null;
  careerDirectory?: string | null;
}): CaptureManifest {
  const totalBytes = opts.segments.reduce((acc, s) => acc + s.sizeBytes, 0);
  const activeDurationSeconds = opts.segments.reduce((acc, s) => acc + s.durationSeconds, 0);
  return {
    manifestVersion: 4,
    storageLayoutVersion: opts.storageLayoutVersion,
    sessionDirectory: opts.sessionDirectory ?? opts.outputDirectory,
    matchDirectory: opts.matchDirectory ?? null,
    careerDirectory: opts.careerDirectory ?? null,
    sessionId: opts.sessionId,
    matchId: opts.matchId,
    half: 'first_half',
    sourceId: 'window:1',
    sourceName: 'EA SPORTS FC 26',
    sourceType: 'window',
    resolution: '1280x720',
    fps: 30,
    bitrateKbps: 3500,
    encoder: 'libx264',
    audioRequested: true,
    audioActive: true,
    segmentDurationMinutes: 3,
    maxRecordingMinutes: 25,
    outputDirectory: opts.outputDirectory,
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    failureReason: null,
    diagnosticsPath: null,
    activeDurationSeconds,
    totalBytes,
    nextSegmentIndex: opts.segments.length + 1,
    segments: opts.segments,
    recoveryLog: [],
    startedAt: opts.startedAt,
    endedAt: opts.endedAt,
    updatedAt: opts.endedAt,
  };
}

// ---------------------------------------------------------------------------
// 1. Valid Diagnostics Object Payload
// ---------------------------------------------------------------------------
test('01. Accepts valid ExportSessionDiagnosticsRequest object payloads', () => {
  const empty1 = validateExportSessionDiagnosticsRequest(undefined);
  assert.deepEqual(empty1, {});

  const empty2 = validateExportSessionDiagnosticsRequest({});
  assert.deepEqual(empty2, {});

  const sessionId = crypto.randomUUID();
  const matchId = crypto.randomUUID();
  const both = validateExportSessionDiagnosticsRequest({ sessionId, matchId });
  assert.equal(both.sessionId, sessionId);
  assert.equal(both.matchId, matchId);

  const onlySession = validateExportSessionDiagnosticsRequest({ sessionId: 'sess_legacy_01' });
  assert.equal(onlySession.sessionId, 'sess_legacy_01');
  assert.equal(onlySession.matchId, undefined);
});

// ---------------------------------------------------------------------------
// 2. Nested Payload Rejection (Confirmed Windows IPC-01 Regression)
// ---------------------------------------------------------------------------
test('02. Rejects nested Export Diagnostics payload instead of throwing raw.trim TypeError', () => {
  const nestedBugPayload = {
    sessionId: {
      sessionId: '5dadad9f-1111-4222-8333-444455556666',
      matchId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
    },
    matchId: undefined,
  };

  let caughtValidator: unknown = null;
  try {
    validateExportSessionDiagnosticsRequest(nestedBugPayload);
  } catch (err) {
    caughtValidator = err;
  }
  assert.ok(isIpcValidationError(caughtValidator), 'Validator must throw IpcValidationError');
  assert.equal(caughtValidator.code, 'IPC_NESTED_PAYLOAD');
  assert.ok(!caughtValidator.message.includes('raw.trim'));

  const engine = createCaptureEngine();
  let caughtExport: unknown = null;
  try {
    engine.exportSessionDiagnosticsBundle(nestedBugPayload);
  } catch (err) {
    caughtExport = err;
  }
  assert.ok(isIpcValidationError(caughtExport), 'Engine export must throw IpcValidationError');
  assert.equal(caughtExport.code, 'IPC_NESTED_PAYLOAD');

  let caughtManifest: unknown = null;
  try {
    engine.loadSessionManifest(nestedBugPayload.sessionId as unknown as string);
  } catch (err) {
    caughtManifest = err;
  }
  assert.ok(
    isIpcValidationError(caughtManifest),
    'loadSessionManifest must reject non-string nested object cleanly'
  );
  assert.equal(caughtManifest.code, 'IPC_NESTED_PAYLOAD');
});

// ---------------------------------------------------------------------------
// 3. Invalid Identifiers & Unexpected Keys Rejection
// ---------------------------------------------------------------------------
test('03. Rejects invalid session/match identifiers, non-strings, and unexpected keys', () => {
  const invalidPayloads: unknown[] = [
    'raw-string-not-object',
    ['array-not-object'],
    12345,
    { sessionId: 'ab' }, // too short (< 4)
    { sessionId: '../escape' }, // traversal
    { sessionId: 'valid_id\\nested' }, // windows separator
    { sessionId: 'id-with-space 1234' }, // spaces
    { sessionId: 'id\0nullbyte1234' }, // null byte
    { sessionId: 987654321 }, // numeric coercion forbidden
    { sessionId: ['sess_1234'] }, // array coercion forbidden
    { matchId: { nested: 'abc' } }, // nested matchId
    { sessionId: 'sess_1234', extraKey: 'forbidden' }, // unexpected key
  ];

  for (const bad of invalidPayloads) {
    assert.throws(
      () => validateExportSessionDiagnosticsRequest(bad),
      (err: unknown) => isIpcValidationError(err),
      `Expected IpcValidationError for payload: ${JSON.stringify(bad)}`
    );
  }

  assert.throws(
    () => validateOpenTrustedFolderRequest({ kind: 'match_root' as unknown as 'match' }),
    (err: unknown) => isIpcValidationError(err) && err.code === 'IPC_INVALID_FOLDER_KIND'
  );

  assert.throws(
    () => validateOpenDiagnosticsFolderRequest({ sessionId: { sessionId: 'abc12345' } }),
    (err: unknown) => isIpcValidationError(err) && err.code === 'IPC_NESTED_PAYLOAD'
  );
});

// ---------------------------------------------------------------------------
// 4. Match/Session Ownership Mismatch Enforcement
// ---------------------------------------------------------------------------
test('04. Rejects match/session ownership mismatch across diagnostics, folder & segment resolvers', () => {
  const { match: matchA } = makeFixtureMatch('OwnerA');
  const { match: matchB } = makeFixtureMatch('OwnerB');
  const engine = createCaptureEngine();

  const sessionAId = crypto.randomUUID();
  const legacyDirA = path.join(legacyRecordingsRoot, matchA.id, sessionAId);
  const segAFile = path.join(legacyDirA, 'segment_001.mp4');
  const segABytes = writeSyntheticMp4(segAFile, 'owner-a');

  const manifestA = makeManifestFixture({
    sessionId: sessionAId,
    matchId: matchA.id,
    outputDirectory: legacyDirA,
    storageLayoutVersion: 1,
    startedAt: '2026-01-10T12:00:00.000Z',
    endedAt: '2026-01-10T12:03:00.000Z',
    segments: [
      {
        index: 1,
        fileName: 'segment_001.mp4',
        filePath: segAFile,
        startedAt: '2026-01-10T12:00:00.000Z',
        endedAt: '2026-01-10T12:03:00.000Z',
        durationSeconds: 180,
        sizeBytes: segABytes,
        checksum: sha256File(segAFile),
        resolution: '1280x720',
        fps: 30,
        codec: 'h264',
        hasAudio: true,
        finalized: true,
        status: 'finalized',
        integrityStatus: 'verified',
      },
    ],
  });
  fs.writeFileSync(path.join(legacyDirA, 'manifest.json'), JSON.stringify(manifestA, null, 2));

  createOrUpsertMatchSession({
    id: sessionAId,
    matchId: matchA.id,
    half: 'first_half',
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 1,
    outputDirectory: legacyDirA,
    sessionDirectory: legacyDirA,
    startedAt: manifestA.startedAt,
    endedAt: manifestA.endedAt,
    durationSeconds: 180,
    totalBytes: segABytes,
  });
  const savedSegA = upsertRecordingSegment({
    sessionId: sessionAId,
    matchId: matchA.id,
    segmentIndex: 1,
    filePath: segAFile,
    durationSeconds: 180,
    sizeBytes: segABytes,
    status: 'finalized',
    integrityStatus: 'verified',
  });

  // 4a. CaptureSessionEngine.loadSessionManifest rejects wrong matchId
  assert.throws(
    () => engine.loadSessionManifest(sessionAId, matchB.id),
    (err: unknown) => isMediaPathError(err) && err.code === 'RECORDING_SESSION_MISMATCH'
  );

  // 4b. CaptureSessionEngine.exportSessionDiagnosticsBundle rejects wrong matchId
  assert.throws(
    () => engine.exportSessionDiagnosticsBundle({ sessionId: sessionAId, matchId: matchB.id }),
    (err: unknown) => isMediaPathError(err) && err.code === 'RECORDING_SESSION_MISMATCH'
  );

  // 4c. resolveRecordingSessionStorage rejects wrong matchId
  assert.throws(
    () => resolveRecordingSessionStorage({ sessionId: sessionAId, matchId: matchB.id }),
    (err: unknown) => isMediaPathError(err) && err.code === 'RECORDING_SESSION_MISMATCH'
  );

  // 4d. resolveTrustedFolderPath rejects wrong matchId
  assert.throws(
    () =>
      resolveTrustedFolderPath({
        kind: 'first_half',
        sessionId: sessionAId,
        matchId: matchB.id,
      }),
    (err: unknown) => isMediaPathError(err) && err.code === 'RECORDING_SESSION_MISMATCH'
  );

  // 4e. resolveRecordingSegmentForPlayback rejects wrong matchId
  assert.throws(
    () =>
      resolveRecordingSegmentForPlayback({
        segmentId: savedSegA.id,
        sessionId: sessionAId,
        matchId: matchB.id,
      }),
    (err: unknown) => isMediaPathError(err) && err.code === 'RECORDING_SESSION_MISMATCH'
  );
});

// ---------------------------------------------------------------------------
// 5. Legacy v1 Recording Storage Resolution (including 3 MP4s & newer failed session)
// ---------------------------------------------------------------------------
test('05. Resolves Legacy v1 folders, manifests, diagnostics, and relative MP4 playback reliably', () => {
  const { match } = makeFixtureMatch('LegacyV1');
  const verifiedSessionId = crypto.randomUUID();
  const failedNewerSessionId = crypto.randomUUID();
  const legacyDir = path.join(legacyRecordingsRoot, match.id, verifiedSessionId);
  fs.mkdirSync(legacyDir, { recursive: true });

  const segPaths: string[] = [];
  const savedSegIds: string[] = [];
  const durations = [180, 180, 151.2];
  let totalBytes = 0;

  for (let i = 0; i < 3; i++) {
    const fileName = `segment_00${i + 1}.mp4`;
    const full = path.join(legacyDir, fileName);
    const bytes = writeSyntheticMp4(full, `legacy-v1-${i + 1}`);
    totalBytes += bytes;
    segPaths.push(full);
  }

  // Write historical manifest + legacy diagnostics summary
  const legacyManifest = makeManifestFixture({
    sessionId: verifiedSessionId,
    matchId: match.id,
    outputDirectory: legacyDir,
    storageLayoutVersion: 1,
    startedAt: '2026-03-01T12:01:32.000Z',
    endedAt: '2026-03-01T12:10:03.200Z',
    segments: durations.map((dur, idx) => ({
      index: idx + 1,
      fileName: `segment_00${idx + 1}.mp4`,
      filePath: segPaths[idx],
      startedAt: '2026-03-01T12:01:32.000Z', // identical historical startedAt
      endedAt: '2026-03-01T12:10:03.200Z',
      durationSeconds: dur,
      sizeBytes: fs.statSync(segPaths[idx]).size,
      checksum: sha256File(segPaths[idx]),
      resolution: '1280x720',
      fps: 30,
      codec: 'h264',
      hasAudio: true,
      finalized: true,
      status: 'finalized',
      integrityStatus: 'verified',
    })),
  });
  fs.writeFileSync(path.join(legacyDir, 'manifest.json'), JSON.stringify(legacyManifest, null, 2));
  fs.writeFileSync(
    path.join(legacyDir, 'diagnostics-summary.json'),
    JSON.stringify({ sessionId: verifiedSessionId, status: 'completed' }, null, 2)
  );

  createOrUpsertMatchSession({
    id: verifiedSessionId,
    matchId: match.id,
    half: 'first_half',
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 1,
    outputDirectory: legacyDir,
    sessionDirectory: legacyDir,
    startedAt: '2026-03-01T12:01:32.000Z',
    endedAt: '2026-03-01T12:10:03.200Z',
    durationSeconds: 511.2,
    totalBytes,
  });

  // Store segment 1 with relative filename to verify relative Legacy v1 playback resolution
  for (let i = 0; i < 3; i++) {
    const saved = upsertRecordingSegment({
      sessionId: verifiedSessionId,
      matchId: match.id,
      segmentIndex: i + 1,
      filePath: i === 0 ? 'segment_001.mp4' : segPaths[i],
      durationSeconds: durations[i],
      sizeBytes: fs.statSync(segPaths[i]).size,
      status: 'finalized',
      integrityStatus: 'verified',
    });
    savedSegIds.push(saved.id);
  }

  // Insert a NEWER failed session with a non-existent folder to ensure it does NOT mask the verified v1 session
  createOrUpsertMatchSession({
    id: failedNewerSessionId,
    matchId: match.id,
    half: 'first_half',
    status: 'failed',
    integrityStatus: 'corrupted',
    aiEligible: false,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 1,
    outputDirectory: path.join(legacyRecordingsRoot, match.id, failedNewerSessionId),
    startedAt: '2026-03-01T12:15:00.000Z',
    endedAt: '2026-03-01T12:15:05.000Z',
    durationSeconds: 0,
    totalBytes: 0,
  });

  // Authoritative session storage resolution
  const sessionResolved = resolveRecordingSessionStorage({
    sessionId: verifiedSessionId,
    matchId: match.id,
  });
  assert.equal(sessionResolved.storageLayoutVersion, 1);
  assert.equal(sessionResolved.directoryExists, true);
  assert.equal(sessionResolved.manifestExists, true);
  assert.equal(sessionResolved.existingSegmentCount, 3);
  assert.equal(sessionResolved.missingMediaFiles.length, 0);
  assert.equal(fs.realpathSync(sessionResolved.resolvedDirectory!), fs.realpathSync(legacyDir));

  // Trusted folder resolution — must expose BOTH resolvedPath AND folderPath identically!
  const halfFolder = resolveTrustedFolderPath({
    kind: 'first_half',
    matchId: match.id,
    sessionId: verifiedSessionId,
  });
  assert.equal(halfFolder.exists, true);
  assert.equal(halfFolder.storageLayoutVersion, 1);
  assert.equal(halfFolder.resolvedPath, halfFolder.folderPath);
  assert.equal(fs.realpathSync(halfFolder.resolvedPath), fs.realpathSync(legacyDir));

  // Match-level first_half without sessionId must pick verified legacy folder, not newer failed session
  const matchFirstHalf = resolveTrustedFolderPath({ kind: 'first_half', matchId: match.id });
  assert.equal(fs.realpathSync(matchFirstHalf.resolvedPath), fs.realpathSync(legacyDir));

  // Match-level folder and diagnostics folder
  const matchFolders = getMatchStorageFoldersInfo(match.id);
  assert.equal(matchFolders.storageLayoutVersion, 1);
  assert.equal(matchFolders.firstHalfExists, true);
  assert.equal(matchFolders.diagnosticsExists, true);

  const diagFolder = resolveTrustedFolderPath({
    kind: 'diagnostics',
    matchId: match.id,
    sessionId: verifiedSessionId,
  });
  assert.equal(fs.realpathSync(diagFolder.resolvedPath), fs.realpathSync(legacyDir));

  // Playback resolver handles relative Legacy v1 `segment_001.mp4`
  const segPlayback = resolveRecordingSegmentForPlayback({
    segmentId: savedSegIds[0],
    sessionId: verifiedSessionId,
    matchId: match.id,
    filePath: 'segment_001.mp4',
  });
  assert.equal(fs.realpathSync(segPlayback.resolvedPath), fs.realpathSync(segPaths[0]));
  assert.equal(segPlayback.storageLayoutVersion, 1);
});

// ---------------------------------------------------------------------------
// 6. Structured v2 Recording Storage Resolution
// ---------------------------------------------------------------------------
test('06. Resolves Structured v2 match, half, diagnostics, evidence, and segment playback cleanly', () => {
  const { match } = makeFixtureMatch('StructuredV2');
  const plan = buildMatchStoragePlan(match.id, 'first_half', {
    allocateIfMissing: true,
    createNewSessionSubdir: false,
  });

  const sessionId = crypto.randomUUID();
  fs.mkdirSync(plan.sessionDirectoryAbs, { recursive: true });
  fs.mkdirSync(plan.diagnosticsDirAbs, { recursive: true });
  fs.mkdirSync(plan.evidenceFramesDirAbs, { recursive: true });

  const part1Name = plan.examplePart1FileName;
  const part1Path = path.join(plan.sessionDirectoryAbs, part1Name);
  const part1Bytes = writeSyntheticMp4(part1Path, 'v2-part1');

  const manifestV2 = makeManifestFixture({
    sessionId,
    matchId: match.id,
    outputDirectory: plan.sessionDirectoryAbs,
    sessionDirectory: plan.sessionDirectoryAbs,
    matchDirectory: plan.matchDirectoryAbs,
    careerDirectory: plan.careerDirectoryAbs,
    storageLayoutVersion: 2,
    startedAt: '2026-03-02T14:00:00.000Z',
    endedAt: '2026-03-02T14:03:00.000Z',
    segments: [
      {
        index: 1,
        fileName: part1Name,
        filePath: part1Path,
        startedAt: '2026-03-02T14:00:00.000Z',
        endedAt: '2026-03-02T14:03:00.000Z',
        durationSeconds: 180,
        sizeBytes: part1Bytes,
        checksum: sha256File(part1Path),
        resolution: '1280x720',
        fps: 30,
        codec: 'h264',
        hasAudio: true,
        finalized: true,
        status: 'finalized',
        integrityStatus: 'verified',
      },
    ],
  });
  fs.writeFileSync(
    path.join(plan.sessionDirectoryAbs, 'recording-manifest.json'),
    JSON.stringify(manifestV2, null, 2)
  );

  createOrUpsertMatchSession({
    id: sessionId,
    matchId: match.id,
    half: 'first_half',
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 2,
    outputDirectory: plan.sessionDirectoryAbs,
    sessionDirectory: plan.sessionDirectoryAbs,
    matchDirectory: plan.matchDirectoryAbs,
    careerDirectory: plan.careerDirectoryAbs,
    startedAt: manifestV2.startedAt,
    endedAt: manifestV2.endedAt,
    durationSeconds: 180,
    totalBytes: part1Bytes,
  });
  const savedSeg = upsertRecordingSegment({
    sessionId,
    matchId: match.id,
    segmentIndex: 1,
    filePath: part1Path,
    displayFileName: part1Name,
    durationSeconds: 180,
    sizeBytes: part1Bytes,
    status: 'finalized',
    integrityStatus: 'verified',
  });

  const resolvedSession = resolveRecordingSessionStorage({ sessionId, matchId: match.id });
  assert.equal(resolvedSession.storageLayoutVersion, 2);
  assert.equal(resolvedSession.directoryExists, true);
  assert.equal(resolvedSession.manifestExists, true);
  assert.equal(resolvedSession.existingSegmentCount, 1);
  assert.equal(resolvedSession.missingMediaFiles.length, 0);

  const matchDir = resolveTrustedFolderPath({ kind: 'match', matchId: match.id });
  assert.equal(matchDir.storageLayoutVersion, 2);
  assert.equal(matchDir.resolvedPath, matchDir.folderPath);
  assert.equal(fs.realpathSync(matchDir.resolvedPath), fs.realpathSync(plan.matchDirectoryAbs));

  const firstHalfDir = resolveTrustedFolderPath({
    kind: 'first_half',
    matchId: match.id,
    sessionId,
  });
  assert.equal(
    fs.realpathSync(firstHalfDir.resolvedPath),
    fs.realpathSync(plan.sessionDirectoryAbs)
  );

  const diagDir = resolveTrustedFolderPath({ kind: 'diagnostics', matchId: match.id });
  assert.equal(fs.realpathSync(diagDir.resolvedPath), fs.realpathSync(plan.diagnosticsDirAbs));

  const evDir = resolveTrustedFolderPath({ kind: 'evidence', matchId: match.id });
  assert.equal(
    fs.realpathSync(evDir.resolvedPath),
    fs.realpathSync(path.dirname(plan.evidenceFramesDirAbs))
  );

  const playback = resolveRecordingSegmentForPlayback({
    segmentId: savedSeg.id,
    sessionId,
    matchId: match.id,
  });
  assert.equal(fs.realpathSync(playback.resolvedPath), fs.realpathSync(part1Path));
  assert.equal(playback.storageLayoutVersion, 2);
});

// ---------------------------------------------------------------------------
// 7. Missing Manifest Handling (Read-Only, Never Auto-Creates Manifest)
// ---------------------------------------------------------------------------
test('07. Handles missing manifest cleanly without mutating or recreating historical files', () => {
  const { match } = makeFixtureMatch('MissingManifest');
  const sessionId = crypto.randomUUID();
  const legacyDir = path.join(legacyRecordingsRoot, match.id, sessionId);
  const segPath = path.join(legacyDir, 'segment_001.mp4');
  const segBytes = writeSyntheticMp4(segPath, 'no-manifest');

  createOrUpsertMatchSession({
    id: sessionId,
    matchId: match.id,
    half: 'first_half',
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 1,
    outputDirectory: legacyDir,
    sessionDirectory: legacyDir,
    startedAt: '2026-03-03T10:00:00.000Z',
    endedAt: '2026-03-03T10:03:00.000Z',
    durationSeconds: 180,
    totalBytes: segBytes,
  });
  upsertRecordingSegment({
    sessionId,
    matchId: match.id,
    segmentIndex: 1,
    filePath: segPath,
    durationSeconds: 180,
    sizeBytes: segBytes,
    status: 'finalized',
    integrityStatus: 'verified',
  });

  const resolved = resolveRecordingSessionStorage({ sessionId, matchId: match.id });
  assert.equal(resolved.directoryExists, true);
  assert.equal(resolved.manifestExists, false);
  assert.equal(resolved.existingSegmentCount, 1);
  assert.equal(resolved.missingMediaFiles.length, 0);

  const folder = resolveTrustedFolderPath({ kind: 'first_half', matchId: match.id, sessionId });
  assert.equal(fs.realpathSync(folder.resolvedPath), fs.realpathSync(legacyDir));

  // Verify manifest was NOT auto-created
  assert.equal(fs.existsSync(path.join(legacyDir, 'manifest.json')), false);
  assert.equal(fs.existsSync(path.join(legacyDir, 'recording-manifest.json')), false);
});

// ---------------------------------------------------------------------------
// 8. Missing Media & Missing Folder (Preserves Metadata, Never Recreates Folder)
// ---------------------------------------------------------------------------
test('08. Preserves SQLite metadata and never recreates folders when physical media is missing', () => {
  const { match } = makeFixtureMatch('MissingMedia');
  const sessionId = crypto.randomUUID();
  const missingDir = path.join(legacyRecordingsRoot, match.id, sessionId);
  const missingMp4 = path.join(missingDir, 'segment_001.mp4');

  // Record a verified completed session in SQLite as if physical files were later moved/deleted by user
  createOrUpsertMatchSession({
    id: sessionId,
    matchId: match.id,
    half: 'first_half',
    status: 'recording',
    integrityStatus: 'pending',
    aiEligible: false,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 1,
    outputDirectory: missingDir,
    sessionDirectory: missingDir,
    startedAt: '2026-03-04T10:00:00.000Z',
    durationSeconds: 180,
    totalBytes: 4096,
  });
  const savedSeg = upsertRecordingSegment({
    sessionId,
    matchId: match.id,
    segmentIndex: 1,
    filePath: missingMp4,
    durationSeconds: 180,
    sizeBytes: 4096,
    status: 'finalized',
    integrityStatus: 'verified',
  });
  updateMatchSession(sessionId, {
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    endedAt: '2026-03-04T10:03:00.000Z',
  });

  const sessionRes = resolveRecordingSessionStorage({ sessionId, matchId: match.id });
  assert.equal(sessionRes.directoryExists, false);
  assert.equal(sessionRes.existingSegmentCount, 0);
  assert.equal(sessionRes.missingMediaFiles.length, 1);

  assert.throws(
    () => resolveTrustedFolderPath({ kind: 'first_half', matchId: match.id, sessionId }),
    (err: unknown) => isMediaPathError(err) && err.code === 'MEDIA_FILE_NOT_FOUND'
  );

  assert.throws(
    () =>
      resolveRecordingSegmentForPlayback({
        segmentId: savedSeg.id,
        sessionId,
        matchId: match.id,
      }),
    (err: unknown) => isMediaPathError(err) && err.code === 'MEDIA_FILE_NOT_FOUND'
  );

  // Critical: missing directory must NOT have been recreated
  assert.equal(fs.existsSync(missingDir), false);

  // Critical: SQLite rows must remain intact
  const db = getDb();
  const dbSession = db
    .prepare('SELECT id, status FROM match_sessions WHERE id = ?')
    .get(sessionId) as { id: string; status: string } | undefined;
  const dbSeg = db
    .prepare('SELECT id, file_path FROM recording_segments WHERE id = ?')
    .get(savedSeg.id) as { id: string; file_path: string } | undefined;
  assert.equal(dbSession?.id, sessionId);
  assert.equal(dbSession?.status, 'completed');
  assert.equal(dbSeg?.id, savedSeg.id);
});

// ---------------------------------------------------------------------------
// 9. Path Traversal, Non-MP4 & Symlink Escape Rejection
// ---------------------------------------------------------------------------
test('09. Rejects path traversal, non-MP4 files, and symlink escapes outside approved roots', () => {
  const outsideSecretMp4 = path.join(outsideRoot, 'outside-secret.mp4');
  writeSyntheticMp4(outsideSecretMp4, 'outside');

  const outsideNoteTxt = path.join(legacyRecordingsRoot, 'not-a-video.txt');
  fs.writeFileSync(outsideNoteTxt, 'plain text');

  // Traversal string
  assert.throws(
    () =>
      resolveRecordingSegmentForPlayback({
        filePath: path.join(
          legacyRecordingsRoot,
          '..',
          '..',
          'outside-untrusted',
          'outside-secret.mp4'
        ),
      }),
    (err: unknown) => isMediaPathError(err) && err.code === 'MEDIA_PATH_SECURITY_VIOLATION'
  );

  // Null-byte rejection at IPC contract boundary
  assert.throws(
    () => validateOpenRecordingSegmentRequest({ filePath: 'segment_001.mp4\0.exe' }),
    (err: unknown) => isIpcValidationError(err)
  );

  // Non-MP4 rejection
  assert.throws(
    () => resolveRecordingSegmentForPlayback({ filePath: outsideNoteTxt }),
    (err: unknown) => isMediaPathError(err) && err.code === 'MEDIA_PATH_SECURITY_VIOLATION'
  );

  // Real filesystem symlink escape rejection
  const symlinkPath = path.join(legacyRecordingsRoot, 'symlink-escape.mp4');
  let symlinkCreated = false;
  try {
    fs.symlinkSync(outsideSecretMp4, symlinkPath);
    symlinkCreated = true;
  } catch {
    // Symlink creation may require privilege on some platforms
  }
  if (symlinkCreated) {
    assert.throws(
      () => resolveRecordingSegmentForPlayback({ filePath: symlinkPath }),
      (err: unknown) => isMediaPathError(err) && err.code === 'MEDIA_PATH_SECURITY_VIOLATION'
    );
    fs.unlinkSync(symlinkPath);
  }
});

// ---------------------------------------------------------------------------
// 10. Sanitized Diagnostics Export (Zero Secrets / Auth Headers Leaked)
// ---------------------------------------------------------------------------
test('10. Exports valid sanitized diagnostics bundle with zero API keys or auth headers leaked', () => {
  const { match } = makeFixtureMatch('DiagExport');
  const engine = createCaptureEngine();
  const sessionId = crypto.randomUUID();
  const sessionDir = path.join(legacyRecordingsRoot, match.id, sessionId);
  const segPath = path.join(sessionDir, 'segment_001.mp4');
  const segBytes = writeSyntheticMp4(segPath, 'diag-export');

  const fakeGeminiKey = 'AIzaSyFakeTestGeminiKey9876543210abcdef12345';
  const fakeBearerToken = 'super_secret_bearer_token_998877665544332211';
  const fakeQueryKey = 'AIzaSyQuerySecretKey11223344556677889900aabb';

  const manifest = makeManifestFixture({
    sessionId,
    matchId: match.id,
    outputDirectory: sessionDir,
    storageLayoutVersion: 1,
    startedAt: '2026-03-05T15:00:00.000Z',
    endedAt: '2026-03-05T15:03:00.000Z',
    segments: [
      {
        index: 1,
        fileName: 'segment_001.mp4',
        filePath: segPath,
        startedAt: '2026-03-05T15:00:00.000Z',
        endedAt: '2026-03-05T15:03:00.000Z',
        durationSeconds: 180,
        sizeBytes: segBytes,
        checksum: sha256File(segPath),
        resolution: '1280x720',
        fps: 30,
        codec: 'h264',
        hasAudio: true,
        finalized: true,
        status: 'finalized',
        integrityStatus: 'verified',
      },
    ],
  });
  fs.writeFileSync(path.join(sessionDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  // Inject sensitive headers & API keys into logs & summary to verify scrubbing
  fs.writeFileSync(
    path.join(sessionDir, 'diagnostics.jsonl'),
    [
      JSON.stringify({
        timestamp: '2026-03-05T15:00:01.000Z',
        level: 'info',
        stage: 'session',
        message: `Connected with Authorization: Bearer ${fakeBearerToken} and https://api.example.com/v1?key=${fakeQueryKey}`,
      }),
      JSON.stringify({
        timestamp: '2026-03-05T15:00:02.000Z',
        level: 'warn',
        stage: 'ffmpeg',
        message: `x-goog-api-key: ${fakeGeminiKey}`,
      }),
    ].join('\n') + '\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(sessionDir, 'diagnostics-summary.json'),
    JSON.stringify({
      sessionId,
      geminiApiKey: fakeGeminiKey,
      authorization: `Bearer ${fakeBearerToken}`,
      safeMetric: 42,
    }),
    'utf8'
  );

  const exportResult = engine.exportSessionDiagnosticsBundle(
    { sessionId, matchId: match.id },
    {
      platform: process.platform,
      isPackaged: false,
      capabilities: { preferredEncoder: 'libx264' },
      verifiedMatchIdForSession: match.id,
      extraDiagnostics: {
        x_api_key: fakeGeminiKey,
        cookie: 'session=secret_cookie_val',
        healthy: true,
      },
    }
  );

  assert.equal(exportResult.exported, true);
  assert.ok(fs.existsSync(exportResult.path), 'Diagnostics bundle file must exist on disk');

  const rawExport = fs.readFileSync(exportResult.path, 'utf8');
  assert.equal(rawExport.includes(fakeGeminiKey), false, 'Must NEVER leak Gemini API key');
  assert.equal(rawExport.includes(fakeBearerToken), false, 'Must NEVER leak Bearer token');
  assert.equal(rawExport.includes(fakeQueryKey), false, 'Must NEVER leak query API key');
  assert.equal(rawExport.includes('secret_cookie_val'), false, 'Must NEVER leak cookies');

  const parsed = JSON.parse(rawExport) as Record<string, unknown>;
  assert.equal(parsed.schemaVersion, 'fc26-diagnostics-export-v2');
  assert.equal(parsed.resolvedSessionId, sessionId);
  assert.equal(parsed.resolvedMatchId, match.id);
  assert.ok(parsed.manifest, 'Exported bundle should include sanitized session manifest');

  // Verify text scrubber directly as well
  const scrubbedLine = scrubSecretsFromText(
    `Authorization: Bearer ${fakeBearerToken} x-goog-api-key: ${fakeGeminiKey}`
  );
  assert.equal(scrubbedLine.includes(fakeBearerToken), false);
  assert.equal(scrubbedLine.includes(fakeGeminiKey), false);
});

// ---------------------------------------------------------------------------
// 11. Historical Media & Timestamp Preservation + Actionable Error Formatting
// ---------------------------------------------------------------------------
test('11. Preserves historical media and segment timestamps byte-for-byte & formats IPC errors cleanly', () => {
  const { match } = makeFixtureMatch('HistoricalPreserve');
  const engine = createCaptureEngine();
  const sessionId = crypto.randomUUID();
  const legacyDir = path.join(legacyRecordingsRoot, match.id, sessionId);
  const seg1 = path.join(legacyDir, 'segment_001.mp4');
  const seg2 = path.join(legacyDir, 'segment_002.mp4');
  const seg3 = path.join(legacyDir, 'segment_003.mp4');
  const b1 = writeSyntheticMp4(seg1, 'hist-1');
  const b2 = writeSyntheticMp4(seg2, 'hist-2');
  const b3 = writeSyntheticMp4(seg3, 'hist-3');

  // Exact historical timestamp pattern observed in manifest_5dadad9f.json
  const sharedHistoricalStart = '2026-03-01T12:01:32.000Z';
  const manifestPath = path.join(legacyDir, 'manifest.json');
  const historicalManifest = makeManifestFixture({
    sessionId,
    matchId: match.id,
    outputDirectory: legacyDir,
    storageLayoutVersion: 1,
    startedAt: sharedHistoricalStart,
    endedAt: '2026-03-01T12:10:03.200Z',
    segments: [
      {
        index: 1,
        fileName: 'segment_001.mp4',
        filePath: seg1,
        startedAt: sharedHistoricalStart,
        endedAt: '2026-03-01T12:04:32.000Z',
        durationSeconds: 180,
        sizeBytes: b1,
        checksum: sha256File(seg1),
        resolution: '1280x720',
        fps: 30,
        codec: 'h264',
        hasAudio: true,
        finalized: true,
        status: 'finalized',
        integrityStatus: 'verified',
      },
      {
        index: 2,
        fileName: 'segment_002.mp4',
        filePath: seg2,
        startedAt: sharedHistoricalStart,
        endedAt: '2026-03-01T12:07:32.000Z',
        durationSeconds: 180,
        sizeBytes: b2,
        checksum: sha256File(seg2),
        resolution: '1280x720',
        fps: 30,
        codec: 'h264',
        hasAudio: true,
        finalized: true,
        status: 'finalized',
        integrityStatus: 'verified',
      },
      {
        index: 3,
        fileName: 'segment_003.mp4',
        filePath: seg3,
        startedAt: sharedHistoricalStart,
        endedAt: '2026-03-01T12:10:03.200Z',
        durationSeconds: 151.2,
        sizeBytes: b3,
        checksum: sha256File(seg3),
        resolution: '1280x720',
        fps: 30,
        codec: 'h264',
        hasAudio: true,
        finalized: true,
        status: 'finalized',
        integrityStatus: 'verified',
      },
    ],
  });
  fs.writeFileSync(manifestPath, JSON.stringify(historicalManifest, null, 2));

  createOrUpsertMatchSession({
    id: sessionId,
    matchId: match.id,
    half: 'first_half',
    status: 'completed',
    integrityStatus: 'verified',
    aiEligible: true,
    resolution: '1280x720',
    fps: 30,
    storageLayoutVersion: 1,
    outputDirectory: legacyDir,
    sessionDirectory: legacyDir,
    startedAt: sharedHistoricalStart,
    endedAt: '2026-03-01T12:10:03.200Z',
    durationSeconds: 511.2,
    totalBytes: b1 + b2 + b3,
  });
  for (const [idx, segFile] of [seg1, seg2, seg3].entries()) {
    upsertRecordingSegment({
      sessionId,
      matchId: match.id,
      segmentIndex: idx + 1,
      filePath: segFile,
      durationSeconds: idx < 2 ? 180 : 151.2,
      sizeBytes: fs.statSync(segFile).size,
      status: 'finalized',
      integrityStatus: 'verified',
    });
  }

  // Record cryptographic hashes BEFORE read/resolve/export operations
  const beforeManifestHash = sha256File(manifestPath);
  const beforeSegHashes = [sha256File(seg1), sha256File(seg2), sha256File(seg3)];

  // Execute all Phase 3.0.4A read/resolve/export operations
  const folder = resolveTrustedFolderPath({ kind: 'first_half', matchId: match.id, sessionId });
  assert.equal(fs.realpathSync(folder.resolvedPath), fs.realpathSync(legacyDir));

  const sessionRes = resolveRecordingSessionStorage({ sessionId, matchId: match.id });
  assert.equal(sessionRes.existingSegmentCount, 3);

  const exportRes = engine.exportSessionDiagnosticsBundle({ sessionId, matchId: match.id });
  assert.equal(exportRes.exported, true);

  // Assert historical manifest, timestamps, and MP4s remain byte-for-byte untouched
  assert.equal(
    sha256File(manifestPath),
    beforeManifestHash,
    'Historical manifest must never be rewritten'
  );
  assert.deepEqual([sha256File(seg1), sha256File(seg2), sha256File(seg3)], beforeSegHashes);
  const reloaded = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
    segments: Array<{ startedAt: string }>;
  };
  assert.deepEqual(
    reloaded.segments.map((s) => s.startedAt),
    [sharedHistoricalStart, sharedHistoricalStart, sharedHistoricalStart]
  );

  // Verify IPC error formatting strips Electron wrapper prefix cleanly
  const cleaned = formatActionableErrorMessage(
    new Error(
      "Error invoking remote method 'capture:open-trusted-folder': Error: Requested recording folder does not exist on disk."
    ),
    'Fallback error'
  );
  assert.equal(cleaned, 'Requested recording folder does not exist on disk.');
});

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------
async function main() {
  let passed = 0;
  let failed = 0;

  console.log('\n=== FC26 AI Manager — Phase 3.0.4A Regression Tests ===\n');
  for (const tc of tests) {
    try {
      await tc.run();
      passed += 1;
      console.log(`  PASS  ${tc.name}`);
    } catch (err) {
      failed += 1;
      console.error(`  FAIL  ${tc.name}`);
      console.error(err);
    }
  }

  try {
    closeDb();
  } catch {
    // ignore
  }
  try {
    fs.rmSync(sandboxRoot, { recursive: true, force: true });
  } catch {
    // ignore
  }

  console.log(`\nPhase 3.0.4A Summary: ${passed}/${tests.length} passed, ${failed} failed.\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

void main();

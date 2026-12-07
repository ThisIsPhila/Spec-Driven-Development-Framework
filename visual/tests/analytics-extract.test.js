import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractProject } from '../server/extract.js';
import { LocalDaemon } from '../packages/local-daemon/src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');

test('extractProject extracts gitGraph, changelog, structured task details, and telemetry.derived from repo', () => {
  const snap = extractProject(repoRoot);

  // 1. gitGraph
  assert.ok(snap.gitGraph, 'gitGraph should be present');
  assert.ok(Array.isArray(snap.gitGraph.commits) && snap.gitGraph.commits.length > 0, 'should extract git commits');
  assert.ok(snap.gitGraph.commits.length <= 80, 'git log should be bounded to <= 80 commits');
  const head = snap.gitGraph.commits[0];
  assert.ok(head.sha && head.shortSha && Array.isArray(head.parents) && Array.isArray(head.refs));
  assert.ok(Array.isArray(snap.gitGraph.branches) && snap.gitGraph.branches.length > 0);
  assert.ok(Array.isArray(snap.gitGraph.worktrees));

  // 2. changelog
  assert.ok(Array.isArray(snap.changelog) && snap.changelog.length > 0, 'should parse CHANGELOG.md');
  assert.ok(snap.changelog[0].version, 'changelog entry should have version');
  assert.ok(Array.isArray(snap.changelog[0].highlights) && snap.changelog[0].highlights.length > 0);

  // 3. structured task details
  const phase008 = snap.phases.find((p) => p.id === 'phase-008-standalone-visual-platform');
  assert.ok(phase008, 'phase-008 should exist');
  const t1 = phase008.tasks.find((t) => t.id === 'T008.1');
  assert.ok(t1 && t1.details, 'T008.1 should include structured details');
  assert.ok(t1.details.objective && t1.details.objective.includes('events.jsonl'));
  assert.ok(t1.details.designRefs);
  assert.ok(t1.details.ownedPaths && t1.details.ownedPaths.includes('scripts/phase.sh'));
  assert.ok(t1.details.verification);
  assert.ok(t1.details.evidence && t1.details.evidence.includes('agent-attribution.md'));
  assert.ok(t1.details.dependsOn);

  // 4. telemetry.derived
  assert.ok(snap.telemetry?.derived, 'telemetry.derived should be computed');
  assert.equal(typeof snap.telemetry.derived.cacheHitRatePct, 'number');
  assert.ok(Array.isArray(snap.telemetry.derived.taskDurations));
});

test('extractProject handles non-git directories and computes derived cache hit rate and task durations', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sdd-analytics-nongit-'));
  try {
    const phaseDir = path.join(tmp, '.sdd', 'specs', 'active', 'phase-001-demo');
    const metricsDir = path.join(tmp, '.sdd', 'metrics');
    fs.mkdirSync(phaseDir, { recursive: true });
    fs.mkdirSync(metricsDir, { recursive: true });

    fs.writeFileSync(path.join(phaseDir, 'requirements.md'), '# Demo\n**Status:** Approved\n### REQ-1.1: Core\n');
    fs.writeFileSync(
      path.join(phaseDir, 'tasks.md'),
      [
        '# Tasks',
        '- [x] **[T1.1]** Build analytics',
        '  - **Objective:** Implement charts (`REQ-1.1`)',
        '  - **Design references:** Design § 2',
        '  - **Owned paths:** `src/viz.tsx`',
        '  - **Dependencies:** `T1.0`',
        '  - **Verification:** Unit tests pass',
        '  - **Evidence:** `.sdd/evidence/phase-001/viz.md`',
      ].join('\n'),
    );
    fs.writeFileSync(
      path.join(metricsDir, 'events.jsonl'),
      [
        JSON.stringify({ ts: '2026-12-01T10:00:00.000Z', event: 'task_doing', phase: 'phase-001-demo', task: 'T1.1', agent: 'builder', harness: 'antigravity', model: 'gemini-4', provider: 'google', rev: 'abc1234' }),
        JSON.stringify({ ts: '2026-12-01T10:05:00.000Z', event: 'task_done', phase: 'phase-001-demo', task: 'T1.1', agent: 'builder', harness: 'antigravity', model: 'gemini-4', provider: 'google', rev: 'abc1234' }),
      ].join('\n') + '\n',
    );
    fs.writeFileSync(
      path.join(metricsDir, 'report.json'),
      JSON.stringify({
        rollups: {
          totalUsd: 0.42,
          totalTokens: { input: 2000, output: 1000, cache_read: 6000, cache_write: 2000 },
          byModel: [{ model: 'gemini-4', provider: 'google', calls: 4, tokens_in: 2000, tokens_out: 1000, tokens_cache_read: 6000, tokens_cache_write: 2000, usd: 0.42, provenance: 'measured' }],
          byHarness: [{ harness: 'antigravity', calls: 4, tokens_total: 11000, usd: 0.42, provenance: 'measured' }],
        },
      }),
    );

    const snap = extractProject(tmp);
    assert.deepEqual(snap.gitGraph, { commits: [], branches: [], worktrees: [] });
    assert.deepEqual(snap.changelog, []);
    // 6000 / (2000 + 6000 + 2000) = 60.0%
    assert.equal(snap.telemetry.derived.cacheHitRatePct, 60);
    assert.equal(snap.telemetry.derived.taskDurations.length, 1);
    assert.equal(snap.telemetry.derived.taskDurations[0].task, 'T1.1');
    assert.equal(snap.telemetry.derived.taskDurations[0].durationMs, 300000);
    assert.equal(snap.telemetry.derived.taskDurations[0].usd, 0.42);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('LocalDaemon POST /api/actions/run enforces strict allowlist and executes safe actions on loopback', async () => {
  const daemon = new LocalDaemon({ port: 0, pollIntervalMs: 60000 });
  const registered = daemon.registerProject(repoRoot);
  const info = await daemon.start();
  try {
    // Reject unknown action with 400
    const badAction = await fetch(`${info.url}api/actions/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'rm -rf /', projectId: registered.id }),
    });
    assert.equal(badAction.status, 400);

    // Reject GET with 405
    const badMethod = await fetch(`${info.url}api/actions/run`, { method: 'GET' });
    assert.equal(badMethod.status, 405);

    // Reject foreign Origin with 403
    const badOrigin = await fetch(`${info.url}api/actions/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example.com' },
      body: JSON.stringify({ action: 'doctor' }),
    });
    assert.equal(badOrigin.status, 403);

    // Execute allowlisted action ("refresh-graph")
    const okRes = await fetch(`${info.url}api/actions/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'refresh-graph', projectId: registered.id }),
    });
    assert.equal(okRes.status, 200);
    const body = await okRes.json();
    assert.equal(body.action, 'refresh-graph');
    assert.equal(body.exitCode, 0);
    assert.equal(body.ok, true);
  } finally {
    await daemon.stop();
  }
});

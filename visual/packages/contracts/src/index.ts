export type Provenance = 'measured' | 'estimated';

export interface AgentAttributionEvent {
  ts: string;
  event: 'onboard' | 'phase_start' | 'task_doing' | 'task_done' | 'task_todo' | string;
  phase: string | null;
  task: string | null;
  status: string | null;
  agent: string;
  harness: string;
  model: string;
  provider: string;
  session_id: string;
  rev: string;
}

export interface ModelRollup {
  model: string;
  provider: string;
  calls: number;
  tokens_in: number;
  tokens_out: number;
  tokens_cache_read: number;
  tokens_cache_write: number;
  usd: number;
  provenance: Provenance;
}

export interface HarnessRollup {
  harness: string;
  calls: number;
  tokens_total: number;
  usd: number;
  provenance: Provenance;
}

export interface TelemetryRollups {
  totalUsd: number;
  totalTokens: {
    input: number;
    output: number;
    cache_read: number;
    cache_write: number;
  };
  byModel: ModelRollup[];
  byHarness: HarnessRollup[];
}

export interface TaskDurationPoint {
  phase: string;
  task: string;
  durationMs: number;
  model: string;
  agent: string;
  usd: number;
  tokens?: number;
}

export interface TelemetryDerived {
  cacheHitRatePct: number;
  taskDurations: TaskDurationPoint[];
}

export interface ProjectTelemetry {
  attribution: AgentAttributionEvent[];
  onboarding: AgentAttributionEvent[];
  phaseStarts: AgentAttributionEvent[];
  taskEvents: AgentAttributionEvent[];
  rollups: TelemetryRollups;
  derived?: TelemetryDerived;
  deliveryReport: Record<string, unknown> | null;
  ratesAsOf: string | null;
}

export interface TaskDetails {
  objective?: string;
  designRefs?: string;
  ownedPaths?: string;
  verification?: string;
  evidence?: string;
  dependsOn?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  status: 'todo' | 'doing' | 'done';
  reqRefs?: string[];
  rawLine?: string;
  raw?: string;
  contract?: string;
  details?: TaskDetails;
}

export interface RequirementItem {
  id: string;
  title: string;
}

export interface PhaseArtifact {
  path?: string;
  content: string;
  status?: string;
}

export interface PhaseRecord {
  id: string;
  name: string;
  category: 'active' | 'archive' | 'backlog';
  taskCounts: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    percent: number;
  };
  requirements: RequirementItem[];
  tasks: TaskItem[];
  artifacts: {
    requirements?: PhaseArtifact;
    design?: PhaseArtifact & { mermaidDiagrams?: string[] };
    tasks?: PhaseArtifact;
    evidence?: Array<{
      id: string;
      filename: string;
      title: string;
      content: string;
      taskRefs?: string[];
      reqRefs?: string[];
      parsed?: {
        result?: string;
        assessedTree?: string;
        date?: string;
        limitations?: string;
      };
    }>;
  };
  liveSource?: { worktree: string; branch: string };
  warnings?: string[];
  metrics?: {
    healthScore?: number;
    pillars?: {
      definition: number;
      governance: number;
      execution: number;
      verification: number;
    };
    traceability?: {
      totalRequirements: number;
      mappedRequirements: number;
      verifiedRequirements: number;
      orphanTaskCount: number;
      unmappedRequirements: string[];
      orphanTasks?: string[];
    };
    verificationAssurance?: {
      totalEvidenceRuns?: number;
      passCount?: number;
      failCount?: number;
      passRate?: number | null;
      freshness?: string;
      staleDetails?: string;
    };
  };
}

export interface GitCommit {
  sha: string;
  shortSha: string;
  parents: string[];
  refs: string[];
  subject: string;
  author: string;
  date: string;
}

export interface GitWorktree {
  path: string;
  branch: string;
}

export interface GitGraph {
  commits: GitCommit[];
  branches: string[];
  worktrees: GitWorktree[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  highlights: string[];
}

export interface ProjectSnapshot {
  projectId?: string;
  projectName?: string;
  projectRoot?: string;
  activePhaseId: string | null;
  contentRevision: string;
  account?: {
    name?: string;
    branch?: string;
    headCommit?: string;
    isDirty?: boolean;
    dirtyCount?: number;
  };
  framework?: {
    version?: string;
    profile?: string;
    constitution?: { content: string };
  };
  phases: PhaseRecord[];
  metrics: {
    overallHealthScore: number;
    totalRequirements: number;
    totalTasks: number;
    completedTasks: number;
    overallProgressPct: number;
    traceabilityCoveragePct: number;
    verificationAssurancePct: number;
    activeSprintsCount: number;
    orphanTaskCount: number;
    unmappedReqCount: number;
  };
  telemetry?: ProjectTelemetry;
  gitGraph?: GitGraph;
  changelog?: ChangelogEntry[];
  hooks?: {
    installed?: boolean;
    executable?: boolean;
    gates?: string[];
    configured?: Array<{ name: string; exists: boolean }>;
    runs?: Array<Record<string, unknown>>;
    telemetry?: {
      activeHooksCount?: number;
      totalGatesRun?: number;
      lastRunTimestamp?: string;
      passRate?: string | null;
      gatesList?: Array<{ name: string; command?: string; status?: string }>;
      records?: Array<Record<string, unknown>>;
    };
  };
  skills?: Array<{ id: string; name: string; description: string; content?: string }>;
  rules?: Array<{ name: string; content: string }>;
  memories?: Record<string, { content?: string }>;
  diagnostics?: Array<{ type: string; message: string }>;
}

export interface ProjectSummary {
  id: string;
  name: string;
  source: 'local' | 'cloud' | 'browser' | 'demo';
  activePhaseId: string | null;
  overallProgressPct: number;
  frameworkVersion?: string;
  lastSyncedAt?: string;
  contentRevision?: string;
}

export interface CloudSyncPayload {
  slug: string;
  name: string;
  frameworkVersion: string;
  activePhaseId: string | null;
  revision: string;
  snapshot: ProjectSnapshot;
}

import type { ProjectSnapshot, ProjectSummary } from '@sdd/contracts';

export const DEMO_PROJECT_ID = 'speczero-demo';

export const DEMO_PROJECT_SUMMARY: ProjectSummary = {
  id: DEMO_PROJECT_ID,
  name: 'SpecZero (Live Demo)',
  source: 'demo',
  activePhaseId: 'phase-009-landing-and-cloud-workspace',
  overallProgressPct: 89,
  frameworkVersion: '2.4.0',
  contentRevision: 's0-demo-v240-a4f9c21',
};

export const DEMO_PROJECT_SNAPSHOT: ProjectSnapshot = {
  projectId: DEMO_PROJECT_ID,
  projectName: 'SpecZero (Live Demo)',
  activePhaseId: 'phase-009-landing-and-cloud-workspace',
  contentRevision: 's0-demo-v240-a4f9c21',
  account: {
    name: 'SpecZero Watchpoint',
    branch: 'feat/phase-009-landing-and-cloud-workspace',
    headCommit: 'a4f9c21',
    isDirty: false,
    dirtyCount: 0,
  },
  framework: {
    version: '2.4.0',
    profile: 'fullstack',
    constitution: {
      content: `# Constitutional Framework — SpecZero (S0)

**Status:** Active  
**Profile:** Fullstack Governance & Visual Platform

## Articles

### Article I — Specs Before Code
Every phase progresses sequentially through approved \`requirements.md\`, \`design.md\`, and \`tasks.md\` before implementation begins.

### Article II — Traceability & Fail-Closed Evidence
Every task maps to canonical \`REQ-*\` identifiers and records positive + negative verification evidence under \`.sdd/evidence/\` before phase completion.

### Article III — Transparent Multi-Agent Telemetry
Every onboarding, phase start, and task transition logs agent, harness, model, and git commit attribution in \`.sdd/metrics/events.jsonl\`.`,
    },
  },
  phases: [
    {
      id: 'phase-009-landing-and-cloud-workspace',
      name: 'Phase 009 — Landing & Cloud Workspace',
      category: 'active',
      taskCounts: {
        total: 4,
        completed: 2,
        inProgress: 1,
        todo: 1,
        percent: 50,
      },
      requirements: [
        { id: 'REQ-9.1', title: 'Editorial Product Landing Page & Self-Demo' },
        { id: 'REQ-9.2', title: 'Browser-Native .sdd/ Folder Import' },
        { id: 'REQ-9.3', title: 'GitHub Repository .sdd/ Importer' },
        { id: 'REQ-9.4', title: 'Cloud Sync & Persistent Workspace Switcher' },
      ],
      tasks: [
        {
          id: 'T009.1',
          title: 'Build editorial LandingView and SpecZero self-demo snapshot',
          status: 'done',
          reqRefs: ['REQ-9.1'],
          rawLine: [
            '- [x] **[T009.1]** Build editorial LandingView and SpecZero self-demo snapshot (`REQ-9.1`)',
            '  - **Objective:** Replace CLI-only empty state with an interactive product landing view and zero-CLI demo workspace.',
            '  - **Design Refs:** Design § REQ-9.1 (Editorial Hero & Watchpoint Tokens)',
            '  - **Owned Paths:** `visual/packages/web-app/src/views/LandingView.tsx`, `visual/packages/web-app/src/data/demoSnapshot.ts`',
            '  - **Verification:** Positive: one-click demo launch opens full workspace; Negative: zero horizontal overflow across 375px-1440px.',
            '  - **Evidence:** `.sdd/evidence/phase-009/verification.md`',
          ].join('\n'),
        },
        {
          id: 'T009.2',
          title: 'Implement browser-native .sdd/ folder parser (webkitdirectory)',
          status: 'done',
          reqRefs: ['REQ-9.2'],
          rawLine: [
            '- [x] **[T009.2]** Implement browser-native .sdd/ folder parser (`REQ-9.2`)',
            '  - **Objective:** Parse specs, constitution, metrics, and evidence directly in browser memory with IndexedDB persistence.',
            '  - **Design Refs:** Design § REQ-9.2 (Client SDD Extractor)',
            '  - **Owned Paths:** `visual/packages/web-app/src/services/sddParser.ts`, `visual/packages/web-app/src/components/ConnectProjectModal.tsx`',
            '  - **Verification:** Positive: real .sdd/ folder loads all phases; Negative: missing .sdd/ directory returns structured validation error.',
            '  - **Evidence:** `.sdd/evidence/phase-009/verification.md`',
          ].join('\n'),
        },
        {
          id: 'T009.3',
          title: 'Wire GitHub repository .sdd/ importer with serverless + REST fallback',
          status: 'doing',
          reqRefs: ['REQ-9.3'],
          rawLine: [
            '- [/] **[T009.3]** Wire GitHub repository .sdd/ importer (`REQ-9.3`)',
            '  - **Objective:** Fetch .sdd/ trees from public or PAT-authenticated GitHub repositories without persisting credentials.',
            '  - **Design Refs:** Design § REQ-9.3 (GitHub Tree Importer)',
            '  - **Owned Paths:** `visual/packages/cloud-api/api/cloud/import-github.js`, `visual/packages/web-app/src/services/githubImport.ts`',
            '  - **Verification:** Positive: valid owner/repo imports snapshot; Negative: invalid slug or missing .sdd/ returns 400/404.',
          ].join('\n'),
        },
        {
          id: 'T009.4',
          title: 'Add Playwright end-to-end suite for landing, demo, and browser import',
          status: 'todo',
          reqRefs: ['REQ-9.1', 'REQ-9.2', 'REQ-9.4'],
          rawLine: [
            '- [ ] **[T009.4]** Add Playwright end-to-end suite for landing, demo, and browser import (`REQ-9.1`, `REQ-9.2`, `REQ-9.4`)',
            '  - **Objective:** Verify zero-CLI landing, theme contrast, demo launch, and folder import persistence across reloads.',
            '  - **Owned Paths:** `visual/tests/browser/landing-and-import.spec.js`',
            '  - **Verification:** `npm --prefix visual test` + Playwright browser suite passes with zero console errors.',
          ].join('\n'),
        },
      ],
      artifacts: {
        requirements: {
          status: 'APPROVED',
          content: `# Phase 009 — Landing & Cloud Workspace (Requirements)

**Status:** APPROVED  
**Approved:** 2026-11-22

### REQ-9.1: Editorial Product Landing Page & Self-Demo
1. WHEN no local daemon is connected and the user is signed out THEN the application renders \`LandingView\` with a **Try Interactive Demo** CTA.
2. WHEN the user launches the demo THEN SpecZero loads a curated self-snapshot without requiring CLI commands.

### REQ-9.2: Browser-Native .sdd/ Folder Import
1. WHEN a user selects a local repository folder THEN the browser parses \`.sdd/\` files client-side and persists the snapshot locally.

### REQ-9.3: GitHub Repository .sdd/ Importer
1. WHEN a user enters \`owner/repo\` THEN the importer extracts \`.sdd/\` specs and telemetry without storing personal access tokens.

### REQ-9.4: Cloud Sync & Persistent Workspace Switcher
1. WHEN multiple projects are connected (local, browser, cloud, demo) THEN users can switch cleanly from the Masthead control panel.`,
        },
        design: {
          status: 'APPROVED',
          content: `# Phase 009 — Design

**Status:** APPROVED  
**Approved:** 2026-11-22

## Architecture

\`\`\`mermaid
flowchart LR
  Landing[LandingView] -->|Try Demo| Demo[SpecZero Live Demo]
  Landing -->|Connect| Modal[ConnectProjectModal]
  Modal -->|webkitdirectory| Parser[Client sddParser.ts]
  Modal -->|owner/repo| GitHub[GitHub Tree Importer]
  Parser --> Store[(IndexedDB / Cloud Sync)]
  GitHub --> Store
\`\`\`

## Key Decisions
- Keep the Masthead as a calm floating sticky bar across all 4 themes.
- Never persist GitHub PATs in \`localStorage\`, \`IndexedDB\`, or Supabase.`,
        },
        tasks: {
          status: 'APPROVED',
          content: `# Phase 009 — Tasks

- [x] **[T009.1]** Build editorial LandingView and SpecZero self-demo snapshot (\`REQ-9.1\`)
- [x] **[T009.2]** Implement browser-native .sdd/ folder parser (\`REQ-9.2\`)
- [/] **[T009.3]** Wire GitHub repository .sdd/ importer (\`REQ-9.3\`)
- [ ] **[T009.4]** Add Playwright end-to-end suite for landing, demo, and browser import (\`REQ-9.1\`, \`REQ-9.2\`, \`REQ-9.4\`)`,
        },
        evidence: [
          {
            id: 'landing-verification.md',
            filename: 'landing-verification.md',
            title: 'Landing & Browser Parser Verification',
            taskRefs: ['T009.1', 'T009.2'],
            reqRefs: ['REQ-9.1', 'REQ-9.2'],
            content: `# Verification Evidence — T009.1 & T009.2

**Result:** PASS  
**Commit:** \`a4f9c21\`

- Verified \`LandingView\` renders with zero horizontal overflow at \`375px\`, \`768px\`, \`1024px\`, and \`1440px\`.
- Verified \`sddParser.ts\` extracts phases, requirements, tasks, and telemetry from browser-selected \`.sdd/\` folders.`,
          },
        ],
      },
      metrics: {
        healthScore: 91,
        traceability: {
          totalRequirements: 4,
          mappedRequirements: 4,
          verifiedRequirements: 2,
          orphanTaskCount: 0,
          unmappedRequirements: [],
        },
      },
    },
    {
      id: 'phase-008-standalone-visual-platform',
      name: 'Phase 008 — Standalone Platform & Telemetry',
      category: 'active',
      taskCounts: {
        total: 4,
        completed: 4,
        inProgress: 0,
        todo: 0,
        percent: 100,
      },
      requirements: [
        { id: 'REQ-8.1', title: 'Local Daemon & SSE Live Watchpoint' },
        { id: 'REQ-8.2', title: 'Multi-Agent Attribution & Cost Rollups' },
        { id: 'REQ-8.3', title: 'WCAG 2.2 AA Editorial Theme System' },
      ],
      tasks: [
        {
          id: 'T008.1',
          title: 'Build local-daemon HTTP + SSE server for live .sdd/ snapshots',
          status: 'done',
          reqRefs: ['REQ-8.1'],
          rawLine: [
            '- [x] **[T008.1]** Build local-daemon HTTP + SSE server (`REQ-8.1`)',
            '  - **Objective:** Stream live .sdd/ changes over Server-Sent Events to `@sdd/web-app`.',
            '  - **Owned Paths:** `visual/packages/local-daemon/src/index.js`',
            '  - **Verification:** Integration tests confirm SSE pushes updated revision on file write.',
          ].join('\n'),
        },
        {
          id: 'T008.2',
          title: 'Implement multi-harness token & USD cost rollup engine',
          status: 'done',
          reqRefs: ['REQ-8.2'],
          rawLine: [
            '- [x] **[T008.2]** Implement multi-harness token & USD cost rollup engine (`REQ-8.2`)',
            '  - **Objective:** Aggregate measured and estimated spend across Claude Code, Codex, Antigravity, and Kiro.',
            '  - **Owned Paths:** `scripts/metrics.cjs`, `visual/server/extract.js`',
            '  - **Verification:** Unit tests verify per-model and per-harness totals match JSONL events.',
          ].join('\n'),
        },
        {
          id: 'T008.3',
          title: 'Create 4-theme editorial token system (Lavender, Night, Newsprint, Swiss)',
          status: 'done',
          reqRefs: ['REQ-8.3'],
          rawLine: [
            '- [x] **[T008.3]** Create 4-theme editorial token system (`REQ-8.3`)',
            '  - **Objective:** Define CSS custom properties with WCAG 2.2 AA contrast across light and dark editions.',
            '  - **Owned Paths:** `visual/packages/web-app/src/index.css`, `visual/packages/web-app/src/theme/ThemeProvider.tsx`',
            '  - **Verification:** Verified theme switching persists and updates charts/surfaces.',
          ].join('\n'),
        },
        {
          id: 'T008.4',
          title: 'Add Overview, Phase Explorer, Telemetry, and Governance views',
          status: 'done',
          reqRefs: ['REQ-8.1', 'REQ-8.2'],
          rawLine: [
            '- [x] **[T008.4]** Add core workspace views (`REQ-8.1`, `REQ-8.2`)',
            '  - **Objective:** Deliver full-stack React watchpoint views backed by `@sdd/contracts`.',
            '  - **Owned Paths:** `visual/packages/web-app/src/views/`',
            '  - **Verification:** Typecheck and Vite production build pass cleanly.',
          ].join('\n'),
        },
      ],
      artifacts: {
        requirements: {
          status: 'APPROVED',
          content: `# Phase 008 — Standalone Visual Platform (Requirements)\n\n### REQ-8.1: Local Daemon & SSE Live Watchpoint\nStream \`.sdd/\` snapshots over loopback HTTP + SSE.\n\n### REQ-8.2: Multi-Agent Attribution & Cost Rollups\nAttribute every phase and task event to agent, harness, model, and USD cost.\n\n### REQ-8.3: WCAG 2.2 AA Editorial Theme System\nSupport Lavender Press, Night Edition, Newsprint, and Swiss Poster themes.`,
        },
        design: {
          status: 'APPROVED',
          content: `# Phase 008 — Design\n\nMonorepo packages: \`@sdd/contracts\`, \`@sdd/local-daemon\`, \`@sdd/web-app\`, and \`@sdd/cloud-api\`.`,
        },
        tasks: {
          status: 'APPROVED',
          content: `# Phase 008 — Tasks\n\n- [x] **[T008.1]** Build local-daemon HTTP + SSE server\n- [x] **[T008.2]** Implement multi-harness token & USD cost rollup engine\n- [x] **[T008.3]** Create 4-theme editorial token system\n- [x] **[T008.4]** Add Overview, Phase Explorer, Telemetry, and Governance views`,
        },
      },
      metrics: {
        healthScore: 96,
        traceability: {
          totalRequirements: 3,
          mappedRequirements: 3,
          verifiedRequirements: 3,
          orphanTaskCount: 0,
          unmappedRequirements: [],
        },
      },
    },
    {
      id: 'phase-007-kiro-native-integration',
      name: 'Phase 007 — Kiro Native Integration',
      category: 'active',
      taskCounts: {
        total: 3,
        completed: 3,
        inProgress: 0,
        todo: 0,
        percent: 100,
      },
      requirements: [
        { id: 'REQ-7.1', title: 'Kiro Steering & Spec Adapter' },
        { id: 'REQ-7.2', title: 'Kiro Hook & Telemetry Bridge' },
        { id: 'REQ-7.3', title: 'Cross-Harness Parity Checks' },
      ],
      tasks: [
        {
          id: 'T007.1',
          title: 'Generate .kiro/steering/ rules from canonical .sdd/ constitution',
          status: 'done',
          reqRefs: ['REQ-7.1'],
        },
        {
          id: 'T007.2',
          title: 'Emit Kiro session attribution events into .sdd/metrics/events.jsonl',
          status: 'done',
          reqRefs: ['REQ-7.2'],
        },
        {
          id: 'T007.3',
          title: 'Validate Kiro harness parity in doctor.sh gate checks',
          status: 'done',
          reqRefs: ['REQ-7.3'],
        },
      ],
      artifacts: {
        requirements: {
          status: 'APPROVED',
          content: `# Phase 007 — Kiro Native Integration\n\n### REQ-7.1: Kiro Steering & Spec Adapter\nKeep \`.kiro/\` steering synchronized with \`.sdd/\`.\n\n### REQ-7.2: Kiro Hook & Telemetry Bridge\nLog Kiro agent executions into canonical metrics.\n\n### REQ-7.3: Cross-Harness Parity Checks\nVerify Antigravity, Claude Code, Codex, and Kiro share identical spec gates.`,
        },
        design: {
          status: 'APPROVED',
          content: `# Phase 007 — Design\n\nAdapter script bridges \`.kiro/steering/\` and \`.sdd/constitution.md\`.`,
        },
        tasks: {
          status: 'APPROVED',
          content: `# Phase 007 — Tasks\n\n- [x] **[T007.1]** Generate .kiro/steering/ rules\n- [x] **[T007.2]** Emit Kiro session attribution events\n- [x] **[T007.3]** Validate Kiro harness parity in doctor.sh`,
        },
      },
      metrics: {
        healthScore: 95,
        traceability: {
          totalRequirements: 3,
          mappedRequirements: 3,
          verifiedRequirements: 3,
          orphanTaskCount: 0,
          unmappedRequirements: [],
        },
      },
    },
    {
      id: 'phase-005-visual-framework-workspace',
      name: 'Phase 005 — Visual Framework Workspace',
      category: 'active',
      taskCounts: {
        total: 3,
        completed: 3,
        inProgress: 0,
        todo: 0,
        percent: 100,
      },
      requirements: [
        { id: 'REQ-5.1', title: 'Canonical .sdd/ Snapshot Extractor' },
        { id: 'REQ-5.2', title: 'Requirement-to-Task Traceability Matrix' },
        { id: 'REQ-5.3', title: 'Mermaid & Markdown Spec Renderer' },
      ],
      tasks: [
        {
          id: 'T005.1',
          title: 'Implement extract.js parser for requirements, design, tasks, and evidence',
          status: 'done',
          reqRefs: ['REQ-5.1'],
        },
        {
          id: 'T005.2',
          title: 'Compute phase health score, orphan tasks, and unmapped requirements',
          status: 'done',
          reqRefs: ['REQ-5.2'],
        },
        {
          id: 'T005.3',
          title: 'Render Mermaid diagrams and GFM markdown specs in PhaseExplorerView',
          status: 'done',
          reqRefs: ['REQ-5.3'],
        },
      ],
      artifacts: {
        requirements: {
          status: 'APPROVED',
          content: `# Phase 005 — Visual Framework Workspace\n\n### REQ-5.1: Canonical .sdd/ Snapshot Extractor\nExtract structured JSON snapshots from \`.sdd/\`.\n\n### REQ-5.2: Requirement-to-Task Traceability Matrix\nCompute coverage, orphan tasks, and verification assurance.\n\n### REQ-5.3: Mermaid & Markdown Spec Renderer\nRender architecture diagrams inline.`,
        },
        design: {
          status: 'APPROVED',
          content: `# Phase 005 — Design\n\nExtractor normalizes active, archive, and backlog phases into a single \`ProjectSnapshot\`.`,
        },
        tasks: {
          status: 'APPROVED',
          content: `# Phase 005 — Tasks\n\n- [x] **[T005.1]** Implement extract.js parser\n- [x] **[T005.2]** Compute phase health score and traceability\n- [x] **[T005.3]** Render Mermaid diagrams and GFM markdown`,
        },
      },
      metrics: {
        healthScore: 94,
        traceability: {
          totalRequirements: 3,
          mappedRequirements: 3,
          verifiedRequirements: 3,
          orphanTaskCount: 0,
          unmappedRequirements: [],
        },
      },
    },
    {
      id: 'phase-004-intent-evidence-learning-loop',
      name: 'Phase 004 — Intent, Evidence & Learning Loop',
      category: 'archive',
      taskCounts: {
        total: 3,
        completed: 3,
        inProgress: 0,
        todo: 0,
        percent: 100,
      },
      requirements: [
        { id: 'REQ-4.1', title: 'Fail-Closed Evidence Gate Enforcement' },
        { id: 'REQ-4.2', title: 'Session Learning & Memory Capture' },
      ],
      tasks: [
        {
          id: 'T004.1',
          title: 'Enforce positive and negative verification evidence before phase archive',
          status: 'done',
          reqRefs: ['REQ-4.1'],
        },
        {
          id: 'T004.2',
          title: 'Persist active-context and session learnings under .sdd/memory/',
          status: 'done',
          reqRefs: ['REQ-4.2'],
        },
        {
          id: 'T004.3',
          title: 'Add phase.sh doctor gate checks for evidence completeness',
          status: 'done',
          reqRefs: ['REQ-4.1', 'REQ-4.2'],
        },
      ],
      artifacts: {
        requirements: {
          status: 'APPROVED',
          content: `# Phase 004 — Intent, Evidence & Learning Loop\n\n### REQ-4.1: Fail-Closed Evidence Gate Enforcement\nRequire evidence files before phase completion.\n\n### REQ-4.2: Session Learning & Memory Capture\nPersist durable lessons in \`.sdd/memory/\`.`,
        },
        design: {
          status: 'APPROVED',
          content: `# Phase 004 — Design\n\nEvery completed phase records verification evidence and updates \`active-context.md\`.`,
        },
        tasks: {
          status: 'APPROVED',
          content: `# Phase 004 — Tasks\n\n- [x] **[T004.1]** Enforce positive and negative verification evidence\n- [x] **[T004.2]** Persist active-context and session learnings\n- [x] **[T004.3]** Add doctor gate checks`,
        },
      },
      metrics: {
        healthScore: 97,
        traceability: {
          totalRequirements: 2,
          mappedRequirements: 2,
          verifiedRequirements: 2,
          orphanTaskCount: 0,
          unmappedRequirements: [],
        },
      },
    },
    {
      id: 'phase-001-template-profiles',
      name: 'Phase 001 — Template Profiles & Stack Customization',
      category: 'archive',
      taskCounts: {
        total: 2,
        completed: 2,
        inProgress: 0,
        todo: 0,
        percent: 100,
      },
      requirements: [
        { id: 'REQ-1.1', title: 'Configurable Stack Profiles (API, Web, Fullstack)' },
        { id: 'REQ-1.2', title: 'Deterministic Project Scaffolding & Init' },
      ],
      tasks: [
        {
          id: 'T001.1',
          title: 'Define stack profile presets and constitutional templates',
          status: 'done',
          reqRefs: ['REQ-1.1'],
        },
        {
          id: 'T001.2',
          title: 'Bootstrap .sdd/ directory structure with idempotent init script',
          status: 'done',
          reqRefs: ['REQ-1.2'],
        },
      ],
      artifacts: {
        requirements: {
          status: 'APPROVED',
          content: `# Phase 001 — Template Profiles\n\n### REQ-1.1: Configurable Stack Profiles\nSupport API, Web, and Fullstack presets.\n\n### REQ-1.2: Deterministic Project Scaffolding\nBootstrap \`.sdd/\` idempotently.`,
        },
        design: {
          status: 'APPROVED',
          content: `# Phase 001 — Design\n\nTemplates live under \`.sdd/templates/\` and initialize cleanly without overwriting existing specs.`,
        },
        tasks: {
          status: 'APPROVED',
          content: `# Phase 001 — Tasks\n\n- [x] **[T001.1]** Define stack profile presets\n- [x] **[T001.2]** Bootstrap .sdd/ directory structure`,
        },
      },
      metrics: {
        healthScore: 98,
        traceability: {
          totalRequirements: 2,
          mappedRequirements: 2,
          verifiedRequirements: 2,
          orphanTaskCount: 0,
          unmappedRequirements: [],
        },
      },
    },
  ],
  metrics: {
    overallHealthScore: 95,
    totalRequirements: 17,
    totalTasks: 19,
    completedTasks: 17,
    overallProgressPct: 89,
    traceabilityCoveragePct: 100,
    verificationAssurancePct: 88,
    activeSprintsCount: 4,
    orphanTaskCount: 0,
    unmappedReqCount: 0,
  },
  telemetry: {
    ratesAsOf: '2026-11-24',
    attribution: [
      {
        ts: '2026-11-21T09:00:00Z',
        event: 'onboard',
        phase: null,
        task: null,
        status: null,
        agent: 'sdd-architect',
        harness: 'antigravity',
        model: 'gemini-3-pro',
        provider: 'google',
        session_id: 'sess-s0-01',
        rev: '3b12e08',
      },
      {
        ts: '2026-11-22T10:00:00Z',
        event: 'phase_start',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: null,
        status: null,
        agent: 'lead-engineer',
        harness: 'claude',
        model: 'claude-sonnet-5.5',
        provider: 'anthropic',
        session_id: 'sess-s0-02',
        rev: '5d44a12',
      },
      {
        ts: '2026-11-22T10:15:00Z',
        event: 'task_doing',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.1',
        status: 'doing',
        agent: 'ux-engineer',
        harness: 'antigravity',
        model: 'gemini-3-pro',
        provider: 'google',
        session_id: 'sess-s0-03',
        rev: '5d44a12',
      },
      {
        ts: '2026-11-22T11:02:00Z',
        event: 'task_done',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.1',
        status: 'done',
        agent: 'ux-engineer',
        harness: 'antigravity',
        model: 'gemini-3-pro',
        provider: 'google',
        session_id: 'sess-s0-03',
        rev: '81c0f19',
      },
      {
        ts: '2026-11-22T12:10:00Z',
        event: 'task_doing',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.2',
        status: 'doing',
        agent: 'parser-worker',
        harness: 'codex',
        model: 'gpt-5.3-codex',
        provider: 'openai',
        session_id: 'sess-s0-04',
        rev: '81c0f19',
      },
      {
        ts: '2026-11-22T13:04:00Z',
        event: 'task_done',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.2',
        status: 'done',
        agent: 'parser-worker',
        harness: 'codex',
        model: 'gpt-5.3-codex',
        provider: 'openai',
        session_id: 'sess-s0-04',
        rev: '92e7b40',
      },
      {
        ts: '2026-11-22T14:20:00Z',
        event: 'task_doing',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.3',
        status: 'doing',
        agent: 'cloud-worker',
        harness: 'claude',
        model: 'claude-sonnet-5.5',
        provider: 'anthropic',
        session_id: 'sess-s0-05',
        rev: 'a4f9c21',
      },
      {
        ts: '2026-11-20T16:40:00Z',
        event: 'task_done',
        phase: 'phase-007-kiro-native-integration',
        task: 'T007.2',
        status: 'done',
        agent: 'kiro-integrator',
        harness: 'kiro',
        model: 'claude-sonnet-4-5',
        provider: 'anthropic',
        session_id: 'sess-s0-06',
        rev: '2c91d04',
      },
    ],
    onboarding: [
      {
        ts: '2026-11-21T09:00:00Z',
        event: 'onboard',
        phase: null,
        task: null,
        status: null,
        agent: 'sdd-architect',
        harness: 'antigravity',
        model: 'gemini-3-pro',
        provider: 'google',
        session_id: 'sess-s0-01',
        rev: '3b12e08',
      },
    ],
    phaseStarts: [
      {
        ts: '2026-11-22T10:00:00Z',
        event: 'phase_start',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: null,
        status: null,
        agent: 'lead-engineer',
        harness: 'claude',
        model: 'claude-sonnet-5.5',
        provider: 'anthropic',
        session_id: 'sess-s0-02',
        rev: '5d44a12',
      },
    ],
    taskEvents: [
      {
        ts: '2026-11-22T10:15:00Z',
        event: 'task_doing',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.1',
        status: 'doing',
        agent: 'ux-engineer',
        harness: 'antigravity',
        model: 'gemini-3-pro',
        provider: 'google',
        session_id: 'sess-s0-03',
        rev: '5d44a12',
      },
      {
        ts: '2026-11-22T11:02:00Z',
        event: 'task_done',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.1',
        status: 'done',
        agent: 'ux-engineer',
        harness: 'antigravity',
        model: 'gemini-3-pro',
        provider: 'google',
        session_id: 'sess-s0-03',
        rev: '81c0f19',
      },
      {
        ts: '2026-11-22T12:10:00Z',
        event: 'task_doing',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.2',
        status: 'doing',
        agent: 'parser-worker',
        harness: 'codex',
        model: 'gpt-5.3-codex',
        provider: 'openai',
        session_id: 'sess-s0-04',
        rev: '81c0f19',
      },
      {
        ts: '2026-11-22T13:04:00Z',
        event: 'task_done',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.2',
        status: 'done',
        agent: 'parser-worker',
        harness: 'codex',
        model: 'gpt-5.3-codex',
        provider: 'openai',
        session_id: 'sess-s0-04',
        rev: '92e7b40',
      },
      {
        ts: '2026-11-22T14:20:00Z',
        event: 'task_doing',
        phase: 'phase-009-landing-and-cloud-workspace',
        task: 'T009.3',
        status: 'doing',
        agent: 'cloud-worker',
        harness: 'claude',
        model: 'claude-sonnet-5.5',
        provider: 'anthropic',
        session_id: 'sess-s0-05',
        rev: 'a4f9c21',
      },
      {
        ts: '2026-11-20T16:40:00Z',
        event: 'task_done',
        phase: 'phase-007-kiro-native-integration',
        task: 'T007.2',
        status: 'done',
        agent: 'kiro-integrator',
        harness: 'kiro',
        model: 'claude-sonnet-4-5',
        provider: 'anthropic',
        session_id: 'sess-s0-06',
        rev: '2c91d04',
      },
    ],
    rollups: {
      totalUsd: 2.318,
      totalTokens: {
        input: 412600,
        output: 63800,
        cache_read: 842000,
        cache_write: 36500,
      },
      byModel: [
        {
          model: 'claude-sonnet-5.5',
          provider: 'anthropic',
          calls: 22,
          tokens_in: 148000,
          tokens_out: 23400,
          tokens_cache_read: 420000,
          tokens_cache_write: 19500,
          usd: 1.084,
          provenance: 'measured',
        },
        {
          model: 'gpt-5.3-codex',
          provider: 'openai',
          calls: 14,
          tokens_in: 112400,
          tokens_out: 16800,
          tokens_cache_read: 184000,
          tokens_cache_write: 0,
          usd: 0.612,
          provenance: 'measured',
        },
        {
          model: 'gemini-3-pro',
          provider: 'google',
          calls: 13,
          tokens_in: 98200,
          tokens_out: 15200,
          tokens_cache_read: 156000,
          tokens_cache_write: 11000,
          usd: 0.378,
          provenance: 'estimated',
        },
        {
          model: 'claude-sonnet-4-5',
          provider: 'anthropic',
          calls: 7,
          tokens_in: 54000,
          tokens_out: 8400,
          tokens_cache_read: 82000,
          tokens_cache_write: 6000,
          usd: 0.244,
          provenance: 'measured',
        },
      ],
      byHarness: [
        {
          harness: 'claude',
          calls: 22,
          tokens_total: 610900,
          usd: 1.084,
          provenance: 'measured',
        },
        {
          harness: 'codex',
          calls: 14,
          tokens_total: 313200,
          usd: 0.612,
          provenance: 'measured',
        },
        {
          harness: 'antigravity',
          calls: 13,
          tokens_total: 280400,
          usd: 0.378,
          provenance: 'estimated',
        },
        {
          harness: 'kiro',
          calls: 7,
          tokens_total: 150400,
          usd: 0.244,
          provenance: 'measured',
        },
      ],
    },
    deliveryReport: null,
    derived: {
      cacheHitRatePct: 68.4,
      taskDurations: [
        { phase: 'phase-009-landing-and-cloud-workspace', task: 'T009.1', durationMs: 420000, model: 'claude-sonnet-5.5', agent: 'claude-code', usd: 0.312 },
        { phase: 'phase-009-landing-and-cloud-workspace', task: 'T009.2', durationMs: 540000, model: 'gemini-4-hydrogen-high', agent: 'antigravity', usd: 0.145 },
        { phase: 'phase-008-standalone-visual-platform', task: 'T008.1', durationMs: 310000, model: 'gemini-4-neon-medium', agent: 'antigravity', usd: 0.233 },
        { phase: 'phase-008-standalone-visual-platform', task: 'T008.3', durationMs: 480000, model: 'gpt-5-codex', agent: 'codex-cli', usd: 0.289 },
        { phase: 'phase-007-kiro-native-integration', task: 'T007.2', durationMs: 390000, model: 'claude-sonnet-5.5', agent: 'kiro', usd: 0.244 },
      ],
    },
  },
  gitGraph: {
    branches: ['main', 'feat/phase-009-landing-and-cloud-workspace', 'feat/phase-008-standalone-visual-platform', 'feat/speczero-analytics-suite'],
    worktrees: [{ path: 'speczero', branch: 'main' }],
    commits: [
      { sha: '92a7cdf81b20e319', shortSha: '92a7cdf', parents: ['737fc29', '83bf3a1'], refs: ['HEAD -> main', 'origin/main'], subject: 'Merge PR #8: SpecZero (S0) crisp header & analytical cards', author: 'Phila Mavikane', date: '2026-12-07T09:33:00Z' },
      { sha: '83bf3a144a01d2c8', shortSha: '83bf3a1', parents: ['737fc29'], refs: ['feat/speczero-watchpoint-ui'], subject: 'feat(visual): rebrand to SpecZero (S0) & add analytical cards', author: 'Phila Mavikane', date: '2026-12-07T09:31:00Z' },
      { sha: '737fc29d04a1b9c1', shortSha: '737fc29', parents: ['1e11719', '1fc737a'], refs: ['tag: v2.4.0'], subject: 'Merge PR #7: Cloud Go-Live, Supabase RLS & Auth MVP', author: 'Phila Mavikane', date: '2026-12-06T15:50:00Z' },
      { sha: '1fc737a99b21e4d0', shortSha: '1fc737a', parents: ['3bec5e7'], refs: ['codex/cloud-workspace-go-live'], subject: 'fix(cloud): align migration history with Supabase production', author: 'Phila Mavikane', date: '2026-11-24T02:30:00Z' },
      { sha: '3bec5e722c95e138', shortSha: '3bec5e7', parents: ['1e11719'], refs: [], subject: 'feat(visual): complete Cloud Auth + Default Demo MVP', author: 'Phila Mavikane', date: '2026-11-24T02:28:00Z' },
      { sha: '1e11719d69550744', shortSha: '1e11719', parents: ['bc975ac', 'bf2318a'], refs: [], subject: 'Merge PR #6: Phase 009 landing page & zero-CLI import', author: 'Phila Mavikane', date: '2026-11-22T14:24:00Z' },
      { sha: 'bf2318a77e12c09f', shortSha: 'bf2318a', parents: ['bc975ac'], refs: ['feat/phase-009-landing-and-cloud-workspace'], subject: 'feat(phase-009): editorial landing, folder & GitHub import', author: 'Phila Mavikane', date: '2026-11-22T13:31:00Z' },
      { sha: 'bc975ac012f3d8e4', shortSha: 'bc975ac', parents: ['723249e', '1544950'], refs: [], subject: 'Merge PR #5: Phase 008 standalone React/TS platform', author: 'Phila Mavikane', date: '2026-11-22T13:18:00Z' },
    ],
  },
  changelog: [
    {
      version: '2.4.0',
      date: '2026-11-22',
      highlights: [
        'Standalone TypeScript + React SpecZero (S0) platform with 4 WCAG 2.2 AA themes',
        'Multi-harness token & USD API cost telemetry (Claude, Codex, Gemini, Kiro, OpenCode)',
        'Supabase Auth + RLS cloud sync and zero-CLI browser/GitHub project import',
      ],
    },
    {
      version: '2.3.0',
      date: '2026-11-07',
      highlights: [
        'Opt-in +kiro native adapter with PreTaskExec/PostTaskExec/Stop hooks',
        'Delivery metrics pipeline & worktree-aware active phase extraction',
      ],
    },
    {
      version: '2.0.0',
      date: '2026-10-12',
      highlights: [
        'Canonical governance, evidence topology, and first visual framework workspace',
      ],
    },
  ],
  hooks: {
    configured: [
      { name: 'pre-commit', exists: true },
      { name: 'pre-push', exists: true },
    ],
    runs: [
      { gate: 'doctor', result: 'PASS', ts: '2026-11-22T14:25:00Z' },
    ],
  },
  skills: [
    {
      id: 'spec-authoring',
      name: 'spec-authoring',
      description: 'Author requirements, design, and traceable task specs conforming to SDD rules.',
      content: `# Skill: Spec Authoring\n\nEnsures every phase progresses sequentially: \`requirements.md\` → \`design.md\` → \`tasks.md\`.`,
    },
    {
      id: 'evidence-verification',
      name: 'evidence-verification',
      description: 'Capture positive and negative verification evidence under .sdd/evidence/ before phase archive.',
      content: `# Skill: Evidence Verification\n\nVerifies requirements coverage, negative edge cases, and zero orphan tasks.`,
    },
  ],
  diagnostics: [
    {
      type: 'info',
      message: 'SpecZero (Live Demo) loaded cleanly in browser memory with 6 canonical phases and multi-harness telemetry.',
    },
  ],
};

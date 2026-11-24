# Changelog

All notable changes to the SDD Framework are documented here.

## [2.4.0] - 2026-11-22

### Added
- **Standalone TypeScript + React SDD Platform (`@sdd/web-app`):** Modular, responsive (`375px`–`1440px`) React 19 + TypeScript + Vite + Tailwind CSS application with KHÔRA-inspired Swiss-editorial design system, 4 WCAG 2.2 AA themes (`lavender-press`, `night-edition`, `newsprint`, `swiss-poster`), accessible `"Show data table"` toggles, Task Execution Unit Matrix, Phase/Spec Traceability Explorer, and Agent & Cost Telemetry dashboard.
- **One-Click Local Launcher & SSE Daemon (`@sdd/local-daemon`):** `npm --prefix visual run launch -- --project .` starts on loopback (`127.0.0.1:3456`), auto-opens a clean URL with no manual `#token=` assembly, streams live `.sdd/` + git worktree updates via SSE, and enforces `403` on foreign origins.
- **Shared Contracts (`@sdd/contracts`) & Cloud Sync (`@sdd/cloud-api` + `supabase/`):** Vercel serverless sync API (`POST /api/cloud/sync`) + Supabase Postgres schema (`supabase/migrations/20261123193439_sdd_cloud.sql`) with strict Row-Level Security (`auth.uid() = user_id`), keeping local-first usage 100% offline when signed out.
- **First-Class Agent Attribution & Multi-Harness Telemetry:** `phase.sh onboard`, `phase.sh start`, and `phase.sh task` record structured JSONL attribution (`.sdd/metrics/events.jsonl`), plus pluggable harness adapters (`scripts/metrics-adapters/{claude,codex,gemini,opencode}.cjs`) and multi-provider USD pricing (`defaults/metrics/rates.json`) with explicit `measured` vs `estimated` provenance.

## [2.3.0] - 2026-11-07
### Added
- **Kiro adapter (optional, `+kiro` profile modifier)**: `setup.sh --profile <base>+kiro` installs Kiro steering, hooks, and a `.kiro/specs/<phase>` view of the same specs. `.sdd/` stays canonical and every `phase.sh` rule behaves the same without Kiro.
  - Steering with `inclusion: fileMatch` on `.sdd/specs/active/**`; it points at the onboarding and constitution instead of copying them.
  - Hook registrations (`.kiro/hooks/sdd-*.json`) and scripts for `PreTaskExec`, `PostTaskExec` and `Stop`. The pre-task hook blocks a task in an unapproved or unstarted phase with the exact fix command and allows everything it cannot identify. The post-task hook reminds the agent to record evidence and never marks a task done. The stop hook is silent unless a task is in progress and `active-context.md` is stale.
  - `.kiro/specs/<phase>` symlinks created by `setup.sh` and `phase.sh new` (and `start` from backlog), removed by `phase.sh archive`; git-ignored.
  - The pre-task hook only marks an unstarted task as doing; it never downgrades a completed or in-progress task.
  - `.sdd/adapters.json` records the installed adapter; `setup.sh --upgrade` refreshes it when present.
  - `kiro` appears in `setup.sh --list`, the interactive menus, and the documentation. Installation is opt-in: detecting Kiro only prints a hint.
- `tests/test_kiro_adapter.sh`: installs into sandbox repositories and drives the installed hooks with real stdin, covering opt-in behavior, idempotence, registrations, steering, links, and the allow, block and fail-open paths.
### Known limits
- Behavior inside a live Kiro session is not yet verified (T007.12). Kiro does not publish a payload schema for the task triggers, so the hooks find the task by its stable ID anywhere in the payload and fail open when there is none.
- `doctor` does not yet report adapter drift (T007.11, deferred).
- Windows symlinks need Developer Mode or administrator rights; hooks and steering do not depend on them.
## [2.2.0] - 2026-10-13

### Added
- **Visual Framework Quality & Test Assurance**:
  - Framework Quality Pillars on Phase Overview decomposing readiness into Spec Definition, Governance, Execution, and Verification bars (/25 each).
  - Clickable "needs attention" pillar drill-downs providing inline root-cause diagnostic feedback with direct tab links.
  - Active task banner on Project Overview surfacing in-progress task ID, title, phase link, and contract definition above KPI tiles.
  - Per-phase health score status pills on the progress list with healthy (>=75), attention (>=50), and critical (<50) color grading.
  - Test & Verification Assurance card on Phase Overview with pass/fail counts, success rates, and freshness classification.
  - Dedicated "Quality & gate health" KPI tile and Verification assurance summary on Project Overview.
  - Date axis on Automation hook telemetry sparkline with session timestamps, boundary dates, and midpoint markers.

### Changed & Fixed
- **Extraction & Freshness Accuracy**:
  - Active phase inference fallback: automatically resolves active phase from in-progress task and first active category phase when `.sdd/state` lacks an explicit declaration.
  - Lenient multi-SHA evidence freshness matching: parses composite tree fields (e.g. `sha1 / sha2`) against HEAD without false stale warnings.
  - PASS/FAIL color coding on interactive SVG traceability evidence nodes.
  - Strict emoji-free typography and Geist/Inter monochrome design alignment across all newly added components.

## [2.1.0] - 2026-10-12

### Closeout
- Consistent global navigation, horizontal project sections, compact skill details and shared latest-first phase sorting.
- Centred artifact networks with fixed-scale connection highlighting and overview reset.
- Parse canonical evidence check tables and report declared outcomes conservatively.
- Installed agent operating guidance and optional phase-closeout graph refresh.
- Local release; hosted deployment, password recovery, native Windows lifecycle certification and full-network graph exploration remain limitations.

### Corrected and extended
- Replace invented verification, acceptance, hook telemetry and adoption claims with explicit source declarations, unknown states and observed records.
- Enforce realpath artifact isolation, bounded extraction, loopback/origin checks, header-authenticated streams, real DOM sanitization and escaped display metadata.
- Repair real task/requirement mappings, task filters, source readers, deep links, mobile containment, 60-phase navigation and repeatable project registration.
- Add refresh fallback, conditional snapshots, preserved focus/reading state, recursive artifact coverage and provenance-aware Graphify import.
- Add preserved/chained recorded Git gates and community SKILL.md composition packs with content-hash update protection.
- Add optional persisted private accounts, connector publishing/revocation and owner-scoped local project bootstrap. Hosted deployment is separately configured; local use remains account-free.

## [2.0.0] - 2026-10-12

The original published tag is retained. Subsequent workspace additions and corrections are versioned as 2.1.0 above.

### Added
- **Visual Framework Workspace (`visual/`)**: Optional read-only interactive cockpit and static documentation site for Spec-Driven Development (Phase 005).
  - Derived snapshot extraction pipeline parsing requirements, designs, tasks, and explicit traceability links with SHA-256 content revision digests.
  - Isolated loopback HTTP service (`127.0.0.1`) with ephemeral token authentication, path traversal guards, and Server-Sent Events (SSE) live updates.
  - Connected phase workspace views: 4-stage lifecycle progress strip, execution meters, filterable task cards, and structured evidence inspector.
  - Interactive SVG traceability graph and accessible keyboard-navigable list alternative (`role="list"`).
  - Resilient Mermaid diagram rendering with graceful error fallbacks to raw source code blocks.
  - Public landing page and synthetic demonstration mode (`skills.sh` pattern) providing zero-dependency static exploration.
- Canonical evidence, reports, governance, historical-threshold, and learning-loop artifacts under `.sdd/`.
- Machine-readable `.sdd/framework.json` with profile and forward-threshold metadata.
- Conservative `setup.sh --upgrade` flow with an in-framework upgrade manifest.
- Detailed executable task contracts and governed-phase Doctor validation.
- ES-module consumer and hook-preservation regression coverage.

### Changed
- Replaced product-specific default constitutional rules with universal governance and explicit project-invariant extension points.
- Made agent entrypoints concise pointers to the single `.sdd` authority.
- Renamed the Node validator to `validate-spec.cjs` so consumer module mode cannot break it.
- Existing git hooks are preserved; the SDD gate is emitted separately when composition is required.

## [1.3.0] - 2026-06-26

### Added
- Root-level `skills/` directory for Vercel-style agent skill auto-discovery and compatibility.
- `scripts/skills.sh` CLI manager for local/remote skills (`list`, `sync`, `create`, `validate`, `add`).
- Automated Git pre-commit quality gate hook (runs `doctor.sh` and `skills.sh validate` on commit).
- Backup mechanism in `setup.sh` to preserve existing pre-commit hooks as `pre-commit.bak`.
- Extensible, profile-aware spec validation rules in `scripts/validate-spec.cjs` (supporting general, devsecops, and mlops checks).

### Changed
- `scripts/setup.sh` now deploys skills to the root `skills/` folder and migrates existing `.sdd/skills/` configurations.
- `scripts/doctor.sh` now audits the root `skills/` folder structure and validates individual skill definitions.
- `scripts/sync-skills.sh` deprecated in favor of `scripts/skills.sh sync`.
- `README.md` and `AGENT_ONBOARDING.md` updated to document the new Vercel-style skills architecture, CLI tool, and safe git hooks.

## [1.2.6] - 2026-03-10

### Added
- Agent entrypoint templates under `defaults/agent-entrypoints/`:
  - `AGENTS.md`
  - `CLAUDE.md`
  - `GEMINI.md`
  - `.gemini/GEMINI.md`
  - `.github/copilot-instructions.md`
- Root agent entrypoint files in this repository for immediate compatibility with Codex, Claude, Gemini, and GitHub Copilot.
- Canonical skills defaults under `defaults/skills/` with sample `sdd-workflow/SKILL.md`.
- `scripts/sync-skills.sh` to mirror `.sdd/skills` into `.agents/skills`, `.claude/skills`, `.github/skills`, and `.gemini/skills`.

### Changed
- `scripts/setup.sh` now installs agent entrypoint files by default (non-destructive; existing files are kept).
- `scripts/setup.sh` now installs canonical skills in `.sdd/skills/`.
- Added `--no-agent-files` option to `scripts/setup.sh` for teams that do not want generated root agent wrappers.
- `scripts/migrate-structure.sh` now backfills missing agent entrypoints and top-level SDD governance files.
- `scripts/migrate-structure.sh` now backfills canonical skills from framework defaults.
- `scripts/doctor.sh` now validates `.sdd/AGENT_ONBOARDING.md`, checks `.sdd/skills`, and reports agent entrypoint presence as recommended checks.
- README documents the cross-agent entrypoint behavior and new setup option.

## [1.2.5] - 2026-02-16

### Added
- `scripts/audit-monorepo.sh` for cross-component coordination audits
- Expanded monorepo coordination scaffolding:
  - `coordination/apps/` + card template
  - `coordination/services/`
  - `coordination/progress/{weekly-updates,sdd-compliance-latest,sdd-compliance-history}.md`
  - `coordination/{blockers,breaking-changes}.md`
- Monorepo governance rule: `memory/rules/monorepo-governance.md`
- Automation prompt templates for monorepo compliance and weekly rollups

### Changed
- `scripts/doctor.sh` now runs monorepo-specific checks and invokes `audit-monorepo.sh` when profile includes `monorepo`
- README now documents monorepo governance audit commands
- Agent onboarding now includes monorepo coordination guidance
- `scripts/validate-profiles.sh` validates monorepo coordination scaffolding

## [1.2.4] - 2026-02-05

### Added
- `memory/rules/spec-naming.md` to enforce configurable spec folder naming
- Spec naming validation in `scripts/doctor.sh`

### Changed
- README clarifies spec naming rule
- Example spec folder renamed to `phase-000-foundation`
- Agent onboarding includes spec naming rule and active-context logging example

## [1.2.3] - 2026-02-05

### Added
- `--fix` option for `scripts/scan-strays.sh` (moves stray specs into quarantine)
- Doctor now runs stray scan and reports warnings

## [1.2.2] - 2026-02-05

### Added
- `scripts/scan-strays.sh` to flag spec files outside `.sdd/`
- `memory/rules/file-placement.md` for spec placement rules

### Changed
- Updated onboarding and during-task rules to enforce spec placement

## [1.2.1] - 2026-02-05

### Added
- `scripts/doctor.sh` for validating `.sdd` structure and profile artifacts
- `scripts/migrate-structure.sh` to normalize legacy layouts and backfill memory files
- `--yes` and `--with-examples` flags for `scripts/setup.sh`

## [1.2.0] - 2026-02-05

### Added
- Memory scaffolding defaults (project overview, progress tracker, ADRs, current state, completed tasks)
- Full profile assets for API, CLI, and Full-Stack (templates + rules)
- Privacy section in `requirements-template.md` to align with spec linter
- Modifier rule extensions (`before-task_extends.md`) for DevSecOps and MLOps

### Changed
- Full-Stack profile now composes Web + API templates during setup
- Setup menu includes `monorepo` base profile option
- Example spec updated with privacy section

## [1.1.0] - 2025-12-09

### Added
- **Composable Profile System**: 6 base profiles + 3 modifiers
  - Base: general, web, mobile, api, cli, full-stack
  - Modifiers: devsecops, mlops, devops
- **Enhanced Setup Script**: Interactive whiptail menu with profile selection
  - `--profile` flag: `./scripts/setup.sh --profile web+devsecops`
  - `--list-profiles` to show all available profiles
  - Preview and confirmation before installation
  - 3-layer file overlay (base → profile → modifiers)
- **Profile Templates** (17 new template files across all profiles)
- **Constitutional Amendments**: Modifiers add articles to project constitution
- **Helper Scripts**: common.sh, validate-profiles.sh
- **Agent Detection Heuristics**: Documented in profile READMEs

### Changed
- Upgraded setup.sh from 48 to 300 lines with full profile support
- All templates now include approval checkpoint sections

### Fixed
- Missing approval checkpoint in dataset-card-template.md

## [1.0.0] - 2024-11-15

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

### Added
- **Framework Core**: Initial release of the Spec-Driven Development (SDD) framework.
- **Protocols**: Standardized `memory/rules/` for Pre/Active/Post task checklists.
- **Templates**: `requirements.md`, `design.md`, `tasks.md` templates in `templates/`.
- **Automation**: `scripts/setup.sh` for easy project hydration (The "Hydration Pattern").
- **Agent Support**: `AGENT_ONBOARDING.md` specialized protocol for AI Agents.
- **Documentation**: Comprehensive `README.md` with "Quick Start" for New/Existing projects.
- **Compliance**: MIT `LICENSE` and `CONTRIBUTING.md` guidelines.

- **Structure**: Formalized the `.sdd/` directory structure as the single source of truth.

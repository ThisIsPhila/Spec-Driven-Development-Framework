# Phase 009 cloud go-live

- **Observed:** 2026-11-22, 17:32 SAST
- **GitHub baseline:** `1e11719d69550744bbb89c56f1dc4e71ab55636b`
- **Deployed source:** `fa24bbb732915147d2e9438ed832ed0e40337feb`, Git archive of `visual/`
- **Vercel production deployment:** `dpl_BN5TEyMgGz2fhNxUxxFJyioWkb3H`

GitHub PRs #5 and #6 were merged and each recorded eight successful checks. The
prior Vercel deployment served HTML from the sync API path. The corrected build
exposes the existing handlers as functions under the Vercel project root.

| Environment | Procedure | Result |
|---|---|---|
| Local | Visual unit suite, TypeScript and Vite build, Playwright, and commit hooks | 56 unit tests and 7 browser journeys passed. Build and Doctor passed. |
| Vercel production | GET the landing page | HTTP 200, HTML |
| Vercel production | POST to sync without a token | HTTP 401, JSON |
| Vercel production | POST an invalid repository to GitHub import | HTTP 400, JSON |
| Vercel production | Import this public repository at `main` | 103 files returned |
| Local PostgreSQL (PGlite with a mock Supabase auth schema) | Apply both SQL migrations and exercise access as the owner, another account, and the anonymous role | Owner write/read passed. Cross-account reads, mismatched snapshot ownership, and anonymous access were blocked. |

At the time of this check, the production deployment had no Supabase variables.

## Supabase production setup

- **Observed:** 2026-11-23, 21:40 SAST
- **Project:** `SDD Framework` (`mkoocjadwsltwnxtreaz`), Frankfurt, Nano compute

- Applied `sdd_cloud`, `sdd_snapshot_project_ownership`, and `restrict_rls_auto_enable_execute`.
- Verified both SDD tables have RLS enabled, the composite snapshot-owner foreign key is installed, and all three migrations appear in Supabase migration history.
- Supabase security advisors returned no remaining findings after removing direct RPC execution grants from the existing RLS event-trigger function. A transaction-local table probe confirmed that automatic RLS enablement still works.
- Set the Auth Site URL to the production workspace and allowed the exact production origin plus the local Vite development URL. Email signup and confirmation remain enabled.
- Added all four Supabase URL/key variables to the Vercel project's Production environment as encrypted values. No service-role key was used.

Email confirmation is enabled, but custom SMTP is not configured. Supabase's default sender only delivers to organization team addresses and is limited to two messages per hour. Public signup to arbitrary addresses requires custom SMTP.

The local visual suite passed (56 unit tests, 7 Playwright journeys), the app typecheck/build passed, and the framework Bash suite and Doctor passed. One initial TypeScript build failed because the in-progress demo-selection edit referenced a missing ref. The ref was added and the subsequent build passed.

## Production deployment review

- **Observed:** 2026-11-24, 08:30 SAST
- **Vercel production deployment:** `dpl_A21u9aMfMiXF41Aahb5H9Hw3XFMY`, ready and assigned to `sdd-framework-workspace.vercel.app`.
- **Source:** All 112 tracked files under `visual/` in `3bec5e7226c95e138a3a7639608bed49b7318831` matched the Vercel source file checksums. The deployment was created after the four production variables were configured.
- The public root served the app HTML. The deployed JavaScript bundle includes the SDD Supabase project URL and the verification resend UI. Sync without a bearer token returned HTTP 401 JSON. Invalid GitHub import returned HTTP 400 JSON. The public repository import returned HTTP 200 with 103 files after a retry.
- The Supabase CLI listed matching local and hosted IDs for all three migrations after the local filenames were aligned. No migration SQL was replayed.
- The current source passed the Vite build and all 56 visual unit tests.
- The standard Playwright run could not launch because its pinned Chromium binary was missing, and the download stalled. A fallback using installed Arc passed three of seven journeys and had four timeout or browser closure failures. The current revision still needs a clean run with the pinned browser.

Hosted email signup and authenticated sync are still unverified. Verify signup, a project round trip across sessions, and isolation with two accounts after SMTP is configured.

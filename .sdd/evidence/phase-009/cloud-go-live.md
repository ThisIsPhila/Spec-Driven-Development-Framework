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

No SDD Supabase project was identified among the connected projects. Vercel has
no Supabase variables. Hosted account creation, owner sign-in, and cross-device
sync remain pending. Once the target is selected, inspect its existing schema
and migration history, apply the pending migrations, configure the production
Auth URL and Vercel public client credentials, redeploy, and verify with two
separate test accounts. The routing patch remains on the local go-live branch.

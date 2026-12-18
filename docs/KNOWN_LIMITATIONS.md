# Known Limitations and Verification Status

Last repository review: 18 December 2026.

## Fresh 18 December audit

- Repository: public `abeezfaulad/SubscriptIQ`; default branch `main`.
- `main` HEAD: `4cd451402cc6189dbcdc83d7f0e8ac052ab93730`.
- Application integration branch: `feat/full-stack-subscription-workspace`; PR #1 head: `ac0c02f00a3b1f4ca49abed24ebc204b5553bc45`.
- Nine branches were returned: `main`, integration branch, `chore/daily-engineering-handoff-2026-12-15`, `chore/refresh-github-actions-node24-2026-12-13`, `feat/editorial-dashboard-ui-2026-12-14`, `feat/financial-precision-2026-12-13`, `fix/date-only-renewal-calculations-2026-12-13`, `fix/legacy-import-storage-resilience-2026-12-13`, and `test/renewal-timezone-matrix-2026-12-13`.
- Open PRs: #1, #5, #6, #7, #8. Standalone open-issue search returned zero.
- PR #1 targets `main`; PRs #5–#8 target the integration branch. PR #8's base SHA is behind the current integration head; review its current diff before merge.
- The PR #8 Vercel bot comment reports its documentation Preview READY on 17 December at `https://subscriptiq-git-chore-daily-engineering-c82312-abeezfaulad-5356.vercel.app`. This is a docs Preview only, not proof of application Auth or production behavior.

## Implemented on the feature branch

- Supabase Auth routes and server-side session handling.
- Protected dashboard reads from `public.personal_subscriptions`.
- Authenticated Server Actions for create, update, delete, and one-time legacy import; server-side identity resolution and owner filters complement PostgreSQL RLS.
- Separate personal subscription table from workspace-oriented `public.subscriptions`.
- Three migration files for workspace RLS/grant hardening, personal table/owner policies, and restricted default privileges. PR #1 records application and audit on its connected project; this session did not query the live database.
- Spend summaries, renewal list, inactivity signals, category overlap, savings simulation, search/filter, JSON export.
- Legacy import validation, demo-row exclusion, batch cap, account-scoped deterministic IDs and conflict-safe retries.
- Integer-minor-unit/BigInt financial calculations and date-only renewal logic with timezone regression coverage.
- CI workflow includes regression tests, Next.js route type generation, TypeScript, ESLint, production build, and moderate-level npm audit.

## CI evidence: integration head

GitHub Actions run #66 (run ID `49961109808`), job ID `153996332973`, ran against integration commit `ac0c02f00a3b1f4ca49abed24ebc204b5553bc45`.

- Dependency installation: passed.
- Regression tests: 21 passed, 0 failed, 0 skipped.
- Next.js route type generation: passed.
- TypeScript: passed.
- ESLint: exited 0, with one warning: unused `SubscriptionInput` import in `web/src/app/dashboard/dashboard-client.tsx`.
- Production build: passed; Next.js compiled and generated all nine app routes.
- Dependency audit: **failed**. npm reported one moderate vulnerability, GHSA-rfgr-cjwv-66j6 / CVE-2026-137201, in semver range parsing. The committed lockfile resolves `node_modules/semver` to 6.3.1 and `node_modules/is-bun-module/node_modules/semver` to 7.8.5. Patched releases are 6.3.2 and 7.8.6 respectively. The advisory was published 15 December 2026. See [GitHub Advisory GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).

Run #66 is **failed**, not green. Do not downgrade the status because every earlier step passed. Regenerate the lockfile with npm in a Node/npm environment, preserve package compatibility, inspect `npm ls semver` and `npm audit --json`, commit package-lock changes, then rerun the full workflow. Do not hand-edit integrity hashes or use `npm audit fix --force`.

## Previous CI evidence

- PR #7 run #65 (run ID `49213812681`) passed 21 tests, route type generation, TypeScript, lint (one warning), production build, and audit at its separate head `4063e0466d373cd95bf2f08d94f35d08a48ca2e6`.
- PR #6 run #58 reports 22 tests and configured checks passed on `48de55b24440a5612eb5539237c2e7540df9909c`.
- PR #5 run #56 reports checks passed on its own branch.
- Those branch-specific results do not supersede failed run #66 on the current integration head.

## Remaining limitations and release gates

- Complete real-browser signup, email confirmation, login, refresh, logout, expired-link, password recovery, and authenticated CRUD with two controlled accounts.
- Independently test cross-account read/update/delete and attempted ownership transfer. PR #1 describes prior SQL-level tests, but this session did not rerun them.
- Supabase leaked-password protection was reported disabled in the latest project handoff; recheck current configuration.
- Vercel OWASP Core Ruleset enforcement remains plan-limited/log-only according to the previous project evidence.
- Review the `unrs-resolver` install-script approval warning; do not weaken package-script policy without reviewing the script.
- Verify backups/PITR, retention, monitoring, incident response, responsive behavior, keyboard navigation, and assistive-technology behavior.
- Branch protection is not confirmed enabled; repository audit previously returned it disabled on `main` and the integration branch.
- Multi-currency reporting, renewal notifications, provider integrations, automatic cancellation, payment processing, organization membership, and server-enforced B2B entitlements are not complete.
- Inactivity and category-overlap indicators are heuristics requiring user review.

## Verification policy

A feature is complete only when code, automated checks, runtime behavior, and relevant authorization/data boundaries have been tested. A passing build or READY Preview alone is not runtime or production verification. Do not apply migrations, change production data/secrets, disable Preview protection, or promote this branch without explicit authorization and human review.

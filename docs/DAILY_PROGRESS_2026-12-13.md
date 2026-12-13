# Daily engineering handoff — 13 December 2026

## Repository baseline checked
- Default branch main HEAD: 4cd451402cc6189dbcdc83d7f0e8ac052ab93730.
- Existing full-stack feature branch HEAD: 2b31ccf75bdca3cfed0dcd0bdabd2bbdd393586c; PR #1 remains open and draft.
- Follow-up PR #2 is open and draft against the feature branch; it is not merged or production.
- New follow-up branch: fix/legacy-import-storage-resilience-2026-12-13.
- No standalone open issues were returned by repository issue search; PR #1 and PR #2 are the two open drafts.
- Feature-branch run #42 (48932165728) passed route type generation, TypeScript, ESLint, production build, and npm audit.
- Follow-up run #45 (49058835357) passed on code commit 6846a342997d57e1fa31ef3cf1e99c20bbbd4c2b.

## Work completed
- Extracted legacy browser-workspace parsing into web/src/lib/legacy-storage.mjs with a TypeScript ESM declaration.
- Added Node built-in regression tests covering valid records, malformed JSON/top-level values, demo-row exclusion, invalid dates/amounts/statuses/rows, and payload/batch limits.
- Added npm test and made the regression suite part of GitHub Actions.
- Dashboard import handles browser storage access denial. If cloud persistence succeeds but local cleanup is blocked, imported rows remain visible and the user is warned not to retry before clearing the old key.
- Updated README, known limitations, roadmap, development/migration instructions, and this handoff.

## Files changed
- .github/workflows/web-checks.yml
- README.md
- docs/DAILY_PROGRESS_2026-12-13.md
- docs/KNOWN_LIMITATIONS.md
- docs/ROADMAP.md
- docs/DEVELOPMENT.md
- web/package.json
- web/src/app/dashboard/dashboard-client.tsx
- web/src/lib/legacy-storage.d.mts
- web/src/lib/legacy-storage.mjs
- web/test/legacy-storage.test.mjs

## Verification
- Run #45 completed successfully: 5/5 tests passed; Next route type generation, TypeScript, ESLint, production build, and npm audit all passed.
- npm audit output: found 0 vulnerabilities.
- Run #44 initially exposed incorrect escaping in the new date regex; this was corrected, and run #45 passed on the corrected helper.
- Vercel returned success for code commit 6846a342997d57e1fa31ef3cf1e99c20bbbd4c2b. Subsequent commits only refreshed handoff/known-limitations documentation; the latest documentation-only commit was not separately CI-checked.
- The CI run covered code commit 6846a342..., not the later documentation-only handoff commit. No code changed after the passing run.
- No database migration was applied, no production data or secrets were changed, and no branch was merged.
- Real browser authentication/session-isolation/CRUD E2E remains unverified; Preview SSO prevented automated visual access in the prior review.

## Remaining blockers and next actions
1. Obtain independent human review for PR #1 and PR #2; both remain drafts.
2. Complete real-browser signup/confirmation/login/logout/password-recovery and two-account CRUD isolation tests.
3. Enable Supabase leaked-password protection if the active plan supports it.
4. Resolve or explicitly accept Vercel's HTTP 402 limitation for OWASP Core Ruleset enforcement; CRS actions remain log-only.
5. Review the Vercel unrs-resolver@1.12.2 install-script approval warning.
6. Do not promote based only on a passing build or Preview status.


## Follow-up hardening — idempotent legacy import

### Defect found
The earlier storage-resilience path correctly retained the browser copy if localStorage cleanup failed, but a retry after an ambiguous server response could still insert duplicate database rows. A UI warning alone was not a durable integrity guarantee.

### Change implemented
- Added `web/src/lib/legacy-import-ids.mjs` and its declaration.
- The server derives deterministic UUIDv8-style IDs from the authenticated user and each normalized legacy record.
- Duplicate-identical rows inside one payload receive occurrence numbers, preserving intentional duplicates in the original payload.
- Legacy inserts now use `upsert(..., { onConflict: "id", ignoreDuplicates: true })`, so retries skip rows already imported rather than overwriting user edits.
- The browser keeps the import lock until persistence and local cleanup handling finish; ambiguous outcomes explicitly tell users retries are safe.
- Added five regression tests for repeat determinism, duplicate-row distinction, account scoping, content changes, and invalid input.
- No schema change or database migration was needed.

### Live service checks
- Supabase project `mxhwxocbtznjvqaciwbw` is ACTIVE_HEALTHY (PostgreSQL 17.11).
- The project records the three expected migrations: workspace RLS hardening, personal subscriptions, and default privilege restrictions.
- Live schema inspection confirmed `public.personal_subscriptions` exists and RLS is enabled on all eight inspected public tables.
- All inspected public tables currently have zero rows; the read confirms schema state, not live user-data behavior.
- Current security advisor: leaked-password protection disabled.
- Performance advisor: seven indexes currently unused; retain pending representative workload instead of removing them prematurely.

### Verification still required
- GitHub Actions must run on the new import-idempotency commit. Earlier run #48 passed the pre-follow-up head only.
- Real-browser authenticated tests and independent review are still not complete.
- No migration, production data, auth setting, secret, or production deployment was changed.

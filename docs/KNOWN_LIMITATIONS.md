# Known Limitations and Verification Status

Last repository review: 17 December 2026.

## Fresh 17 December audit

- `main` HEAD: `4cd451402cc6189dbcdc83d7f0e8ac052ab93730`; integration HEAD: `e8618c8c4eebcaa3ad9f93fd3e3b94986d0efe3a`.
- Nine branches were returned. Open PRs: #1, #5, #6, #7, and #8. Standalone open-issue search returned zero.
- Latest Actions run #65 succeeded on 14 December for PR #7 commit `4063e0466d373cd95bf2f08d94f35d08a48ca2e6`: 21 tests, 0 failed, 0 skipped; route type generation, TypeScript, production build, and npm audit passed (0 vulnerabilities). ESLint exited 0 with one unused-import warning; logs emitted Node 20 action-runtime deprecation warnings. This is not CI evidence for the current integration HEAD.
- Integration workflow still pins checkout v4.2.2 and setup-node v4.4.0. PR #5 contains Node 24 action pins but remains separate.
- PR #8's Vercel bot comment reports its docs Preview READY at `https://subscriptiq-git-chore-daily-engineering-c82312-abeezfaulad-5356.vercel.app`, updated 16 December 2026 02:55 UTC. This is not evidence for the application integration branch or production.
- GitHub reports branch protection disabled on `main` and the integration branch.



## Implemented on the feature branch

- Supabase Auth routes and server-side session handling exist.
- The dashboard route verifies signed-in claims and loads rows from `public.personal_subscriptions`.
- Authenticated Server Actions implement create, update, delete, and one-time legacy browser import. Mutations validate input, resolve the current user server-side, and include owner filters; PostgreSQL RLS remains the enforcement boundary.
- Personal data is separate from the existing workspace-oriented `public.subscriptions` schema.
- Three SQL migrations define workspace RLS/grant hardening, the personal table and owner policies, and restricted default privileges. PR #1 records that these were applied and audited on its connected Supabase project; this session did not independently query that project. Do not infer that any other Supabase project has them.
- Dashboard includes spend summaries, renewal list, inactivity signals, category overlap, savings simulation, search/filter, and JSON export. These are client-side calculations over loaded records, not external-provider integrations or AI predictions.
- Legacy import excludes demo rows, validates records, caps the batch, and removes the browser copy only after successful database persistence. Stable account-scoped deterministic IDs and conflict-safe upsert make retries of the same legacy payload idempotent. Existing normal Add-flow records are not automatically deduplicated against legacy imports.
- Feature branch contains security headers and dependency updates. PR #7's CI run #65 completed its configured dependency audit with zero vulnerabilities.

## Live repository state (16 December 2026)

- Repository: `abeezfaulad/SubscriptIQ`; public; default branch `main`.
- `main` HEAD: `4cd451402cc6189dbcdc83d7f0e8ac052ab93730` (commit dated 31 October 2026).
- Primary integration branch: `feat/full-stack-subscription-workspace`, HEAD `e8618c8c4eebcaa3ad9f93fd3e3b94986d0efe3a` (commit dated 13 December 2026).
- Other observed branches: `chore/daily-engineering-handoff-2026-12-15`, `chore/refresh-github-actions-node24-2026-12-13`, `feat/editorial-dashboard-ui-2026-12-14`, `feat/financial-precision-2026-12-13`, `fix/date-only-renewal-calculations-2026-12-13`, `fix/legacy-import-storage-resilience-2026-12-13`, and `test/renewal-timezone-matrix-2026-12-13`.
- Open PRs: #1 (draft integration PR targeting main), #5 (Actions Node 24 runtime), #6 (timezone regression matrix), #7 (editorial dashboard/auth UI), and #8 (draft daily handoff). PRs #2–#4 are closed. Open-issue search returned no standalone issues.
- PRs #5–#8 target the integration branch; they are not automatically included in PR #1. PR #8 is documentation-only and does not touch the workflow's watched `web/**`, `supabase/**`, or workflow paths.
- GitHub metadata reported branch protection disabled for both `main` and the integration branch. No protection settings were changed. Require appropriate review/status protection before production release.

## CI evidence inspected

- PR #7 run #65, run ID `49213812681`, job ID `151399483868`, completed successfully on 14 December 2026 for commit `4063e0466d373cd95bf2f08d94f35d08a48ca2e6`.
- Retrieved job steps/logs show 21 regression tests passed, Next.js route type generation passed, TypeScript passed, ESLint exited successfully with one warning (`SubscriptionInput` unused in `dashboard-client.tsx`), production build succeeded, and `npm audit --audit-level=moderate` found 0 vulnerabilities.
- The same run logs show a Node.js 20 deprecation warning for pinned `actions/checkout` and `actions/setup-node` versions. PR #5 contains the Node 24 action-runtime update but remains a separate open PR; the PR #7 run used the older workflow from its base branch. Reconcile and rerun on the final integration head.
- PR #6 run #58 reports 22 tests and all configured checks passing on `48de55b24440a5612eb5539237c2e7540df9909c`. PR #5 run #56 reports passing checks on its own branch. Neither result proves the combined final integration tree.
- No CI run is expected for the docs-only PR #8 under the current workflow path filters. No local tests, typecheck, lint, build, or security scan were executed during this session.
- Vercel deployment lookup by project display name returned no deployment records; the project identifier was not established, so current Preview/Production deployment state is **not verified**. PR #7's body reports its final Preview was queued at last update. Preview access is SSO protected.

## Remaining limitations and release gates

- Complete real-browser signup, email confirmation, login, refresh, logout, expired-link, password-recovery, and authenticated CRUD journeys with at least two controlled test accounts.
- Independently verify two-account RLS isolation, including cross-account read/update/delete and attempted ownership transfer. PR #1 reports prior database-level tests, but this session did not rerun them.
- Supabase leaked-password protection was reported disabled in the latest project handoff; verify current setting and enable if supported by the active plan.
- Vercel SQLi/XSS/RCE OWASP Core Ruleset enforcement remains log-only due to a plan limitation reported as HTTP 402. Do not describe this as blocking protection.
- Review the Vercel install-script approval warning for `unrs-resolver@1.12.2`; do not weaken package-script policy without reviewing the script.
- Confirm backups/PITR, retention, operational alerting, and incident response.
- Verify responsive visual behavior and accessibility with keyboard and assistive technology.
- Multi-currency reporting, timezone-aware renewal notifications, provider integrations, automatic cancellation, payment processing, organization membership workflows, and server-enforced B2B entitlements are not complete.
- Category overlap and inactivity flags are heuristics and require user review.

## Verification policy

A feature is complete only when code, automated checks, runtime behavior, and relevant authorization/data boundaries have been tested. A passing build or READY preview alone is not runtime or production verification. Do not apply migrations, change production data/secrets, disable preview protection, or promote this branch without explicit authorization and human review.

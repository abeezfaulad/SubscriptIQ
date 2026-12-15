# Known Limitations and Verification Status

Last repository review: 15 December 2026.

## Implemented on the feature branch

- Supabase Auth routes and server-side session handling exist.
- The dashboard route verifies the signed-in user's claims and loads rows from `public.personal_subscriptions`.
- Authenticated Server Actions implement create, update, delete, and one-time legacy browser import. Mutations validate input, resolve the current user server-side, and include owner filters; PostgreSQL RLS remains the enforcement boundary.
- Personal data is separated from the existing workspace-oriented `public.subscriptions` schema.
- Three SQL migrations define workspace RLS/grant hardening, the personal table and owner policies, and restricted default privileges. The PR records that these were applied and audited on its connected Supabase project; do not infer that any other Supabase project has them.
- Dashboard includes spend summaries, renewal list, inactivity signals, category overlap, savings simulation, search/filter, and JSON export. These are client-side calculations over loaded records, not external-provider integrations or AI predictions.
- Legacy import excludes demo rows, validates records, caps the batch, and removes the browser copy only after successful database persistence. Stable account-scoped deterministic IDs and `ON CONFLICT DO NOTHING` make retries of the same legacy record payload idempotent, including ambiguous network outcomes and blocked local-storage cleanup. Existing records created through the normal Add flow are not automatically deduplicated against legacy imports.
- The feature branch contains security headers and dependency updates. Its latest recorded CI audit reported zero vulnerabilities.

## Verified repository and CI state (15 December 2026)

- Default branch: `main`, HEAD `4cd451402cc6189dbcdc83d7f0e8ac052ab93730`.
- Primary integration branch: `feat/full-stack-subscription-workspace`, HEAD `e8618c8c4eebcaa3ad9f93fd3e3b94986d0efe3a`; PR #1 is open and draft, targeting `main`.
- Open follow-up PRs: #5 (Node 24 Actions runtime), #6 (timezone-matrix regression), and #7 (editorial dashboard/account UI). All target the feature branch. PRs #2–#4 are closed.
- PR #6 reports Actions run #58 passed on code commit `48de55b24440a5612eb5539237c2e7540df9909c` (22 regression tests, route type generation, TypeScript, ESLint, production build, and npm audit with 0 vulnerabilities). PR #7 reports run #65 passed on `4063e0466d373cd95bf2f08d94f35d08a48ca2e6`, including regression tests, route type generation, TypeScript, ESLint, production build, and dependency audit.
- Vercel reported a successful deployment status for the feature branch commit. A READY preview is not production promotion and does not prove authenticated browser journeys.
- PR #7 reported an earlier dashboard/sign-in Preview READY, while the final full-account-screen Preview was QUEUED at last report. Preview access is protected by Vercel SSO. This review did not independently run tests or verify authenticated browser behavior.
- Repository metadata reports four open issues; the issue listing includes PRs, so a standalone issue count was not established.

## Remaining limitations and release gates

- Complete real browser signup, email confirmation, login, refresh, logout, expired-link, and authenticated CRUD journeys with at least two real test accounts.
- The SubscriptIQ Supabase project was directly inspected: it is ACTIVE_HEALTHY, records the three expected migrations, and has RLS enabled on all eight public tables. Live table inspection showed zero rows across those tables, so this verifies schema state rather than populated-user behavior.
- Supabase's current security checks report leaked-password protection disabled. The performance advisor reports seven unused indexes; with all inspected public tables at zero rows, do not remove them based solely on this early signal. Re-evaluate after representative workload exists.
- Enable Supabase Auth leaked-password protection if the connected plan supports it; it was reported disabled in the latest security handoff.
- Vercel SQLi/XSS/RCE OWASP Core Ruleset enforcement remains log-only because the plan returned HTTP 402. Do not describe this as blocking protection.
- Review the Vercel install-script approval warning for `unrs-resolver@1.12.2`; do not weaken package-script policy without reviewing the script.
- Confirm backups/PITR, retention, operational alerting, and incident response against the chosen plans.
- Verify responsive visual and accessibility behavior with keyboard and assistive technology.
- Multi-currency reporting, timezone-aware renewal notifications, provider integrations, automatic cancellation, payment processing, organization membership workflows, and server-enforced B2B entitlements are not complete.
- The app's category overlap and inactivity flags are heuristics. They are prompts for user review, not proof of waste or cancellation advice.

## Verification policy

A feature is complete only when its code, automated checks, runtime behavior, and relevant authorization/data boundaries have been tested. A passing build or READY preview alone is not runtime or production verification. Do not apply migrations, change production data/secrets, disable preview protection, or promote this branch without explicit authorization and human review.

# Known Limitations and Verification Status

Last repository review: 14 December 2026.

## Implemented on the feature branch

- Supabase Auth routes and server-side session handling exist.
- The dashboard route verifies the signed-in user's claims and loads rows from `public.personal_subscriptions`.
- Authenticated Server Actions implement create, update, delete, and one-time legacy browser import. Mutations validate input, resolve the current user server-side, and include owner filters; PostgreSQL RLS remains the enforcement boundary.
- Personal data is separated from the existing workspace-oriented `public.subscriptions` schema.
- Three SQL migrations define workspace RLS/grant hardening, the personal table and owner policies, and restricted default privileges. The PR records that these were applied and audited on its connected Supabase project; do not infer that any other Supabase project has them.
- Dashboard includes spend summaries, renewal list, inactivity signals, category overlap, savings simulation, search/filter, and JSON export. These are client-side calculations over loaded records, not external-provider integrations or AI predictions.
- Legacy import excludes demo rows, validates records, caps the batch, and removes the browser copy only after successful database persistence. Stable account-scoped deterministic IDs and `ON CONFLICT DO NOTHING` make retries of the same legacy record payload idempotent, including ambiguous network outcomes and blocked local-storage cleanup. Existing records created through the normal Add flow are not automatically deduplicated against legacy imports.
- The feature branch contains security headers and dependency updates. Its latest recorded CI audit reported zero vulnerabilities.

## Verified repository and CI state (13 December 2026)

- Default branch: `main`, HEAD `4cd451402cc6189dbcdc83d7f0e8ac052ab93730`.
- Active feature branch: `feat/full-stack-subscription-workspace`, HEAD `2b31ccf75bdca3cfed0dcd0bdabd2bbdd393586c`; PR #1 is open and draft.
- Follow-up PR #2 is open and draft against the feature branch; it is not merged or production.
- GitHub Actions run #42 on the feature branch completed successfully. Follow-up run #45 passed 5/5 regression tests, route type generation, TypeScript, ESLint, production build, and dependency audit (0 vulnerabilities) on code commit 6846a342997d57e1fa31ef3cf1e99c20bbbd4c2b.
- Vercel reported a successful deployment status for the feature branch commit. A READY preview is not production promotion and does not prove authenticated browser journeys.
- The preview is protected by Vercel SSO; visual/authenticated browser E2E has not been independently completed in this review.
- No standalone open issues were returned by repository issue search; PR #1 and PR #2 are the two open draft pull requests.

## Remaining limitations and release gates

- Complete real browser signup, email confirmation, login, refresh, logout, expired-link, and authenticated CRUD journeys with at least two real test accounts. No browser/E2E run was performed in the 14 December session.
- The SubscriptIQ Supabase project was directly inspected: it is ACTIVE_HEALTHY, records the three expected migrations, and has RLS enabled on all eight public tables. Live table inspection showed zero rows across those tables, so this verifies schema state rather than populated-user behavior.
- Supabase's current security checks report leaked-password protection disabled. The performance advisor reports seven unused indexes; with all inspected public tables at zero rows, do not remove them based solely on this early signal. Re-evaluate after representative workload exists.
- Enable Supabase Auth leaked-password protection if the connected plan supports it; it was reported disabled in the latest security handoff.
- Vercel SQLi/XSS/RCE OWASP Core Ruleset enforcement remains log-only because the plan returned HTTP 402. Do not describe this as blocking protection.
- Review the Vercel install-script approval warning for `unrs-resolver@1.12.2`; do not weaken package-script policy without reviewing the script.
- Confirm backups/PITR, retention, operational alerting, and incident response against the chosen plans.
- Verify responsive visual and accessibility behavior with keyboard and assistive technology. No new visual/accessibility verification was performed in the 14 December session.
- Multi-currency reporting, timezone-aware renewal notifications, provider integrations, automatic cancellation, payment processing, organization membership workflows, and server-enforced B2B entitlements are not complete.
- The app's category overlap and inactivity flags are heuristics. They are prompts for user review, not proof of waste or cancellation advice.

## Verification policy

A feature is complete only when its code, automated checks, runtime behavior, and relevant authorization/data boundaries have been tested. A passing build or READY preview alone is not runtime or production verification. Do not apply migrations, change production data/secrets, disable preview protection, or promote this branch without explicit authorization and human review.

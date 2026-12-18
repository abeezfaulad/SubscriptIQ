# Known Limitations and Verification Status

Last live repository and CI review: 18 December 2026.

## Implemented on the application feature branch

- Supabase Auth routes and server-side session handling exist.
- The protected dashboard loads the signed-in user's rows from `public.personal_subscriptions`.
- Authenticated Server Actions implement create, update, delete, and one-time legacy browser import. Mutations validate input, resolve the current user server-side, and include owner filters; PostgreSQL RLS remains the independent enforcement boundary.
- Personal subscription data is separate from the existing workspace-oriented `public.subscriptions` schema.
- Three SQL migrations define workspace RLS/grant hardening, the personal table and owner policies, and restricted default privileges.
- PR #1 reports those migrations applied and verified on its connected Supabase project. Its database-level two-account RLS tests passed, including cross-account update/delete and ownership-transfer denial; fixtures were rolled back. Do not infer these results for another Supabase project.
- Dashboard includes spend summaries, renewal list, inactivity signals, category overlap, savings simulation, search/filter, and JSON export. Inactivity and overlap are heuristics, not AI predictions or cancellation decisions.
- Legacy import validates records, excludes demo rows, caps batches, uses deterministic account-scoped IDs and conflict-safe inserts, and preserves browser data if persistence fails.
- Financial calculations use integer minor units and BigInt aggregation. Renewal dates use date-only calendar arithmetic with timezone regression coverage.
- Security headers and Node 24 GitHub Actions runtime pins are present on the integration branch.

## Live repository state

- Default branch: `main`, HEAD `4cd451402cc6189dbcdc83d7f0e8ac052ab93730`.
- Application integration branch: `feat/full-stack-subscription-workspace`, HEAD `ac0c02f00a3b1f4ca49abed24ebc204b5553bc45`.
- PR #1 remains open and draft, targeting `main`.
- PR #9 is the current security-remediation PR, targeting the application integration branch. Its current head is `1b6882b062dd17cc8d83788a006f4469e4f4efae`; the application-code fix was committed at `5049243eb2c661c36554fd7ee77c560db8fa8b34` and later PR commits are documentation-only.
- PR #9's GitHub Actions run #67 (run ID `50238044682`) completed successfully: clean `npm ci`, 21/21 regression tests, Next.js route type generation, TypeScript, ESLint without the previously reported unused-import warning, production build, and `npm audit --audit-level=moderate` with 0 vulnerabilities.
- npm still emits an upstream deprecation notice for the installed ESLint 9.39.5 package; it did not fail lint or CI and should be reviewed as a separate maintenance update.
- The Vercel Preview for application-fix commit `5049243eb2c661c36554fd7ee77c560db8fa8b34` is READY at `https://subscriptiq-9tsbtn4ln-abeezfaulad-5356.vercel.app`. Later documentation-only commits triggered additional Preview builds; the application-fix Preview remains READY. No authenticated browser E2E is claimed.
- Current Vercel production deployment is attached to `main` commit `4cd451402cc6189dbcdc83d7f0e8ac052ab93730`, not the current feature branch. Do not describe the new security fix as production deployed.
- Repository metadata initially returned five open PRs (#1, #5, #6, #7, #8); PR #9 was then opened, bringing the current total to six. No standalone open issues were returned.

## Remaining release gates

- Complete real-browser signup, email confirmation, login, session refresh, logout, password recovery, expired-link, and authenticated CRUD journeys with at least two controlled accounts.
- Review responsive behavior, keyboard navigation, focus visibility, and screen-reader semantics on the protected Preview.
- Supabase leaked-password protection was reported disabled in PR #1; enable it in Auth settings if supported by the active plan.
- Vercel OWASP Core Ruleset enforcement remains plan-limited (the prior configuration attempt returned HTTP 402); do not describe log-only rules as blocking protection.
- Review the `unrs-resolver` install-script approval warning before changing package-script policy.
- Confirm backups/PITR, retention, operational alerting, and incident response.
- Enable appropriate branch protection and required human review before merging to `main`.
- Multi-currency reporting, renewal notifications, provider integrations, automatic cancellation, payment processing, organization membership workflows, and server-enforced B2B entitlements remain incomplete.

## Verification policy

A feature is complete only when code, automated checks, runtime behavior, and relevant authorization/data boundaries have been tested. A passing build or READY Preview alone is not authenticated runtime or production verification. Do not apply migrations, change production data/secrets, disable Preview protection, merge, or promote to production without the required review and release authorization.


## Accessibility follow-up — 18 December 2026

- The subscription editor now uses the native HTML `<dialog>` modal API rather than a custom `div[role=dialog]` overlay.
- Browser modal behavior provides focus containment and background inertness; the service-name field receives initial focus; Escape and backdrop clicks dismiss the editor; effect cleanup closes the dialog to invoke native focus restoration.
- Regression checks verify the native dialog lifecycle contract and backdrop styling. GitHub Actions run #71 passed 23/23 tests, route type generation, TypeScript, ESLint, production build, and moderate-level npm audit (0 vulnerabilities).
- Vercel Preview for code commit `a8bfd902d57a6a04ec03450dfdbff674416e8aa8` reached READY. The Preview is SSO-protected; actual keyboard navigation, screen-reader announcements, focus restoration in supported browsers, and mobile assistive-technology behavior still need human verification. Automated static regression tests are not a substitute for that review.

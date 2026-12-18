# SubscriptIQ Roadmap

Last repository audit: 18 December 2026.

## Phase 0 — Integration and release hardening

- [x] Upgrade Next.js and matching eslint-config-next to 16.5.1.
- [x] Patch previously audited cross-spawn and minimatch dependencies.
- [x] Add regression tests, route type generation, TypeScript, ESLint, production build, and moderate-level npm audit to CI.
- [x] Integrate Node 24 GitHub Actions runtime pins on the application integration head.
- [ ] Fix the newly discovered semver advisory in the lockfile: update resolved 6.x to at least 6.3.2 and 7.x to at least 7.8.6 using npm; inspect dependency compatibility and audit output.
- [ ] Require a green run on the exact combined integration head after the lockfile fix.
- [ ] Remove the unused SubscriptionInput import warning and require warning-clean ESLint output.
- [ ] Reconcile PRs #5–#8 deliberately; verify exact head/base ancestry and avoid duplicate commits.
- [ ] Enable appropriate branch protection, required status checks, and independent review on main and integration branch.
- [ ] Obtain independent human review of PR #1 and the combined release candidate.

## Phase 1 — Personal subscription workspace

- [x] Protected dashboard loads the signed-in user's personal subscription rows.
- [x] Authenticated create, update, delete, search, and filter workflows.
- [x] Dedicated personal table and owner-scoped SELECT / INSERT / UPDATE / DELETE RLS policies.
- [x] One-time legacy browser import and JSON export.
- [x] Parser validation, payload/batch limits, and local-data preservation on failed import.
- [x] Retry-safe deterministic legacy IDs and conflict-safe inserts.
- [x] Integer-minor-unit financial aggregation and date-only renewal calculations with timezone regression coverage.
- [ ] Complete real-browser CRUD and session-isolation tests using two independent accounts.
- [ ] Verify signup, email confirmation, login, refresh, logout, password recovery, and expired links in a real browser.
- [ ] Verify accessibility and responsive behavior across phone, tablet, and desktop.

## Phase 2 — Authentication and operational security

- [ ] Verify Auth flows and owner isolation against the protected Preview.
- [ ] Enable leaked-password protection if supported by the active Supabase plan.
- [ ] Review/accept the Vercel OWASP Core Ruleset plan limitation.
- [ ] Review the unrs-resolver install-script approval warning.
- [ ] Confirm backups/PITR, retention, monitoring, and incident-response procedures.
- [ ] Verify production deployment and rollback procedures without promoting unreviewed code.

## Phase 3 — Subscription intelligence

- [ ] Make inactivity thresholds configurable and allow users to dismiss/confirm signals.
- [ ] Improve overlap categories and support user-defined grouping.
- [ ] Add multi-currency storage and explicit conversion/reporting rules.
- [ ] Add timezone-aware renewal presentation and notification preferences.
- [ ] Add notification delivery only after provider, consent, and delivery monitoring are defined.

## Phase 4 — B2B entitlement engine

- [ ] Add organization workspaces and membership-role lifecycle management.
- [ ] Define plans, feature entitlements, limits, and server-side resolution.
- [ ] Enforce entitlement checks in protected server/API operations.
- [ ] Add audit trails for plan, membership, and access changes.

## Phase 5 — Billing and integrations

- [ ] Select a payment provider and define supported regions/currencies.
- [ ] Implement verified, idempotent webhook handling.
- [ ] Map provider billing states to internal lifecycle states.
- [ ] Add external-service integrations only through official APIs and user authorization.
- [ ] Add operational monitoring and incident handling.

## Release criteria

Do not call a release production-ready until the final combined PR head has independent review, branch protections and required checks are active, CI passes without warnings or known vulnerabilities, authenticated browser journeys and RLS boundaries are tested, Auth security settings are addressed, secrets are protected, and the production deployment is explicitly verified.

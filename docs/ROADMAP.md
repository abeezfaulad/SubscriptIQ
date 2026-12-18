# SubscriptIQ Roadmap

Last updated: 18 December 2026.

## Phase 0 — Dependency and application release hardening

- [x] Upgrade Next.js and matching eslint-config-next to 16.5.1.
- [x] Patch previously audited cross-spawn and minimatch dependencies.
- [x] Integrate Node 24 GitHub Actions runtime pins.
- [x] Patch vulnerable semver lockfile resolutions: 6.3.1 → 6.3.2 and 7.8.5 → 7.8.6.
- [x] Remove the unused SubscriptionInput dashboard import.
- [x] Pass full GitHub Actions run #67 on PR #9 head: npm ci, 21 regression tests, route type generation, TypeScript, ESLint, production build, and moderate npm audit (0 vulnerabilities).
- [ ] Confirm the matching Vercel Preview reaches READY and review its deployment logs.
- [ ] Reconcile PRs #5–#8 against the current integration head without duplicate or stale-base changes.
- [ ] Obtain independent human review of PR #1 and the security-remediation PR.
- [ ] Enable branch protection and required status checks before merging.
- [ ] Verify the final production deployment after approved merge/promotion.

## Phase 1 — Personal subscription workspace

- [x] Protected dashboard loads the signed-in user's personal subscription rows.
- [x] Authenticated create, update, delete, search, and filter workflows.
- [x] Dedicated personal table and owner-scoped SELECT / INSERT / UPDATE / DELETE RLS policies.
- [x] One-time legacy browser import and JSON export.
- [x] Parser validation, payload/batch limits, and local-data preservation on failed import.
- [x] Retry-safe deterministic legacy IDs and conflict-safe inserts.
- [x] Integer-minor-unit financial aggregation and date-only renewal calculations with timezone regression coverage.
- [ ] Complete real-browser CRUD and session-isolation tests using two independent accounts.
- [ ] Verify accessibility and responsive behavior across phone, tablet, and desktop.

## Phase 2 — Authentication and operational security

- [ ] Verify signup, email confirmation, login, refresh, logout, password recovery, and expired links in a real browser.
- [ ] Enable leaked-password protection if supported by the active Supabase plan.
- [ ] Review/accept the Vercel OWASP Core Ruleset plan limitation.
- [ ] Review the unrs-resolver install-script approval warning.
- [ ] Confirm backups/PITR, retention, monitoring, and incident-response procedures.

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

Do not call a release production-ready until the final combined PR has independent review, branch protection and required checks are active, automated checks pass without known vulnerabilities, authenticated browser journeys and RLS boundaries are tested, Auth security settings are addressed, secrets are protected, and the production deployment is explicitly verified.


## Accessibility follow-up
- [x] Native subscription editor modal with browser-managed modal focus behavior and regression coverage.
- [ ] Human review of keyboard navigation, focus restoration, screen-reader announcements, and mobile behavior.

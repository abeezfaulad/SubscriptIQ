# SubscriptIQ Roadmap

## Phase 0 — Dependency and application release hardening

- [x] Upgrade Next.js and matching `eslint-config-next` to 16.5.1.
- [x] Patch audited `cross-spawn` and `minimatch` dependencies without force upgrades.
- [x] Pass route type generation, TypeScript, ESLint, production build, and moderate-level npm audit on the feature branch.
- [x] Add standard browser security headers and pin GitHub Actions to immutable action SHAs.
- [ ] Obtain independent human review and confirm the final PR head remains green.
- [ ] Reconcile open follow-up PRs #5–#7 into the integration line deliberately; do not assume PRs targeting the feature branch are included in PR #1.

## Phase 1 — Personal subscription workspace

- [x] Route signed-in users to the interactive dashboard and load their own rows.
- [x] Add authenticated create, update, delete, search, and filter workflows.
- [x] Persist records in a dedicated personal table rather than reusing the workspace schema.
- [x] Add owner-scoped SELECT / INSERT / UPDATE / DELETE RLS policies.
- [x] Add one-time legacy browser import and JSON export.
- [x] Add parser regression coverage and preserve local data when browser storage is unavailable.
- [x] Make legacy-import retries idempotent with stable account-scoped row IDs and conflict-safe inserts.
- [ ] Complete real-browser CRUD and session-isolation tests using two independent accounts.
- [ ] Verify signup, email confirmation, login, refresh, logout, password recovery, and expired links in a real browser.
- [ ] Verify accessibility and responsive behavior across phone, tablet, and desktop.

## Phase 2 — Authentication and operational security

- [ ] Verify signup, email confirmation, login, refresh, logout, password recovery, and expired links in a real browser.
- [ ] Enable leaked-password protection if supported by the active Supabase plan.
- [ ] Review and resolve or explicitly accept the Vercel OWASP Core Ruleset plan limitation.
- [ ] Review the `unrs-resolver` install-script approval warning before changing package policy.
- [ ] Confirm backups/PITR, retention, monitoring, and incident-response procedures.

## Phase 3 — Subscription intelligence

- [ ] Make inactivity thresholds configurable and let users dismiss/confirm signals.
- [ ] Improve overlap categories and support user-defined grouping.
- [ ] Add multi-currency storage and explicit conversion/reporting rules.
- [ ] Add timezone-aware renewal presentation.
- [ ] Add notification delivery only after a trusted provider, consent model, and delivery monitoring are defined.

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

Do not call a release production-ready until the final PR has independent review, automated checks pass, authenticated browser journeys and RLS boundaries are tested, Auth security settings are addressed, secrets are protected, and the production deployment is explicitly verified.

# SubscriptIQ Roadmap

## Phase 0 — Release security and verification gate

- [ ] Resolve all currently reported dependency advisories with a coordinated, non-force update of Next.js, matching `eslint-config-next`, and vulnerable transitive packages.
- [ ] Regenerate `web/package-lock.json` using the supported Node/npm toolchain and confirm a clean `npm ci`.
- [ ] Require `npm audit --audit-level=moderate` to pass; do not suppress or downgrade the gate.
- [ ] Re-run type generation, TypeScript, ESLint, production build, and available automated tests on the final PR head.
- [ ] Verify the Preview environment variables and run authenticated browser tests before considering the Supabase-backed workspace release-ready.

## Phase 1 — Stable MVP dashboard

- [ ] Confirm dashboard route renders the interactive client component.
- [ ] Confirm dashboard stylesheet is imported and no global CSS conflict breaks it.
- [ ] Verify responsive layout at phone, tablet, laptop, and desktop sizes.
- [ ] Verify add, edit, remove, search, and filter subscription flows against a live test database.
- [ ] Test spend calculations, category breakdown, leak threshold, overlap signals, savings scenarios, and renewal ordering.
- [ ] Clearly label sample/demo records.

## Phase 2 — Reliable authentication

- [ ] Verify custom SMTP sender domain and provider credentials.
- [ ] Verify Confirm signup template uses the correct Supabase confirmation URL.
- [ ] Verify production Site URL and callback allowlist.
- [ ] Test signup, confirmation, login, refresh, logout, and expired/invalid links.
- [ ] Review auth logs and provider delivery logs for failures.

## Phase 3 — Persistent personal data

- [x] Add an initial personal-subscription PostgreSQL schema and migration on the full-stack feature branch.
- [x] Add owner-scoped RLS policies for select, insert, update, and delete.
- [x] Add authenticated server-side create, read, update, and delete paths.
- [x] Replace the dashboard's local-only source of truth with server-loaded Supabase records.
- [ ] Apply the migration to the connected Supabase project and verify the resulting schema.
- [ ] Run two-account RLS isolation tests and verify cross-device behavior.
- [x] Add a guarded one-time import path for valid existing browser-local records; remove the browser copy only after successful persistence.
- [ ] Verify the legacy import path with representative and malformed browser data.
- [ ] Test that users cannot read or change another user's records.

## Phase 4 — Subscription intelligence improvements

- [ ] Make inactivity threshold configurable.
- [ ] Let users confirm or dismiss leak suggestions.
- [ ] Improve overlap categories and allow manual grouping.
- [ ] Add currency and billing-cycle handling.
- [ ] Add timezone-aware renewal presentation.
- [ ] Add notification delivery only after a trusted provider and consent model are configured.

## Phase 5 — B2B Entitlement Engine

- [ ] Add organization workspaces and membership roles.
- [ ] Add plans, features, limits, and entitlement rules.
- [ ] Add customer subscription lifecycle management.
- [ ] Implement a server-side entitlement resolver.
- [ ] Enforce feature access in protected server/API operations.
- [ ] Add audit trails for important plan and access changes.

## Phase 6 — Billing and integrations

- [ ] Select a payment provider and define supported regions/currencies.
- [ ] Implement verified webhook handling and idempotency.
- [ ] Map provider billing states to internal subscription states.
- [ ] Add external-service integrations only where supported by official APIs and user authorization.
- [ ] Add operational monitoring and incident handling.

## Release criteria

A release should not be considered production-ready until build checks pass, core flows have been tested, RLS and authorization have been reviewed, secrets are protected, and the production deployment is verified.

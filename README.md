# SubscriptIQ

**Subscription intelligence and management for individuals and businesses.**

SubscriptIQ helps people understand recurring subscriptions, identify potentially wasted spending, compare overlapping services, plan renewals, and estimate savings. Its business-facing direction adds subscription plans and feature entitlements for SaaS providers.

> **Project status (16 December 2026):** The development line contains a Supabase-backed personal workspace with authenticated subscription CRUD, owner-scoped RLS, retry-safe legacy import/export, integer-minor-unit financial aggregation, date-only renewal handling, and automated regression coverage. The integration branch is `feat/full-stack-subscription-workspace` (HEAD `e8618c8c4eebcaa3ad9f93fd3e3b94986d0efe3a`); PR #1 remains open and draft against `main`. Follow-up PRs #5–#8 remain open against the integration branch. PR #7's GitHub Actions run #65 passed its configured checks, but its logs show 21 regression tests, one ESLint unused-import warning, and a Node 20 action-runtime deprecation warning because the separate PR #5 workflow update is not yet in the integration branch. Authenticated browser journeys, two-account isolation, independent review, accessibility review, branch protection, and operational security gates remain release blockers. Supabase leaked-password protection was reported disabled; Vercel's OWASP Core Ruleset remains plan-limited. See [the 16 December handoff](docs/DAILY_PROGRESS_2026-12-16.md). Organization billing, production B2B entitlements, and provider-side integrations remain future work.

## Product areas

- **Overview:** recurring spend, yearly estimate, active subscriptions, potential spending leaks, category breakdown, and upcoming renewals.
- **Subscriptions:** add, inspect, search, filter, update usage information, and remove tracked services.
- **Subscription Guardian:** highlights potentially unused subscriptions and categories with overlapping services.
- **Savings Simulator:** models hypothetical savings when a user considers removing a subscription.
- **Renewal Center:** shows upcoming renewal dates and estimated costs.
- **Entitlements:** previews how plan tiers can map to product features and limits.
- **Privacy & Data:** explains local data handling and provides data export controls where implemented.

## Technology direction

- Next.js App Router
- React and TypeScript
- Tailwind CSS and project-specific CSS
- Supabase Auth using `@supabase/ssr` and `@supabase/supabase-js`
- Supabase PostgreSQL and Row Level Security for personal subscription records (implemented on the feature branch; release gates remain)
- Vercel deployment

## Local development

Use the committed lockfile for a reproducible install:

```bash
cd web
npm ci
cp .env.example .env.local # if the example file exists; otherwise create .env.local with the variables below
npm run dev
```

Required local variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

Use only a Supabase publishable key in browser-visible configuration. Never place a service-role key in `NEXT_PUBLIC_*` variables. Open <http://localhost:3000>.

## Verification

Run the same checks used by the repository workflow before proposing code changes:

```bash
cd web
npm ci
npm test
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
npm audit --audit-level=moderate
git diff --check
```

These commands validate the local package and build. They do not replace real Supabase authorization tests, browser-based Auth journeys, or deployment verification.

## Database setup and migrations

Review [Persistent workspace setup](docs/PERSISTENT_WORKSPACE.md) and the SQL files under `supabase/migrations/` before configuring a database. Apply migrations only to an explicitly selected development/test project after backup and schema review. Do not apply them to production as part of routine setup or this handoff.

## Documentation

- [Product overview](docs/PROJECT_OVERVIEW.md)
- [Features and behavior](docs/FEATURES.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Authentication and Supabase](docs/AUTHENTICATION.md)
- [Dashboard UI and navigation](docs/DASHBOARD_UI.md)
- [Development and deployment](docs/DEVELOPMENT.md)
- [Data model and security](docs/DATA_MODEL_AND_SECURITY.md)
- [Persistent workspace setup](docs/PERSISTENT_WORKSPACE.md)
- [Known limitations](docs/KNOWN_LIMITATIONS.md)
- [Roadmap](docs/ROADMAP.md)

## Important terminology

- **Subscription:** a service a person or organization pays for on a recurring basis.
- **Renewal:** the next expected billing date.
- **Potential leak:** a subscription that appears unused based on its last-used date; this is an alert for review, not proof that the subscription should be cancelled.
- **Overlap:** two or more services in the same or similar categories; this is a comparison signal, not proof that one is redundant.
- **Entitlement:** permission to use a feature, usually determined by an active plan, limits, and subscription state.

## Security note

Never commit `.env`, `.env.local`, API keys, SMTP passwords, Supabase secret/service-role keys, access tokens, or user credentials. Browser-exposed Supabase keys must be publishable keys, and database access must be restricted with correctly designed Row Level Security policies.

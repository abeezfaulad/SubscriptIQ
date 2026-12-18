# SubscriptIQ

**Subscription intelligence and management for individuals and businesses.**

SubscriptIQ helps people understand recurring subscriptions, identify potentially wasted spending, compare overlapping services, plan renewals, and estimate savings. Its business-facing direction adds subscription plans and feature entitlements for SaaS providers.

> **Project status (18 December 2026):** The personal workspace implementation is on `feat/full-stack-subscription-workspace`; PR #1 remains open and draft against `main`. The current integration head is `ac0c02f00a3b1f4ca49abed24ebc204b5553bc45`. Its Node 24 Actions update was integrated, and GitHub Actions run #66 passed install, 21 regression tests, Next.js route type generation, TypeScript, ESLint, and production build. The run failed at dependency audit: `semver` 6.3.1 and 7.8.5 are affected by GHSA-rfgr-cjwv-66j6 (fixed in 6.3.2 and 7.8.6 respectively). Do not call this head green until the lockfile is regenerated and the audit passes. Authenticated browser journeys, two-account isolation, independent review, accessibility review, and operational security gates remain open. See [the 18 December handoff](docs/DAILY_PROGRESS_2026-12-18.md). Organization billing, production B2B entitlements, and provider-side integrations remain future work.

## Product areas

- **Overview:** recurring spend, yearly estimate, active subscriptions, potential spending leaks, category breakdown, and upcoming renewals.
- **Subscriptions:** add, inspect, search, filter, update usage information, and remove tracked services.
- **Subscription Guardian:** highlights potentially unused subscriptions and categories with overlapping services.
- **Savings Simulator:** models hypothetical savings when a user considers removing a subscription.
- **Renewal Center:** shows upcoming renewal dates and estimated costs.
- **Entitlements:** previews how plan tiers can map to product features and limits.
- **Privacy & Data:** explains data handling and provides export controls.

## Technology

- Next.js App Router, React, TypeScript
- Tailwind CSS and project-specific CSS
- Supabase Auth using `@supabase/ssr` and `@supabase/supabase-js`
- Supabase PostgreSQL and Row Level Security for personal subscription records (feature branch; release gates remain)
- Vercel deployment

## Local development

Create `web/.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`. Keep it out of version control. Use only a publishable key in browser-visible configuration; never put a service-role key in a `NEXT_PUBLIC_*` variable.

```bash
cd web
npm ci
npm run dev
```

Open http://localhost:3000.

## Verification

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

The commands above are the configured local checks. A successful build does not replace authenticated browser journeys, two-account authorization tests, or deployment verification. If audit fails, inspect the full npm audit path and update the lockfile to patched versions without force-upgrading unrelated dependencies.

## Database setup and migrations

Review [Persistent workspace setup](docs/PERSISTENT_WORKSPACE.md) and SQL files under `supabase/migrations/` before configuring a database. Apply migrations only to an explicitly selected development/test project after backup and schema review. Never apply them to production as part of routine setup or this handoff.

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

- **Potential leak:** an inactivity signal for user review, not proof a subscription should be cancelled.
- **Overlap:** a category match for comparison, not proof services are redundant.
- **Entitlement:** permission to use a feature, normally determined by plan, limits, and subscription state.

## Security

Never commit environment files, API keys, SMTP passwords, Supabase secret/service-role keys, access tokens, or user credentials. Database access must be restricted by correctly designed Row Level Security policies.

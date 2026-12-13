# SubscriptIQ

**Subscription intelligence and management for individuals and businesses.**

SubscriptIQ helps people understand recurring subscriptions, identify potentially wasted spending, compare overlapping services, plan renewals, and estimate savings. Its business-facing direction adds subscription plans and feature entitlements for SaaS providers.

> **Project status (12 December 2026):** Personal subscription persistence and workspace RLS hardening are implemented on the feature branch. Three Supabase migrations are applied; database-level two-account RLS simulations pass with all fixtures rolled back. Next.js and eslint-config-next are upgraded to 16.5.1, cross-spawn to 7.1.2, and minimatch to 11.0.12. The latest CI run passes type generation, TypeScript, ESLint, production build, and npm audit with **0 vulnerabilities**. The Vercel Preview deployment is READY. Supabase leaked-password protection and authenticated browser E2E tests remain open; Vercel's OWASP Core Ruleset requires a plan change. This branch is not production-release approved. See [the engineering handoff](docs/DAILY_PROGRESS_2026-12-12.md). Organization billing, production B2B entitlements, and provider-side subscription integrations remain future work.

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

```bash
cd web
npm install
npm run dev
```

Open <http://localhost:3000>.

## Verification

Run these before committing:

```bash
cd web
npx next typegen
npx tsc --noEmit
npm run build
git diff --check
```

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

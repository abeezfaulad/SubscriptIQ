# Technical Architecture

## Current application structure

The web application is a Next.js App Router project under `web/`:

- `src/app/`: routes, Server Components, Client Components, Route Handlers, and Server Actions.
- `src/app/dashboard/`: protected dashboard UI and authenticated subscription mutations.
- `src/lib/supabase/`: browser and request-scoped server clients plus session refresh.
- `src/proxy.ts`: Next.js 16 proxy entry point.
- `supabase/migrations/`: versioned PostgreSQL schema and RLS changes.
- `.github/workflows/web-checks.yml`: type generation, typecheck, lint, build, and dependency audit.

## Request and rendering flow

1. The root proxy refreshes the Supabase session using a request-scoped server client and propagates cookie updates.
2. Login and signup Server Actions call Supabase Auth.
3. The email callback exchanges the PKCE authorization code for a session.
4. The `/dashboard` Server Component verifies claims before rendering protected content.
5. It loads the signed-in account's subscription rows through the authenticated Supabase server client.
6. The dashboard Client Component owns interactive UI state and invokes Server Actions for create, update, delete, and guarded legacy import.
7. PostgreSQL Row Level Security independently scopes each row to its authenticated owner.

## Dashboard component boundary

`src/app/dashboard/page.tsx` remains a Server Component responsible for identity verification and initial data loading. It passes only the user's email, subscription records, and database-readiness state to `dashboard-client.tsx`.

`dashboard-client.tsx` handles interaction and presentation. It must not contain privileged authorization logic or secret keys. Every mutation is revalidated in a Server Action and constrained by both the authenticated user ID and database RLS.

## Supabase client separation

- Browser client: `createBrowserClient` from `@supabase/ssr` for browser-side auth flows where needed.
- Server client: `createServerClient` from `@supabase/ssr` with Next.js cookies for Server Components, Server Actions, and Route Handlers.
- Proxy helper: creates a fresh server client per request and refreshes session cookies.

Never keep a request-scoped Supabase client in module-global state. Normal user operations must use the user-scoped client; do not introduce service-role access into the dashboard path.

## Current persistent data flow

```text
Browser dashboard
      |
      v
Next.js Server Component / Server Actions
      |
      v
Supabase Auth — verified user identity
      |
      v
User-scoped Supabase server client
      |
      v
PostgreSQL subscriptions table + owner-scoped RLS
```

The feature branch includes the migration that defines the `public.subscriptions` table, indexes, update timestamp trigger, and authenticated owner policies. The migration is source code only until applied to a Supabase project. Cross-account isolation, live CRUD, and cross-device behavior remain unverified until tested against a dedicated test project.

## Product boundary

The dashboard's Subscription Guardian, Savings Simulator, renewal insights, and entitlement preview are application-level features. The entitlement preview is not a production B2B authorization engine. Organization membership, plan entitlements, billing webhooks, and provider integrations require separate schema, trusted server-side authorization, and operational verification.

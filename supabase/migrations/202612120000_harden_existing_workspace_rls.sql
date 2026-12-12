-- Repair the existing workspace data model's RLS predicates and least-privilege grants.
-- This migration intentionally does not alter or delete user data.
-- It is safe on a fresh project: workspace-specific changes run only when those tables exist.

do $migration$
begin
  if to_regclass('public.entitlements') is not null and to_regclass('public.workspace_members') is not null then
    execute 'alter table public.entitlements enable row level security';
    execute 'drop policy if exists "Members can view entitlements" on public.entitlements';
    execute $policy$
      create policy "Members can view entitlements"
      on public.entitlements for select to authenticated
      using (exists (
        select 1 from public.workspace_members m
        where m.workspace_id = entitlements.workspace_id
          and m.user_id = (select auth.uid())
      ))
    $policy$;
  end if;

  if to_regclass('public.plans') is not null and to_regclass('public.workspace_members') is not null then
    execute 'alter table public.plans enable row level security';
    execute 'drop policy if exists "Members can view plans" on public.plans';
    execute $policy$
      create policy "Members can view plans"
      on public.plans for select to authenticated
      using (exists (
        select 1 from public.workspace_members m
        where m.workspace_id = plans.workspace_id
          and m.user_id = (select auth.uid())
      ))
    $policy$;
  end if;

  if to_regclass('public.renewal_reminders') is not null and to_regclass('public.workspace_members') is not null then
    execute 'alter table public.renewal_reminders enable row level security';
    execute 'drop policy if exists "Members can view renewal reminders" on public.renewal_reminders';
    execute $policy$
      create policy "Members can view renewal reminders"
      on public.renewal_reminders for select to authenticated
      using (exists (
        select 1 from public.workspace_members m
        where m.workspace_id = renewal_reminders.workspace_id
          and m.user_id = (select auth.uid())
      ))
    $policy$;
  end if;

  if to_regclass('public.subscriptions') is not null
     and to_regclass('public.workspace_members') is not null
     and exists (select 1 from information_schema.columns where table_schema='public' and table_name='subscriptions' and column_name='workspace_id') then
    execute 'alter table public.subscriptions enable row level security';
    execute 'drop policy if exists "Members can view subscriptions" on public.subscriptions';
    execute $policy$
      create policy "Members can view subscriptions"
      on public.subscriptions for select to authenticated
      using (exists (
        select 1 from public.workspace_members m
        where m.workspace_id = subscriptions.workspace_id
          and m.user_id = (select auth.uid())
      ))
    $policy$;
  end if;

  if to_regclass('public.workspaces') is not null and to_regclass('public.workspace_members') is not null then
    execute 'alter table public.workspaces enable row level security';
    execute 'drop policy if exists "Owners and members can view workspaces" on public.workspaces';
    execute $policy$
      create policy "Owners and members can view workspaces"
      on public.workspaces for select to authenticated
      using (
        workspaces.owner_id = (select auth.uid())
        or exists (
          select 1 from public.workspace_members m
          where m.workspace_id = workspaces.id
            and m.user_id = (select auth.uid())
        )
      )
    $policy$;
  end if;

  if to_regclass('public.renewal_reminders') is not null
     and exists (select 1 from information_schema.columns where table_schema='public' and table_name='renewal_reminders' and column_name='subscription_id') then
    execute 'create index if not exists renewal_reminders_subscription_id_idx on public.renewal_reminders (subscription_id)';
  end if;
  if to_regclass('public.subscriptions') is not null
     and exists (select 1 from information_schema.columns where table_schema='public' and table_name='subscriptions' and column_name='workspace_id')
     and exists (select 1 from information_schema.columns where table_schema='public' and table_name='subscriptions' and column_name='plan_id') then
    execute 'create index if not exists subscriptions_workspace_plan_idx on public.subscriptions (workspace_id, plan_id)';
  end if;
  if to_regclass('public.workspaces') is not null
     and exists (select 1 from information_schema.columns where table_schema='public' and table_name='workspaces' and column_name='owner_id') then
    execute 'create index if not exists workspaces_owner_id_idx on public.workspaces (owner_id)';
  end if;
end
$migration$;

-- RLS does not constrain TRUNCATE, TRIGGER, or REFERENCES privileges.
-- Remove all direct table access from anon and keep authenticated access to row-level DML only.
revoke all privileges on all tables in schema public from anon;
revoke all privileges on all sequences in schema public from anon;
revoke usage on schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Prevent future tables/sequences from inheriting broad anon grants.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role supabase_admin in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke truncate, references, trigger on tables from authenticated;
alter default privileges for role supabase_admin in schema public revoke truncate, references, trigger on tables from authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon;
alter default privileges for role supabase_admin in schema public revoke all on sequences from anon;

-- No public RPC functions exist in the current schema. Require explicit grants for future public functions.
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges for role supabase_admin in schema public revoke execute on functions from public, anon, authenticated;

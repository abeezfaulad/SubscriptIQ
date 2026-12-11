-- SubscriptIQ personal subscription persistence.
-- Apply this migration to the Supabase project before enabling cloud-backed workspaces.

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  category text not null check (char_length(trim(category)) between 1 and 60),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  next_renewal_at date not null,
  last_used_at date,
  status text not null default 'active' check (status in ('active', 'trial', 'past_due', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_user_renewal_idx
  on public.subscriptions (user_id, next_renewal_at)
  where status in ('active', 'trial', 'past_due');

create index if not exists subscriptions_user_category_idx
  on public.subscriptions (user_id, category);

create or replace function public.set_subscriptiq_subscription_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $subscriptiq$
begin
  new.updated_at = now();
  return new;
end;
$subscriptiq$;

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_subscriptiq_subscription_updated_at();

alter table public.subscriptions enable row level security;

drop policy if exists "Users can read their own subscriptions" on public.subscriptions;
create policy "Users can read their own subscriptions"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own subscriptions" on public.subscriptions;
create policy "Users can insert their own subscriptions"
  on public.subscriptions for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own subscriptions" on public.subscriptions;
create policy "Users can update their own subscriptions"
  on public.subscriptions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own subscriptions" on public.subscriptions;
create policy "Users can delete their own subscriptions"
  on public.subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.subscriptions to authenticated;

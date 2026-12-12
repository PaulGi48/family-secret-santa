-- Family Secret Santa 2026
-- Run this entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  family_group text,
  pin_hash text not null,
  access_token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  giver_id uuid primary key references public.participants(id) on delete cascade,
  recipient_id uuid not null unique references public.participants(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint assignments_no_self check (giver_id <> recipient_id)
);

-- All access is server-side through the service-role key. Do not expose these tables
-- through an anon/authenticated client. The API only returns an individual's own match.
alter table public.participants enable row level security;
alter table public.assignments enable row level security;

revoke all on public.participants from anon, authenticated;
revoke all on public.assignments from anon, authenticated;

-- Transactional replacement: either every assignment is saved, or none are.
create or replace function public.replace_secret_santa_assignments(p_assignments jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Supabase's safe-update setting rejects unrestricted deletes.
  delete from public.assignments where true;
  insert into public.assignments (giver_id, recipient_id)
  select (item->>'giver_id')::uuid, (item->>'recipient_id')::uuid
  from jsonb_array_elements(p_assignments) as item;
end;
$$;

revoke all on function public.replace_secret_santa_assignments(jsonb) from public, anon, authenticated;
grant execute on function public.replace_secret_santa_assignments(jsonb) to service_role;

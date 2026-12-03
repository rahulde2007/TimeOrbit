create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  timezone text not null default 'UTC',
  clock_format text not null default '12h'
    check (clock_format in ('12h', '24h')),
  theme text not null default 'system'
    check (theme in ('system', 'light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.alarms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 100),
  time_of_day time without time zone not null,
  days_of_week smallint[] not null default '{}'::smallint[]
    check (days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  timezone text not null default 'UTC',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  remind_at timestamptz not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists user_preferences_set_updated_at
  on public.user_preferences;
create trigger user_preferences_set_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

drop trigger if exists alarms_set_updated_at on public.alarms;
create trigger alarms_set_updated_at
  before update on public.alarms
  for each row execute function public.set_updated_at();

drop trigger if exists reminders_set_updated_at on public.reminders;
create trigger reminders_set_updated_at
  before update on public.reminders
  for each row execute function public.set_updated_at();

alter table public.user_preferences enable row level security;
alter table public.alarms enable row level security;
alter table public.reminders enable row level security;

grant select, insert, update, delete
  on public.user_preferences, public.alarms, public.reminders
  to authenticated;

drop policy if exists user_preferences_owner_access
  on public.user_preferences;
create policy user_preferences_owner_access
  on public.user_preferences
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists alarms_owner_access on public.alarms;
create policy alarms_owner_access
  on public.alarms
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists reminders_owner_access on public.reminders;
create policy reminders_owner_access
  on public.reminders
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

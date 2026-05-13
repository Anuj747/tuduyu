-- Run this in the Supabase SQL editor for tuduyu.
-- It creates user-owned tasks, notifications, and profile settings.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  theme text not null default 'purple' check (theme in ('purple', 'blue', 'red', 'green', 'orange')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id bigint,
  title text not null,
  description text not null default '',
  deadline timestamptz not null,
  completed boolean not null default false,
  status text not null default 'todo' check (status in ('todo', 'inprogress', 'done')),
  tags text[] not null default array['General']::text[],
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.tasks
  add column if not exists project_id bigint;

do $$
begin
  if not exists (
    select 1
    from information_schema.table_constraints
    where constraint_schema = 'public'
      and table_name = 'tasks'
      and constraint_name = 'tasks_project_id_fkey'
  ) then
    alter table public.tasks
      add constraint tasks_project_id_fkey
      foreign key (project_id)
      references public.projects(id)
      on delete set null;
  end if;
end;
$$;

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'system' check (type in ('task', 'reminder', 'system')),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.projects enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Profiles are user-owned" on public.profiles;
create policy "Profiles are user-owned"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Tasks are user-owned" on public.tasks;
create policy "Tasks are user-owned"
  on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Projects are user-owned" on public.projects;
create policy "Projects are user-owned"
  on public.projects
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Notifications are user-owned" on public.notifications;
create policy "Notifications are user-owned"
  on public.notifications
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create index if not exists tasks_user_status_idx on public.tasks(user_id, status);
create index if not exists tasks_user_deadline_idx on public.tasks(user_id, deadline);
create index if not exists tasks_project_idx on public.tasks(project_id);
create index if not exists projects_user_created_idx on public.projects(user_id, created_at desc);
create index if not exists notifications_user_created_idx on public.notifications(user_id, created_at desc);

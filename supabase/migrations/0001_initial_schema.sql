-- Bugloom PostgreSQL / Supabase Initial Schema
-- Enforces strict project-level tenant isolation via Row-Level Security (RLS)

create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text not null default '',
  environment text not null default 'production',
  allowed_domains text[] not null default '{}',
  retention_days integer not null default 30 check (retention_days > 0 and retention_days <= 365),
  mask_all_inputs boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_api_keys (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  scope text not null check (scope in ('ingest_write_only', 'management')),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id text primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  environment text not null default 'production',
  release text,
  url text not null default '',
  user_agent text not null default '',
  viewport_width integer not null default 1280,
  viewport_height integer not null default 720,
  started_at timestamptz not null default now(),
  ended_at timestamptz not null default now(),
  event_count integer not null default 0,
  error_count integer not null default 0,
  has_network_failure boolean not null default false
);

create table if not exists public.session_events (
  id bigint generated always as identity primary key,
  session_id text not null references public.sessions(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  sequence integer not null,
  event_id text not null,
  timestamp_ms bigint not null,
  event_type text not null,
  url text not null default '',
  payload jsonb not null,
  unique (session_id, sequence)
);

create table if not exists public.error_issues (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  fingerprint text not null,
  title text not null,
  message text not null,
  stack text,
  status text not null default 'open' check (status in ('open', 'investigating', 'resolved', 'ignored')),
  occurrences integer not null default 1,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  affected_pages text[] not null default '{}',
  session_ids text[] not null default '{}',
  unique (project_id, fingerprint)
);

create table if not exists public.investigations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  session_id text references public.sessions(id) on delete set null,
  issue_id uuid references public.error_issues(id) on delete set null,
  title text not null,
  notes text not null default '',
  resolution_summary text not null default '',
  status text not null default 'investigating' check (status in ('open', 'investigating', 'resolved', 'ignored')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  investigation_id uuid not null references public.investigations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  token text not null unique,
  password_hash text,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.projects enable row level security;
alter table public.project_api_keys enable row level security;
alter table public.sessions enable row level security;
alter table public.session_events enable row level security;
alter table public.error_issues enable row level security;
alter table public.investigations enable row level security;
alter table public.share_links enable row level security;

create policy "Project owners manage their projects"
  on public.projects for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Project owners access project resources"
  on public.sessions for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

create policy "Project owners access session events"
  on public.session_events for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

create policy "Project owners access error issues"
  on public.error_issues for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

create policy "Project owners access investigations"
  on public.investigations for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

-- Bugloom Migration 0002: Source Maps, Audit Log, and Retention Cleanup

create table if not exists public.source_maps (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  release text not null,
  file_url text not null,
  map_json jsonb not null,
  created_at timestamptz not null default now(),
  unique (project_id, release, file_url)
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.source_maps enable row level security;
alter table public.audit_logs enable row level security;

-- Source maps are write-only via authenticated upload and never exposed publicly
create policy "Project owners manage source maps"
  on public.source_maps for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

create policy "Project owners view audit logs"
  on public.audit_logs for select
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

-- Retention cleanup helper (can be invoked via pg_cron or scheduled edge function)
create or replace function public.purge_expired_sessions()
returns integer
language plpgsql
security definer
as $$
declare
  deleted_count integer;
begin
  with deleted as (
    delete from public.sessions s
    using public.projects p
    where s.project_id = p.id
      and s.started_at < now() - make_interval(days => p.retention_days)
    returning s.id
  )
  select count(*) into deleted_count from deleted;
  return deleted_count;
end;
$$;

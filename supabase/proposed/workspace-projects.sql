-- Workspace projects (proposed, not applied). Additive: seven new tables and
-- one helper function. No existing object is changed.
--
-- These tables are the server form of the Studio's local data model
-- (src/survey/studio/model.ts). docs/WORKSPACE.md maps each type to its table.
-- An organisation is identified the way the rebuilt workspaces identify it:
-- org_id is the id of an NGO, a programme organisation or a review office, and
-- public.nx_is_member(org_id) says whether the signed-in person belongs to it
-- (supabase/migrations/20261115100000_rebuild_foundations.sql). org_id carries
-- no foreign key for the same reason nx_channels.org_id carries none: it points
-- at one of three tables.
--
-- ws_projects          one row per project.
-- ws_datasets          a project's tables: name, where it came from, columns.
-- ws_dataset_rows      a dataset's rows, in chunks of up to 1,000, as JSON arrays
--                      in column order. Chunks keep a 5,000-row dataset to five
--                      writes and keep any single row far below the 1 GB limit.
-- ws_layers            a project's map layers, in drawing order.
-- ws_saved_queries     read-only SQL kept with a project.
-- ws_dashboards        a dashboard and its tiles (tiles are recipes, stored as JSON).
-- ws_model_runs        a record of each model run: model, version, exact inputs,
--                      output, who ran it and when. Append-only.
--
-- Access: every member of the organisation reads its projects. A member writes
-- what they created; the organisation's leads write anything. Model runs can be
-- added and read, never edited. Deleting a project removes everything under it.

create table if not exists public.ws_projects (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  name text not null check (length(name) between 1 and 60),
  basemap text not null default 'plain' check (basemap in ('plain', 'streets')),
  map_view jsonb,                                   -- { "center": [lon, lat], "zoom": n } or null
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, name)
);
create index if not exists ws_projects_org on public.ws_projects (org_id, updated_at desc);

create table if not exists public.ws_datasets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.ws_projects(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  origin jsonb not null,                            -- { "kind": "csv" | "sample" | "sql", ... }
  columns jsonb not null,                           -- [{ "key", "label", "type", "unit"? }]
  row_count integer not null default 0 check (row_count between 0 and 5000),
  note text check (length(note) <= 400),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  unique (project_id, name)
);

create table if not exists public.ws_dataset_rows (
  dataset_id uuid not null references public.ws_datasets(id) on delete cascade,
  chunk integer not null check (chunk >= 0),
  rows jsonb not null check (jsonb_typeof(rows) = 'array' and jsonb_array_length(rows) <= 1000),
  primary key (dataset_id, chunk)
);

create table if not exists public.ws_layers (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.ws_projects(id) on delete cascade,
  dataset_id uuid not null references public.ws_datasets(id) on delete cascade,
  position integer not null default 0,              -- 0 is drawn on top
  name text not null check (length(name) between 1 and 60),
  kind text not null check (kind in ('points', 'heat', 'grid')),
  lat_column text not null,
  lon_column text not null,
  field text,                                       -- colour column (points) or measured column (heat, grid)
  agg text not null default 'mean' check (agg in ('sum', 'mean')),
  color text not null check (color ~ '^#[0-9a-f]{6}$'),
  size numeric not null,
  opacity numeric not null check (opacity > 0 and opacity <= 1),
  visible boolean not null default true,
  filter jsonb,                                     -- { "column", "op", "value" } or null
  created_at timestamptz not null default now()
);
create index if not exists ws_layers_project on public.ws_layers (project_id, position);

create table if not exists public.ws_saved_queries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.ws_projects(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  sql text not null check (length(sql) <= 20000),
  created_by uuid not null default auth.uid() references auth.users(id),
  updated_at timestamptz not null default now(),
  unique (project_id, name)
);

create table if not exists public.ws_dashboards (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.ws_projects(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  position integer not null default 0,
  tiles jsonb not null default '[]'::jsonb check (jsonb_typeof(tiles) = 'array' and jsonb_array_length(tiles) <= 16),
  created_by uuid not null default auth.uid() references auth.users(id),
  updated_at timestamptz not null default now()
);
create index if not exists ws_dashboards_project on public.ws_dashboards (project_id, position);

create table if not exists public.ws_model_runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.ws_projects(id) on delete cascade,
  model_id text not null,                           -- ModelSpec.id in src/lib/models/registry.ts
  model_name text not null,
  model_version text not null,
  inputs jsonb not null,                            -- the exact input the model was given
  input_sources jsonb not null default '[]'::jsonb, -- where each input came from, in words
  input_dataset_ids uuid[] not null default '{}',   -- lineage: the datasets the inputs were read from
  ok boolean not null,
  output jsonb,
  reason text,
  warnings jsonb not null default '[]'::jsonb,
  duration_ms numeric not null default 0,
  run_by uuid not null default auth.uid() references auth.users(id),
  run_at timestamptz not null default now(),
  check ((ok and output is not null) or (not ok and reason is not null))
);
create index if not exists ws_model_runs_project on public.ws_model_runs (project_id, run_at desc);

-- Membership of a project's organisation, looked up once for the child tables.
create or replace function public.ws_can_read_project(p_project uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from ws_projects p where p.id = p_project and nx_is_member(p.org_id));
$$;
revoke all on function public.ws_can_read_project(uuid) from public, anon;
grant execute on function public.ws_can_read_project(uuid) to authenticated;

-- May the signed-in person change this project: they created it, or they lead its organisation.
create or replace function public.ws_can_write_project(p_project uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from ws_projects p
     where p.id = p_project and nx_is_member(p.org_id)
       and (p.created_by = auth.uid()
            or exists (select 1 from nx_my_workspaces() w where w.org_id = p.org_id and w.role in ('admin', 'lead', 'owner'))));
$$;
revoke all on function public.ws_can_write_project(uuid) from public, anon;
grant execute on function public.ws_can_write_project(uuid) to authenticated;

alter table public.ws_projects enable row level security;
alter table public.ws_datasets enable row level security;
alter table public.ws_dataset_rows enable row level security;
alter table public.ws_layers enable row level security;
alter table public.ws_saved_queries enable row level security;
alter table public.ws_dashboards enable row level security;
alter table public.ws_model_runs enable row level security;

create policy ws_projects_read on public.ws_projects for select to authenticated using (public.nx_is_member(org_id));
create policy ws_projects_add on public.ws_projects for insert to authenticated with check (public.nx_is_member(org_id) and created_by = auth.uid());
create policy ws_projects_change on public.ws_projects for update to authenticated using (public.ws_can_write_project(id)) with check (public.nx_is_member(org_id));
create policy ws_projects_remove on public.ws_projects for delete to authenticated using (public.ws_can_write_project(id));

create policy ws_datasets_read on public.ws_datasets for select to authenticated using (public.ws_can_read_project(project_id));
create policy ws_datasets_write on public.ws_datasets for all to authenticated using (public.ws_can_write_project(project_id)) with check (public.ws_can_write_project(project_id));

create policy ws_dataset_rows_read on public.ws_dataset_rows for select to authenticated
  using (exists (select 1 from public.ws_datasets d where d.id = dataset_id and public.ws_can_read_project(d.project_id)));
create policy ws_dataset_rows_write on public.ws_dataset_rows for all to authenticated
  using (exists (select 1 from public.ws_datasets d where d.id = dataset_id and public.ws_can_write_project(d.project_id)))
  with check (exists (select 1 from public.ws_datasets d where d.id = dataset_id and public.ws_can_write_project(d.project_id)));

create policy ws_layers_read on public.ws_layers for select to authenticated using (public.ws_can_read_project(project_id));
create policy ws_layers_write on public.ws_layers for all to authenticated using (public.ws_can_write_project(project_id)) with check (public.ws_can_write_project(project_id));

create policy ws_saved_queries_read on public.ws_saved_queries for select to authenticated using (public.ws_can_read_project(project_id));
create policy ws_saved_queries_write on public.ws_saved_queries for all to authenticated using (public.ws_can_write_project(project_id)) with check (public.ws_can_write_project(project_id));

create policy ws_dashboards_read on public.ws_dashboards for select to authenticated using (public.ws_can_read_project(project_id));
create policy ws_dashboards_write on public.ws_dashboards for all to authenticated using (public.ws_can_write_project(project_id)) with check (public.ws_can_write_project(project_id));

-- A run is a record. Any member who can read the project may add one under their own name; nobody edits one.
create policy ws_model_runs_read on public.ws_model_runs for select to authenticated using (public.ws_can_read_project(project_id));
create policy ws_model_runs_add on public.ws_model_runs for insert to authenticated with check (public.ws_can_read_project(project_id) and run_by = auth.uid());
revoke update on public.ws_model_runs from anon, authenticated;

revoke all on public.ws_projects, public.ws_datasets, public.ws_dataset_rows, public.ws_layers, public.ws_saved_queries, public.ws_dashboards, public.ws_model_runs from anon;

-- Questions for review before this is applied:
-- 1. The role names in ws_can_write_project ('admin', 'lead', 'owner') should be checked against the roles
--    nx_my_workspaces() returns for each of the three membership tables.
-- 2. docs/PLATFORM-ROADMAP.md lists a `model_runs` table under "Now". ws_model_runs is that table scoped to a
--    project; runs made outside a project (Kaju, Drishti) would need project_id to be nullable plus an org_id.
-- 3. Queries here are stored, not executed, by the database. Server-side execution over ws_dataset_rows needs a
--    read-only role and a statement timeout, and is a separate proposal.

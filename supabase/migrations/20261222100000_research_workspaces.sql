-- Research workspaces: a research organisation can hold its own governed datasets, and a person can be given a
-- time-limited access code to it. Additive and safe to re-run.
--
--   research_datasets          one row per dataset an organisation may analyse. Read-only to its members: there is no
--                              insert, update or delete policy and no such grant, so only the server can load one.
--   personal_access_codes      gains an organisation, an expiry, a landing page and a "managed" mark. A managed code is
--                              issued and withdrawn by Junewell: the public forms neither email, change nor revive it.
--   research_access_issue      server only: issue or replace a person's code for a research organisation.
--   research_access_revoke     server only: withdraw it, and their membership, at once.
--   research_access            what the signed-in person's own research access is, so the app can say when it has ended.

create table if not exists public.research_datasets (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.oh_organisations(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  title text not null check (length(title) between 3 and 160),
  /* What the rows are. "simulated" rows describe no real animal, person or place. */
  kind text not null check (kind in ('simulated', 'published', 'partner')),
  version text not null default '1',
  provenance jsonb not null default '{}'::jsonb,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  unique (organisation_id, slug)
);
comment on table public.research_datasets is 'Datasets a research organisation may analyse. Members read; only the server writes. A partner dataset is loaded only with that partner''s written permission, recorded in provenance.';

alter table public.personal_access_codes add column if not exists organisation_id uuid references public.oh_organisations(id) on delete set null;
alter table public.personal_access_codes add column if not exists expires_at timestamptz;
alter table public.personal_access_codes add column if not exists landing text;
alter table public.personal_access_codes add column if not exists managed boolean not null default false;
/* Who signed in with it. The end date follows the account, so changing its email address does not outlive the code. */
alter table public.personal_access_codes add column if not exists claimed_by uuid references auth.users(id) on delete set null;
do $$ begin
  alter table public.personal_access_codes drop constraint if exists personal_access_codes_role_check;
  alter table public.personal_access_codes add constraint personal_access_codes_role_check check (role in ('individual', 'feeder', 'researcher'));
  if not exists (select 1 from pg_constraint where conname = 'personal_access_codes_managed_check') then
    alter table public.personal_access_codes add constraint personal_access_codes_managed_check check (not managed or (organisation_id is not null and expires_at is not null));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'personal_access_codes_landing_check') then
    alter table public.personal_access_codes add constraint personal_access_codes_landing_check check (landing is null or landing ~ '^/[a-z]');
  end if;
end $$;

/* A member may read while they are a member and, if their access was issued with a code, while that code is live. The
   check runs on every read, so an expired or withdrawn code closes a session that is already open. */
create or replace function public.research_can_read(p_org uuid) returns boolean
language sql stable security definer set search_path = pg_catalog, public as $$
  select auth.uid() is not null
    and exists (select 1 from public.oh_members m where m.organisation_id = p_org and m.user_id = auth.uid())
    and not exists (
      select 1 from public.personal_access_codes c join auth.users u on u.id = c.claimed_by or lower(u.email) = lower(c.email)
       where u.id = auth.uid() and c.managed and c.organisation_id = p_org and (not c.active or c.expires_at <= now()))
$$;
revoke all on function public.research_can_read(uuid) from public, anon;
grant execute on function public.research_can_read(uuid) to authenticated, service_role;

/* One row per research organisation that holds a dataset and that the person belongs to, or was given a code for. The
   code itself is never returned. */
create or replace function public.research_access() returns table (organisation_id uuid, open boolean, until timestamptz)
language sql stable security definer set search_path = pg_catalog, public as $$
  select o.id, public.research_can_read(o.id),
    (select max(c.expires_at) from public.personal_access_codes c join auth.users u on u.id = c.claimed_by or lower(u.email) = lower(c.email) where u.id = auth.uid() and c.managed and c.organisation_id = o.id)
  from public.oh_organisations o
  where auth.uid() is not null and exists (select 1 from public.research_datasets d where d.organisation_id = o.id)
    and (exists (select 1 from public.oh_members m where m.organisation_id = o.id and m.user_id = auth.uid())
      or exists (select 1 from public.personal_access_codes c where c.claimed_by = auth.uid() and c.managed and c.organisation_id = o.id))
$$;
revoke all on function public.research_access() from public, anon;
grant execute on function public.research_access() to authenticated, service_role;

alter table public.research_datasets enable row level security;
revoke all on public.research_datasets from public, anon, authenticated;
grant select on public.research_datasets to authenticated;
grant all on public.research_datasets to service_role;
drop policy if exists research_datasets_read on public.research_datasets;
create policy research_datasets_read on public.research_datasets for select to authenticated using (public.research_can_read(organisation_id));

create or replace function public.research_access_issue(p_org uuid, p_email text, p_name text, p_code text, p_days integer, p_landing text default '/research/workspace')
returns timestamptz language plpgsql security definer set search_path = pg_catalog, public as $$
declare v_email text := lower(btrim(p_email)); v_until timestamptz := now() + make_interval(days => p_days);
begin
  if not exists (select 1 from oh_organisations where id = p_org and kind = 'research') then raise exception 'Not a research organisation'; end if;
  if p_code !~ '^[A-HJ-NP-Z2-9]{6}$' then raise exception 'A code is six characters from the reading alphabet'; end if;
  if p_days is null or p_days < 1 or p_days > 180 then raise exception 'Access lasts from 1 to 180 days'; end if;
  /* Never take over an address that already has its own account code. */
  if exists (select 1 from personal_access_codes where lower(email) = v_email and not managed) then raise exception 'This address already has a personal code'; end if;
  if exists (select 1 from org_email_invites where upper(code) = p_code) or exists (select 1 from org_invite_codes where upper(code) = p_code) then raise exception 'Code in use; generate another'; end if;
  /* A new code replaces the old one outright: whoever signed in with that one leaves, and returns by using this one. */
  delete from oh_members m using personal_access_codes c where lower(c.email) = v_email and c.managed and m.user_id = c.claimed_by and m.organisation_id = c.organisation_id;
  insert into personal_access_codes (email, name, role, code, active, managed, organisation_id, expires_at, landing)
  values (v_email, btrim(p_name), 'researcher', p_code, true, true, p_org, v_until, p_landing)
  on conflict (email) do update set name = excluded.name, code = excluded.code, active = true, managed = true, uses = 0, claimed_by = null,
    organisation_id = excluded.organisation_id, expires_at = excluded.expires_at, landing = excluded.landing;
  return v_until;
end $$;

create or replace function public.research_access_revoke(p_email text) returns boolean
language plpgsql security definer set search_path = pg_catalog, public as $$
declare v_org uuid; v_user uuid;
begin
  update personal_access_codes set active = false where lower(email) = lower(btrim(p_email)) and managed returning organisation_id, claimed_by into v_org, v_user;
  if v_org is null then return false; end if;
  delete from oh_members m using auth.users u where u.id = m.user_id and (u.id = v_user or lower(u.email) = lower(btrim(p_email))) and m.organisation_id = v_org;
  return true;
end $$;

/* Called by /api/join once Supabase has verified the session: records the use and adds the membership the code carries. */
create or replace function public.research_access_claim(p_code text, p_user uuid) returns boolean
language plpgsql security definer set search_path = pg_catalog, public as $$
declare c personal_access_codes; v_email text;
begin
  select lower(email) into v_email from auth.users where id = p_user;
  select * into c from personal_access_codes where upper(code) = upper(btrim(p_code)) and managed and active and expires_at > now() and lower(email) = v_email;
  if not found then return false; end if;
  insert into oh_members (organisation_id, user_id, role, display_name) values (c.organisation_id, p_user, 'analyst', left(c.name, 80))
  on conflict (organisation_id, user_id) do nothing;
  update personal_access_codes set uses = uses + 1, last_used_at = now(), claimed_by = p_user where id = c.id;
  return true;
end $$;

revoke all on function public.research_access_issue(uuid, text, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.research_access_revoke(text) from public, anon, authenticated;
revoke all on function public.research_access_claim(text, uuid) from public, anon, authenticated;
grant execute on function public.research_access_issue(uuid, text, text, text, integer, text) to service_role;
grant execute on function public.research_access_revoke(text) to service_role;
grant execute on function public.research_access_claim(text, uuid) to service_role;

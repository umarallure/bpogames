-- BPO Games Colombia: league schema and access rules.
--
-- Who can do what
--   league admin : read and write everything
--   approved BPO : read the approved BPOs, bracket and daily results; its own contacts and agents
--   pending BPO  : read only its own record
--   anyone else  : nothing (signed out, or signed in without a row in profiles)
-- A BPO never writes to a table directly; its only write is update_my_profile().

create schema if not exists private;

create table public.bpos (
  id          text primary key check (id ~ '^[a-z0-9-]+$'),
  name        text not null check (char_length(btrim(name)) between 2 and 60),
  city        text not null default '' check (char_length(city) <= 60),
  plan        text not null check (plan in ('academy', 'pro', 'elite')),
  agent_count integer not null check (agent_count > 0),
  status      text not null default 'pending' check (status in ('approved', 'pending', 'rejected')),
  color       text not null default '#FCD116' check (color ~ '^#[0-9A-F]{6}$'),
  joined      date not null default current_date
);

-- Kept apart from bpos so rivals can see a team but never its contact details.
create table public.bpo_contacts (
  bpo_id  text primary key references public.bpos (id) on delete cascade,
  contact text not null default '' check (char_length(contact) <= 120),
  email   text not null default '' check (char_length(email) <= 160)
);

-- One row per login. Created by the league (SQL editor), never by the app.
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role    text not null check (role in ('admin', 'bpo')),
  bpo_id  text references public.bpos (id) on delete cascade,
  check ((role = 'admin') = (bpo_id is null))
);
create index profiles_bpo_id_idx on public.profiles (bpo_id);

create table public.agents (
  id     uuid primary key default gen_random_uuid(),
  bpo_id text not null references public.bpos (id) on delete cascade,
  name   text not null,
  sales  integer not null default 0 check (sales >= 0),
  flow   integer not null default 0 check (flow between 0 and 100),
  shift  text not null default 'day' check (shift in ('day', 'night'))
);
create index agents_bpo_id_idx on public.agents (bpo_id);

-- The 16-team knockout: 15 fixed matches. Only round 1 stores its teams;
-- later rounds are worked out from the winners.
create table public.matches (
  id    text primary key,
  round smallint not null check (round between 1 and 4),
  slot  smallint not null check (slot >= 0),
  a_id  text references public.bpos (id),
  b_id  text references public.bpos (id),
  unique (round, slot),
  check (id = 'r' || round || '-' || slot)
);
create index matches_a_id_idx on public.matches (a_id);
create index matches_b_id_idx on public.matches (b_id);

create table public.match_days (
  match_id text not null references public.matches (id) on delete cascade,
  date     date not null,
  sales_a  integer not null check (sales_a >= 0),
  sales_b  integer not null check (sales_b >= 0),
  primary key (match_id, date)
);

insert into public.matches (id, round, slot)
select 'r' || r || '-' || s, r, s
from (values (1, 8), (2, 4), (3, 2), (4, 1)) as rounds (r, n)
cross join lateral generate_series(0, n - 1) as s;

-- Helpers live outside the exposed API schema.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
$$;

create function private.my_bpo() returns text
language sql stable security definer set search_path = '' as $$
  select p.bpo_id from public.profiles p where p.user_id = auth.uid() and p.role = 'bpo'
$$;

create function private.in_league() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    join public.bpos b on b.id = p.bpo_id
    where p.user_id = auth.uid() and b.status = 'approved'
  )
$$;

revoke all on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

alter table public.bpos         enable row level security;
alter table public.bpo_contacts enable row level security;
alter table public.profiles     enable row level security;
alter table public.agents       enable row level security;
alter table public.matches      enable row level security;
alter table public.match_days   enable row level security;

revoke all on public.bpos, public.bpo_contacts, public.profiles, public.agents, public.matches, public.match_days from anon, authenticated;
grant select on public.bpos, public.bpo_contacts, public.profiles, public.agents, public.matches, public.match_days to authenticated;
grant insert, update, delete on public.bpos, public.bpo_contacts, public.agents, public.matches, public.match_days to authenticated;
grant all on public.bpos, public.bpo_contacts, public.profiles, public.agents, public.matches, public.match_days to service_role;

create policy profiles_read on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy bpos_read on public.bpos for select to authenticated
  using (
    (select private.is_admin())
    or id = (select private.my_bpo())
    or ((select private.in_league()) and status = 'approved')
  );

create policy bpo_contacts_read on public.bpo_contacts for select to authenticated
  using ((select private.is_admin()) or bpo_id = (select private.my_bpo()));

create policy agents_read on public.agents for select to authenticated
  using ((select private.is_admin()) or bpo_id = (select private.my_bpo()));

create policy matches_read on public.matches for select to authenticated
  using ((select private.is_admin()) or (select private.in_league()));

create policy match_days_read on public.match_days for select to authenticated
  using ((select private.is_admin()) or (select private.in_league()));

-- Writes: league admin only.
do $$
declare t text;
begin
  foreach t in array array['bpos', 'bpo_contacts', 'agents', 'matches', 'match_days'] loop
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_admin()))', t || '_admin_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t || '_admin_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_admin()))', t || '_admin_delete', t);
  end loop;
end $$;

-- The one thing a BPO may change: its own name, city, crest colour and contacts.
create function public.update_my_profile(p_name text, p_city text, p_contact text, p_email text, p_color text)
returns void
language plpgsql security definer set search_path = '' as $$
declare v_bpo text := private.my_bpo();
begin
  if v_bpo is null then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  update public.bpos
     set name = btrim(p_name), city = btrim(coalesce(p_city, '')), color = coalesce(p_color, color)
   where id = v_bpo;

  insert into public.bpo_contacts (bpo_id, contact, email)
  values (v_bpo, btrim(coalesce(p_contact, '')), btrim(coalesce(p_email, '')))
  on conflict (bpo_id) do update set contact = excluded.contact, email = excluded.email;
end $$;

revoke all on function public.update_my_profile(text, text, text, text, text) from public, anon;
grant execute on function public.update_my_profile(text, text, text, text, text) to authenticated;

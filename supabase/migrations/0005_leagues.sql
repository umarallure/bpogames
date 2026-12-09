-- One private league per real centre: the centre plus 15 bot teams the admin controls.
--
-- Additive on purpose: the old shared bracket (bpos / matches / match_days) is untouched, so the
-- live portal keeps working until the app switches to these tables. A later migration drops the old ones.
--
-- Who can do what
--   league admin : read and write everything
--   a centre     : read its OWN league only (its teams, matches and days); never another league
--   the daily sync writes with the service role, which bypasses these rules

create table public.leagues (
  id         text primary key references public.bpos (id) on delete cascade, -- the real centre's id
  created_at timestamptz not null default now()
);

-- The 16 teams of a league: one real (bpo_id set) and 15 bots (bpo_id null).
-- Bots wear the club names, colours and crests of the other clubs, never a centre name.
create table public.league_teams (
  id          uuid primary key default gen_random_uuid(),
  league_id   text not null references public.leagues (id) on delete cascade,
  bpo_id      text references public.bpos (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 2 and 60),
  color       text not null check (color ~ '^#[0-9A-F]{6}$'),
  icon        text not null default '' check (icon ~ '^[a-z-]{0,30}$'),
  agent_count integer not null default 1 check (agent_count > 0),
  unique (league_id, name)
);
-- exactly one real team per league
create unique index league_teams_real_idx on public.league_teams (league_id) where bpo_id is not null;
create index league_teams_bpo_idx on public.league_teams (bpo_id);

-- The 16-team knockout of one league. Only round 1 stores its teams; later rounds follow the winners.
create table public.league_matches (
  league_id text not null references public.leagues (id) on delete cascade,
  round     smallint not null check (round between 1 and 4),
  slot      smallint not null check (slot >= 0),
  a_id      uuid references public.league_teams (id),
  b_id      uuid references public.league_teams (id),
  primary key (league_id, round, slot)
);
create index league_matches_a_idx on public.league_matches (a_id);
create index league_matches_b_idx on public.league_matches (b_id);

-- Sales per side per day. 'sync' rows come from the production database; 'admin' rows are typed by hand
-- (every bot score is admin). A sync never overwrites an admin row.
create table public.league_days (
  league_id text not null,
  round     smallint not null,
  slot      smallint not null,
  date      date not null,
  sales_a   integer not null check (sales_a >= 0),
  sales_b   integer not null check (sales_b >= 0),
  source    text not null default 'admin' check (source in ('sync', 'admin')),
  primary key (league_id, round, slot, date),
  foreign key (league_id, round, slot) references public.league_matches (league_id, round, slot) on delete cascade
);

alter table public.leagues        enable row level security;
alter table public.league_teams   enable row level security;
alter table public.league_matches enable row level security;
alter table public.league_days    enable row level security;

revoke all on public.leagues, public.league_teams, public.league_matches, public.league_days from anon, authenticated;
grant select, insert, update, delete on public.leagues, public.league_teams, public.league_matches, public.league_days to authenticated;
grant all on public.leagues, public.league_teams, public.league_matches, public.league_days to service_role;

-- reads: admin, or the centre that owns the league
do $$
declare t text;
begin
  foreach t in array array['leagues', 'league_teams', 'league_matches', 'league_days'] loop
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select private.is_admin()) or %s = (select private.my_bpo()))',
      t || '_read', t, case when t = 'leagues' then 'id' else 'league_id' end);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_admin()))', t || '_admin_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t || '_admin_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_admin()))', t || '_admin_delete', t);
  end loop;
end $$;

-- Seed: a league for every real approved centre. Its 16 teams are the real club plus the other 15 clubs as bots
-- (the 14 other real clubs and the extra "Boyacá Chicó"), then a random round-1 draw.
do $$
declare
  l record;
  t record;
  i int;
begin
  create temp table clubs on commit drop as
    select id, name, color, icon, (id not like 'bot-%') as real
    from public.bpos where status = 'approved';

  for l in select id from clubs where real loop
    insert into public.leagues (id) values (l.id);
    insert into public.league_teams (league_id, bpo_id, name, color, icon, agent_count)
      select l.id, c.id, c.name, c.color, c.icon, b.agent_count
      from clubs c join public.bpos b on b.id = c.id where c.id = l.id;
    insert into public.league_teams (league_id, bpo_id, name, color, icon, agent_count)
      select l.id, null, c.name, c.color, c.icon, 5 from clubs c where c.id <> l.id;

    insert into public.league_matches (league_id, round, slot)
      select l.id, r, s from (values (1, 8), (2, 4), (3, 2), (4, 1)) as rounds (r, n)
      cross join lateral generate_series(0, n - 1) as s;

    i := 0;
    for t in select id from public.league_teams where league_id = l.id order by random() loop
      if i % 2 = 0 then
        update public.league_matches set a_id = t.id where league_id = l.id and round = 1 and slot = i / 2;
      else
        update public.league_matches set b_id = t.id where league_id = l.id and round = 1 and slot = i / 2;
      end if;
      i := i + 1;
    end loop;
  end loop;
end $$;

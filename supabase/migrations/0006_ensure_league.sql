-- Approving a BPO gives it a league (idempotent): the centre's own club plus 15 bots wearing other clubs'
-- names, colours and crests, then a random round-1 draw. Admin only.
create function public.ensure_league(p_bpo text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  t record;
  i int := 0;
begin
  if not private.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if exists (select 1 from public.leagues where id = p_bpo) then
    return;
  end if;
  if not exists (select 1 from public.bpos where id = p_bpo and status = 'approved' and id not like 'bot-%') then
    raise exception 'not an approved BPO';
  end if;

  insert into public.leagues (id) values (p_bpo);
  insert into public.league_teams (league_id, bpo_id, name, color, icon, agent_count)
    select id, id, name, color, icon, agent_count from public.bpos where id = p_bpo;
  -- bots: the other real clubs first, the extra "Boyacá Chicó" as filler, 15 in all
  insert into public.league_teams (league_id, bpo_id, name, color, icon, agent_count)
    select p_bpo, null, name, color, icon, 5
    from public.bpos
    where status = 'approved' and id <> p_bpo
    order by (id like 'bot-%'), name
    limit 15;

  insert into public.league_matches (league_id, round, slot)
    select p_bpo, r, s from (values (1, 8), (2, 4), (3, 2), (4, 1)) as rounds (r, n)
    cross join lateral generate_series(0, n - 1) as s;

  for t in select id from public.league_teams where league_id = p_bpo order by random() loop
    if i % 2 = 0 then
      update public.league_matches set a_id = t.id where league_id = p_bpo and round = 1 and slot = i / 2;
    else
      update public.league_matches set b_id = t.id where league_id = p_bpo and round = 1 and slot = i / 2;
    end if;
    i := i + 1;
  end loop;
end $$;

revoke all on function public.ensure_league(text) from public, anon;
grant execute on function public.ensure_league(text) to authenticated;

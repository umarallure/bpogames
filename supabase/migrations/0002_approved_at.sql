-- The first 16 BPOs APPROVED make the league and later ones are waitlisted,
-- so the order of approval has to be stored (registration date is not enough).
alter table public.bpos add column approved_at timestamptz;

create function private.stamp_approval() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status <> 'approved' then
    new.approved_at := null;
  elsif new.approved_at is null then
    new.approved_at := now();
  end if;
  return new;
end $$;

create trigger bpos_stamp_approval
  before insert or update on public.bpos
  for each row execute function private.stamp_approval();

-- rows approved before this column existed keep their registration order
update public.bpos set approved_at = joined where status = 'approved';

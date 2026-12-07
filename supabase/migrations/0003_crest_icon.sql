-- Which drawing a team's crest shows (names in src/components/portal/crest-icons.ts).
-- Empty means the crest shows the team's initials.
alter table public.bpos add column icon text not null default '' check (icon ~ '^[a-z-]{0,30}$');

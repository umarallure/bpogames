-- A day can wait for one side: the daily sync fills the real centre's sales, the admin types each bot's.
alter table public.league_days alter column sales_a drop not null;
alter table public.league_days alter column sales_b drop not null;

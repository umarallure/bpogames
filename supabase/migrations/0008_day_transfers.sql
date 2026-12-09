-- Transfers per side per day (every deal-flow row); sales (Pending Approval) stay in sales_a / sales_b.
alter table public.league_days add column if not exists transfers_a integer, add column if not exists transfers_b integer;
alter table public.league_days add constraint league_days_transfers_nonneg check ((transfers_a is null or transfers_a >= 0) and (transfers_b is null or transfers_b >= 0));

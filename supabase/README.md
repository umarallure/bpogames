# Database

- `migrations/`: schema and access rules, already applied to the Supabase project.
- `demo-data.sql`: invented BPOs, agents and results, already loaded. Clear it before the real league.
- The app reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`.

## Give someone a pass

1. Dashboard → Authentication → Users → Add user (email and password, auto-confirm).
2. SQL Editor, for the league admin:

```sql
insert into public.profiles (user_id, role)
select id, 'admin' from auth.users where email = 'THEIR-EMAIL';
```

For a BPO, use its id from `public.bpos`:

```sql
insert into public.profiles (user_id, role, bpo_id)
select id, 'bpo', 'pasto-pulse' from auth.users where email = 'THEIR-EMAIL';
```

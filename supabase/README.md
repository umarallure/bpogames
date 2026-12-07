# Database

- `migrations/`: schema and access rules, already applied to the Supabase project.
- `demo-data.sql`: invented BPOs, agents and results, for a throwaway project only. It was removed from
  the live database when the real BPOs were added.
- The app reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`.

## BPO logins

`npm run logins` creates a login for every approved BPO that has none, using the email in
`bpo_contacts`. It asks for the Supabase secret key (never saved) and writes the new passwords to
`bpo-games-logins.csv` one folder above the project. This repository is public: never commit that
file or the key.

## Give someone a pass by hand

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

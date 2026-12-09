import { createClient } from "@supabase/supabase-js";
import { runSync } from "@/portal/sync";

// Called once a day by Vercel Cron (see vercel.json). Vercel sends "Authorization: Bearer <CRON_SECRET>".
// It runs as the service role (no user is signed in), so it needs SUPABASE_SECRET_KEY on the server.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("unauthorized", { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return new Response("not configured", { status: 503 });

  try {
    const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const r = await runSync(sb);
    return Response.json({ from: r.from, to: r.to, written: r.leagues.reduce((n, l) => n + l.writes.length, 0) });
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "failed", { status: 500 });
  }
}

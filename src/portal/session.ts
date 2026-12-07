import { cache } from "react";
import { redirect } from "next/navigation";
import { getBpo, type Bpo } from "./db";
import { supabase } from "./supabase";

// A login only counts once the league has given it a row in "profiles".
export type Session = { role: "admin" } | { role: "bpo"; bpo: Bpo };

export const getSession = cache(async (): Promise<Session | null> => {
  const sb = await supabase();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await sb.from("profiles").select("role, bpo_id").eq("user_id", data.user.id).maybeSingle();
  if (!profile) return null;
  if (profile.role === "admin") return { role: "admin" };
  const bpo = await getBpo(profile.bpo_id);
  return bpo ? { role: "bpo", bpo } : null;
});

export async function requireSession(lang: string): Promise<Session> {
  const s = await getSession();
  if (!s) redirect(`/${lang}/portal/login`);
  return s;
}

export async function requireBpo(lang: string) {
  const s = await requireSession(lang);
  if (s.role !== "bpo") redirect(`/${lang}/portal/admin/bracket`);
  return s.bpo;
}

export async function requireAdmin(lang: string) {
  const s = await requireSession(lang);
  if (s.role !== "admin") redirect(`/${lang}/portal`);
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addDay, drawBracket, removeLastDay, setBpoStatus, updateProfile, BRAND_COLORS } from "./db";
import { getSession } from "./session";
import { runSync } from "./sync";
import { supabase } from "./supabase";

const lang = (f: FormData) => (f.get("lang") === "en" ? "en" : "es");
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

async function assertAdmin() {
  const s = await getSession();
  if (!s || s.role !== "admin") throw new Error("forbidden");
}

export async function loginAction(f: FormData) {
  const l = lang(f);
  const sb = await supabase();
  const { error } = await sb.auth.signInWithPassword({ email: str(f, "email").trim(), password: str(f, "password") });
  if (error) redirect(`/${l}/portal/login?err=credentials`);
  const session = await getSession();
  if (!session) {
    await sb.auth.signOut({ scope: "local" });
    redirect(`/${l}/portal/login?err=noaccess`);
  }
  redirect(session.role === "admin" ? `/${l}/portal/admin/bracket` : `/${l}/portal`);
}

export async function logoutAction(f: FormData) {
  const sb = await supabase();
  await sb.auth.signOut({ scope: "local" });
  redirect(`/${lang(f)}/portal/login`);
}

export async function profileAction(f: FormData) {
  const l = lang(f);
  const s = await getSession();
  if (!s || s.role !== "bpo") redirect(`/${l}/portal/login`);
  const color = str(f, "color");
  const res = await updateProfile({
    name: str(f, "name"),
    city: str(f, "city"),
    contact: str(f, "contact"),
    email: str(f, "email"),
    color: BRAND_COLORS.includes(color) ? color : undefined,
  });
  revalidatePath(`/${l}/portal`, "layout");
  redirect(`/${l}/portal/profile?${res.ok ? "msg=saved" : `err=${res.error}`}`);
}

export async function bpoStatusAction(f: FormData) {
  await assertAdmin();
  const l = lang(f);
  const status = str(f, "status");
  const ok = (status === "approved" || status === "rejected" || status === "pending") && (await setBpoStatus(str(f, "id"), status)).ok;
  revalidatePath(`/${l}/portal`, "layout");
  redirect(`/${l}/portal/admin/bpos?${ok ? "msg=updated" : "err=failed"}`);
}

export async function addDayAction(f: FormData) {
  await assertAdmin();
  const l = lang(f);
  const id = str(f, "match");
  const league = str(f, "league");
  const res = await addDay(league, id, str(f, "date"), Number(str(f, "salesA")), Number(str(f, "salesB")));
  revalidatePath(`/${l}/portal`, "layout");
  redirect(`/${l}/portal/admin/results?league=${league}&match=${id}&${res.ok ? "msg=saved" : `err=${res.error}`}`);
}

export async function removeDayAction(f: FormData) {
  await assertAdmin();
  const l = lang(f);
  const id = str(f, "match");
  const league = str(f, "league");
  const res = await removeLastDay(league, id);
  revalidatePath(`/${l}/portal`, "layout");
  redirect(`/${l}/portal/admin/results?league=${league}&match=${id}&${res.ok ? "msg=removed" : `err=${res.error}`}`);
}

export async function drawAction(f: FormData) {
  await assertAdmin();
  const l = lang(f);
  const league = str(f, "league");
  const res = await drawBracket(league);
  revalidatePath(`/${l}/portal`, "layout");
  redirect(`/${l}/portal/admin/bracket?league=${league}&${res.ok ? "msg=drawn" : `err=${res.error}`}`);
}

export async function syncNowAction(f: FormData) {
  await assertAdmin();
  const l = lang(f);
  let q = "err=sync";
  try {
    const r = await runSync(await supabase());
    q = `synced=${r.leagues.reduce((n, x) => n + x.writes.length, 0)}`;
  } catch (e) {
    console.error("sync failed", e);
  }
  revalidatePath(`/${l}/portal`, "layout");
  redirect(`/${l}/portal/admin?${q}`);
}

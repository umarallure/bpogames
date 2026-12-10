// League data, read and written as the signed-in user: the database's row-level
// security (supabase/migrations) decides what each account can see and change.
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { estDay } from "./syncPlan";

export type Plan = "academy" | "pro" | "elite";
export type BpoStatus = "approved" | "pending" | "rejected";

export interface Bpo {
  id: string;
  name: string; // the club name, shown to everyone
  center: string; // the centre's own name: only the BPO itself and the admin can read it (row-level security), blank for everyone else
  city: string;
  plan: Plan;
  agentCount: number;
  status: BpoStatus;
  color: string; // crest colour
  icon: string; // crest icon name, see components/portal/crest-icons
  contact: string;
  email: string;
  joined: string;
}

export interface Agent {
  id: string;
  bpoId: string;
  name: string;
  sales: number;
  flow: number; // flow-through %
  shift: "day" | "night";
}

// A side's sales is null until it is known: the daily sync fills the real centre's side, and the admin
// types each bot's. A day with a missing side is "pending" and counts for nobody yet.
export interface StoredDay {
  date: string;
  salesA: number | null;
  transfersA?: number | null; // transfers sent that day (every deal-flow row); sales are the Pending Approval ones
  transfersB?: number | null;
  salesB: number | null;
}
export interface StoredMatch {
  id: string;
  round: number; // 1..4
  slot: number; // 0-based inside the round
  aId?: string;
  bId?: string;
  days: StoredDay[];
}

export interface DayResult extends StoredDay {
  rateA: number;
  rateB: number;
  pending: boolean;
  live: boolean; // today's day (US Eastern) is still being played: it counts for nobody until it ends
  winner: "a" | "b" | "tie";
}
export type MatchStatus = "waiting" | "upcoming" | "live" | "done";
export interface Match {
  id: string;
  round: number;
  slot: number;
  a?: Bpo;
  b?: Bpo;
  days: DayResult[];
  pointsA: number;
  pointsB: number;
  winnerId?: string;
  status: MatchStatus;
}

export const WIN_POINTS = 3;
export const LEAGUE_SIZE = 16;
export const BRAND_COLORS = ["#FCD116", "#003893", "#CE1126", "#14A15B", "#7A3FD1", "#F2740F", "#0E9AA7", "#E5427C"];

export interface League {
  id: string; // the real centre's id
  bpos: Bpo[]; // the 16 teams: the real one first (keyed by its BPO id), then the bots (keyed by their own id)
  matches: StoredMatch[];
  uuid: Map<string, string>; // team key -> league_teams.id, for writing
}

export { ROUND_START_DATES as ROUND_START } from "./syncPlan";

/* ---------------- resolve bracket ---------------- */
export function resolve(d: League): Match[] {
  const byId = new Map<string, Match>();
  const out: Match[] = [];
  const bpo = (id?: string) => (id ? d.bpos.find((b) => b.id === id) : undefined);
  const today = estDay(Date.now());
  for (const sm of [...d.matches].sort((x, y) => x.round - y.round || x.slot - y.slot)) {
    let a = bpo(sm.aId), b = bpo(sm.bId);
    if (sm.round > 1) {
      const fa = byId.get(`r${sm.round - 1}-${sm.slot * 2}`);
      const fb = byId.get(`r${sm.round - 1}-${sm.slot * 2 + 1}`);
      a = bpo(fa?.winnerId);
      b = bpo(fb?.winnerId);
    }
    // the day goes to the side with more sales (the admin sets every bot's number)
    const days: DayResult[] = sm.days.map((x) => {
      const pending = x.salesA == null || x.salesB == null;
      const rateA = a ? (x.salesA ?? 0) : 0;
      const rateB = b ? (x.salesB ?? 0) : 0;
      return { ...x, rateA, rateB, pending, live: !pending && x.date >= today, winner: pending ? "tie" : rateA > rateB ? "a" : rateB > rateA ? "b" : "tie" };
    });
    const played = days.filter((x) => !x.pending && !x.live); // a day still being played does not score yet
    const pointsA = played.filter((x) => x.winner === "a").length;
    const pointsB = played.filter((x) => x.winner === "b").length;
    const winnerId = a && b ? (pointsA >= WIN_POINTS ? a.id : pointsB >= WIN_POINTS ? b.id : undefined) : undefined;
    const status: MatchStatus = !a || !b ? "waiting" : winnerId ? "done" : (played.length || days.some((x) => x.live)) ? "live" : "upcoming";
    const m: Match = { id: sm.id, round: sm.round, slot: sm.slot, a, b, days, pointsA, pointsB, winnerId, status };
    byId.set(m.id, m);
    out.push(m);
  }
  return out;
}

/* ---------------- reads ---------------- */
interface BpoRow {
  id: string;
  name: string;
  city: string;
  plan: Plan;
  agent_count: number;
  status: BpoStatus;
  color: string;
  icon: string;
  joined: string;
  bpo_contacts?: { contact?: string; email?: string; center?: string } | null;
}
const toBpo = (r: BpoRow): Bpo => ({
  id: r.id,
  name: r.name,
  center: r.bpo_contacts?.center ?? "",
  city: r.city,
  plan: r.plan,
  agentCount: r.agent_count,
  status: r.status,
  color: r.color,
  icon: r.icon,
  joined: r.joined,
  contact: r.bpo_contacts?.contact ?? "",
  email: r.bpo_contacts?.email ?? "",
});

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

interface TeamRow {
  id: string;
  bpo_id: string | null;
  name: string;
  color: string;
  icon: string;
  agent_count: number;
}

/** One centre's private league. A centre can only read its own (row-level security); the admin can read any. */
const loadLeague = cache(async (leagueId: string) => fetchLeague(await supabase(), leagueId));

/** The same, with a client of the caller's choosing (the daily sync reads as the service role). */
export async function fetchLeague(sb: SupabaseClient, leagueId: string): Promise<League> {
  const [teamRes, matchRes, dayRes, realRes] = await Promise.all([
    sb.from("league_teams").select("id, bpo_id, name, color, icon, agent_count").eq("league_id", leagueId),
    sb.from("league_matches").select("round, slot, a_id, b_id").eq("league_id", leagueId),
    sb.from("league_days").select("round, slot, date, sales_a, sales_b, transfers_a, transfers_b").eq("league_id", leagueId).order("date"),
    // the centre's own row, with its centre name (readable only by that centre and the admin)
    sb.from("bpos").select("*, bpo_contacts(center)").eq("id", leagueId).maybeSingle(),
  ]);
  const teams = must(teamRes) as TeamRow[];
  const real = must(realRes) as BpoRow | null;
  const key = new Map<string, string>(); // league_teams.id -> team key
  const uuid = new Map<string, string>();
  const bpos: Bpo[] = [];
  // the real team first, then the bots
  for (const t of [...teams].sort((x, y) => Number(!!y.bpo_id) - Number(!!x.bpo_id) || x.name.localeCompare(y.name))) {
    const k = t.bpo_id ?? t.id;
    key.set(t.id, k);
    uuid.set(k, t.id);
    if (t.bpo_id && real) bpos.push(toBpo(real)); // live name, colour and crest of the real team
    else bpos.push({ id: k, name: t.name, center: "", city: "", plan: "academy", agentCount: t.agent_count, status: "approved", color: t.color, icon: t.icon, contact: "", email: "", joined: "" });
  }
  const days = must(dayRes) as { round: number; slot: number; date: string; sales_a: number | null; sales_b: number | null; transfers_a: number | null; transfers_b: number | null }[];
  const matches = (must(matchRes) as { round: number; slot: number; a_id: string | null; b_id: string | null }[]).map((m) => ({
    id: `r${m.round}-${m.slot}`,
    round: m.round,
    slot: m.slot,
    aId: m.a_id ? key.get(m.a_id) : undefined,
    bId: m.b_id ? key.get(m.b_id) : undefined,
    days: days.filter((d) => d.round === m.round && d.slot === m.slot).map((d) => ({ date: d.date, salesA: d.sales_a, salesB: d.sales_b, transfersA: d.transfers_a, transfersB: d.transfers_b })),
  }));
  return { id: leagueId, bpos, matches, uuid };
}

/** The real BPOs (never the bot teams), with contact details only for the BPO itself and the admin. */
const loadBpos = cache(async (): Promise<Bpo[]> => {
  const sb = await supabase();
  const rows = must(await sb.from("bpos").select("*, bpo_contacts(center)").order("approved_at").order("joined").order("id")) as BpoRow[];
  return rows.map(toBpo).filter((b) => !b.id.startsWith("bot-"));
});

/** One BPO with its contact details (visible only to that BPO and the league admin). */
export async function getBpo(id: string): Promise<Bpo | undefined> {
  const sb = await supabase();
  const row = must(await sb.from("bpos").select("*, bpo_contacts(contact, email, center)").eq("id", id).maybeSingle()) as BpoRow | null;
  return row ? toBpo(row) : undefined;
}
export const listBpos = async (status?: BpoStatus) => (await loadBpos()).filter((b) => !status || b.status === status);

/** Every league, for the admin's picker (the centre's club name, then its centre). */
export async function listLeagues(): Promise<{ id: string; label: string }[]> {
  return (await loadBpos())
    .filter((b) => b.status === "approved")
    .map((b) => ({ id: b.id, label: b.center ? `${b.name} ${b.center}` : b.name }))
    .sort((x, y) => x.label.localeCompare(y.label));
}

export const getMatches = async (leagueId: string) => resolve(await loadLeague(leagueId));
export const getMatch = async (leagueId: string, id: string) => (await getMatches(leagueId)).find((m) => m.id === id);
export async function getAgents(bpoId: string): Promise<Agent[]> {
  const sb = await supabase();
  const rows = must(await sb.from("agents").select("id, name, sales, flow, shift").eq("bpo_id", bpoId).order("sales", { ascending: false }).order("name"));
  return (rows as Omit<Agent, "bpoId">[]).map((a) => ({ ...a, bpoId }));
}

/** The team's most advanced match (current, or the one it was eliminated in). */
export async function getCurrentMatch(leagueId: string, teamId: string) {
  const mine = (await getMatches(leagueId)).filter((m) => m.a?.id === teamId || m.b?.id === teamId);
  return mine.sort((x, y) => y.round - x.round)[0];
}

export interface TableRow {
  bpo: Bpo;
  rate: number; // sales per day
  played: number;
  won: number; // days won (each day is a point)
  lostDays: number;
  alive: boolean;
}
export async function getLeagueTable(leagueId: string): Promise<TableRow[]> {
  const league = await loadLeague(leagueId);
  const matches = resolve(league);
  return league.bpos
    .map((bpo) => {
      let sales = 0, days = 0, won = 0, lostDays = 0;
      for (const m of matches) {
        const side = m.a?.id === bpo.id ? "a" : m.b?.id === bpo.id ? "b" : null;
        if (!side) continue;
        for (const d of m.days.filter((x) => !x.pending && !x.live)) {
          sales += side === "a" ? d.rateA : d.rateB;
          days++;
          if (d.winner === side) won++;
          else if (d.winner !== "tie") lostDays++;
        }
      }
      const lost = matches.some((m) => m.winnerId && (m.a?.id === bpo.id || m.b?.id === bpo.id) && m.winnerId !== bpo.id);
      return { bpo, rate: days ? sales / days : 0, played: days, won, lostDays, alive: !lost };
    })
    .sort((x, y) => y.won - x.won || y.rate - x.rate);
}

/* ---------------- writes ---------------- */
// A write that row-level security refuses changes zero rows without an error,
// so each one asks for the affected rows back.
export type Result<T = void> = { ok: true; value?: T } | { ok: false; error: string };
const done = (res: { data: unknown[] | null; error: unknown }): Result => (!res.error && res.data?.length ? { ok: true } : { ok: false, error: "failed" });

export async function setBpoStatus(id: string, status: BpoStatus): Promise<Result> {
  const sb = await supabase();
  const res = done(await sb.from("bpos").update({ status }).eq("id", id).select("id"));
  // an approved BPO gets its own league (nothing happens if it already has one)
  if (res.ok && status === "approved") {
    const { error } = await sb.rpc("ensure_league", { p_bpo: id });
    if (error) return { ok: false, error: "failed" };
  }
  return res;
}

/** The signed-in BPO updating itself. */
export async function updateProfile(patch: { name: string; city: string; contact: string; email: string; color?: string }): Promise<Result> {
  if (patch.name.trim().length < 2) return { ok: false, error: "name" };
  const sb = await supabase();
  const { error } = await sb.rpc("update_my_profile", {
    p_name: patch.name,
    p_city: patch.city,
    p_contact: patch.contact,
    p_email: patch.email,
    p_color: patch.color ?? null,
  });
  return error ? { ok: false, error: "failed" } : { ok: true };
}

export async function addDay(leagueId: string, matchId: string, date: string, salesA: number, salesB: number): Promise<Result> {
  const m = await getMatch(leagueId, matchId);
  if (!m || !m.a || !m.b) return { ok: false, error: "teams" };
  if (m.winnerId) return { ok: false, error: "decided" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "date" };
  // a day the sync started (real side filled, bot side missing) can be completed; a finished day cannot be re-entered
  if (m.days.some((d) => d.date === date && !d.pending)) return { ok: false, error: "duplicate" };
  if (!Number.isFinite(salesA) || !Number.isFinite(salesB) || salesA < 0 || salesB < 0) return { ok: false, error: "sales" };
  const sb = await supabase();
  return done(
    await sb
      .from("league_days")
      .upsert({ league_id: leagueId, round: m.round, slot: m.slot, date, sales_a: Math.round(salesA), sales_b: Math.round(salesB), source: "admin" })
      .select("date"),
  );
}

export async function removeLastDay(leagueId: string, matchId: string): Promise<Result> {
  const { matches } = await loadLeague(leagueId);
  const stored = matches.find((x) => x.id === matchId);
  const last = stored?.days.at(-1);
  if (!stored || !last) return { ok: false, error: "empty" };
  // a later round that already has results depends on this match's winner
  const next = matches.find((x) => x.round === stored.round + 1 && x.slot === Math.floor(stored.slot / 2));
  if (next && next.days.length) return { ok: false, error: "locked" };
  const sb = await supabase();
  return done(await sb.from("league_days").delete().eq("league_id", leagueId).eq("round", stored.round).eq("slot", stored.slot).eq("date", last.date).select("date"));
}

/** "Sorteo": random draw of one league's 16 teams into round 1. Only before any result exists. */
export async function drawBracket(leagueId: string): Promise<Result> {
  const league = await loadLeague(leagueId);
  if (league.matches.some((m) => m.days.length)) return { ok: false, error: "has_results" };
  if (league.bpos.length < LEAGUE_SIZE) return { ok: false, error: "not_enough" };
  const arr = [...league.bpos];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // one statement, so the draw is saved completely or not at all
  const rows = league.matches
    .filter((m) => m.round === 1)
    .map((m) => ({ league_id: leagueId, round: m.round, slot: m.slot, a_id: league.uuid.get(arr[m.slot * 2].id), b_id: league.uuid.get(arr[m.slot * 2 + 1].id) }));
  const sb = await supabase();
  return done(await sb.from("league_matches").upsert(rows).select("slot"));
}

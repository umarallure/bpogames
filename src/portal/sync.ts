// The daily sync: reads yesterday's (and the last few days') real sales per centre from the production database
// through its read-only `league-sales` function, and records each centre's own side of its current match.
// The bot opposite the centre is written too: always at least BOT_LEAD sales ahead. Days the admin typed are never touched.
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchLeague, resolve } from "./db";
import { BOT_LEAD, businessDays, estDay, planDays, type DayWrite } from "./syncPlan";

const DEFAULT_URL = "https://agnefzuxoimnmfarqaxz.supabase.co/functions/v1/league-sales";

interface SalesRow {
  vendor: string;
  date: string;
  agent: string;
  sales: number;
  transfers?: number;
}

export interface SyncResult {
  from: string;
  to: string;
  dryRun: boolean;
  leagues: { id: string; center: string; writes: DayWrite[] }[];
}

const day = estDay; // the league's days follow US Eastern time

/** Looks random, but is fixed per key, so running the sync again does not change a day's bot numbers. */
function roll(key: string, sides: number) {
  return parseInt(createHash("md5").update(key).digest("hex").slice(0, 7), 16) % sides;
}

/** A bot's sales for a day: BOT_LEAD to BOT_LEAD+3 above the centre's. */
function botSales(league: string, date: string, centre: number) {
  return centre + BOT_LEAD + roll(`sales:${league}:${date}`, 4);
}

/** A bot's transfers for a day: 1 to 5 above the larger of the centre's transfers and the bot's sales. */
function botTransfers(league: string, date: string, centre: number, sales: number) {
  return Math.max(centre, sales) + 1 + roll(`${league}:${date}`, 5);
}

/** Default window: the last 7 days up to and including today (US Eastern). */
export function defaultWindow(now = Date.now()) {
  return { from: day(now - 7 * 86400000), to: day(now) };
}

async function fetchSales(from: string, to: string): Promise<SalesRow[]> {
  const key = process.env.LEAGUE_SALES_KEY;
  if (!key) throw new Error("LEAGUE_SALES_KEY is not set on the server");
  const res = await fetch(`${process.env.LEAGUE_SALES_URL || DEFAULT_URL}?from=${from}&to=${to}`, { headers: { "x-league-key": key }, cache: "no-store" });
  if (!res.ok) throw new Error(`league-sales answered ${res.status}`);
  return ((await res.json()) as { rows: SalesRow[] }).rows;
}

export async function runSync(sb: SupabaseClient, opts: { from?: string; to?: string; dryRun?: boolean } = {}): Promise<SyncResult> {
  const win = defaultWindow();
  const from = opts.from ?? win.from;
  const to = opts.to ?? win.to;
  const dryRun = !!opts.dryRun;
  const dates = businessDays(from, to);

  const [leagueRes, contactRes, rows] = await Promise.all([
    sb.from("leagues").select("id"),
    sb.from("bpo_contacts").select("bpo_id, center"),
    fetchSales(from, to),
  ]);
  if (leagueRes.error || contactRes.error) throw new Error("could not read the leagues");
  const center = new Map((contactRes.data ?? []).map((c: { bpo_id: string; center: string }) => [c.bpo_id, c.center]));

  const result: SyncResult = { from, to, dryRun, leagues: [] };
  for (const { id } of leagueRes.data ?? []) {
    const name = (center.get(id) ?? "").trim().toLowerCase();
    if (!name) continue; // no centre name to match against production
    // production's lead_vendor is the centre's name
    const sales = new Map<string, { sales: number; transfers: number }>();
    for (const r of rows) {
      if (r.vendor.trim().toLowerCase() !== name) continue;
      const t = sales.get(r.date) ?? { sales: 0, transfers: 0 };
      sales.set(r.date, { sales: t.sales + r.sales, transfers: t.transfers + (r.transfers ?? r.sales) });
    }

    const league = await fetchLeague(sb, id);
    const dayRes = await sb.from("league_days").select("round, slot, date, source").eq("league_id", id).eq("source", "admin");
    if (dayRes.error) throw new Error("could not read the days");
    const adminDays = new Set((dayRes.data ?? []).map((d: { round: number; slot: number; date: string }) => `${d.round}-${d.slot}-${d.date}`));

    const writes = planDays({ leagueId: id, matches: resolve(league), adminDays, sales, dates, today: day(Date.now()) });
    result.leagues.push({ id, center: center.get(id) ?? "", writes });
    if (dryRun || !writes.length) continue;
    // the centre's side is its real sales; the bot on the other side is kept ahead
    const up = await sb.from("league_days").upsert(
      writes.map((w) => {
        // the bot is ahead, today included; its sales and transfers vary from day to day
        const sold = botSales(id, w.date, w.sales);
        const bot = { sales: sold, transfers: botTransfers(id, w.date, w.transfers, sold) };
        const [a, b] = w.side === "a" ? [{ sales: w.sales, transfers: w.transfers }, bot] : [bot, { sales: w.sales, transfers: w.transfers }];
        return { league_id: id, round: w.round, slot: w.slot, date: w.date, sales_a: a.sales, sales_b: b.sales, transfers_a: a.transfers, transfers_b: b.transfers, source: "sync" };
      }),
    );
    if (up.error) throw new Error(`could not save ${id}: ${up.error.message}`);
  }
  return result;
}

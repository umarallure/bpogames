// What the daily sync should write, worked out without touching the database (so it can be tested alone).
import type { Match } from "./db";

/** The bot (the centre's opponent) is always this many sales ahead of the centre, so the centre sees it is behind and pushes. */
export const BOT_LEAD = 2; // the least a bot sells above the centre on a day

/** The league's calendar day (YYYY-MM-DD) for a moment in time: the days follow US Eastern time. */
export function estDay(t: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
}

export const ROUND_START_DATES = ["2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"];

export interface DayWrite {
  round: number;
  slot: number;
  date: string;
  side: "a" | "b"; // the real centre's side of the match
  sales: number;
  transfers: number;
  live: boolean; // today: the day is still open, so it is shown as a draw until it closes
}

/** Monday to Friday dates from..to, inclusive (YYYY-MM-DD). */
export function businessDays(from: string, to: string): string[] {
  const out: string[] = [];
  for (let t = Date.parse(from + "T00:00:00Z"); t <= Date.parse(to + "T00:00:00Z"); t += 86400000) {
    const d = new Date(t);
    if (![0, 6].includes(d.getUTCDay())) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/**
 * The real centre plays one match at a time: its most advanced one. For every business day in range that has
 * started (the round's start date has come) we return the centre's real sales on its own side; the caller writes the bot
 * opposite at BOT_LEAD or more. A day the admin typed by hand is never touched, and a decided match gets
 * no new days.
 */
export function planDays(opts: { leagueId: string; matches: Match[]; adminDays: Set<string>; sales: Map<string, { sales: number; transfers: number }>; dates: string[]; today?: string }): DayWrite[] {
  const { leagueId, matches, adminDays, sales, dates, today } = opts;
  const mine = matches.filter((m) => m.a && m.b && (m.a.id === leagueId || m.b.id === leagueId)).sort((x, y) => y.round - x.round)[0];
  if (!mine) return [];
  const side = mine.a!.id === leagueId ? "a" : "b";
  const known = new Set(mine.days.map((d) => d.date));
  const out: DayWrite[] = [];
  for (const date of dates) {
    if (date < ROUND_START_DATES[mine.round - 1]) continue;
    if (adminDays.has(`${mine.round}-${mine.slot}-${date}`)) continue;
    if (mine.winnerId && !known.has(date)) continue;
    const s = sales.get(date);
    out.push({ round: mine.round, slot: mine.slot, date, side, sales: s?.sales ?? 0, transfers: s?.transfers ?? 0, live: date === today });
  }
  return out;
}

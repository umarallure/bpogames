import { createElement, type ReactNode } from "react";
import { WIN_POINTS, type Bpo, type Match } from "@/portal/db";
import { businessDays, estDay, ROUND_START_DATES } from "@/portal/syncPlan";
import type { PortalDict } from "@/content/portal";
import { MatchPopup } from "./MatchPopup";
import { CREST_ICONS } from "./crest-icons";

export function Crest({ bpo, size = 44 }: { bpo: Pick<Bpo, "name" | "color" | "icon">; size?: number }) {
  const icon = CREST_ICONS[bpo.icon]; // a BPO without one shows its initials
  const initials = bpo.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const light = ["#FCD116", "#F2740F"].includes(bpo.color);
  return (
    <span
      aria-hidden
      className="font-display grid shrink-0 place-items-center rounded-full font-extrabold ring-2 ring-navy/80"
      style={{ width: size, height: size, background: bpo.color, color: light ? "#0A1B3D" : "#fff", fontSize: size * 0.4, boxShadow: "inset 0 0 0 3px rgba(255,255,255,.35)" }}
    >
      {icon ? (
        <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          {icon.map(([tag, attrs], i) => createElement(tag, { ...attrs, key: i }))}
        </svg>
      ) : (
        initials
      )}
    </span>
  );
}

/** Club name, plus the centre's name when it is readable (your own team, or the admin). Others see the club only. */
export const teamLabel = (b: Pick<Bpo, "name" | "center">) => (b.center ? `${b.name} ${b.center}` : b.name);

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border-2 border-navy/10 bg-white p-5 shadow-[0_4px_0_rgba(10,27,61,0.08)] sm:p-6 ${className}`}>{children}</section>;
}

export function PageHead({ title, lead, action }: { title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-extrabold uppercase leading-none text-navy sm:text-5xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-navy/70">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function Notice({ kind, children }: { kind: "ok" | "err"; children: ReactNode }) {
  return (
    <p role={kind === "err" ? "alert" : "status"} className={`mb-5 rounded-xl border-2 px-4 py-3 font-semibold ${kind === "ok" ? "border-pitch bg-pitch/10 text-[#0b6b3c]" : "border-red bg-red/10 text-red"}`}>
      {children}
    </p>
  );
}

export function StatTile({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-2xl border-2 border-navy/10 bg-white p-5 shadow-[0_4px_0_rgba(10,27,61,0.08)]">
      <p className="text-sm font-bold uppercase tracking-wide text-navy/60">{label}</p>
      <p className="font-display mt-1 text-5xl font-extrabold leading-none text-navy">{value}</p>
      {sub && <p className="mt-1 text-sm text-navy/60">{sub}</p>}
    </div>
  );
}

export const field = "mt-1 w-full rounded-xl border-2 border-navy/20 bg-white px-4 py-3 text-base text-navy outline-none transition focus:border-blue focus:ring-2 focus:ring-blue/30";
export const btnPrimary = "font-display inline-flex items-center justify-center rounded-xl bg-navy px-5 py-3 text-lg font-bold uppercase tracking-wide text-white shadow-[0_5px_0_#000] transition hover:bg-blue active:translate-y-[2px] active:shadow-[0_3px_0_#000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";
export const btnGold = "font-display inline-flex items-center justify-center rounded-xl bg-gold px-5 py-3 text-lg font-bold uppercase tracking-wide text-navy shadow-[0_5px_0_#b89600] transition hover:bg-white active:translate-y-[2px] active:shadow-[0_3px_0_#b89600] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
export const btnSmall = "font-display inline-flex items-center justify-center rounded-lg border-2 border-navy/25 px-3 py-1.5 text-sm font-bold uppercase tracking-wide text-navy transition hover:border-navy hover:bg-navy/5";

/* ---------- bracket ---------- */
export function BracketView({ matches, rounds, myId, tbd, scrollHint, popup, lang }: { matches: Match[]; rounds: string[]; myId?: string; tbd: string; scrollHint?: string; popup: PortalDict["popup"]; lang: string }) {
  // Two halves that meet in the middle: each earlier round is split, first half of its
  // matches on the left, second half on the right (mirrored), with the final between them.
  const final = rounds.length;
  const side = (round: number, right: boolean) => {
    const all = matches.filter((m) => m.round === round);
    return { round, key: `${round}-${right ? "r" : "l"}`, list: right ? all.slice(all.length / 2) : all.slice(0, all.length / 2) };
  };
  const earlier = rounds.slice(0, -1).map((_, i) => i + 1);
  const columns = [
    ...earlier.map((r) => side(r, false)),
    { round: final, key: "final", list: matches.filter((m) => m.round === final) },
    ...[...earlier].reverse().map((r) => side(r, true)),
  ];

  return (
    <div data-wide>
      {scrollHint && <p className="mb-2 text-sm text-navy/60 xl:hidden">{scrollHint}</p>}
      <div className="overflow-x-auto pb-3">
        <div className="flex min-w-[58rem] gap-2 2xl:gap-3">
          {columns.map((c) => (
            <div key={c.key} className="flex min-w-0 flex-1 flex-col">
              <h3 className={`font-display mb-3 min-h-[2.5rem] text-center text-sm font-extrabold uppercase leading-tight tracking-[0.12em] ${c.round === final ? "text-navy" : "text-navy/60"}`}>
                {rounds[c.round - 1]}
              </h3>
              <div className={`flex flex-1 flex-col gap-3 ${c.round === final ? "justify-center" : "justify-around"}`}>
                {/* the trophy's height is balanced below, so the final stays level with the semi-finals */}
                {c.round === final && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src="/brand/trophy.svg" alt="" className="mx-auto h-16 w-16" />
                )}
                {c.list.map((m) => (
                  <MatchCard key={m.id} m={m} myId={myId} tbd={tbd} popup={popup} lang={lang} />
                ))}
                {c.round === final && <div className="h-16" aria-hidden />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TeamRow({ b, pts, win, lead, show, myId, tbd }: { b?: Bpo; pts: number; win: boolean; lead?: boolean; show: boolean; myId?: string; tbd: string }) {
  return (
    <div className={`flex min-h-[2.75rem] items-center gap-1.5 px-2 py-1.5 ${win ? "bg-gold/25 font-bold" : ""} ${lead ? "lead-glow font-bold" : ""} ${b && b.id === myId ? "text-blue" : ""}`}>
      {b ? <Crest bpo={b} size={22} /> : <span className="h-[22px] w-[22px] rounded-full border-2 border-dashed border-navy/25" aria-hidden />}
      <span className={`line-clamp-2 min-w-0 flex-1 text-[0.8rem] leading-tight 2xl:text-sm ${b ? "" : "text-navy/55"}`}>{b ? teamLabel(b) : tbd}</span>
      <span className="font-display text-xl font-extrabold tabular-nums">{b && show ? pts : ""}</span>
    </div>
  );
}

function MatchCard({ m, myId, tbd, popup, lang }: { m: Match; myId?: string; tbd: string; popup: PortalDict["popup"]; lang: string }) {
  const mine = !!myId && (m.a?.id === myId || m.b?.id === myId);
  const show = m.status === "live" || m.status === "done";
  const open = m.status === "live" || m.status === "upcoming"; // a match still being played
  const leadA = open && m.pointsA > m.pointsB, leadB = open && m.pointsB > m.pointsA;
  // how the viewer's own side is doing (only for their own match)
  const myPts = m.b?.id === myId ? m.pointsB : m.pointsA, theirPts = m.b?.id === myId ? m.pointsA : m.pointsB;
  const tag = !mine ? null : myPts > theirPts ? { t: popup.leadTag, c: "text-pitch" } : myPts < theirPts ? { t: popup.trailTag, c: "text-red" } : { t: popup.evenTag, c: "text-navy/60" };
  const total = m.pointsA + m.pointsB;
  const card = (
    <div className={`relative overflow-hidden rounded-xl border-2 bg-white ${mine && open ? "card-ring border-blue" : mine ? "border-blue shadow-[0_0_0_3px_rgba(0,56,147,0.2)]" : "border-navy/15"}`}>
      {mine && open && <span className="card-shine pointer-events-none absolute inset-y-0 -left-1/3 w-1/3" aria-hidden />}
      <TeamRow b={m.a} pts={m.pointsA} win={!!m.winnerId && m.winnerId === m.a?.id} lead={leadA} show={show} myId={myId} tbd={tbd} />
      <div className="h-px bg-navy/10" />
      <TeamRow b={m.b} pts={m.pointsB} win={!!m.winnerId && m.winnerId === m.b?.id} lead={leadB} show={show} myId={myId} tbd={tbd} />
      {open && m.a && m.b && (
        <>
          <div className="flex h-1 bg-navy/10" aria-hidden>
            <span className="bar-grow bg-blue" style={{ width: total ? `${(m.pointsA / total) * 100}%` : "50%", opacity: total ? 1 : 0.25 }} />
            <span className="bar-grow bg-gold" style={{ width: total ? `${(m.pointsB / total) * 100}%` : "50%", opacity: total ? 1 : 0.25 }} />
          </div>
          <div className="flex items-center gap-1.5 bg-navy/[0.03] px-2 py-1 text-[0.62rem] font-bold uppercase tracking-wider">
            <span className="live-dot" aria-hidden />
            <span className="text-red">{popup.liveTag}</span>
            {tag && <span className={tag.c}>· {tag.t}</span>}
            <span className="nudge-arrow ml-auto text-blue">{popup.details} ›</span>
          </div>
        </>
      )}
    </div>
  );
  if (!m.a || !m.b || m.status === "waiting") return card;
  return (
    <MatchPopup report={<MatchReport m={m} myId={myId} popup={popup} lang={lang} />} label={popup.open} close={popup.close} autoOpen={mine && !m.winnerId}>
      {card}
    </MatchPopup>
  );
}

/** The report window: series score, who is behind, and the five days of the match week (from the database). */
export function MatchReport({ m, myId, popup, lang }: { m: Match; myId?: string; popup: PortalDict["popup"]; lang: string }) {
  const a = m.a!, b = m.b!;
  const meIsB = b.id === myId;
  const me = meIsB ? b : a, rival = meIsB ? a : b;
  const myPts = meIsB ? m.pointsB : m.pointsA, rivalPts = meIsB ? m.pointsA : m.pointsB;
  const played = new Map(m.days.filter((d) => !d.pending).map((d) => [d.date, d]));
  const start = ROUND_START_DATES[m.round - 1];
  const week = businessDays(start, new Date(Date.parse(start + "T00:00:00Z") + 6 * 86400000).toISOString().slice(0, 10)).slice(0, 5);
  // eslint-disable-next-line react-hooks/purity -- a server component, drawn once per request
  const now = Date.now();
  const yesterday = estDay(now - 86400000);
  const today = estDay(now);
  const fmt = new Intl.DateTimeFormat(lang === "es" ? "es-CO" : "en-US", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const text = (t: string, team: string, n: number) => t.replace("{team}", team).replace("{n}", String(n));
  const mineOf = (d: { rateA: number; rateB: number }) => (meIsB ? d.rateB : d.rateA);
  const theirsOf = (d: { rateA: number; rateB: number }) => (meIsB ? d.rateA : d.rateB);
  const tr = (d: { transfersA?: number | null; transfersB?: number | null }, mineSide: boolean) => (mineSide === !meIsB ? d.transfersA : d.transfersB) ?? null;
  const sum = (f: (d: Match["days"][number]) => number | null) => [...played.values()].reduce((n, d) => n + (f(d) ?? 0), 0);
  const totals = {
    myTransfers: sum((d) => tr(d, true)), rivalTransfers: sum((d) => tr(d, false)),
    mySales: sum(mineOf), rivalSales: sum(theirsOf),
  };
  const behind = myPts < rivalPts;
  // days still to play (today included): when the points needed are more than that, just say "keep pushing"
  const daysLeft = week.filter((x) => x >= today).length;
  const behindText = WIN_POINTS - myPts > daysLeft ? text(popup.push, teamLabel(me), 0) : text(popup.behind, teamLabel(me), WIN_POINTS - myPts);
  const line = m.winnerId ? text(popup.done, m.winnerId === me.id ? teamLabel(me) : rival.name, 0) : myPts === rivalPts ? popup.level : behind ? behindText : text(popup.ahead, teamLabel(me), WIN_POINTS - myPts);
  const tone = m.winnerId ? (m.winnerId === me.id ? "bg-pitch" : "bg-red") : myPts === rivalPts ? "bg-blue" : behind ? "bg-red" : "bg-pitch";

  return (
    <div>
      <div className="stadium px-6 pb-5 pt-6 text-white sm:px-8">
        <p className="font-display text-sm font-bold uppercase tracking-[0.22em] text-gold">{popup.title}</p>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <div className="flex flex-col items-center gap-1.5">
            <Crest bpo={me} size={48} />
            <p className="text-sm font-bold leading-tight">{teamLabel(me)}</p>
          </div>
          <div className="font-display text-5xl font-extrabold tabular-nums">
            <span className="text-gold">{myPts}</span>
            <span className="mx-1.5 text-white/40">:</span>
            <span>{rivalPts}</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Crest bpo={rival} size={48} />
            <p className="text-sm font-bold leading-tight">{teamLabel(rival)}</p>
          </div>
        </div>
        <p className="mt-2 text-center text-xs uppercase tracking-widest text-white/60">{popup.series}</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          {([[popup.transfers, totals.myTransfers, totals.rivalTransfers], [popup.salesLabel, totals.mySales, totals.rivalSales]] as const).map(([label, mine, theirs]) => (
            <div key={label} className="rounded-xl bg-white/10 px-3 py-2">
              <p className="text-[0.7rem] font-bold uppercase tracking-widest text-white/60">{label} · {popup.weekTotals.toLowerCase()}</p>
              <p className="font-display text-2xl font-extrabold tabular-nums">
                <span className="text-gold">{mine}</span>
                <span className="mx-1.5 text-white/40">–</span>
                <span>{theirs}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 pb-5 pt-4 sm:px-8">
        <p className={`popup-nudge rounded-xl px-4 py-3 text-center font-bold leading-snug text-white ${tone}`}>{line}</p>

        <ul className="mt-4 divide-y divide-navy/10">
          {week.map((date, i) => {
            const d = played.get(date);
            const mineWon = d && (meIsB ? d.winner === "b" : d.winner === "a");
            const theirsWon = d && d.winner !== "tie" && !mineWon;
            return (
              <li key={date} className="popup-row flex items-center gap-3 py-2" style={{ animationDelay: `${0.15 + i * 0.07}s` }}>
                <span className="w-44 shrink-0 whitespace-nowrap text-sm font-semibold capitalize text-navy sm:text-base">
                  {fmt.format(new Date(date + "T00:00:00Z"))}
                  {date === yesterday && <span className="ml-1 rounded-full bg-gold px-1.5 py-0.5 text-[0.65rem] font-bold uppercase text-navy">{popup.yesterday}</span>}
                  {date === today && <span className="ml-1 rounded-full bg-blue px-1.5 py-0.5 text-[0.65rem] font-bold uppercase text-white">{popup.today}</span>}
                </span>
                {d ? (
                  <>
                    <span className="flex-1 text-center">
                      <span className="block font-display text-xl font-extrabold tabular-nums text-navy">
                        <span className={mineWon ? "text-pitch" : ""}>{mineOf(d)}</span>
                        <span className="mx-1.5 text-navy/30">–</span>
                        <span className={theirsWon ? "text-red" : ""}>{theirsOf(d)}</span>
                      </span>
                      {tr(d, true) != null && tr(d, false) != null && (
                        <span className="block text-[0.7rem] text-navy/55">
                          {popup.transfers} {tr(d, true)}–{tr(d, false)}
                        </span>
                      )}
                    </span>
                    <span className={`w-20 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-bold ${d.live ? "bg-blue/15 text-blue" : mineWon ? "bg-pitch/15 text-[#0b6b3c]" : theirsWon ? "bg-red/10 text-red" : "bg-navy/10 text-navy/70"}`}>
                      {d.live ? popup.liveTag : mineWon ? "+1 ✓" : theirsWon ? "0" : popup.draw}
                    </span>
                  </>
                ) : (
                  <span className="flex-1 text-center text-sm text-navy/40">{popup.upcoming}</span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-center text-xs text-navy/55">{popup.rule}</p>
      </div>
    </div>
  );
}

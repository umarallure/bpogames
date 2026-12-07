import { createElement, type ReactNode } from "react";
import type { Bpo, Match } from "@/portal/db";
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
export function BracketView({ matches, rounds, myId, tbd, scrollHint }: { matches: Match[]; rounds: string[]; myId?: string; tbd: string; scrollHint?: string }) {
  return (
    <div>
      {scrollHint && <p className="mb-2 text-sm text-navy/60 lg:hidden">{scrollHint}</p>}
      <div className="overflow-x-auto pb-3">
        <div className="flex min-w-[56rem] gap-4">
          {rounds.map((name, ri) => {
            const col = matches.filter((m) => m.round === ri + 1);
            return (
              <div key={name} className="flex flex-1 flex-col">
                <h3 className="font-display mb-3 text-center text-sm font-extrabold uppercase tracking-[0.18em] text-navy/60">{name}</h3>
                <div className="flex flex-1 flex-col justify-around gap-3">
                  {col.map((m) => (
                    <MatchCard key={m.id} m={m} myId={myId} tbd={tbd} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TeamRow({ b, pts, win, show, myId, tbd }: { b?: Bpo; pts: number; win: boolean; show: boolean; myId?: string; tbd: string }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 ${win ? "bg-gold/25 font-bold" : ""} ${b && b.id === myId ? "text-blue" : ""}`}>
      {b ? <Crest bpo={b} size={22} /> : <span className="h-[22px] w-[22px] rounded-full border-2 border-dashed border-navy/25" aria-hidden />}
      <span className={`min-w-0 flex-1 truncate text-sm ${b ? "" : "text-navy/55"}`}>{b ? b.name : tbd}</span>
      <span className="font-display text-xl font-extrabold tabular-nums">{b && show ? pts : ""}</span>
    </div>
  );
}

function MatchCard({ m, myId, tbd }: { m: Match; myId?: string; tbd: string }) {
  const mine = !!myId && (m.a?.id === myId || m.b?.id === myId);
  const show = m.status === "live" || m.status === "done";
  return (
    <div className={`overflow-hidden rounded-xl border-2 bg-white ${mine ? "border-blue shadow-[0_0_0_3px_rgba(0,56,147,0.2)]" : "border-navy/15"}`}>
      <TeamRow b={m.a} pts={m.pointsA} win={!!m.winnerId && m.winnerId === m.a?.id} show={show} myId={myId} tbd={tbd} />
      <div className="h-px bg-navy/10" />
      <TeamRow b={m.b} pts={m.pointsB} win={!!m.winnerId && m.winnerId === m.b?.id} show={show} myId={myId} tbd={tbd} />
    </div>
  );
}

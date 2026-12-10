import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getCurrentMatch, getLeagueTable, WIN_POINTS } from "@/portal/db";
import { requireBpo } from "@/portal/session";
import { Card, Crest, MatchReport, PageHead, StatTile, teamLabel } from "@/components/portal/parts";
import { PendingNotice } from "@/components/portal/Pending";
import { MatchPopup } from "@/components/portal/MatchPopup";
import { businessDays, estDay, ROUND_START_DATES } from "@/portal/syncPlan";

const nf = (l: Locale, n: number, d = 1) => new Intl.NumberFormat(l === "es" ? "es-CO" : "en-US", { maximumFractionDigits: d }).format(n);

export default async function Dashboard({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const p = getPortalDict(lang);
  const bpo = await requireBpo(lang);
  if (bpo.status !== "approved") return <PendingNotice lang={lang} bpo={bpo} />;

  const [match, table] = await Promise.all([getCurrentMatch(bpo.id, bpo.id), getLeagueTable(bpo.id)]);
  const pos = table.findIndex((r) => r.bpo.id === bpo.id) + 1;
  const me = table.find((r) => r.bpo.id === bpo.id);
  const side = match?.a?.id === bpo.id ? "a" : "b";
  const rival = match ? (side === "a" ? match.b : match.a) : undefined;
  const myPts = match ? (side === "a" ? match.pointsA : match.pointsB) : 0;
  const rivalPts = match ? (side === "a" ? match.pointsB : match.pointsA) : 0;
  const won = match?.winnerId === bpo.id;
  const lost = !!match?.winnerId && !won;
  const roundName = match ? p.rounds[match.round - 1] : "";
  const open = !!match && !match.winnerId; // still being played
  const ahead = myPts > rivalPts, behind = myPts < rivalPts;
  const total = myPts + rivalPts;
  // eslint-disable-next-line react-hooks/purity -- a server component, drawn once per request
  const today = estDay(Date.now());
  const need = WIN_POINTS - myPts;
  const daysLeft = match ? businessDays(today, new Date(Date.parse(ROUND_START_DATES[match.round - 1] + "T00:00:00Z") + 4 * 86400000).toISOString().slice(0, 10)).length : 0;
  const bannerText = (open ? (behind ? (need > daysLeft ? p.popup.push : p.popup.behind) : ahead ? p.popup.ahead : p.popup.level) : "").replace("{team}", teamLabel(bpo)).replace("{n}", String(need));

  return (
    <>
      <PageHead title={`${p.dash.hello}, ${teamLabel(bpo)}`} lead={[bpo.city, `${p.dash.plan} ${p.plans[bpo.plan]}`, `${bpo.agentCount} ${p.dash.agents}`].filter(Boolean).join(" · ")} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rise"><StatTile label={p.dash.position} value={`#${pos}`} sub={`${p.dash.tableTitle}`} /></div>
        <div className="rise rise-2"><StatTile label={p.dash.colRate} value={me ? nf(lang, me.rate) : "–"} sub={p.dash.perAgent} /></div>
        <div className="rise rise-3"><StatTile label={p.dash.colState} value={<span className={lost ? "text-red" : "text-pitch"}>{lost ? p.dash.out : p.dash.alive}</span>} /></div>
      </div>

      <Card className="stadium mt-6 !border-navy text-white">
        <p className="font-display text-sm font-bold uppercase tracking-[0.22em] text-gold">
          {p.dash.yourMatch}{match && ` · ${roundName}`}
          {open && (
            <span className="ml-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 align-middle text-xs tracking-wider text-red">
              <span className="live-dot" aria-hidden />
              {p.popup.liveTag.toUpperCase()}
            </span>
          )}
        </p>
        {match && rival ? (
          <>
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
              <div className="flex flex-col items-center gap-2">
                <Crest bpo={bpo} size={64} />
                <p className="font-bold">{teamLabel(bpo)}</p>
              </div>
              <div className="font-display text-6xl font-extrabold tabular-nums sm:text-7xl">
                <span className={`inline-block text-gold ${open && ahead ? "score-pulse" : ""}`}>{myPts}</span>
                <span className="mx-2 text-white/40">:</span>
                <span className={`inline-block ${open && behind ? "score-pulse" : ""}`}>{rivalPts}</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Crest bpo={rival} size={64} />
                <p className="font-bold">{rival.name}</p>
              </div>
            </div>
            {open && (
              <div className="mx-auto mt-5 max-w-xl">
                <p className={`soft-pulse rounded-xl px-4 py-2.5 text-center font-bold leading-snug text-white ${behind ? "bg-red" : ahead ? "bg-pitch" : "bg-blue"}`}>{bannerText}</p>
                <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white/15" aria-hidden>
                  <span className="bar-grow bg-gold" style={{ width: total ? `${(myPts / total) * 100}%` : "50%", opacity: total ? 1 : 0.3 }} />
                  <span className="bar-grow bg-white/70" style={{ width: total ? `${(rivalPts / total) * 100}%` : "50%", opacity: total ? 1 : 0.3 }} />
                </div>
              </div>
            )}
            <div className="mt-4 flex justify-center">
              <MatchPopup report={<MatchReport m={match} myId={bpo.id} popup={p.popup} lang={lang} />} label={p.popup.progress} close={p.popup.close}>
                <span className="font-display inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2 text-base font-bold uppercase tracking-wider text-navy">{p.popup.progress} →</span>
              </MatchPopup>
            </div>
            <p className="mt-4 text-center text-white/75">
              {won ? (match.round === 4 ? p.dash.champion : p.dash.advanced) : lost ? p.dash.eliminated : p.dash.toAdvance}
              <span className="ml-2 rounded-full bg-white/15 px-3 py-0.5 text-sm font-bold">{p.match[match.status]}</span>
            </p>
          </>
        ) : (
          <p className="mt-4 text-white/80">{p.dash.noMatch}</p>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-2xl font-extrabold uppercase text-navy">{p.dash.daysTitle}</h2>
        {match && match.days.some((d) => !d.pending) ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left">
              <thead>
                <tr className="border-b-2 border-navy/10 text-sm uppercase tracking-wide text-navy/60">
                  <th className="py-2 pr-3">{p.dash.colDate}</th>
                  <th className="py-2 pr-3">{p.dash.colYou}</th>
                  <th className="py-2 pr-3">{p.dash.colRival}</th>
                  <th className="py-2">{p.dash.colResult}</th>
                </tr>
              </thead>
              <tbody>
                {match.days.filter((d) => !d.pending).map((d, i) => {
                  const mine = side === "a" ? d.rateA : d.rateB;
                  const theirs = side === "a" ? d.rateB : d.rateA;
                  const res = d.winner === "tie" ? "tie" : d.winner === side ? "won" : "lost";
                  return (
                    <tr key={d.date} className={`popup-row border-b border-navy/10 ${d.date === today ? "bg-blue/5" : ""}`} style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
                      <td className="py-2.5 pr-3 font-semibold">
                        {d.date === today && <span className="live-dot mr-2" aria-hidden />}
                        {d.date}
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums">{nf(lang, mine, 2)}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{nf(lang, theirs, 2)}</td>
                      <td className="py-2.5">
                        <span className={`rounded-full px-3 py-0.5 text-sm font-bold ${d.live ? "bg-blue/15 text-blue" : res === "won" ? "bg-pitch/15 text-[#0b6b3c]" : res === "lost" ? "bg-red/10 text-red" : "bg-navy/10 text-navy/70"}`}>
                          {d.live ? p.popup.liveTag : p.dash[res === "won" ? "won" : res === "lost" ? "lost" : "tied"]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-2 text-sm text-navy/60">{p.dash.perAgent}</p>
          </div>
        ) : (
          <p className="mt-3 text-navy/60">{p.dash.daysEmpty}</p>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-2xl font-extrabold uppercase text-navy">{p.dash.tableTitle}</h2>
        <p className="text-navy/70">{p.dash.tableLead}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left">
            <thead>
              <tr className="border-b-2 border-navy/10 text-sm uppercase tracking-wide text-navy/60">
                <th className="py-2 pr-3">{p.dash.colPos}</th>
                <th className="py-2 pr-3">{p.dash.colTeam}</th>
                <th className="py-2 pr-3">{p.dash.colDays}</th>
                <th className="py-2 pr-3">{p.dash.colRate}</th>
                <th className="py-2">{p.dash.colState}</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r, i) => (
                <tr key={r.bpo.id} className={`popup-row border-b border-navy/10 ${r.bpo.id === bpo.id ? "bg-gold/25 font-bold" : ""} ${i === 0 && r.bpo.id !== bpo.id ? "lead-glow" : ""}`} style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
                  <td className="py-2.5 pr-3 tabular-nums">{i + 1}</td>
                  <td className="py-2.5 pr-3">
                    <span className="flex items-center gap-2">
                      <Crest bpo={r.bpo} size={24} />
                      {teamLabel(r.bpo)}
                      {r.bpo.id === bpo.id && <span className="rounded-full bg-navy px-2 py-0.5 text-xs text-white">{p.dash.you}</span>}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums"><span className="font-bold text-pitch">{r.won}</span>–<span className="text-red">{r.lostDays}</span></td>
                  <td className="py-2.5 pr-3 tabular-nums">{nf(lang, r.rate, 2)}</td>
                  <td className="py-2.5 text-sm">{r.alive ? p.dash.alive : <span className="text-navy/60">{p.dash.out}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

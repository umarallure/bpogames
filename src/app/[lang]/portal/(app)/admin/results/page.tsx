import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getMatches, ROUND_START } from "@/portal/db";
import { pickLeague } from "@/portal/league";
import { LeaguePicker } from "@/components/portal/LeaguePicker";
import { requireAdmin } from "@/portal/session";
import { addDayAction, removeDayAction } from "@/portal/actions";
import { btnPrimary, btnSmall, Card, field, Notice, PageHead, teamLabel } from "@/components/portal/parts";

export default async function AdminResults({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ league?: string; match?: string; msg?: string; err?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await requireAdmin(lang);
  const sp = await searchParams;
  const p = getPortalDict(lang);
  const r = p.admin.results;

  const { leagues, id: league } = await pickLeague(sp.league);
  const playable = (league ? await getMatches(league) : []).filter((m) => m.a && m.b);
  const current = playable.find((m) => m.id === sp.match);
  const errMsg = sp.err ? (r.errors as Record<string, string>)[sp.err] ?? p.admin.failed : null;
  const label = (m: (typeof playable)[number]) => `${p.rounds[m.round - 1]} · ${teamLabel(m.a!)} vs ${teamLabel(m.b!)} (${m.pointsA}–${m.pointsB})${m.winnerId ? ` · ${p.match.done}` : ""}`;

  // suggest the next business day after the last recorded day
  // a day the sync started (the centre's side is in, the bot's is not) comes first, already filled in
  const waiting = current?.days.find((d) => d.pending);
  const nextDate = (() => {
    if (waiting) return waiting.date;
    const last = current?.days.at(-1)?.date;
    if (!last) return ROUND_START[(current?.round ?? 1) - 1];
    const d = new Date(last + "T00:00:00Z");
    do d.setUTCDate(d.getUTCDate() + 1);
    while ([0, 6].includes(d.getUTCDay()));
    return d.toISOString().slice(0, 10);
  })();

  return (
    <>
      <PageHead title={r.title} lead={r.lead} />
      <LeaguePicker leagues={leagues} current={league} label={lang === "es" ? "Liga del centro" : "Centre's league"} />
      {sp.msg === "saved" && <Notice kind="ok">{r.saved}</Notice>}
      {sp.msg === "removed" && <Notice kind="ok">{r.removed}</Notice>}
      {errMsg && <Notice kind="err">{errMsg}</Notice>}

      <Card>
        {playable.length === 0 ? (
          <p className="text-navy/70">{r.noMatches}</p>
        ) : (
          <form method="get" className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="league" value={league ?? ""} />
            <label className="min-w-0 flex-1 font-bold text-navy">
              {r.pick}
              <select name="match" defaultValue={current?.id ?? ""} className={field}>
                <option value="" disabled>{r.pickPlaceholder}</option>
                {playable.map((m) => (
                  <option key={m.id} value={m.id}>{label(m)}</option>
                ))}
              </select>
            </label>
            <button className={btnPrimary}>OK</button>
          </form>
        )}
      </Card>

      {current && current.a && current.b && (
        <>
          <Card className="mt-6">
            {current.winnerId ? (
              <p className="font-semibold text-navy">{r.finished}</p>
            ) : (
              <form action={addDayAction} className="grid gap-4 sm:grid-cols-3">
                <input type="hidden" name="league" value={league ?? ""} />
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="match" value={current.id} />
                <label className="font-bold text-navy">
                  {r.date}
                  <input type="date" name="date" defaultValue={nextDate} required className={field} />
                </label>
                <label className="font-bold text-navy">
                  {r.sales} · {teamLabel(current.a)}
                  <input type="number" name="salesA" min={0} step={1} required defaultValue={waiting?.salesA ?? undefined} className={field} />
                </label>
                <label className="font-bold text-navy">
                  {r.sales} · {teamLabel(current.b)}
                  <input type="number" name="salesB" min={0} step={1} required defaultValue={waiting?.salesB ?? undefined} className={field} />
                </label>
                <div className="sm:col-span-3">
                  <button className={btnPrimary}>{r.save}</button>
                </div>
              </form>
            )}
          </Card>

          <Card className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-extrabold uppercase text-navy">{r.history}</h2>
              {current.days.length > 0 && (
                <form action={removeDayAction}>
                  <input type="hidden" name="league" value={league ?? ""} />
                  <input type="hidden" name="lang" value={lang} />
                  <input type="hidden" name="match" value={current.id} />
                  <button className={btnSmall}>{r.removeLast}</button>
                </form>
              )}
            </div>
            {current.days.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[32rem] text-left">
                  <thead>
                    <tr className="border-b-2 border-navy/10 text-sm uppercase tracking-wide text-navy/60">
                      <th className="py-2 pr-3">{r.date}</th>
                      <th className="py-2 pr-3">{teamLabel(current.a)}</th>
                      <th className="py-2 pr-3">{teamLabel(current.b)}</th>
                      <th className="py-2">{p.dash.colResult}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {current.days.map((d) => (
                      <tr key={d.date} className="border-b border-navy/10">
                        <td className="py-2.5 pr-3 font-semibold">{d.date}</td>
                        <td className={`py-2.5 pr-3 tabular-nums ${d.winner === "a" ? "font-bold" : ""}`}>{d.salesA ?? "–"}</td>
                        <td className={`py-2.5 pr-3 tabular-nums ${d.winner === "b" ? "font-bold" : ""}`}>{d.salesB ?? "–"}</td>
                        <td className="py-2.5 font-semibold">{d.winner === "a" ? teamLabel(current.a!) : d.winner === "b" ? teamLabel(current.b!) : p.dash.tied}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-navy/60">{r.empty}</p>
            )}
          </Card>
        </>
      )}
    </>
  );
}

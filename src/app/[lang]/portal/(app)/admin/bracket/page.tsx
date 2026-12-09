import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getMatches } from "@/portal/db";
import { pickLeague } from "@/portal/league";
import { LeaguePicker } from "@/components/portal/LeaguePicker";
import { requireAdmin } from "@/portal/session";
import { drawAction } from "@/portal/actions";
import { BracketView, btnGold, Card, Notice, PageHead } from "@/components/portal/parts";

export default async function AdminBracket({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ league?: string; msg?: string; err?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await requireAdmin(lang);
  const sp = await searchParams;
  const p = getPortalDict(lang);
  const d = p.admin.draw;
  const { leagues, id: league } = await pickLeague(sp.league);
  const matches = league ? await getMatches(league) : [];
  const locked = matches.some((m) => m.days.length > 0);
  const errMsg = sp.err ? (d.errors as Record<string, string>)[sp.err] ?? p.admin.failed : null;

  return (
    <>
      <PageHead title={d.title} lead={d.lead} />
      <LeaguePicker leagues={leagues} current={league} label={lang === "es" ? "Liga del centro" : "Centre's league"} />
      {sp.msg === "drawn" && <Notice kind="ok">{d.drawn}</Notice>}
      {errMsg && <Notice kind="err">{errMsg}</Notice>}
      <Card>
        <form action={drawAction} className="flex flex-wrap items-center gap-4">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="league" value={league ?? ""} />
          <button className={`${btnGold} disabled:cursor-not-allowed disabled:opacity-50`} disabled={locked}>{d.button}</button>
          {locked && <p className="font-semibold text-navy/70">{d.errors.has_results}</p>}
        </form>
      </Card>
      <Card className="mt-6">
        <h2 className="font-display mb-3 text-2xl font-extrabold uppercase text-navy">{d.current}</h2>
        <BracketView matches={matches} rounds={p.rounds} tbd={p.match.tbd} scrollHint={p.bracket.scroll} popup={p.popup} lang={lang} />
      </Card>
    </>
  );
}

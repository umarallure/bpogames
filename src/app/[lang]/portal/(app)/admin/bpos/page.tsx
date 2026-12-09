import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { LEAGUE_SIZE, listBpos, type Bpo, type BpoStatus } from "@/portal/db";
import { requireAdmin } from "@/portal/session";
import { bpoStatusAction } from "@/portal/actions";
import { btnSmall, Card, Crest, Notice, PageHead, teamLabel } from "@/components/portal/parts";

type P = ReturnType<typeof getPortalDict>;

function Row({ b, actions, note, lang, p }: { b: Bpo; actions: { status: BpoStatus; label: string }[]; note?: string; lang: string; p: P }) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-navy/10 py-3 last:border-0">
      <Crest bpo={b} size={40} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{teamLabel(b)}</p>
        <p className="text-sm text-navy/60">
          {[b.city, p.plans[b.plan], `${b.agentCount} ${p.dash.agents}`, `${p.admin.bpos.joined} ${b.joined}`].filter(Boolean).join(" · ")}
        </p>
      </div>
      {note && <span className="rounded-full bg-gold/30 px-3 py-0.5 text-sm font-bold">{note}</span>}
      {actions.map((a) => (
        <form key={a.status} action={bpoStatusAction}>
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="id" value={b.id} />
          <input type="hidden" name="status" value={a.status} />
          <button className={btnSmall}>{a.label}</button>
        </form>
      ))}
    </li>
  );
}

function Group({ title, count, empty, children }: { title: string; count: number; empty: string; children: React.ReactNode }) {
  return (
    <Card className="mt-6">
      <h2 className="font-display text-2xl font-extrabold uppercase text-navy">
        {title} <span className="text-navy/60">({count})</span>
      </h2>
      {count ? <ul className="mt-2">{children}</ul> : <p className="mt-2 text-navy/60">{empty}</p>}
    </Card>
  );
}

export default async function AdminBpos({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await requireAdmin(lang);
  const sp = await searchParams;
  const p = getPortalDict(lang);
  const [approved, pending, rejected] = await Promise.all([listBpos("approved"), listBpos("pending"), listBpos("rejected")]);

  return (
    <>
      <PageHead title={p.admin.bpos.title} lead={p.admin.bpos.lead} />
      {sp.msg === "updated" && <Notice kind="ok">{p.admin.bpos.updated}</Notice>}
      {sp.err && <Notice kind="err">{p.admin.failed}</Notice>}
      {approved.length >= LEAGUE_SIZE && <p className="mb-2 rounded-xl border-2 border-gold bg-gold/15 px-4 py-3 font-semibold">{p.admin.bpos.full}</p>}

      <Group title={p.admin.bpos.pending} count={pending.length} empty={p.admin.bpos.none}>
        {pending.map((b) => (
          <Row key={b.id} b={b} lang={lang} p={p} actions={[{ status: "approved", label: p.admin.bpos.approve }, { status: "rejected", label: p.admin.bpos.reject }]} />
        ))}
      </Group>
      <Group title={p.admin.bpos.approved} count={approved.length} empty={p.admin.bpos.none}>
        {approved.map((b, i) => (
          <Row key={b.id} b={b} lang={lang} p={p} note={i >= LEAGUE_SIZE ? p.admin.bpos.waitlist : undefined} actions={[{ status: "pending", label: p.admin.bpos.reopen }]} />
        ))}
      </Group>
      <Group title={p.admin.bpos.rejected} count={rejected.length} empty={p.admin.bpos.none}>
        {rejected.map((b) => (
          <Row key={b.id} b={b} lang={lang} p={p} actions={[{ status: "pending", label: p.admin.bpos.reopen }]} />
        ))}
      </Group>
    </>
  );
}

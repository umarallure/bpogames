import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getMatches, listBpos } from "@/portal/db";
import { requireAdmin } from "@/portal/session";
import { btnGold, Card, PageHead, StatTile } from "@/components/portal/parts";

export default async function AdminHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await requireAdmin(lang);
  const p = getPortalDict(lang);
  const [matches, approved, pending] = await Promise.all([getMatches(), listBpos("approved"), listBpos("pending")]);
  const base = `/${lang}/portal/admin`;

  return (
    <>
      <PageHead title={p.admin.title} lead={p.admin.lead} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label={p.admin.cards.approved} value={approved.length} sub="/ 16" />
        <StatTile label={p.admin.cards.pending} value={pending.length} />
        <StatTile label={p.admin.cards.live} value={matches.filter((m) => m.status === "live").length} />
        <StatTile label={p.admin.cards.done} value={matches.filter((m) => m.status === "done").length} />
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-2xl font-extrabold uppercase text-navy">{p.admin.quick}</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <a className={btnGold} href={`${base}/bpos`}>{p.nav.adminBpos}</a>
          <a className={btnGold} href={`${base}/results`}>{p.nav.adminResults}</a>
          <a className={btnGold} href={`${base}/bracket`}>{p.nav.adminBracket}</a>
        </div>
      </Card>
    </>
  );
}

import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { listBpos, listLeagues } from "@/portal/db";
import { requireAdmin } from "@/portal/session";
import { syncNowAction } from "@/portal/actions";
import { btnGold, Card, Notice, PageHead, StatTile } from "@/components/portal/parts";

export default async function AdminHome({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ synced?: string; err?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await requireAdmin(lang);
  const sp = await searchParams;
  const es = lang === "es";
  const p = getPortalDict(lang);
  const [leagues, approved, pending] = await Promise.all([listLeagues(), listBpos("approved"), listBpos("pending")]);
  const base = `/${lang}/portal/admin`;

  return (
    <>
      <PageHead title={p.admin.title} lead={p.admin.lead} />
      {sp.synced !== undefined && <Notice kind="ok">{es ? `Sincronización lista: ${sp.synced} día(s) actualizados.` : `Sync done: ${sp.synced} day(s) updated.`}</Notice>}
      {sp.err === "sync" && <Notice kind="err">{es ? "No se pudo sincronizar. Revisa que la clave de ventas esté configurada en el servidor." : "The sync failed. Check that the sales key is set on the server."}</Notice>}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label={p.admin.cards.approved} value={approved.length} />
        <StatTile label={p.admin.cards.pending} value={pending.length} />
        <StatTile label={lang === "es" ? "Ligas" : "Leagues"} value={leagues.length} sub={lang === "es" ? "una por centro" : "one per centre"} />
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-2xl font-extrabold uppercase text-navy">{p.admin.quick}</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <a className={btnGold} href={`${base}/bpos`}>{p.nav.adminBpos}</a>
          <a className={btnGold} href={`${base}/results`}>{p.nav.adminResults}</a>
          <a className={btnGold} href={`${base}/bracket`}>{p.nav.adminBracket}</a>
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-2xl font-extrabold uppercase text-navy">{es ? "Ventas de producción" : "Production sales"}</h2>
        <p className="mt-1 text-navy/70">
          {es
            ? "Cada día se leen las ventas reales (estado Pending Approval) de cada centro. Aquí puedes sincronizar los últimos 7 días ahora. Los días que escribiste a mano no se tocan."
            : "Each day the real sales (Pending Approval) of every centre are read in. Here you can sync the last 7 days now. Days you typed by hand are never touched."}
        </p>
        <form action={syncNowAction} className="mt-4">
          <input type="hidden" name="lang" value={lang} />
          <button className={btnGold}>{es ? "Sincronizar ahora" : "Sync now"}</button>
        </form>
      </Card>
    </>
  );
}

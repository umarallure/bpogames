import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getAgents } from "@/portal/db";
import { requireBpo } from "@/portal/session";
import { Card, PageHead, StatTile } from "@/components/portal/parts";
import { PendingNotice } from "@/components/portal/Pending";

const RANK = ["bg-gold text-navy", "bg-[#C9D3E0] text-navy", "bg-[#D98A4E] text-navy"];

export default async function AgentsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const p = getPortalDict(lang);
  const bpo = await requireBpo(lang);
  if (bpo.status !== "approved") return <PendingNotice lang={lang} bpo={bpo} />;

  const agents = await getAgents(bpo.id);
  const total = agents.reduce((s, a) => s + a.sales, 0);
  const flow = agents.length ? Math.round(agents.reduce((s, a) => s + a.flow, 0) / agents.length) : 0;

  return (
    <>
      <PageHead title={p.agents.title} lead={p.agents.lead} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label={p.agents.totals} value={total} sub={p.agents.colSales} />
        <StatTile label={p.agents.avgFlow} value={`${flow}%`} />
        <StatTile label={p.agents.top} value={<span className="text-3xl">{agents[0]?.name ?? "–"}</span>} sub={agents[0] ? `${agents[0].sales} ${p.agents.colSales.toLowerCase()}` : undefined} />
      </div>
      <Card className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left">
            <thead>
              <tr className="border-b-2 border-navy/10 text-sm uppercase tracking-wide text-navy/60">
                <th className="py-2 pr-3">{p.agents.colPos}</th>
                <th className="py-2 pr-3">{p.agents.colAgent}</th>
                <th className="py-2 pr-3">{p.agents.colSales}</th>
                <th className="py-2 pr-3">{p.agents.colFlow}</th>
                <th className="py-2">{p.agents.colShift}</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((a, i) => (
                <tr key={a.id} className="border-b border-navy/10">
                  <td className="py-2.5 pr-3"><span className={`font-display inline-grid h-8 w-8 place-items-center rounded-full text-lg font-extrabold tabular-nums ${RANK[i] ?? "text-navy/70"}`}>{i + 1}</span></td>
                  <td className="py-2.5 pr-3 font-semibold">{a.name}</td>
                  <td className="py-2.5 pr-3 tabular-nums">{a.sales}</td>
                  <td className="py-2.5 pr-3 tabular-nums">{a.flow}%</td>
                  <td className="py-2.5">{a.shift === "day" ? p.agents.day : p.agents.night}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

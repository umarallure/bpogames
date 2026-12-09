import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getMatches } from "@/portal/db";
import { requireBpo } from "@/portal/session";
import { BracketView, Card, PageHead } from "@/components/portal/parts";
import { PendingNotice } from "@/components/portal/Pending";

export default async function BracketPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const p = getPortalDict(lang);
  const bpo = await requireBpo(lang);
  if (bpo.status !== "approved") return <PendingNotice lang={lang} bpo={bpo} />;
  return (
    <>
      <PageHead title={p.bracket.title} lead={p.bracket.lead} />
      <Card>
        <BracketView matches={await getMatches(bpo.id)} rounds={p.rounds} myId={bpo.id} tbd={p.match.tbd} scrollHint={p.bracket.scroll} popup={p.popup} lang={lang} />
      </Card>
    </>
  );
}

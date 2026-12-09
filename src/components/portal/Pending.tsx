import type { Locale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import type { Bpo } from "@/portal/db";
import { Card, Crest, teamLabel } from "./parts";

export function PendingNotice({ lang, bpo }: { lang: Locale; bpo: Bpo }) {
  const p = getPortalDict(lang);
  const msg = bpo.status === "rejected" ? p.rejected : p.pending;
  return (
    <Card className="mx-auto mt-10 max-w-xl text-center">
      <div className="mx-auto w-fit"><Crest bpo={bpo} size={72} /></div>
      <h1 className="font-display mt-4 text-3xl font-extrabold uppercase text-navy">{msg.title}</h1>
      <p className="mt-2 text-navy/70">{msg.text}</p>
      <p className="mt-4 inline-block rounded-full bg-gold/25 px-4 py-1 font-bold text-navy">{teamLabel(bpo)} ·{p.status[bpo.status]}</p>
    </Card>
  );
}

import { notFound } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { BRAND_COLORS } from "@/portal/db";
import { requireBpo } from "@/portal/session";
import { profileAction } from "@/portal/actions";
import { btnPrimary, Card, Crest, field, Notice, PageHead, teamLabel } from "@/components/portal/parts";

export default async function ProfilePage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const p = getPortalDict(lang);
  const bpo = await requireBpo(lang);

  return (
    <>
      <PageHead title={p.profile.title} lead={p.profile.lead} />
      {sp.msg === "saved" && <Notice kind="ok">{p.profile.saved}</Notice>}
      {sp.err && <Notice kind="err">{sp.err === "name" ? p.profile.errName : p.profile.errSave}</Notice>}
      <Card>
        <form action={profileAction} className="grid gap-5 sm:grid-cols-2">
          <input type="hidden" name="lang" value={lang} />
          <div className="flex items-center gap-4 sm:col-span-2">
            <Crest bpo={bpo} size={84} />
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-navy/60">{p.profile.crest}</p>
              <p className="font-display text-3xl font-extrabold uppercase text-navy">{teamLabel(bpo)}</p>
            </div>
          </div>
          <label className="font-bold text-navy">
            {p.profile.name}
            <input name="name" defaultValue={bpo.name} required minLength={2} className={field} />
          </label>
          <label className="font-bold text-navy">
            {p.profile.city}
            <input name="city" defaultValue={bpo.city} className={field} />
          </label>
          <label className="font-bold text-navy">
            {p.profile.contact}
            <input name="contact" defaultValue={bpo.contact} className={field} />
          </label>
          <label className="font-bold text-navy">
            {p.profile.email}
            <input name="email" type="email" defaultValue={bpo.email} className={field} />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="font-bold text-navy">{p.profile.color}</legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {BRAND_COLORS.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input type="radio" name="color" value={c} defaultChecked={bpo.color === c} className="peer sr-only" />
                  <span className="block h-10 w-10 rounded-full border-2 border-white ring-2 ring-navy/20 transition peer-checked:ring-4 peer-checked:ring-navy peer-focus-visible:ring-blue" style={{ background: c }} />
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-navy/60 sm:col-span-2">{p.profile.readOnly}</p>
          <div className="sm:col-span-2">
            <button className={btnPrimary}>{p.profile.save}</button>
          </div>
        </form>
      </Card>
    </>
  );
}

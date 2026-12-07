import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { getSession } from "@/portal/session";
import { loginAction } from "@/portal/actions";
import { btnPrimary, field } from "@/components/portal/parts";

export default async function Login({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ err?: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const session = await getSession();
  if (session) redirect(session.role === "admin" ? `/${lang}/portal/admin/bracket` : `/${lang}/portal`);
  const p = getPortalDict(lang);
  const other = lang === "es" ? "en" : "es";

  return (
    <main className="stadium pitch-lines relative grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <a href={`/${lang}`} className="mb-6 flex items-center justify-center gap-3 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.svg" alt="" width={56} height={56} className="h-14 w-14" />
          <span className="font-display text-3xl font-extrabold uppercase leading-none">
            BPO Games
            <span className="block text-xs font-bold tracking-[0.25em] text-gold">Colombia</span>
          </span>
        </a>

        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="tricolor h-2" />
          <div className="p-7">
            <h1 className="font-display text-4xl font-extrabold uppercase leading-none text-navy">{p.login.title}</h1>
            <p className="mt-2 text-navy/70">{p.login.lead}</p>
            {sp.err && <p role="alert" className="mt-4 font-semibold text-red">{sp.err === "noaccess" ? p.login.noAccess : p.login.error}</p>}

            <form action={loginAction} className="mt-6 grid gap-4">
              <input type="hidden" name="lang" value={lang} />
              <label className="font-bold text-navy">
                {p.login.email}
                <input name="email" type="email" autoComplete="username" required className={field} />
              </label>
              <label className="font-bold text-navy">
                {p.login.password}
                <input name="password" type="password" autoComplete="current-password" required className={field} />
              </label>
              <button className={`${btnPrimary} w-full`}>{p.login.submit}</button>
            </form>
            <p className="mt-4 text-sm text-navy/60">{p.login.help}</p>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-white/70">
          <a href={`/${lang}`} className="underline underline-offset-4 hover:text-gold">{p.nav.backToSite}</a>
          {" · "}
          <a href={`/${other}/portal/login`} lang={other} className="uppercase underline underline-offset-4 hover:text-gold">{other}</a>
        </p>
      </div>
    </main>
  );
}

import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { requireSession } from "@/portal/session";
import { logoutAction } from "@/portal/actions";
import { Crest } from "@/components/portal/parts";
import { NavLinks } from "@/components/portal/NavLinks";
import { LangLink } from "@/components/portal/LangLink";
import { Suspense } from "react";

export default async function PortalLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const p = getPortalDict(lang);
  const t = getDict(lang);
  const session = await requireSession(lang);
  const base = `/${lang}/portal`;

  const items =
    session.role === "admin"
      ? [
          { href: `${base}/admin`, label: p.nav.adminHome },
          { href: `${base}/admin/bpos`, label: p.nav.adminBpos },
          { href: `${base}/admin/results`, label: p.nav.adminResults },
          { href: `${base}/admin/bracket`, label: p.nav.adminBracket },
        ]
      : [
          { href: base, label: p.nav.dashboard },
          { href: `${base}/bracket`, label: p.nav.bracket },
          { href: `${base}/agents`, label: p.nav.agents },
          { href: `${base}/profile`, label: p.nav.profile },
        ];

  const other = lang === "es" ? "en" : "es";

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="bg-navy text-white lg:sticky lg:top-0 lg:h-screen">
        <div className="tricolor h-1.5" />
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 lg:flex-col lg:items-stretch lg:gap-6 lg:px-5 lg:py-6">
          <a href={`/${lang}`} className="flex items-center gap-3" aria-label={p.nav.backToSite}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/mark.svg" alt="" width={44} height={44} className="h-11 w-11" />
            <span className="font-display text-2xl font-extrabold uppercase leading-none">
              BPO Games
              <span className="block text-[0.7rem] font-bold tracking-[0.22em] text-gold">{p.brand}</span>
            </span>
          </a>

          {session.role === "bpo" && (
            <div className="hidden items-center gap-3 rounded-xl bg-white/10 p-3 lg:flex">
              <Crest bpo={session.bpo} size={40} />
              <div className="min-w-0">
                <p className="truncate font-bold">{session.bpo.name}</p>
                <p className="truncate text-sm text-white/70">{session.bpo.city}</p>
              </div>
            </div>
          )}
          {session.role === "admin" && <p className="hidden rounded-xl bg-white/10 p-3 font-bold lg:block">{p.login.adminLabel}</p>}

          <nav aria-label={t.ui.navLabel} className="order-last w-full overflow-x-auto lg:order-none lg:w-auto lg:flex-1 lg:overflow-visible">
            <NavLinks items={items} />
          </nav>

          <div className="flex items-center gap-2 lg:flex-col lg:items-stretch">
            <div className="flex gap-2">
              <Suspense fallback={null}>
                <LangLink to={other} className="font-display rounded-lg border border-white/30 px-3 py-1.5 text-center text-sm font-bold uppercase tracking-wider transition hover:border-gold hover:text-gold lg:flex-1" />
              </Suspense>
              <form action={logoutAction} className="lg:flex-1">
                <input type="hidden" name="lang" value={lang} />
                <button className="font-display w-full rounded-lg border border-white/30 px-3 py-1.5 text-sm font-bold uppercase tracking-wider transition hover:border-gold hover:text-gold">{p.nav.signOut}</button>
              </form>
            </div>
            <p className="hidden rounded-lg bg-gold/15 px-3 py-2 text-center text-xs font-bold text-gold lg:block">{p.demoBadge}</p>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

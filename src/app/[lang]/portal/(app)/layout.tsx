import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/content/i18n";
import { getPortalDict } from "@/content/portal";
import { requireSession } from "@/portal/session";
import { logoutAction } from "@/portal/actions";
import { Crest, teamLabel } from "@/components/portal/parts";
import { NavLinks } from "@/components/portal/NavLinks";
import { Shell } from "@/components/portal/Shell";
import { Icon, type IconName } from "@/components/portal/Icon";
import { LangLink } from "@/components/portal/LangLink";
import { Suspense } from "react";

export default async function PortalLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const p = getPortalDict(lang);
  const t = getDict(lang);
  const session = await requireSession(lang);
  const base = `/${lang}/portal`;
  // the menu starts folded; it opens only once the user has opened it
  const collapsed = (await cookies()).get("bpg-menu")?.value !== "open";

  // the bracket is the first page for everyone
  const items: { href: string; label: string; icon: IconName }[] =
    session.role === "admin"
      ? [
          { href: `${base}/admin/bracket`, label: p.nav.adminBracket, icon: "trophy" },
          { href: `${base}/admin`, label: p.nav.adminHome, icon: "layout-dashboard" },
          { href: `${base}/admin/bpos`, label: p.nav.adminBpos, icon: "building-2" },
          { href: `${base}/admin/results`, label: p.nav.adminResults, icon: "clipboard-list" },
        ]
      : [
          { href: base, label: p.nav.bracket, icon: "trophy" },
          { href: `${base}/position`, label: p.nav.dashboard, icon: "medal" },
          { href: `${base}/agents`, label: p.nav.agents, icon: "users" },
          { href: `${base}/profile`, label: p.nav.profile, icon: "user" },
        ];

  const other = lang === "es" ? "en" : "es";

  return (
    <Shell
      initialCollapsed={collapsed}
      labels={{ collapse: p.nav.collapse, expand: p.nav.expand }}
      menu={
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-6 lg:px-5 lg:group-data-[collapsed=true]/shell:px-3">
          <a href={`/${lang}`} className="flex items-center gap-3 lg:group-data-[collapsed=true]/shell:justify-center" aria-label={p.nav.backToSite}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/mark.svg" alt="" width={44} height={44} className="h-11 w-11" />
            <span className="font-display text-2xl font-extrabold uppercase leading-none lg:group-data-[collapsed=true]/shell:hidden">
              BPO Games
              <span className="block text-[0.7rem] font-bold tracking-[0.22em] text-gold">{p.brand}</span>
            </span>
          </a>

          {session.role === "bpo" && (
            <div className="hidden items-center gap-3 rounded-xl bg-white/10 p-3 lg:flex lg:group-data-[collapsed=true]/shell:justify-center lg:group-data-[collapsed=true]/shell:p-1">
              <Crest bpo={session.bpo} size={40} />
              <div className="min-w-0 lg:group-data-[collapsed=true]/shell:hidden">
                <p className="line-clamp-2 font-bold leading-tight">{teamLabel(session.bpo)}</p>
                <p className="truncate text-sm text-white/70">{session.bpo.city}</p>
              </div>
            </div>
          )}
          {session.role === "admin" && <p className="hidden rounded-xl bg-white/10 p-3 font-bold lg:block lg:group-data-[collapsed=true]/shell:hidden">{p.login.adminLabel}</p>}

          <nav aria-label={t.ui.navLabel} className="order-last w-full overflow-x-auto lg:order-none lg:w-auto lg:flex-1 lg:overflow-visible">
            <NavLinks items={items} />
          </nav>

          <div className="flex items-center gap-2 lg:flex-col lg:items-stretch">
            <div className="flex gap-2 lg:group-data-[collapsed=true]/shell:flex-col">
              <Suspense fallback={null}>
                <LangLink to={other} className="font-display rounded-lg border border-white/30 px-3 py-1.5 text-center text-sm font-bold uppercase tracking-wider transition hover:border-gold hover:text-gold lg:flex-1" />
              </Suspense>
              <form action={logoutAction} className="lg:flex-1">
                <input type="hidden" name="lang" value={lang} />
                <button title={p.nav.signOut} className="font-display flex w-full items-center justify-center rounded-lg border border-white/30 px-3 py-1.5 text-sm font-bold uppercase tracking-wider transition hover:border-gold hover:text-gold">
                  <span className="lg:group-data-[collapsed=true]/shell:sr-only">{p.nav.signOut}</span>
                  <Icon name="log-out" className="hidden h-5 w-5 lg:group-data-[collapsed=true]/shell:block" />
                </button>
              </form>
            </div>
          </div>
        </div>
      }
    >
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">
        {/* the two-sided bracket (data-wide) needs the whole width */}
        <div className="mx-auto max-w-5xl has-[[data-wide]]:max-w-[100rem]">{children}</div>
      </main>
    </Shell>
  );
}

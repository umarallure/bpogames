import type { Dict } from "@/content/es";
import { site } from "@/content/site";
import type { Locale } from "@/content/i18n";
import { Button, Container } from "./ui";

export function LangSwitch({ t }: { t: Dict }) {
  return (
    <a
      href={`/${t.ui.switchToCode}`}
      hrefLang={t.ui.switchToCode}
      lang={t.ui.switchToCode}
      aria-label={`${t.ui.language}: ${t.ui.switchTo}`}
      className="font-display rounded-lg border border-white/30 px-3 py-1.5 text-sm font-bold uppercase tracking-wider text-white transition hover:border-gold hover:text-gold"
    >
      {t.ui.switchToCode}
    </a>
  );
}

export function Header({ t, lang }: { t: Dict; lang: Locale }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <a href="#inicio" className="flex items-center gap-3" aria-label={`${site.name} Colombia`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.svg" alt="" width={40} height={40} className="h-10 w-10" />
          <span className="font-display hidden text-2xl font-extrabold uppercase leading-none text-white sm:block">
            BPO Games
            <span className="block text-[0.7rem] font-bold tracking-[0.25em] text-gold">Colombia</span>
          </span>
        </a>
        <nav aria-label={t.ui.navLabel} className="hidden items-center gap-6 lg:flex">
          {t.nav.map((n) => (
            <a key={n.href} href={n.href} className="font-display text-base font-semibold uppercase tracking-wider text-white/80 transition hover:text-gold">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3" data-lang={lang}>
          <a href={`/${lang}/portal/login`} className="font-display text-base font-semibold uppercase tracking-wider text-white/80 transition hover:text-gold">
            {t.ui.signIn}
          </a>
          <LangSwitch t={t} />
          <Button href="#contacto" className="!px-4 !py-2 !text-base whitespace-nowrap">
            {t.hero.primary}
          </Button>
        </div>
      </Container>
      <div className="tricolor h-1" />
    </header>
  );
}

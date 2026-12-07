import type { Dict } from "@/content/es";
import { Button, Check, Container } from "./ui";

export function Hero({ t }: { t: Dict }) {
  const { hero, stats } = t;
  return (
    <section id="inicio" className="stadium pitch-lines relative overflow-hidden text-white">
      <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
        <div>
          <p className="rise inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold">
            <span className="h-2 w-2 motion-safe:animate-pulse rounded-full bg-pitch" aria-hidden />
            {hero.badge}
          </p>
          <h1 className="rise rise-2 font-display mt-5 text-[3.4rem] font-extrabold uppercase leading-[0.9] sm:text-7xl lg:text-[5.5rem]">
            {hero.title[0]}
            <span className="block text-gold">{hero.title[1]}</span>
          </h1>
          <p className="rise rise-2 mt-6 max-w-xl text-lg text-white/80 sm:text-xl">{hero.subtitle}</p>
          <div className="rise rise-3 mt-8 flex flex-col gap-4 sm:flex-row">
            <Button href={`/${t.ui.switchToCode === "en" ? "es" : "en"}/portal/login`}>{hero.primary}</Button>
            <Button href="#como-funciona" variant="ghost">
              {hero.secondary}
            </Button>
          </div>
          <ul className="rise rise-3 mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/70">
            {hero.chips.map((c) => (
              <li key={c} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-pitch" />
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[26rem]">
          <div className="absolute inset-0 -z-0 rounded-full bg-gold/20 blur-3xl" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.svg" alt={t.ui.crestAlt} className="relative drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]" width={416} height={416} />
        </div>
      </Container>

      <div className="border-t border-white/10 bg-black/20">
        <Container>
          <dl className="grid grid-cols-2 divide-white/10 sm:grid-cols-4 sm:divide-x">
            {stats.map((s) => (
              <div key={s.label} className="px-4 py-6 text-center">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="font-display block text-5xl font-extrabold text-gold">{s.value}</span>
                  <span className="mt-1 block text-sm font-semibold uppercase tracking-wide text-white/70">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>
      <div className="tricolor h-2" />
    </section>
  );
}

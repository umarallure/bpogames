import type { Dict } from "@/content/es";
import { site } from "@/content/site";
import { Button, Check, Container, SectionHead, StarIcon, Warning } from "./ui";

/* ---------- Cómo funciona ---------- */
export function How({ t }: { t: Dict }) {
  const { how } = t;
  return (
    <section id="como-funciona" className="bg-white py-20 sm:py-24">
      <Container>
        <SectionHead eyebrow={how.eyebrow} title={how.title} lead={how.lead} />
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {how.steps.map((s) => (
            <li key={s.n} className="relative rounded-2xl border-2 border-navy/10 bg-paper p-7">
              <span className="font-display absolute -top-5 left-6 grid h-12 w-12 place-items-center rounded-full bg-navy text-2xl font-extrabold text-gold ring-4 ring-white">
                {s.n}
              </span>
              <h3 className="font-display mt-4 text-2xl font-extrabold uppercase">{s.title}</h3>
              <p className="mt-2 text-navy/75">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="stadium mt-14 grid items-center gap-8 overflow-hidden rounded-3xl p-8 text-white sm:p-12 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-4xl font-extrabold uppercase leading-none text-gold">{how.space.title}</h3>
            <p className="mt-4 text-lg text-white/80">{how.space.text}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {how.space.items.map((i) => (
                <li key={i} className="flex items-start gap-2 text-base font-semibold">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-pitch" />
                  {i}
                </li>
              ))}
            </ul>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/bracket.svg" alt={t.ui.bracketAlt} className="w-full" />
        </div>
      </Container>
    </section>
  );
}

/* ---------- Juego limpio ---------- */
export function Fair({ t }: { t: Dict }) {
  const { fair } = t;
  return (
    <section className="bg-paper py-20 sm:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHead eyebrow={fair.eyebrow} title={fair.title} lead={fair.text} center={false} />
          <p className="mt-5 text-sm font-semibold text-navy/60">{fair.note}</p>
        </div>
        <ul className="grid gap-4">
          {fair.points.map((p, i) => (
            <li key={p.title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-[0_4px_0_rgba(10,27,61,0.12)]">
              <span className={`font-display grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl font-extrabold text-white ${["bg-blue", "bg-red", "bg-pitch"][i]}`}>
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-xl font-extrabold uppercase">{p.title}</h3>
                <p className="text-navy/70">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- Reglas ---------- */
export function Rules({ t }: { t: Dict }) {
  const { rules } = t;
  return (
    <section id="reglas" className="bg-white py-20 sm:py-24">
      <Container>
        <SectionHead eyebrow={rules.eyebrow} title={rules.title} />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {rules.groups.map((g, i) => (
            <div key={g.title} className="overflow-hidden rounded-2xl border-2 border-navy/10">
              <div className={`font-display px-6 py-3 text-xl font-extrabold uppercase text-white ${["bg-blue", "bg-red", "bg-navy"][i]}`}>{g.title}</div>
              <ul className="space-y-3 p-6">
                {g.items.map((it) => (
                  <li key={it} className="flex gap-3 text-navy/80">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold ring-2 ring-navy" aria-hidden />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 rounded-xl border-2 border-gold bg-gold/15 px-5 py-4 text-center font-semibold text-navy">
          <Warning className="mr-2 inline-block h-5 w-5 -translate-y-px align-middle text-navy" />
          {rules.warning}
        </p>
      </Container>
    </section>
  );
}

/* ---------- Premios ---------- */
export function Prizes({ t }: { t: Dict }) {
  const { prizes } = t;
  return (
    <section id="premios" className="stadium pitch-lines py-20 text-white sm:py-24">
      <Container>
        <SectionHead dark eyebrow={prizes.eyebrow} title={prizes.title} lead={prizes.lead} />
        <div className="mt-14 grid items-end gap-6 md:grid-cols-3">
          {prizes.podium.map((p) => {
            const first = p.place === 1;
            return (
              <article
                key={p.place}
                className={`relative rounded-3xl border-2 p-7 text-center ${first ? "border-gold bg-white/10 md:order-2 md:-mt-6 md:pb-10" : `border-white/20 bg-white/5 ${p.place === 2 ? "md:order-1" : "md:order-3"}`}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/brand/medal-${p.place}.svg`} alt={`${t.ui.medalAlt} ${p.place}`} className={`mx-auto ${first ? "h-28 w-28" : "h-20 w-20"}`} />
                <h3 className="font-display mt-4 text-2xl font-extrabold uppercase text-white">{p.name}</h3>
                <p className={`font-display mt-1 font-extrabold text-gold ${first ? "text-5xl" : "text-4xl"}`}>{p.amount}</p>
                <ul className="mt-5 space-y-2 text-left text-sm text-white/80">
                  {p.perks.map((perk) => (
                    <li key={perk} className="flex gap-2">
                      <Check className="h-4 w-4 shrink-0 text-pitch" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Calendario ---------- */
export function Schedule({ t }: { t: Dict }) {
  const { schedule } = t;
  return (
    <section id="calendario" className="bg-paper py-20 sm:py-24">
      <Container>
        <SectionHead eyebrow={schedule.eyebrow} title={schedule.title} lead={schedule.lead} />
        <ol className="relative mx-auto mt-14 max-w-3xl space-y-5 border-l-4 border-navy/15 pl-8">
          {schedule.phases.map((p, i) => {
            const last = i === schedule.phases.length - 1;
            return (
              <li key={p.name} className="relative">
                <span
                  className={`absolute -left-[2.85rem] top-4 grid h-9 w-9 place-items-center rounded-full border-4 border-paper text-sm font-extrabold ${last ? "bg-gold text-navy" : i === 0 ? "bg-pitch text-white" : "bg-navy text-white"}`}
                  aria-hidden
                >
                  {last ? <StarIcon className="h-4 w-4" /> : i + 1}
                </span>
                <div className={`flex flex-col gap-1 rounded-2xl bg-white p-5 shadow-[0_4px_0_rgba(10,27,61,0.1)] sm:flex-row sm:items-center sm:justify-between ${last ? "ring-2 ring-gold" : ""}`}>
                  <div>
                    <h3 className="font-display text-xl font-extrabold uppercase">{p.name}</h3>
                    <p className="text-navy/70">{p.detail}</p>
                  </div>
                  <span className={`font-display rounded-full px-4 py-1 text-sm font-bold uppercase tracking-wide ${i === 0 ? "bg-pitch/15 text-[#0b6b3c]" : "bg-navy/10 text-navy/70"}`}>{p.when}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function Faq({ t }: { t: Dict }) {
  const { faq } = t;
  return (
    <section id="preguntas" className="bg-paper py-20 sm:py-24">
      <Container className="max-w-3xl">
        <SectionHead eyebrow={faq.eyebrow} title={faq.title} />
        <div className="mt-12 space-y-3">
          {faq.items.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white shadow-[0_3px_0_rgba(10,27,61,0.1)]">
              <summary className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl p-5 text-lg font-bold focus-visible:outline-2 focus-visible:outline-blue">
                {f.q}
                <span className="faq-plus font-display grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-2xl leading-none text-gold transition" aria-hidden>
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-navy/75">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Contacto + Footer ---------- */
export function Contact({ t }: { t: Dict }) {
  const { contact } = t;
  return (
    <section id="contacto" className="stadium pitch-lines text-white">
      <Container className="py-20 text-center sm:py-24">
        <h2 className="font-display mx-auto max-w-3xl text-5xl font-extrabold uppercase leading-[0.95] sm:text-6xl">{contact.title}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">{contact.text}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button href={`/${t.ui.switchToCode === "en" ? "es" : "en"}/portal/login`}>{contact.primary}</Button>
          <Button href={`mailto:${site.email}`} variant="ghost">
            {contact.secondary}
          </Button>
        </div>
      </Container>
    </section>
  );
}

export function Footer({ t }: { t: Dict }) {
  const { footer } = t;
  return (
    <footer className="bg-[#061128] text-white/70">
      <div className="tricolor h-1.5" />
      <Container className="flex flex-col items-center justify-between gap-4 py-8 text-sm sm:flex-row">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.svg" alt="" width={36} height={36} className="h-9 w-9" />
          <span>
            <strong className="font-display text-lg uppercase text-white">BPO Games Colombia</strong>
            <span className="block">{footer.tagline}</span>
          </span>
        </div>
        <p>{footer.legal}</p>
      </Container>
    </footer>
  );
}

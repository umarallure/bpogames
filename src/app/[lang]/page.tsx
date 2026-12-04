import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Contact, Faq, Fair, Footer, How, Prizes, Rules, Schedule } from "@/components/Sections";
import { getDict, isLocale } from "@/content/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <>
      <Header t={t} lang={lang} />
      <main>
        <Hero t={t} />
        <How t={t} />
        <Fair t={t} />
        <Rules t={t} />
        <Prizes t={t} />
        <Schedule t={t} />
        <Faq t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}

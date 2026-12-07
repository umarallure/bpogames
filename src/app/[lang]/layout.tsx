import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { getDict, isLocale, locales } from "@/content/i18n";
import "../globals.css";

const body = Barlow({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const display = Barlow_Condensed({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const viewport: Viewport = { themeColor: "#0a1b3d" };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { ui } = getDict(lang);
  return {
    title: ui.metaTitle,
    description: ui.metaDescription,
    icons: { icon: "/brand/mark.svg" },
    alternates: { languages: { es: "/es", en: "/en" } },
    openGraph: {
      title: ui.metaTitle,
      description: ui.metaDescription,
      locale: ui.ogLocale,
      type: "website",
      siteName: "BPO Games Colombia",
      // Shown when a link is shared. Plain 1200x630 PNGs (apps ignore SVG); they carry the hero text, so redo them if it changes.
      images: [{ url: `/og/${lang}.png`, width: 1200, height: 630, type: "image/png", alt: "BPO Games Colombia" }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LangLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={getDict(lang).ui.htmlLang} className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}

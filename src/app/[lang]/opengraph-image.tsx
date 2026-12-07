// The picture shown when a link is shared (WhatsApp, Facebook, LinkedIn, X...).
// A PNG on purpose: those apps do not display SVG previews.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { defaultLocale, getDict, isLocale, locales } from "@/content/i18n";

// drawn once per language at build time
export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const alt = "BPO Games Colombia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { hero } = getDict(isLocale(lang) ? lang : defaultLocale);
  const mark = await readFile(join(process.cwd(), "public/brand/mark.svg"));
  const stripe = (color: string, grow: number) => <div style={{ display: "flex", flexGrow: grow, flexBasis: 0, background: color }} />;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0A1B3D", color: "#fff" }}>
        <div style={{ display: "flex", flexGrow: 1, alignItems: "center", justifyContent: "space-between", padding: "0 72px" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 660 }}>
            <div style={{ display: "flex", fontSize: 30, color: "#FCD116", letterSpacing: 6 }}>BPO GAMES COLOMBIA</div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 76, lineHeight: 1.05 }}>{hero.title[0]}</div>
            <div style={{ display: "flex", fontSize: 76, lineHeight: 1.05, color: "#FCD116" }}>{hero.title[1]}</div>
            <div style={{ display: "flex", marginTop: 36, fontSize: 27, color: "#C6CEDF" }}>{hero.chips.join("  ·  ")}</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;base64,${mark.toString("base64")}`} alt="" width={360} height={360} />
        </div>
        <div style={{ display: "flex", height: 22 }}>
          {stripe("#FCD116", 2)}
          {stripe("#003893", 1)}
          {stripe("#CE1126", 1)}
        </div>
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { OG_CARDS, ogSlug } from "@/lib/og";

/** Imagem de compartilhamento das páginas que não são artigos: /og/<slug>/cover.png, gerada no build. */

export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

export function generateStaticParams() {
  return OG_CARDS.map((card) => ({ slug: ogSlug(card.path) }));
}

const fontDir = join(process.cwd(), "node_modules", "@fontsource", "saira", "files");

/** Calendário decorativo, sem mês nem números, para a imagem não envelhecer. */
const ROWS = 5;
const COLS = 7;
const START = 9;
const END = 25;

function cellColor(index: number): string {
  if (index === START || index === END) return "#0f7a50";
  const weekend = index % COLS === 0 || index % COLS === COLS - 1;
  if (index > START && index < END) return weekend ? "#cfd8e6" : "#b7dfcd";
  return weekend ? "#e3e8f0" : "#eef2f8";
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = OG_CARDS.find((c) => ogSlug(c.path) === slug) ?? OG_CARDS[0];
  const [regular, black] = await Promise.all([
    readFile(join(fontDir, "saira-latin-500-normal.woff")),
    readFile(join(fontDir, "saira-latin-800-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#0b2e6b", padding: "0 72px", gap: 56, fontFamily: "Saira" }}>
        <div style={{ position: "absolute", right: -100, top: -170, width: 480, height: 480, borderRadius: 480, background: "rgba(15,122,80,0.35)" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 5, color: "#f5b301", textTransform: "uppercase" }}>{card.eyebrow}</div>
          <div style={{ fontSize: card.headline.length > 22 ? 62 : 76, fontWeight: 800, lineHeight: 1.05, color: "#ffffff", textTransform: "uppercase", marginTop: 18 }}>
            {card.headline}
          </div>
          <div style={{ fontSize: 29, fontWeight: 500, lineHeight: 1.35, color: "rgba(255,255,255,0.9)", marginTop: 22 }}>{card.text}</div>
          <div style={{ display: "flex", marginTop: 30 }}>
            <div style={{ fontSize: 22, fontWeight: 500, color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.1)", borderRadius: 40, padding: "8px 22px" }}>
              contadordediases.com
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", background: "#ffffff", borderRadius: 28, padding: 22, transform: "rotate(-3deg)", boxShadow: "14px 14px 0 #f5b301", gap: 8 }}>
          <div style={{ display: "flex", height: 44, background: "#0b2e6b", borderRadius: 14 }} />
          {Array.from({ length: ROWS }, (_, row) => (
            <div key={row} style={{ display: "flex", gap: 8 }}>
              {Array.from({ length: COLS }, (_, col) => (
                <div key={col} style={{ width: 42, height: 42, borderRadius: 10, background: cellColor(row * COLS + col) }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Saira", data: regular, weight: 500, style: "normal" },
        { name: "Saira", data: black, weight: 800, style: "normal" },
      ],
    },
  );
}

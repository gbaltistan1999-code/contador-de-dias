import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ES_CELL_COLORS, ES_WEEK_HEADERS, esMonthGrid, getAllEsPosts, getEsPost } from "@/lib/blog-es";
import { MONTHS_ES } from "@/lib/i18n/es";

/**
 * Imagem de compartilhamento (WhatsApp, Facebook, LinkedIn…) gerada no build para cada artigo,
 * publicada como /es/blog/<slug>/cover.png (com extensão, para qualquer hospedagem servir como image/png).
 */

export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

export function generateStaticParams() {
  const posts = getAllEsPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "pronto" }];
}

const fontDir = join(process.cwd(), "node_modules", "@fontsource", "saira", "files");

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getEsPost((await params).slug);
  const [regular, black] = await Promise.all([
    readFile(join(fontDir, "saira-latin-500-normal.woff")),
    readFile(join(fontDir, "saira-latin-800-normal.woff")),
  ]);
  const label = post?.coverLabel ?? "Blog";
  const month = post?.coverMonth;
  const weeks = month ? esMonthGrid(month.year, month.month, post?.coverRange ?? [], post?.coverHighlight ?? []) : [];
  const cell = 44;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#0b2e6b", padding: "0 72px", gap: 56, fontFamily: "Saira" }}>
        <div style={{ position: "absolute", right: -100, top: -170, width: 480, height: 480, borderRadius: 480, background: "rgba(15,122,80,0.35)" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 5, color: "#f5b301", textTransform: "uppercase" }}>Blog · Contador de Dias</div>
          <div style={{ fontSize: label.length > 22 ? 64 : 78, fontWeight: 800, lineHeight: 1, color: "#ffffff", textTransform: "uppercase", marginTop: 18 }}>
            {label}
          </div>
          <div style={{ display: "flex", marginTop: 30 }}>
            <div style={{ fontSize: 22, fontWeight: 500, color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.1)", borderRadius: 40, padding: "8px 22px" }}>
              contadordediases.com
            </div>
          </div>
        </div>
        {month && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#ffffff",
              borderRadius: 28,
              padding: 22,
              transform: "rotate(-3deg)",
              boxShadow: "14px 14px 0 #f5b301",
              gap: 6,
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", background: "#0b2e6b", color: "#ffffff", borderRadius: 14, padding: "8px 0", fontSize: 24, fontWeight: 800, textTransform: "uppercase" }}>
              {MONTHS_ES[month.month - 1]} {month.year}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {ES_WEEK_HEADERS.map((h, i) => (
                <div key={i} style={{ width: cell, display: "flex", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "#5b6578" }}>
                  {h}
                </div>
              ))}
            </div>
            {weeks.map((week, w) => (
              <div key={w} style={{ display: "flex", gap: 6 }}>
                {week.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 10,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 20,
                      fontWeight: 800,
                      background: c ? ES_CELL_COLORS[c.kind].bg : "transparent",
                      color: c ? ES_CELL_COLORS[c.kind].fg : "transparent",
                    }}
                  >
                    {c ? String(c.day) : ""}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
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

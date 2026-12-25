import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { daysInMonth, fromCivil, parseISO, weekday } from "./dates";
import { formatDayMonthYearEs } from "./i18n/es";

/**
 * Blog em espanhol: content/es-blog/<slug>.md → /es/blog/<slug>/
 * Separado do blog em português (lib/blog.ts) para não mudar nada nas páginas em português.
 * Campos extras da capa: coverRange ("21-28") e coverHighlight ("25,26,28") marcam dias do mês.
 */

export interface EsBlogPost {
  slug: string;
  path: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  readingMinutes: number;
  html: string;
  coverLabel: string;
  coverMonth?: { year: number; month: number };
  coverRange: number[];
  coverHighlight: number[];
  coverCaption?: string;
  coverAlt: string;
  /** Data (aaaa-mm-dd) usada no botão final da contagem regressiva. */
  countdown?: string;
}

const DIR = path.join(process.cwd(), "content", "es-blog");
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseFrontmatter(raw: string, file: string): { data: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`${file}: falta o cabeçalho --- no início do arquivo.`);
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const i = line.indexOf(":");
    if (i < 0) throw new Error(`${file}: linha inválida no cabeçalho: "${line}"`);
    data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return { data, body: match[2] };
}

function parseDays(value: string | undefined): number[] {
  if (!value) return [];
  const range = /^(\d{1,2})-(\d{1,2})$/.exec(value);
  if (range) {
    const out: number[] = [];
    for (let d = Number(range[1]); d <= Number(range[2]); d++) out.push(d);
    return out;
  }
  return value.split(",").map((d) => Number(d.trim())).filter((d) => d >= 1 && d <= 31);
}

function readPost(file: string): (EsBlogPost & { draft: boolean }) | null {
  const slug = file.replace(/\.md$/, "");
  const where = `content/es-blog/${file}`;
  if (!SLUG_RE.test(slug)) throw new Error(`${where}: use só letras minúsculas, números e hífens no nome do arquivo.`);
  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(DIR, file), "utf8"), where);
  for (const key of ["title", "description", "date", "coverAlt"]) {
    if (!data[key]) throw new Error(`${where}: falta o campo "${key}" no cabeçalho.`);
  }
  for (const key of ["date", "updated", "countdown"]) {
    if (data[key] && parseISO(data[key]) === null) throw new Error(`${where}: "${key}" deve estar no formato aaaa-mm-dd.`);
  }
  const cm = data.coverMonth ? /^(\d{4})-(\d{2})$/.exec(data.coverMonth) : null;
  if (data.coverMonth && !cm) throw new Error(`${where}: "coverMonth" deve estar no formato aaaa-mm.`);
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    path: `/es/blog/${slug}/`,
    title: data.title,
    description: data.description,
    date: data.date,
    updated: data.updated || undefined,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    html: (marked.parse(body, { gfm: true, async: false }) as string)
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, "</table></div>"),
    coverLabel: data.coverLabel || data.title,
    coverMonth: cm ? { year: Number(cm[1]), month: Number(cm[2]) } : undefined,
    coverRange: parseDays(data.coverRange),
    coverHighlight: parseDays(data.coverHighlight),
    coverCaption: data.coverCaption || undefined,
    coverAlt: data.coverAlt,
    countdown: data.countdown || undefined,
    draft: data.draft === "true",
  };
}

export function getAllEsPosts(): EsBlogPost[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && f.toLowerCase() !== "readme.md")
    .map(readPost)
    .filter((p): p is EsBlogPost & { draft: boolean } => p !== null && !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getEsPost(slug: string): EsBlogPost | undefined {
  return getAllEsPosts().find((p) => p.slug === slug);
}

/** "25 de diciembre de 2026" */
export function formatEsPostDate(iso: string): string {
  const day = parseISO(iso);
  return day === null ? iso : formatDayMonthYearEs(day);
}

/* ---------- Calendário da capa (semana começando na segunda, como na Espanha e na maior parte da América Latina) ---------- */

export type EsCellKind = "normal" | "finde" | "rango" | "destacado";

export const ES_CELL_COLORS: Record<EsCellKind, { bg: string; fg: string }> = {
  normal: { bg: "#e8f1fc", fg: "#0d47a1" },
  finde: { bg: "#eef3fa", fg: "#5b6578" },
  rango: { bg: "#fff4d1", fg: "#6b4b00" },
  destacado: { bg: "#f5b301", fg: "#061d47" },
};

export const ES_WEEK_HEADERS = ["L", "M", "X", "J", "V", "S", "D"];

export function esMonthGrid(
  year: number,
  month: number,
  range: number[],
  highlight: number[],
): ({ day: number; kind: EsCellKind } | null)[][] {
  const first = fromCivil(year, month, 1);
  const offset = (weekday(first) + 6) % 7; // segunda = 0
  const total = daysInMonth(year, month);
  const cells: ({ day: number; kind: EsCellKind } | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= total; d++) {
    const wd = weekday(first + d - 1);
    const kind: EsCellKind = highlight.includes(d) ? "destacado" : range.includes(d) ? "rango" : wd === 0 || wd === 6 ? "finde" : "normal";
    cells.push({ day: d, kind });
  }
  while (cells.length % 7) cells.push(null);
  const weeks: ({ day: number; kind: EsCellKind } | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

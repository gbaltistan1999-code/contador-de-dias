import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { PAGES, type PageKey } from "@/data/pages";
import { SOURCES, type SourceKey } from "@/data/sources";
import { MONTHS, formatDayMonthYear, parseISO } from "./dates";
import { joinPt } from "./format";
import { monthGrid, parseYearMonth } from "./month-grid";

/**
 * Blog em arquivos Markdown: content/blog/<slug>.md
 * Só roda no build (Server Components). Veja content/blog/README.md para o formato.
 */

export interface BlogPost {
  slug: string;
  path: string;
  title: string;
  description: string;
  /** "aaaa-mm-dd" */
  date: string;
  updated?: string;
  /** Ferramenta recomendada no fim do artigo (chave de data/pages.ts). */
  tool?: PageKey;
  /** Fontes oficiais listadas no fim do artigo (chaves de data/sources.ts). */
  sources: SourceKey[];
  readingMinutes: number;
  html: string;
  /** Capa: texto curto em destaque na imagem (ex.: "Feriados 2027"). Padrão: o título. */
  coverLabel: string;
  /** Capa: mês do calendário mostrado na imagem ("aaaa-mm"). */
  coverMonth?: { year: number; month: number };
  /** Legenda visível abaixo da capa (explica o que a imagem mostra). */
  coverCaption?: string;
  /** Texto alternativo da capa: descreve a imagem (gerado automaticamente ou definido em coverAlt). */
  coverAlt: string;
}

/** Descreve a capa para quem não pode vê-la, a partir do calendário real do mês. */
function describeCover(label: string, month: { year: number; month: number } | null): string {
  const base = `Capa “${label}”`;
  if (!month) return `${base}.`;
  const cells = monthGrid(month.year, month.month).flat();
  const feriados = cells.filter((c) => c?.kind === "feriado").map((c) => String(c!.day));
  const pontos = cells.filter((c) => c?.kind === "ponto-facultativo").map((c) => String(c!.day));
  const name = `${MONTHS[month.month - 1]} de ${month.year}`;
  const parts: string[] = [];
  if (feriados.length) parts.push(`${feriados.length === 1 ? "o feriado do dia" : "os feriados dos dias"} ${joinPt(feriados)} em destaque`);
  if (pontos.length) parts.push(`${pontos.length === 1 ? "o ponto facultativo do dia" : "os pontos facultativos dos dias"} ${joinPt(pontos)}`);
  return `${base}: calendário de ${name}${parts.length ? " com " + joinPt(parts) : ""}.`;
}

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Lê o bloco "---" do topo do arquivo (chave: valor por linha). */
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

function readPost(file: string): (BlogPost & { draft: boolean }) | null {
  const slug = file.replace(/\.md$/, "");
  if (!SLUG_RE.test(slug)) throw new Error(`content/blog/${file}: use só letras minúsculas, números e hífens no nome do arquivo.`);
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, body } = parseFrontmatter(raw, `content/blog/${file}`);

  for (const key of ["title", "description", "date"]) {
    if (!data[key]) throw new Error(`content/blog/${file}: falta o campo "${key}" no cabeçalho.`);
  }
  for (const key of ["date", "updated"]) {
    if (data[key] && parseISO(data[key]) === null) throw new Error(`content/blog/${file}: "${key}" deve estar no formato aaaa-mm-dd.`);
  }
  if (data.tool && !(data.tool in PAGES)) {
    throw new Error(`content/blog/${file}: tool "${data.tool}" não existe. Use: ${Object.keys(PAGES).join(", ")}.`);
  }

  if (data.coverMonth && !parseYearMonth(data.coverMonth)) {
    throw new Error(`content/blog/${file}: "coverMonth" deve estar no formato aaaa-mm.`);
  }

  const sources = (data.sources ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  for (const key of sources) {
    if (!(key in SOURCES)) throw new Error(`content/blog/${file}: fonte "${key}" não existe em data/sources.ts.`);
  }

  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    path: `/blog/${slug}/`,
    title: data.title,
    description: data.description,
    date: data.date,
    updated: data.updated || undefined,
    tool: (data.tool as PageKey) || undefined,
    sources: sources as SourceKey[],
    readingMinutes: Math.max(1, Math.round(words / 200)),
    // Tabelas ficam dentro de uma caixa com rolagem horizontal própria (no celular a página não "vaza" para o lado).
    html: (marked.parse(body, { gfm: true, async: false }) as string)
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, "</table></div>"),
    coverLabel: data.coverLabel || data.title,
    coverMonth: parseYearMonth(data.coverMonth) ?? undefined,
    coverCaption: data.coverCaption || undefined,
    coverAlt: data.coverAlt || describeCover(data.coverLabel || data.title, parseYearMonth(data.coverMonth)),
    draft: data.draft === "true",
  };
}

/** Artigos publicados (sem rascunhos), do mais recente para o mais antigo. */
export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md") && f.toLowerCase() !== "readme.md")
    .map(readPost)
    .filter((p): p is BlogPost & { draft: boolean } => p !== null && !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): BlogPost | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/** Caminhos internos (sem query nem âncora) para os quais o artigo aponta. */
function internalLinks(post: BlogPost): Set<string> {
  const links = new Set<string>();
  for (const match of post.html.matchAll(/href="(\/[^"#?]*)/g)) links.add(match[1]);
  return links;
}

/**
 * Artigos relacionados por assunto: links entre os dois artigos, mesma ferramenta
 * e ferramentas em comum. Empates ficam com o mais recente.
 */
export function getRelatedPosts(post: BlogPost, limit = 4): BlogPost[] {
  const own = internalLinks(post);
  return getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      const theirs = internalLinks(p);
      let score = 0;
      if (own.has(p.path)) score += 3;
      if (theirs.has(post.path)) score += 2;
      if (post.tool && p.tool === post.tool) score += 2;
      for (const link of theirs) if (!link.startsWith("/blog/") && own.has(link)) score += 1;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score) // sort estável: mantém a ordem por data nos empates
    .slice(0, limit)
    .map(({ p }) => p);
}

export function hasPosts(): boolean {
  return getAllPosts().length > 0;
}

/** "28 de novembro de 2026" */
export function formatPostDate(iso: string): string {
  const day = parseISO(iso);
  return day === null ? iso : formatDayMonthYear(day);
}

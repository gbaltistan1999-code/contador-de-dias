import { ALL_PAGES } from "@/data/pages";
import { absoluteUrl } from "./links";

/**
 * Imagens de compartilhamento (WhatsApp, Facebook, LinkedIn…) das páginas que não são artigos.
 * Cada uma é gerada no build em /og/<slug>/cover.png; os artigos têm a própria capa.
 */
export interface OgCard {
  path: string;
  eyebrow: string;
  headline: string;
  text: string;
}

const HEADLINES: Record<string, string> = {
  "/": "Contador de dias",
  "/blog/": "Prazos, datas e calendário",
  "/autor/ashfaq-ahmed/": "Ashfaq Ahmed",
  "/sobre/": "Sobre o site",
};

const EYEBROWS: Record<string, string> = {
  "/": "Grátis e online",
  "/blog/": "Blog · Contador de Dias",
  "/autor/ashfaq-ahmed/": "Autor · Contador de Dias",
};

const ES_CARDS: OgCard[] = [
  {
    path: "/es/",
    eyebrow: "Gratis y en línea",
    headline: "Contador de días",
    text: "Calcula los días entre dos fechas, corridos o hábiles.",
  },
  {
    path: "/es/en-que-semana-estamos/",
    eyebrow: "Contador de Días",
    headline: "¿En qué semana estamos?",
    text: "El número de la semana de hoy y de cualquier fecha.",
  },
  {
    path: "/es/blog/",
    eyebrow: "Blog · Contador de Días",
    headline: "Fechas, festivos y plazos",
    text: "Artículos prácticos con ejemplos reales.",
  },
];

export const OG_CARDS: OgCard[] = [
  ...ALL_PAGES.map((page) => ({
    path: page.path,
    eyebrow: EYEBROWS[page.path] ?? "Contador de Dias",
    headline: HEADLINES[page.path] ?? page.label,
    text: page.summary,
  })),
  ...ES_CARDS,
];

/** "/" → "home"; "/es/blog/" → "es-blog". */
export function ogSlug(path: string): string {
  return path.split("/").filter(Boolean).join("-") || "home";
}

export function ogImage(path: string, alt: string) {
  return { url: `${absoluteUrl(`/og/${ogSlug(path)}/`)}cover.png`, width: 1200, height: 630, alt };
}

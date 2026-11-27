import { siteConfig } from "./site-config";

/** Garante a barra final em caminhos internos ("/sobre" → "/sobre/"). */
export function withSlash(path: string): string {
  if (path === "/" || path.endsWith("/")) return path;
  const [base, rest] = path.split(/(?=[?#])/);
  return (base.endsWith("/") ? base : `${base}/`) + (rest ?? "");
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${withSlash(path)}`;
}

/** Monta a URL de compartilhamento com apenas os parâmetros da ferramenta. */
export function buildToolUrl(origin: string, pathname: string, params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const query = search.toString();
  return `${origin}${withSlash(pathname)}${query ? `?${query}` : ""}#contador`;
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

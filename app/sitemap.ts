import type { MetadataRoute } from "next";
import { ALL_PAGES } from "@/data/pages";
import { getAllPosts } from "@/lib/blog";
import { getAllEsPosts } from "@/lib/blog-es";
import { absoluteUrl } from "@/lib/links";

export const dynamic = "force-static";

/** Data mais recente entre a da página e a dos artigos listados nela. */
function latest(base: string, posts: { date: string; updated?: string }[] = []): string {
  return posts.reduce((max, post) => (post.date > max ? post.date : max), base);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const pages: MetadataRoute.Sitemap = ALL_PAGES.filter((page) => page.path !== "/blog/" || posts.length > 0).map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: page.path === "/blog/" ? latest(page.updated, posts) : page.updated,
    changeFrequency: page.group === "legal" ? "yearly" : "monthly",
    priority: page.priority,
  }));
  const articles: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(post.path),
    lastModified: post.updated ?? post.date,
    changeFrequency: "yearly",
    priority: 0.6,
  }));
  // Páginas em espanhol: atualize a data quando o conteúdo mudar (mesma regra de "updated" em data/pages.ts).
  const esPosts = getAllEsPosts();
  const spanish: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/es/"), lastModified: "2026-12-28", changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/es/en-que-semana-estamos/"), lastModified: "2026-12-26", changeFrequency: "monthly", priority: 0.8 },
    ...(esPosts.length ? [{ url: absoluteUrl("/es/blog/"), lastModified: latest("2026-12-25", esPosts), changeFrequency: "weekly" as const, priority: 0.6 }] : []),
    ...esPosts.map((post) => ({
      url: absoluteUrl(post.path),
      lastModified: post.updated ?? post.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
  return [...pages, ...articles, ...spanish];
}

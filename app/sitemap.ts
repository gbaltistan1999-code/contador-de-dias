import type { MetadataRoute } from "next";
import { ALL_PAGES } from "@/data/pages";
import { getAllPosts } from "@/lib/blog";
import { getAllEsPosts } from "@/lib/blog-es";
import { absoluteUrl } from "@/lib/links";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const pages: MetadataRoute.Sitemap = ALL_PAGES.filter((page) => page.path !== "/blog/" || posts.length > 0).map((page) => ({
    url: absoluteUrl(page.path),
    changeFrequency: page.group === "legal" ? "yearly" : "monthly",
    priority: page.priority,
  }));
  const articles: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(post.path),
    lastModified: post.updated ?? post.date,
    changeFrequency: "yearly",
    priority: 0.6,
  }));
  // Versão em espanhol da página inicial.
  const esPosts = getAllEsPosts();
  const spanish: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/es/"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/es/en-que-semana-estamos/"), changeFrequency: "monthly", priority: 0.8 },
    ...(esPosts.length ? [{ url: absoluteUrl("/es/blog/"), changeFrequency: "weekly" as const, priority: 0.6 }] : []),
    ...esPosts.map((post) => ({
      url: absoluteUrl(post.path),
      lastModified: post.updated ?? post.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
  return [...pages, ...articles, ...spanish];
}

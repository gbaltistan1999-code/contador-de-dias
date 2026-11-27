import type { MetadataRoute } from "next";
import { ALL_PAGES } from "@/data/pages";
import { absoluteUrl } from "@/lib/links";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ALL_PAGES.map((page) => ({
    url: absoluteUrl(page.path),
    changeFrequency: page.group === "legal" ? "yearly" : "monthly",
    priority: page.priority,
  }));
}

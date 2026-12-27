import type { Metadata } from "next";
import { PAGES, type PageKey, type SitePage } from "@/data/pages";
import { absoluteUrl } from "./links";
import { ogImage } from "./og";
import { siteConfig } from "./site-config";

export function pageMetadata(key: PageKey): Metadata {
  return buildMetadata(PAGES[key]);
}

export function buildMetadata(page: Pick<SitePage, "path" | "title" | "description">, noindex = false): Metadata {
  const url = absoluteUrl(page.path);
  const image = ogImage(page.path, page.title);
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: siteConfig.ogLocale,
      url,
      siteName: siteConfig.name,
      title: page.title,
      description: page.description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [{ url: image.url, alt: image.alt }] },
  };
}

/* ---------- JSON-LD (somente o que é visível na página) ---------- */

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    url: absoluteUrl("/"),
    inLanguage: siteConfig.locale,
  };
}

/** Organização por trás do site, com os perfis oficiais (sameAs) para o Google ligar site e redes sociais. */
export function organizationSchema() {
  const sameAs = Object.values(siteConfig.socialLinks).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.svg").replace(/\/$/, ""),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** Schema Person do autor dos artigos. */
export function authorSchema() {
  const a = siteConfig.author;
  return {
    "@type": "Person",
    "@id": `${siteConfig.url}${a.path}#person`,
    name: a.name,
    url: absoluteUrl(a.path),
    image: absoluteUrl(a.image).replace(/\/$/, ""),
    jobTitle: a.jobTitle,
    worksFor: { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: absoluteUrl("/") },
    ...(a.sameAs.length ? { sameAs: a.sameAs } : {}),
  };
}

export function webPageSchema(page: SitePage) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(page.path)}#webpage`,
    url: absoluteUrl(page.path),
    name: page.title,
    description: page.description,
    inLanguage: siteConfig.locale,
    isPartOf: { "@id": `${siteConfig.url}/#website` },
  };
}

export function webApplicationSchema(page: SitePage, name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url: absoluteUrl(page.path),
    description: page.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    inLanguage: siteConfig.locale,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** Serializa JSON-LD escapando "<" para evitar injeção de HTML. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { formatEsPostDate, getAllEsPosts } from "@/lib/blog-es";
import { ogImage } from "@/lib/og";
import { siteConfig } from "@/lib/site-config";
import { Container, JsonLd } from "@/components/content/blocks";
import { EsBlogCover } from "@/components/content/es/EsBlogCover";

const URL_BLOG = `${siteConfig.url}/es/blog/`;
const TITLE = "Blog del Contador de Días: fechas, festivos y plazos";
const DESCRIPTION =
  "Artículos prácticos sobre fechas, festivos, días hábiles y plazos, con ejemplos reales y enlaces para calcular al instante.";

// Sin artículos, la página no se indexa (evita una página vacía en Google).
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL_BLOG },
  robots: getAllEsPosts().length ? { index: true, follow: true } : { index: false, follow: true },
  openGraph: { type: "website", locale: "es_ES", url: URL_BLOG, siteName: siteConfig.name, title: TITLE, description: DESCRIPTION, images: [ogImage("/es/blog/", TITLE)] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogImage("/es/blog/", TITLE)] },
};

export default function EsBlogPage() {
  const posts = getAllEsPosts();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${URL_BLOG}#webpage`,
      url: URL_BLOG,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "es",
      isPartOf: { "@id": `${siteConfig.url}/#website` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${siteConfig.url}/es/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: URL_BLOG },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="hero-pattern pb-14 pt-10 sm:pt-14">
        <Container className="text-center">
          <nav aria-label="Ruta de navegación" className="mb-5 flex justify-center">
            <ol className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted">
              <li>
                <a href="/es/" className="font-semibold text-accent-strong hover:underline">
                  Inicio
                </a>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span aria-current="page" className="font-semibold text-ink-soft">
                  Blog
                </span>
              </li>
            </ol>
          </nav>
          <p className="font-display text-sm font-bold uppercase tracking-[0.18em] text-accent sm:text-base">Guías y artículos</p>
          <h1 className="mx-auto mt-2 max-w-4xl font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-brand-dark sm:text-5xl">
            Blog
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft sm:text-lg">
            Artículos prácticos sobre fechas, festivos, días hábiles y plazos, con ejemplos reales y enlaces para calcular al instante.
          </p>
        </Container>
      </div>

      <Container className="mt-12">
        {posts.length === 0 ? (
          <p className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 text-center text-ink-soft shadow-soft">
            Estamos preparando los primeros artículos. Mientras tanto, usa el{" "}
            <a href="/es/#contador" className="font-semibold text-accent-strong underline underline-offset-2">
              contador de días
            </a>
            .
          </p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <li key={post.slug}>
                <a
                  href={post.path}
                  className="group flex h-full flex-col rounded-3xl border border-line bg-white p-4 shadow-soft transition hover:border-accent sm:p-5"
                >
                  <EsBlogCover
                    label={post.coverLabel}
                    month={post.coverMonth}
                    range={post.coverRange}
                    highlight={post.coverHighlight}
                    alt={post.coverAlt}
                    decorative
                  />
                  <p className="mt-4 px-1 text-sm text-muted">
                    <time dateTime={post.date}>{formatEsPostDate(post.date)}</time> · {post.readingMinutes} min de lectura
                  </p>
                  <h2 className="mt-2 px-1 font-display text-xl font-bold leading-snug text-brand-dark group-hover:text-accent-strong sm:text-2xl">
                    {post.title}
                  </h2>
                  <p className="mt-2 flex-1 px-1 text-[15px] leading-relaxed text-ink-soft">{post.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 px-1 text-sm font-semibold text-accent-strong">
                    Leer artículo
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}

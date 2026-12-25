import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { formatEsPostDate, getAllEsPosts, getEsPost } from "@/lib/blog-es";
import { absoluteUrl } from "@/lib/links";
import { siteConfig } from "@/lib/site-config";
import { Container, JsonLd, Prose, Section } from "@/components/content/blocks";
import { EsBlogCover } from "@/components/content/es/EsBlogCover";

export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getAllEsPosts();
  return posts.length ? posts.map((post) => ({ slug: post.slug })) : [{ slug: "pronto" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getEsPost((await params).slug);
  if (!post) return {};
  const url = absoluteUrl(post.path);
  const image = { url: url + "cover.png", width: 1200, height: 630, alt: post.coverAlt };
  return {
    title: { absolute: post.title },
    description: post.description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url,
      siteName: siteConfig.name,
      title: post.title,
      description: post.description,
      images: [image],
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [{ url: image.url, alt: post.coverAlt }] },
  };
}

export default async function EsBlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getEsPost((await params).slug);
  if (!post) notFound();
  const author = siteConfig.author;
  const url = absoluteUrl(post.path);
  const ctaHref = post.countdown ? `/es/?modo=faltan&objetivo=${post.countdown}#contador` : "/es/#contador";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      inLanguage: "es",
      mainEntityOfPage: url,
      image: url + "cover.png",
      author: { "@type": "Person", name: author.name, url: absoluteUrl(author.path), jobTitle: "Desarrollador web" },
      publisher: { "@type": "Organization", name: siteConfig.name, url: absoluteUrl("/") },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: absoluteUrl("/es/") },
        { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/es/blog/") },
        { "@type": "ListItem", position: 3, name: post.coverLabel, item: url },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="hero-pattern pb-32 pt-10 sm:pb-36 sm:pt-14">
        <Container className="text-center">
          <nav aria-label="Ruta de navegación" className="mb-5 flex justify-center">
            <ol className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted">
              <li className="flex items-center gap-1">
                <a href="/es/" className="font-semibold text-accent-strong hover:underline">
                  Inicio
                </a>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <Link href="/es/blog/" className="font-semibold text-accent-strong hover:underline">
                  Blog
                </Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span aria-current="page" className="font-semibold text-ink-soft">
                  {post.coverLabel}
                </span>
              </li>
            </ol>
          </nav>
          <h1 className="mx-auto mt-2 max-w-4xl font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-brand-dark sm:text-5xl">
            {post.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft sm:text-lg">{post.description}</p>
          <p className="mt-4 text-sm text-muted">
            Por <span className="font-semibold text-ink-soft">{author.name}</span> · Publicado el{" "}
            <time dateTime={post.date}>{formatEsPostDate(post.date)}</time>
            {post.updated && post.updated !== post.date && (
              <>
                {" "}
                · Actualizado el <time dateTime={post.updated}>{formatEsPostDate(post.updated)}</time>
              </>
            )}{" "}
            · {post.readingMinutes} min de lectura
          </p>
        </Container>
      </div>

      <Container className="relative -mt-24">
        <EsBlogCover
          label={post.coverLabel}
          month={post.coverMonth}
          range={post.coverRange}
          highlight={post.coverHighlight}
          alt={post.coverAlt}
          caption={post.coverCaption}
          className="mx-auto max-w-4xl"
        />
      </Container>

      <Container className="mt-12">
        <article>
          <Prose className="mx-auto">
            <div dangerouslySetInnerHTML={{ __html: post.html }} className="prose-content" />
          </Prose>
          <aside aria-label="Sobre el autor" className="mx-auto mt-10 flex max-w-3xl items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
            <Image src={author.image} alt={`Foto de ${author.name}`} width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Escrito por</p>
              <p className="font-display text-lg font-bold text-brand-dark">{author.name}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                Desarrollador web y creador de las herramientas de {siteConfig.name}. Las fechas de este artículo se calcularon con las
                mismas fórmulas que usa el contador.{" "}
                <a href={author.path} hrefLang="pt-BR" className="font-semibold text-accent-strong hover:underline">
                  Ver perfil (en portugués)
                </a>
              </p>
            </div>
          </aside>
        </article>
      </Container>

      <Section>
        <div className="flex flex-col items-start gap-5 rounded-3xl bg-brand-dark p-7 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="font-display text-sm font-bold uppercase tracking-widest text-amber">Siguiente paso</p>
            <p className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">Cuenta los días que faltan</p>
            <p className="mt-2 text-white/80">Usa el contador de días gratis: diferencia entre fechas, sumar o restar días y cuenta regresiva.</p>
          </div>
          <a
            href={ctaHref}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-amber px-6 font-display font-bold uppercase tracking-wide text-brand-darker hover:brightness-105"
          >
            Abrir el contador
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </Section>
    </>
  );
}

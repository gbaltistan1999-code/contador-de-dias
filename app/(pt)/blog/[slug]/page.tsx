import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PAGES } from "@/data/pages";
import { SOURCES } from "@/data/sources";
import { formatPostDate, getAllPosts, getPost, getRelatedPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/links";
import { authorSchema, buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { Container, JsonLd, NextStep, Prose, Section } from "@/components/content/blocks";
import { Hero } from "@/components/content/visuals";
import { BlogCover } from "@/components/content/BlogCover";

export const dynamicParams = false;

/** Com "output: export" o Next exige pelo menos uma rota. Sem artigos, gera só um marcador que mostra a página 404. */
const PLACEHOLDER = "em-breve";

export function generateStaticParams() {
  const posts = getAllPosts();
  return posts.length ? posts.map((post) => ({ slug: post.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const meta = buildMetadata({ path: post.path, title: post.title, description: post.description });
  return {
    ...meta,
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [{ url: absoluteUrl(post.path) + "cover.png", alt: post.coverAlt }] },
    openGraph: {
      ...meta.openGraph,
      type: "article",
      images: [{ url: absoluteUrl(post.path) + "cover.png", width: 1200, height: 630, alt: post.coverAlt }],
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const others = getRelatedPosts(post, 4);
  const tool = post.tool ? PAGES[post.tool] : PAGES.home;
  const author = siteConfig.author;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: siteConfig.locale,
    mainEntityOfPage: absoluteUrl(post.path),
    image: absoluteUrl(post.path) + "cover.png",
    author: authorSchema(),
    publisher: { "@type": "Organization", name: siteConfig.name, url: absoluteUrl("/") },
  };

  return (
    <>
      <JsonLd data={articleSchema} />
      <Hero
        breadcrumbs={[
          { name: "Blog", path: PAGES.blog.path },
          { name: post.coverLabel, path: post.path },
        ]}
        title={post.title}
        intro={post.description}
        meta={
          <>
            Por{" "}
            <Link href={author.path} rel="author" className="font-semibold text-accent-strong hover:underline">
              {author.name}
            </Link>{" "}
            · Publicado em <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            {post.updated && post.updated !== post.date && (
              <>
                {" "}
                · Atualizado em <time dateTime={post.updated}>{formatPostDate(post.updated)}</time>
              </>
            )}{" "}
            · {post.readingMinutes} min de leitura
          </>
        }
        overlap
      />

      <Container className="relative -mt-24">
        <BlogCover label={post.coverLabel} month={post.coverMonth} alt={post.coverAlt} caption={post.coverCaption} className="mx-auto max-w-4xl" />
      </Container>

      <Container className="mt-12">
        <article>
          <Prose className="mx-auto">
            <div dangerouslySetInnerHTML={{ __html: post.html }} className="prose-content" />
          </Prose>
          {post.sources.length > 0 && (
            <section aria-labelledby="fontes" className="mx-auto mt-10 max-w-3xl rounded-2xl border border-line bg-white p-5 shadow-soft">
              <h2 id="fontes" className="font-display text-lg font-bold text-brand-dark">
                Fontes oficiais
              </h2>
              <ul className="mt-2 space-y-1.5 text-[15px]">
                {post.sources.map((key) => (
                  <li key={key}>
                    <a href={SOURCES[key].url} className="text-accent-strong hover:underline">
                      {SOURCES[key].name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <aside aria-label="Sobre o autor" className="mx-auto mt-10 flex max-w-3xl items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
            <Image src={author.image} alt={`Foto de ${author.name}`} width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Escrito por</p>
              <p className="font-display text-lg font-bold text-brand-dark">
                <Link href={author.path} rel="author" className="hover:text-accent-strong">
                  {author.name}
                </Link>
              </p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                Desenvolvedor web e criador das ferramentas do {siteConfig.name}.
                {post.sources.length > 0 && " As leis e páginas oficiais citadas neste artigo estão na lista de fontes acima."}
              </p>
            </div>
          </aside>
        </article>
      </Container>

      {others.length > 0 && (
        <Section id="outros-artigos" title="Leia também">
          <ul className="grid gap-4 md:grid-cols-2">
            {others.map((p) => (
              <li key={p.slug}>
                <Link
                  href={p.path}
                  className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:border-accent"
                >
                  <span>
                    <span className="block font-display text-lg font-bold text-brand-dark group-hover:text-accent-strong">{p.title}</span>
                    <span className="mt-1 block text-[15px] text-muted">{p.description}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <NextStep
        title={post.tool ? `Calcule agora: ${tool.label.toLowerCase()}` : "Faça a conta na hora"}
        text={tool.summary}
        href={tool.path}
        cta={post.tool ? "Abrir ferramenta" : "Contar dias"}
      />
    </>
  );
}

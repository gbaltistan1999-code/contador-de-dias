import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PAGES } from "@/data/pages";
import { formatPostDate, getAllPosts } from "@/lib/blog";
import { buildMetadata, webPageSchema } from "@/lib/seo";
import { Container, JsonLd, NextStep } from "@/components/content/blocks";
import { Hero } from "@/components/content/visuals";
import { BlogCover } from "@/components/content/BlogCover";

// Enquanto não houver artigos, a página não é indexada (evita página vazia no Google).
export const metadata = buildMetadata(PAGES.blog, getAllPosts().length === 0);

export default function BlogPage() {
  const posts = getAllPosts();
  const page = PAGES.blog;
  return (
    <>
      <JsonLd data={webPageSchema(page)} />
      <Hero
        breadcrumbs={[{ name: "Blog", path: page.path }]}
        eyebrow="Guias e artigos"
        title="Blog"
        intro="Artigos práticos sobre prazos, dias úteis, feriados e datas importantes — com exemplos reais e links para calcular na hora."
      />
      <Container className="mt-12">
        {posts.length === 0 ? (
          <p className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 text-center text-ink-soft shadow-soft">
            Os primeiros artigos estão sendo preparados. Enquanto isso, use o{" "}
            <Link href={PAGES.home.path} className="font-semibold text-accent-strong underline underline-offset-2">
              contador de dias
            </Link>
            .
          </p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={post.path}
                  className="group flex h-full flex-col rounded-3xl border border-line bg-white p-4 shadow-soft transition hover:border-accent sm:p-5"
                >
                  <BlogCover label={post.coverLabel} month={post.coverMonth} showCaption={false} />
                  <p className="mt-4 px-1 text-sm text-muted">
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.readingMinutes} min de leitura
                  </p>
                  <h2 className="mt-2 px-1 font-display text-xl font-bold leading-snug text-brand-dark group-hover:text-accent-strong sm:text-2xl">
                    {post.title}
                  </h2>
                  <p className="mt-2 flex-1 px-1 text-[15px] leading-relaxed text-ink-soft">{post.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 px-1 text-sm font-semibold text-accent-strong">
                    Ler artigo
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
      <NextStep
        title="Precisa contar dias agora?"
        text="Conte dias corridos e úteis entre datas, com feriados nacionais, direto no navegador."
        href={PAGES.home.path}
        cta="Contar dias"
      />
    </>
  );
}

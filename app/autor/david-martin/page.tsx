import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PAGES } from "@/data/pages";
import { getAllPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/links";
import { authorSchema, pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { JsonLd, Prose, Section } from "@/components/content/blocks";
import { Hero } from "@/components/content/visuals";

export const metadata = pageMetadata("autor");

export default function AutorPage() {
  const page = PAGES.autor;
  const author = siteConfig.author;
  const posts = getAllPosts();

  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(page.path),
    name: page.title,
    inLanguage: siteConfig.locale,
    mainEntity: authorSchema(),
  };

  return (
    <>
      <JsonLd data={profileSchema} />
      <Hero breadcrumbs={[{ name: "Autor", path: page.path }]} eyebrow="Autor" title={author.name} intro="Desenvolvedor web, criador das ferramentas e autor dos guias do Contador de Dias." />

      <Section id="sobre-o-autor">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 sm:flex-row sm:items-start">
          <Image
            src={author.image}
            alt={`Foto de ${author.name}`}
            width={200}
            height={200}
            className="h-40 w-40 shrink-0 rounded-full object-cover shadow-soft sm:h-48 sm:w-48"
            priority
          />
          <Prose>
            <h2 className="!mt-0">Quem é {author.name}</h2>
            <p>
              {author.name} é desenvolvedor web e trabalha com Next.js, React e Tailwind CSS. Gosta de construir sites modernos, rápidos
              e fáceis de usar, que funcionem bem tanto no computador quanto no celular.
            </p>
            <p>
              No {siteConfig.name}, ele desenvolve as calculadoras, como o <Link href={PAGES.home.path}>contador de dias</Link>, a{" "}
              <Link href={PAGES.prazos.path}>calculadora de prazos</Link> e a{" "}
              <Link href={PAGES.tempoServico.path}>calculadora de tempo de serviço</Link>, e escreve os guias do blog sobre prazos,
              feriados e datas.
            </p>
          </Prose>
        </div>
      </Section>

      <Section id="como-trabalhamos">
        <Prose className="mx-auto">
          <h2 className="!mt-0">Como os artigos e as ferramentas são feitos</h2>
          <ul>
            <li>
              <strong>Fontes oficiais:</strong> cada regra citada nos artigos, como prazos da CLT, do CDC ou do INSS, é conferida no
              texto da lei ou no site do órgão responsável, e a norma aparece citada no próprio artigo.
            </li>
            <li>
              <strong>Exemplos calculados:</strong> as datas dos exemplos são calculadas com as mesmas funções das ferramentas do site,
              que têm testes automáticos.
            </li>
            <li>
              <strong>Revisão:</strong> artigos com o ano no título são revisados todo ano, e os feriados são conferidos no calendário
              oficial publicado pelo governo federal.
            </li>
            <li>
              <strong>Correções:</strong> encontrou um erro? Avise pela página de <Link href={PAGES.contato.path}>contato</Link>. Saiba
              mais <Link href={PAGES.sobre.path}>sobre o site</Link>.
            </li>
          </ul>
          <p className="text-sm text-muted">
            Os artigos são informativos e não substituem a orientação de um advogado, contador ou do órgão responsável em casos
            específicos.
          </p>
        </Prose>
      </Section>

      {posts.length > 0 && (
        <Section id="artigos" title={`Artigos de ${author.name}`}>
          <ul className="grid gap-4 md:grid-cols-2">
            {posts.map((p) => (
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
    </>
  );
}

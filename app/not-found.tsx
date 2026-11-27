import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PAGES, type PageKey } from "@/data/pages";
import { Container } from "@/components/content/blocks";
import { Hero } from "@/components/content/visuals";

export const metadata: Metadata = {
  title: { absolute: "Página não encontrada – Contador de Dias" },
  description: "A página procurada não existe. Acesse o contador de dias e as outras ferramentas do site.",
  robots: { index: false, follow: true },
};

const LINKS: PageKey[] = ["home", "uteis", "somar", "faltam", "feriados"];

export default function NotFound() {
  return (
    <>
      <Hero
        eyebrow="Erro 404"
        title="Página não encontrada"
        intro="O endereço pode ter mudado ou foi digitado com algum erro. Escolha uma das ferramentas abaixo para continuar."
      />
      <Container className="mt-12">
        <ul className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
          {LINKS.map((key) => (
            <li key={key}>
              <Link
                href={PAGES[key].path}
                className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4 font-display text-lg font-bold text-brand-dark shadow-soft hover:border-accent"
              >
                {key === "home" ? "Contador de dias" : PAGES[key].label}
                <ChevronRight className="h-5 w-5 text-accent" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}

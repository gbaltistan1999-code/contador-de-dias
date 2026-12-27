import Link from "next/link";
import { PAGES } from "@/data/pages";
import { FERIADOS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { pageMetadata, webPageSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { AdSlot, Container, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero } from "@/components/content/visuals";
import { HolidayTables } from "@/components/content/HolidayTable";

export const metadata = pageMetadata("feriados");

export default function FeriadosPage() {
  const buildDay = getBuildDay();
  const page = PAGES.feriados;
  return (
    <>
      <JsonLd data={webPageSchema(page)} />
      <Hero
        breadcrumbs={[{ name: "Feriados nacionais", path: page.path }]}
        eyebrow="Calendário"
        title="Feriados Nacionais do Brasil"
        intro="Feriados nacionais e pontos facultativos deste ano e do próximo, com o dia da semana de cada data. As tabelas se atualizam sozinhas na virada do ano."
      />

      <Container className="mt-12">
        <HolidayTables buildDay={buildDay} />
        <p className="mt-4 max-w-3xl text-sm text-muted">
          Fonte de conferência: {siteConfig.holidaysSource}. Conferido em {siteConfig.holidaysVerifiedOn}. Os anos seguintes são
          calculados pelas mesmas regras; confirme sempre no calendário oficial publicado pelo governo federal no fim de cada ano.
        </p>
        <p className="mt-3 max-w-3xl text-[15px]">
          Planejando o próximo ano? Veja os feriadões e os dias úteis mês a mês no artigo{" "}
          <Link href="/blog/feriados-2027/" className="font-semibold text-accent-strong underline underline-offset-2">
            Feriados 2027: calendário completo e feriados prolongados
          </Link>
          .
        </p>
      </Container>

      <AdSlot id="feriados-tabela" />

      <Section id="fixos-e-moveis">
        <Prose>
          <h2 className="!mt-0">Feriados fixos e feriados móveis</h2>
          <p>
            Os <strong>feriados fixos</strong> caem sempre no mesmo dia do mês: 1º de janeiro, 21 de abril, 1º de maio, 7 de setembro,
            12 de outubro, 2 de novembro, 15 de novembro, 20 de novembro e 25 de dezembro. O dia da semana muda de um ano para o
            outro.
          </p>
          <p>
            Os <strong>feriados móveis</strong> dependem da <Link href="/blog/pascoa-2027/">data da Páscoa</Link>, que varia entre 22 de março e 25 de abril. A partir dela
            são calculados:
          </p>
          <ul>
            <li><Link href="/blog/carnaval-2027/">Carnaval</Link>: segunda-feira (48 dias antes) e terça-feira (47 dias antes) — pontos facultativos;</li>
            <li>Quarta-feira de Cinzas: 46 dias antes — ponto facultativo até as 14h;</li>
            <li>Paixão de Cristo (Sexta-feira Santa): 2 dias antes — feriado;</li>
            <li><Link href="/blog/corpus-christi-2027/">Corpus Christi</Link>: 60 dias depois — ponto facultativo.</li>
          </ul>

          <h2>Feriado ou ponto facultativo?</h2>
          <p>
            No <strong>feriado</strong>, o descanso é garantido por lei. O <strong>ponto facultativo</strong> é definido pelo governo
            para o serviço público federal; empresas privadas, estados e municípios decidem se vão funcionar. Por isso, no{" "}
            <Link href={PAGES.uteis.path}>contador de dias úteis</Link>, os pontos facultativos contam como dias úteis, a menos que você
            ative a opção para desconsiderá-los.
          </p>

          <h2>O que não está nestas tabelas</h2>
          <ul>
            <li>Feriados estaduais (por exemplo, a Data Magna de cada estado) e municipais (aniversário da cidade, padroeiro);</li>
            <li>Feriados e recessos forenses, como o <Link href="/blog/recesso-forense/">recesso forense e a suspensão de prazos</Link> de 20 de dezembro a 20 de janeiro;</li>
            <li>
              Pontos facultativos extras definidos a cada ano pela portaria federal — em 2026, por exemplo, as emendas de 20/04 e
              05/06, o Dia do Servidor Público (28/10) e as tardes de 24/12 e 31/12.
            </li>
          </ul>

          <h2>Base legal</h2>
          <ul>
            <li>Lei nº 662/1949, com a redação da Lei nº 10.607/2002 — feriados nacionais de data fixa;</li>
            <li>Lei nº 6.802/1980 — Nossa Senhora Aparecida (12 de outubro);</li>
            <li>Lei nº 9.093/1995 — feriados civis e religiosos;</li>
            <li>Lei nº 14.759/2023 — Dia Nacional de Zumbi e da Consciência Negra (20 de novembro), feriado nacional desde 2024;</li>
            <li>{siteConfig.holidaysSource}.</li>
          </ul>
        </Prose>
      </Section>

      <Faq items={FERIADOS_FAQS} title="Perguntas sobre feriados" />

      <RelatedPages
        pages={["uteis", "home", "faltam", "corridosUteis"]}
        labels={{ uteis: "Dias úteis com feriados", home: "Contador de dias online", faltam: "Quantos dias faltam para o feriado" }}
      />

      <NextStep
        title="Conte dias úteis com estes feriados"
        text="O contador de dias úteis já desconta automaticamente todos os feriados nacionais desta lista."
        href={PAGES.uteis.path}
        cta="Contar dias úteis"
      />
    </>
  );
}

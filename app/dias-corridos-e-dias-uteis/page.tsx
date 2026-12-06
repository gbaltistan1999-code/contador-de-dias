import Link from "next/link";
import { PAGES } from "@/data/pages";
import { CORRIDOS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Container, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero } from "@/components/content/visuals";

export const metadata = pageMetadata("corridosUteis");

const RULES: { prazo: string; regra: string; base: string; link?: { href: string; label: string } }[] = [
  {
    prazo: "Prazos processuais (Justiça comum)",
    regra: "Dias úteis",
    base: "CPC, art. 219: na contagem em dias, computam-se somente os dias úteis. O art. 224 exclui o dia do começo e inclui o do vencimento.",
  },
  {
    prazo: "Prazos na Justiça do Trabalho",
    regra: "Dias úteis",
    base: "CLT, art. 775: prazos contados em dias úteis, com exclusão do dia do começo e inclusão do dia do vencimento.",
  },
  {
    prazo: "Arrependimento de compra fora da loja",
    regra: "Dias corridos",
    base: "CDC, art. 49: 7 dias a contar da assinatura ou do recebimento do produto ou serviço.",
    link: { href: "/blog/direito-de-arrependimento-7-dias/", label: "Como contar os 7 dias do arrependimento" },
  },
  {
    prazo: "Reclamar de defeito aparente",
    regra: "Dias corridos",
    base: "CDC, art. 26: 30 dias para produtos e serviços não duráveis e 90 dias para os duráveis.",
  },
  {
    prazo: "Pagamento de salário mensal",
    regra: "Dias úteis (sábado conta)",
    base: "CLT, art. 459, § 1º: até o 5º dia útil do mês seguinte. Para esse fim, o sábado é considerado dia útil; domingos e feriados não.",
    link: { href: "/blog/quinto-dia-util-2027/", label: "Veja o quinto dia útil de cada mês de 2027" },
  },
  {
    prazo: "Contratos em geral",
    regra: "Conforme o contrato",
    base: "Se nada for dito, o Código Civil (art. 132) exclui o dia do começo, inclui o do vencimento e prorroga para o dia útil seguinte o prazo que termina em feriado.",
  },
];

export default function CorridosUteisPage() {
  const buildDay = getBuildDay();
  const page = PAGES.corridosUteis;
  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Contador de dias corridos e úteis")]} />
      <Hero
        breadcrumbs={[{ name: "Dias corridos x úteis", path: page.path }]}
        eyebrow="Guia"
        title="Dias Corridos e Dias Úteis"
        intro="Qual é a diferença, como contar cada um e quais prazos costumam usar cada regra no Brasil."
      />

      <Section id="diferenca" className="!mt-12">
        <Prose>
          <h2 className="!mt-0">Qual a diferença?</h2>
          <p>
            <strong>Dias corridos</strong> são todos os dias do calendário, um após o outro, sem exceção. <strong>Dias úteis</strong>{" "}
            são os dias de trabalho: em geral de segunda a sexta-feira, excluindo os feriados. Ou seja,{" "}
            <strong>dias corridos contam sábado, domingo e feriados</strong>; dias úteis, não. Um prazo de 10 dias corridos sempre
            termina antes (ou no mesmo dia) que um prazo de 10 dias úteis contado a partir da mesma data.
          </p>
          <p>Nos dois casos, a regra mais comum é a mesma: o dia de partida não conta e o último dia conta.</p>
        </Prose>
      </Section>

      <Section id="comparacao" title="Comparação: 10 dias a partir de sexta, 06/11/2026">
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[32rem] text-left text-[15px]">
            <caption className="sr-only">Comparação entre dias corridos e dias úteis a partir de 06/11/2026</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Aspecto</th>
                <th scope="col" className="px-4 py-3 font-bold">Dias corridos</th>
                <th scope="col" className="px-4 py-3 font-bold">Dias úteis</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-semibold">O que conta</th>
                <td className="px-4 py-3">Todos os dias</td>
                <td className="px-4 py-3">Segunda a sexta, exceto feriados</td>
              </tr>
              <tr className="border-t border-line bg-field">
                <th scope="row" className="px-4 py-3 font-semibold">Primeiro dia contado</th>
                <td className="px-4 py-3">sáb 07/11/2026</td>
                <td className="px-4 py-3">seg 09/11/2026</td>
              </tr>
              <tr className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-semibold">Dias pulados</th>
                <td className="px-4 py-3">Nenhum</td>
                <td className="px-4 py-3">Fins de semana, 15/11 (domingo) e 20/11 (feriado)</td>
              </tr>
              <tr className="border-t border-line bg-field">
                <th scope="row" className="px-4 py-3 font-semibold">10º dia</th>
                <td className="px-4 py-3 font-bold text-brand-dark">seg 16/11/2026</td>
                <td className="px-4 py-3 font-bold text-brand-dark">seg 23/11/2026</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="ferramenta" title="Teste com as suas datas">
        <DayCounterTool buildDay={buildDay} modes={["somar", "entre"]} showSidebar={false} />
      </Section>

      <AdSlot id="guia-ferramenta" />

      <Section
        id="quais-prazos"
        title="Quais prazos usam cada regra"
        intro="Resumo informativo das regras mais conhecidas. Leis mudam e cada caso tem particularidades — confirme com um profissional."
      >
        <ul className="grid max-w-4xl gap-4 md:grid-cols-2">
          {RULES.map((rule) => (
            <li key={rule.prazo} className="rounded-2xl border border-line bg-white p-5 shadow-soft">
              <p className="font-display text-lg font-bold text-brand-dark">{rule.prazo}</p>
              <p className="mt-1 inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-sm font-semibold text-accent-strong">{rule.regra}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{rule.base}</p>
              {rule.link && (
                <p className="mt-2 text-[15px]">
                  <Link href={rule.link.href} className="font-semibold text-accent-strong underline underline-offset-2">
                    {rule.link.label}
                  </Link>
                </p>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Container className="mt-12">
        <Prose>
          <h2 className="!mt-0">O sábado é dia útil?</h2>
          <p>
            Depende da regra. Para prazos processuais e operações bancárias, o sábado não é dia útil. Para o pagamento do salário até o
            5º dia útil, ele conta. Por isso o contador permite escolher a semana de trabalho: “Segunda a sexta” ou “Segunda a
            sábado”. Para contagens com mais opções, use o <Link href={PAGES.uteis.path}>contador de dias úteis</Link>; para dias
            corridos, o <Link href={PAGES.home.path}>contador de dias</Link> da página inicial.
          </p>
          <h2>O que o cálculo não considera</h2>
          <p>
            Feriados estaduais e municipais, recessos e feriados forenses, pontos facultativos extras de cada ano e regras específicas
            de contratos não entram no cálculo. Saiba mais no <Link href={PAGES.aviso.path}>aviso legal</Link>.
          </p>
        </Prose>
      </Container>

      <Faq items={CORRIDOS_FAQS} title="Perguntas sobre dias corridos e úteis" />

      <RelatedPages
        pages={["uteis", "home", "somar", "feriados"]}
        labels={{ uteis: "Calcular dias úteis", home: "Calcular dias corridos", feriados: "Lista de feriados nacionais" }}
      />

      <NextStep
        title="Calcule seu prazo em dias úteis"
        text="Some dias úteis a uma data ou conte quantos dias úteis há entre duas datas."
        href={PAGES.uteis.path}
        cta="Contador de dias úteis"
      />
    </>
  );
}

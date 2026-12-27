import Link from "next/link";
import { PAGES } from "@/data/pages";
import { CORRIDOS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { fromCivil, formatShortWithWeekday, type DayNumber } from "@/lib/dates";
import { addDays, checkBusinessDay } from "@/lib/calculations";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Container, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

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
    prazo: "Aviso prévio e férias",
    regra: "Dias corridos",
    base: "O aviso prévio (30 a 90 dias) e as férias (30 dias) são contados em dias corridos, com sábados, domingos e feriados.",
    link: { href: "/blog/aviso-previo-como-contar/", label: "Veja como contar o aviso prévio" },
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

/** Data de partida da tabela de prazos (segunda-feira). */
const TABLE_START = fromCivil(2027, 1, 4);
const TABLE_DAYS = [5, 7, 10, 15, 30, 45, 60, 90, 120, 180, 365];

function nextBusinessDay(day: DayNumber): DayNumber {
  let d = day + 1;
  while (!checkBusinessDay(d).isBusinessDay) d++;
  return d;
}

function deadlineRows() {
  return TABLE_DAYS.map((n) => {
    const r = addDays(TABLE_START, n, "somar", "corridos");
    if (!r.ok) return { n, date: "—", note: "—" };
    const note = r.check.isBusinessDay
      ? "dia útil"
      : `${r.check.reason === "feriado" ? "feriado" : "fim de semana"} · próximo dia útil: ${formatShortWithWeekday(nextBusinessDay(r.result))}`;
    return { n, date: formatShortWithWeekday(r.result), note };
  });
}

export default function CorridosUteisPage() {
  const buildDay = getBuildDay();
  const page = PAGES.corridosUteis;
  const rows = deadlineRows();

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de dias corridos")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de dias corridos", path: page.path }]}
        eyebrow="Dias corridos e dias úteis"
        title="Calculadora de Dias Corridos"
        intro="Some dias corridos a uma data ou conte quantos dias corridos há entre duas datas. O resultado mostra o dia da semana e avisa se a data cair em fim de semana ou feriado. Grátis e sem cadastro."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["somar", "entre"]} />
      </ToolOverlap>

      <AdSlot id="corridos-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de dias corridos</h2>
          <p>A calculadora tem dois modos. Escolha o que você precisa na barra acima da ferramenta:</p>
          <ul>
            <li>
              <strong>Somar dias:</strong> informe a data de partida e a quantidade de dias, como 7, 30 ou 90. A calculadora mostra a
              data final com o dia da semana. Também dá para subtrair dias, para saber que data foi X dias atrás.
            </li>
            <li>
              <strong>Entre datas:</strong> informe duas datas para ver quantos dias corridos existem entre elas. O resultado também
              mostra quantos desses dias são úteis, para você comparar as duas contagens.
            </li>
          </ul>
          <p>
            Por padrão, a contagem é em <strong>dias corridos</strong>. Se o seu prazo for em dias úteis, basta trocar o tipo de
            contagem na própria ferramenta.
          </p>

          <h2>Como a calculadora conta os dias corridos</h2>
          <ul>
            <li>
              <strong>O dia de partida não conta.</strong> Somar 1 dia a uma segunda-feira dá terça-feira. É a regra do Código Civil
              (art. 132) e da maioria dos prazos.
            </li>
            <li>
              <strong>Todos os dias seguintes contam</strong>, sem exceção: sábados, domingos e feriados entram na conta.
            </li>
            <li>
              <strong>O último dia conta.</strong> Um prazo de 30 dias corridos a partir de 04/01/2027 vence em 03/02/2027 e pode ser
              cumprido até esse dia.
            </li>
            <li>
              <strong>Aviso de fim de semana e feriado.</strong> Se a data final cair em um dia não útil, a calculadora avisa e mostra o
              próximo dia útil, porque muitos prazos são prorrogados.
            </li>
          </ul>
          <p>
            Se a sua contagem precisa incluir o dia de partida, como na duração de uma viagem ou de uma{" "}
            <Link href="/blog/licenca-maternidade-e-paternidade/">licença-maternidade</Link>, use o modo{" "}
            <strong>Entre datas</strong> e marque a opção “Contar também o dia inicial”.
          </p>
        </Prose>
      </Section>

      <Section
        id="tabela-prazos"
        title="Prazos em dias corridos a partir de 04/01/2027"
        intro="Datas finais dos prazos mais comuns, contando a partir de uma segunda-feira. O dia 04/01 não entra na conta."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[32rem] text-left text-[15px]">
            <caption className="sr-only">Data final de prazos em dias corridos contados a partir de 04/01/2027</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Prazo</th>
                <th scope="col" className="px-4 py-3 font-bold">Data final</th>
                <th scope="col" className="px-4 py-3 font-bold">Situação</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.n} className={`border-t border-line ${i % 2 ? "bg-field" : ""}`}>
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {row.n} dias corridos
                  </th>
                  <td className="px-4 py-3 font-semibold text-brand-dark">{row.date}</td>
                  <td className="px-4 py-3">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            Repare que <strong>30 dias corridos não é o mesmo que 1 mês</strong>: a partir de 04/01/2027, 30 dias terminam em 03/02,
            enquanto 1 mês termina em 04/02. Para outra data de partida, use a{" "}
            <Link href="/dias-corridos-e-dias-uteis/?modo=somar&data=2027-01-04&dias=30#contador">calculadora de dias corridos</Link>{" "}
            acima ou a página <Link href={PAGES.somar.path}>somar dias a uma data</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="diferenca">
        <Prose>
          <h2 className="!mt-0">Dias corridos e dias úteis: qual a diferença?</h2>
          <p>
            <strong>Dias corridos</strong> são todos os dias do calendário, um após o outro, sem exceção. <strong>Dias úteis</strong>{" "}
            são os dias de trabalho: em geral de segunda a sexta-feira, excluindo os feriados. Ou seja,{" "}
            <strong>dias corridos contam sábado, domingo e feriados</strong>; dias úteis, não. Um prazo de 10 dias corridos sempre
            termina antes (ou no mesmo dia) que um prazo de 10 dias úteis contado a partir da mesma data.
          </p>
          <p>Nos dois casos, a regra mais comum é a mesma: o dia de partida não conta e o último dia conta.</p>
        </Prose>
      </Section>

      <Section id="comparacao" title="Comparação: 10 dias a partir de sexta, 16/04/2027">
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[32rem] text-left text-[15px]">
            <caption className="sr-only">Comparação entre dias corridos e dias úteis a partir de 16/04/2027</caption>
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
                <td className="px-4 py-3">sáb 17/04/2027</td>
                <td className="px-4 py-3">seg 19/04/2027</td>
              </tr>
              <tr className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-semibold">Dias pulados</th>
                <td className="px-4 py-3">Nenhum</td>
                <td className="px-4 py-3">Fins de semana e 21/04 (Tiradentes, quarta-feira)</td>
              </tr>
              <tr className="border-t border-line bg-field">
                <th scope="row" className="px-4 py-3 font-semibold">10º dia</th>
                <td className="px-4 py-3 font-bold text-brand-dark">seg 26/04/2027</td>
                <td className="px-4 py-3 font-bold text-brand-dark">seg 03/05/2027</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="quais-prazos"
        title="Quais prazos usam dias corridos e quais usam dias úteis"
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
          <h2 className="!mt-0">E se o prazo em dias corridos terminar no fim de semana?</h2>
          <p>
            Depende da regra do prazo. No Código Civil, se o vencimento cair em feriado, o prazo é prorrogado até o dia útil seguinte
            (art. 132, § 1º), e muitos contratos e boletos seguem a mesma lógica para sábados e domingos. Outros prazos, como os de
            garantia ou de arrependimento, terminam na data exata. Por isso a calculadora mostra a data final em dias corridos e, quando
            ela cai em um dia não útil, também o próximo dia útil: confira qual regra vale para o seu caso.
          </p>

          <h2>Como calcular dias corridos no Excel ou no Google Sheets</h2>
          <p>Nas planilhas, cada data é um número, então a conta de dias corridos é uma soma ou uma subtração simples:</p>
          <ul>
            <li>
              <strong>Data daqui a 30 dias corridos:</strong> <code>=A2+30</code>, com a célula formatada como data.
            </li>
            <li>
              <strong>Dias corridos entre duas datas:</strong> <code>=B2-A2</code> ou <code>=DIAS(B2;A2)</code>. Assim como na
              calculadora, o dia inicial não entra.
            </li>
            <li>
              <strong>Para comparar com dias úteis:</strong> <code>=DIATRABALHO(A2;30)</code> soma 30 dias úteis, pulando sábados e
              domingos. Para descontar feriados, informe a lista de feriados no terceiro argumento.
            </li>
          </ul>

          <h2>O sábado é dia útil?</h2>
          <p>
            Depende da regra. Para prazos processuais e operações bancárias, o sábado não é dia útil. Para o pagamento do salário até o
            5º dia útil, ele conta. Por isso a calculadora permite escolher a semana de trabalho: “Segunda a sexta” ou “Segunda a
            sábado”. Para contagens só em dias úteis, com mais detalhes, use o <Link href={PAGES.uteis.path}>contador de dias úteis</Link>.
          </p>

          <h2>O que o cálculo não considera</h2>
          <p>
            Feriados municipais, recessos e feriados forenses, pontos facultativos extras de cada ano e regras específicas de contratos
            não entram no cálculo. Os feriados estaduais entram só se você escolher o estado nas opções. Saiba mais no <Link href={PAGES.aviso.path}>aviso legal</Link>.
          </p>
        </Prose>
      </Container>

      <Faq items={CORRIDOS_FAQS} title="Perguntas sobre dias corridos" />

      <RelatedPages
        pages={["uteis", "somar", "home", "feriados", "daqui30", "ferias"]}
        labels={{ uteis: "Calcular dias úteis", somar: "Somar dias a uma data", home: "Contar dias entre datas", feriados: "Lista de feriados nacionais" }}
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

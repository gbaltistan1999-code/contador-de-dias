import Link from "next/link";
import { PAGES } from "@/data/pages";
import { DAQUI_30_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { daysInMonth, formatBR, formatShortWithWeekday, fromCivil, toCivil, weekdayName, type DayNumber } from "@/lib/dates";
import { addDays } from "@/lib/calculations";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DaquiDiasTable, DaquiDiasTool } from "@/components/tool/DaquiDiasTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("daqui30");

/** Prazo em meses pelo Código Civil (art. 132, §3º): mesmo dia do mês, ou o dia seguinte se ele não existir. */
function addMonthsCivilCode(start: DayNumber, months: number): DayNumber {
  const { year, month, day } = toCivil(start);
  const total = year * 12 + (month - 1) + months;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  const last = daysInMonth(y, m);
  return day <= last ? fromCivil(y, m, day) : fromCivil(y, m, last) + 1;
}

const MONTH_EXAMPLES: [number, number, number][] = [
  [2027, 1, 15],
  [2027, 1, 31],
  [2027, 2, 15],
  [2027, 3, 31],
  [2027, 12, 1],
];

/** Onde o número 30 aparece no dia a dia e como cada prazo é contado. */
const WHERE_30: { what: string; how: string; link?: { href: string; label: string } }[] = [
  { what: "Aviso prévio do empregado", how: "30 dias corridos (mais 3 por ano trabalhado, no aviso dado pela empresa)", link: { href: "/blog/aviso-previo-como-contar/", label: "como contar o aviso prévio" } },
  { what: "Férias CLT", how: "30 dias corridos, incluindo sábados, domingos e feriados", link: { href: "/blog/ferias-clt-como-contar-os-dias/", label: "como contar as férias" } },
  { what: "Reclamar de defeito em produto não durável (CDC, art. 26)", how: "30 dias corridos a partir da entrega", link: { href: "/blog/troca-de-presentes/", label: "troca de presentes e defeitos" } },
  { what: "Conserto de produto com defeito (CDC, art. 18)", how: "a loja tem até 30 dias corridos para resolver" },
  { what: "Boletos e faturas \"para 30 dias\"", how: "dias corridos a partir da emissão ou da compra; vale a data impressa no boleto" },
  { what: "Prazos de processos civis e trabalhistas", how: "só dias úteis (CPC, art. 219; CLT, art. 775)", link: { href: PAGES.prazos.path, label: "calculadora de prazos" } },
];

export default function Daqui30DiasPage() {
  const buildDay = getBuildDay();
  const page = PAGES.daqui30;

  // Exemplo do cálculo à mão, calculado no build com as mesmas funções da ferramenta.
  const manualStart = fromCivil(2027, 3, 10);
  const manualRest = daysInMonth(2027, 3) - 10;
  const manualEnd = manualStart + 30;

  const monthRows = MONTH_EXAMPLES.map(([y, m, d]) => {
    const start = fromCivil(y, m, d);
    return { start, days30: start + 30, month1: addMonthsCivilCode(start, 1) };
  });

  const uteisStart = fromCivil(2027, 1, 15);
  const uteis = addDays(uteisStart, 30, "somar", "uteis");

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de data daqui a 30 dias")]} />
      <Hero
        overlap
        breadcrumbs={[
          { name: "Somar dias", path: PAGES.somar.path },
          { name: "Daqui a 30 dias", path: page.path },
        ]}
        eyebrow="Calculadora de datas"
        title="Daqui a 30 Dias: Que Data Será?"
        intro="Veja na hora a data exata daqui a 30 dias, contando a partir de hoje, com o dia da semana, a data em 30 dias úteis e os feriados que aparecem no caminho. Quer outro número? Escolha 7, 15, 45, 60, 90 dias ou qualquer outro."
      />
      <ToolOverlap>
        <DaquiDiasTool buildDay={buildDay} />
      </ToolOverlap>

      <AdSlot id="daqui-30-ferramenta" />

      <Section
        id="tabela"
        title="Datas daqui a 7, 15, 30, 45, 60, 90 e 180 dias"
        intro="A tabela usa a data de hoje do seu dispositivo e se atualiza sozinha todos os dias. Toque num prazo para ver os detalhes na calculadora."
      >
        <DaquiDiasTable buildDay={buildDay} />
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Dias úteis: de segunda a sexta-feira, sem os feriados nacionais. Carnaval e Corpus Christi são pontos facultativos e contam
          como dias úteis. Feriados estaduais e municipais não entram na conta.
        </p>
      </Section>

      <Section id="como-contar">
        <Prose>
          <h2 className="!mt-0">Como contar 30 dias a partir de hoje</h2>
          <p>
            A regra é simples: <strong>o dia de hoje não entra na conta</strong>. Amanhã é o dia 1, depois de amanhã é o dia 2, e
            assim por diante até o dia 30. É o mesmo critério do Código Civil para prazos (art. 132): exclui-se o dia do começo e
            inclui-se o do vencimento. Por isso, daqui a 30 dias cai sempre na data de hoje somada a 30 no calendário.
          </p>
          <p>
            Sem calculadora, dá para fazer a conta em dois passos. Veja um exemplo a partir de {weekdayName(manualStart)},{" "}
            {formatBR(manualStart)}:
          </p>
          <ol>
            <li>
              <strong>Conte quantos dias ainda restam no mês.</strong> Março tem 31 dias; do dia 11 ao dia 31 são{" "}
              <strong>{manualRest} dias</strong>.
            </li>
            <li>
              <strong>Complete o que falta no mês seguinte.</strong> Faltam 30 − {manualRest} = {30 - manualRest} dias, então a data
              é <strong>{formatBR(manualEnd)}</strong>, uma {weekdayName(manualEnd)}.
            </li>
          </ol>
          <p>
            O cuidado está no tamanho dos meses. A partir de um dia 15, por exemplo, 30 dias terminam no dia 14 do mês seguinte quando
            o mês tem 31 dias, no dia 15 quando tem 30, e no dia 17 quando a contagem passa por um fevereiro de 28 dias. Para conferir
            os meses, veja <Link href="/blog/quantos-dias-tem-cada-mes/">quantos dias tem cada mês</Link>.
          </p>

          <h2>Daqui a 30 dias úteis</h2>
          <p>
            Quando o prazo é em <strong>dias úteis</strong>, a conta pula sábados, domingos e feriados, e a data final vai bem mais
            longe. Como uma semana tem 5 dias úteis, 30 dias úteis correspondem a 6 semanas: na prática, de{" "}
            <strong>40 a 46 dias corridos</strong>, conforme os feriados do caminho. A partir de {formatBR(uteisStart)}, por exemplo,
            30 dias úteis terminam em{" "}
            <strong>{uteis.ok ? `${weekdayName(uteis.result)}, ${formatBR(uteis.result)}` : "—"}</strong>
            {uteis.ok ? `, ${uteis.calendarDays} dias corridos depois` : ""}. A calculadora mostra as duas datas lado a lado.
          </p>
        </Prose>
      </Section>

      <Section
        id="30-dias-ou-1-mes"
        title="30 dias ou 1 mês: qual é a diferença?"
        intro="Parece a mesma coisa, mas não é. Prazo em dias conta dia a dia; prazo em meses vence no mesmo dia do mês seguinte."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[30rem] text-left text-[15px]">
            <caption className="sr-only">Comparação entre somar 30 dias e somar 1 mês a uma data</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">A partir de</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 30 dias</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 1 mês</th>
              </tr>
            </thead>
            <tbody>
              {monthRows.map((r) => (
                <tr key={r.start} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold tabular-nums">
                    {formatBR(r.start)}
                  </th>
                  <td className="px-4 py-3 tabular-nums">{formatShortWithWeekday(r.days30)}</td>
                  <td className={`px-4 py-3 tabular-nums ${r.days30 === r.month1 ? "" : "font-semibold"}`}>
                    {formatShortWithWeekday(r.month1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            Pelo Código Civil (art. 132, §3º), os prazos em meses <strong>vencem no dia de igual número do mês final</strong>, ou no
            dia seguinte quando esse número não existe. É por isso que 1 mês a partir de 31 de janeiro vence em 1º de março: não há
            31 de fevereiro. Já 30 dias a partir da mesma data caem em 2 de março, porque fevereiro de 2027 tem só 28 dias.
          </p>
          <p>
            A diferença importa em contratos, aluguéis, assinaturas e períodos de teste. Se o texto diz “30 dias”, conte os dias; se
            diz “1 mês”, procure o mesmo dia no mês seguinte. Na dúvida, leia a cláusula inteira: muitos contratos dizem
            expressamente se os dias são corridos ou úteis.
          </p>
        </Prose>
      </Section>

      <Section
        id="onde-aparecem"
        title="Onde aparecem os prazos de 30 dias"
        intro="O número 30 está em muitas regras do dia a dia. A maioria conta dias corridos, mas os prazos dos processos judiciais contam só dias úteis."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[30rem] text-left text-[15px]">
            <caption className="sr-only">Prazos comuns de 30 dias e como são contados</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Situação</th>
                <th scope="col" className="px-4 py-3 font-bold">Como contar</th>
              </tr>
            </thead>
            <tbody>
              {WHERE_30.map((w) => (
                <tr key={w.what} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {w.what}
                  </th>
                  <td className="px-4 py-3 text-ink-soft">
                    {w.how}
                    {w.link && (
                      <>
                        {" "}
                        (
                        <Link href={w.link.href} className="text-accent-strong hover:underline">
                          {w.link.label}
                        </Link>
                        )
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="fim-de-semana">
        <Prose>
          <h2 className="!mt-0">E se o 30º dia cair num fim de semana ou feriado?</h2>
          <p>
            A contagem em dias corridos não para: sábados, domingos e feriados no meio do caminho contam normalmente. A dúvida é só
            sobre o <strong>último dia</strong>. Pela regra geral do Código Civil (art. 132, §1º), o prazo que vence num feriado é
            prorrogado até o dia útil seguinte, e na prática o mesmo vale quando ele cai num sábado ou domingo.
          </p>
          <ul>
            <li>
              <strong>Boletos e contas:</strong> em regra, o boleto que vence num fim de semana ou feriado pode ser pago no dia útil
              seguinte sem multa nem juros.
            </li>
            <li>
              <strong>Prazos com a loja ou o fornecedor:</strong> não conte com a prorrogação; reclame ou devolva antes, de forma que
              fique registrado.
            </li>
            <li>
              <strong>Prazos de processos:</strong> seguem regras próprias, com dias úteis, feriados forenses e o recesso de fim de
              ano. Use a <Link href={PAGES.prazos.path}>calculadora de prazos processuais</Link>.
            </li>
          </ul>
          <p>
            Quando a data daqui a 30 dias cai num fim de semana ou feriado nacional, a calculadora avisa e mostra o próximo dia útil.
            Para começar a contagem de outra data que não seja hoje, use a ferramenta de{" "}
            <Link href={PAGES.somar.path}>somar dias a uma data</Link>; para saber quantos dias faltam até um evento, use a{" "}
            <Link href={PAGES.faltam.path}>contagem regressiva</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={DAQUI_30_FAQS} title="Perguntas sobre daqui a 30 dias" />

      <RelatedPages
        pages={["somar", "uteis", "prazos", "faltam"]}
        labels={{ somar: "Somar dias a qualquer data", uteis: "Contar dias úteis", prazos: "Calculadora de prazos", faltam: "Quantos dias faltam" }}
      />

      <NextStep
        title="Precisa contar a partir de outra data?"
        text="Some ou subtraia dias de qualquer data, em dias corridos ou úteis, com o dia da semana do resultado."
        href={PAGES.somar.path}
        cta="Somar dias a uma data"
      />
    </>
  );
}

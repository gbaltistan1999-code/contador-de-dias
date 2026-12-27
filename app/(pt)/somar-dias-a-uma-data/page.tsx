import Link from "next/link";
import { PAGES } from "@/data/pages";
import { SOMAR_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { addMonthsClamped, formatBR, formatShortWithWeekday, fromCivil, weekday, type DayNumber } from "@/lib/dates";
import { addDays } from "@/lib/calculations";
import { holidayMap } from "@/lib/holidays";
import { joinPt } from "@/lib/format";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("somar");

const EXAMPLE_START = fromCivil(2027, 1, 15);
const EXAMPLE_AMOUNTS = [7, 15, 30, 45, 60, 90, 120, 180, 365];

/** Quantos dias tem cada mês (fevereiro: 28, ou 29 nos anos bissextos). */
const MONTH_LENGTHS: { days: string; months: string }[] = [
  { days: "31 dias", months: "janeiro, março, maio, julho, agosto, outubro e dezembro" },
  { days: "30 dias", months: "abril, junho, setembro e novembro" },
  { days: "28 ou 29 dias", months: "fevereiro (29 em 2028, 2032 e nos outros anos bissextos)" },
];

/** Datas de partida em que somar dias, semanas e meses dá resultados diferentes. */
const UNIT_STARTS = [fromCivil(2027, 1, 31), fromCivil(2027, 3, 31), fromCivil(2028, 2, 29)];

const plus = (start: DayNumber, n: number, type: "corridos" | "uteis" = "corridos") => {
  const r = addDays(start, n, "somar", type);
  return r.ok ? r.result : start;
};

function exampleRows() {
  const start = EXAMPLE_START;
  return EXAMPLE_AMOUNTS.map((n) => {
    const corridos = addDays(start, n, "somar", "corridos");
    const uteis = addDays(start, n, "somar", "uteis");
    return {
      n,
      corridos: corridos.ok ? formatShortWithWeekday(corridos.result) : "—",
      uteis: uteis.ok ? formatShortWithWeekday(uteis.result) : "—",
    };
  });
}

export default function SomarDiasPage() {
  const buildDay = getBuildDay();
  const page = PAGES.somar;
  const rows = exampleRows();
  const from30 = plus(EXAMPLE_START, 30);
  const eventStart = fromCivil(2027, 7, 10);
  const eventEnd = fromCivil(2027, 7, 15);
  const before = addDays(fromCivil(2027, 3, 10), 45, "subtrair");

  // Feriados nacionais em dia útil que os 90 dias úteis do exemplo pulam.
  const end90 = plus(EXAMPLE_START, 90, "uteis");
  const skipped = [...holidayMap(EXAMPLE_START + 1, end90).entries()]
    .filter(([day, list]) => weekday(day) !== 0 && weekday(day) !== 6 && list.some((h) => h.kind === "feriado"))
    .map(([day, list]) => `${list.find((h) => h.kind === "feriado")!.name} em ${formatBR(day).slice(0, 5)}`);

  const unitRows = UNIT_STARTS.map((start) => ({
    start,
    days30: plus(start, 30),
    weeks4: plus(start, 28),
    month1: addMonthsClamped(start, 1),
    year1: addMonthsClamped(start, 12),
    days365: plus(start, 365),
  }));

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora para somar dias a uma data")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Somar dias", path: page.path }]}
        eyebrow="Calculadora de datas"
        title="Somar Dias a uma Data"
        intro="Conte dias a partir de uma data: descubra que data cai daqui a 30, 60 ou 90 dias — ou quantos dias antes de uma data — com o dia da semana, em dias corridos ou úteis."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["somar"]} />
      </ToolOverlap>

      <AdSlot id="somar-ferramenta" />

      <Section id="como-somar">
        <Prose>
          <h2 className="!mt-0">Como somar dias a uma data</h2>
          <p>
            Informe a data de partida, a quantidade de dias e escolha entre somar ou subtrair. A data de partida não entra na conta:
            somar 1 dia a uma segunda-feira resulta na terça-feira. Essa é a mesma lógica de expressões como “daqui a 90 dias” ou
            “90 dias a partir de uma data”. Se a contagem começa hoje, a página{" "}
            <Link href={PAGES.daqui30.path}>daqui a 30 dias</Link> já mostra a data pronta, com uma tabela de 7 a 365 dias.
          </p>
          <p>
            Em <strong>dias corridos</strong>, o contador avança no calendário sem pular nada. Em <strong>dias úteis</strong>, a
            contagem começa no próximo dia útil e pula sábados, domingos e feriados nacionais. Se o resultado em dias corridos cair num
            fim de semana ou feriado, aparece um aviso com o próximo dia útil.
          </p>
        </Prose>
      </Section>

      <Section id="a-partir-de-uma-data">
        <Prose>
          <h2 className="!mt-0">Como contar dias a partir de uma data</h2>
          <p>
            Para contar dias a partir de uma data, <strong>o dia de partida não entra</strong>: o dia 1 é o dia seguinte. A partir de
            sexta-feira, {formatBR(EXAMPLE_START)}, o 1º dia é {formatBR(EXAMPLE_START + 1)}, o 2º é {formatBR(EXAMPLE_START + 2)}, e
            o 30º dia cai em <strong>{formatShortWithWeekday(from30)}</strong>. É assim que se contam prazos, garantias e expressões
            como “30 dias a partir da entrega”.
          </p>
          <ul>
            <li>
              <strong>Quando o primeiro dia também conta:</strong> na duração de um evento, de uma viagem ou de uma internação, os dois
              dias entram. De {formatBR(eventStart)} a {formatBR(eventEnd)} passam {eventEnd - eventStart} dias, mas o evento dura{" "}
              {eventEnd - eventStart + 1}. No <Link href={PAGES.home.path}>contador de dias</Link>, ligue “Contar também o dia inicial
              (+1 dia)”.
            </li>
            <li>
              <strong>Contar a partir de hoje:</strong> a página <Link href={PAGES.daqui30.path}>daqui a 30 dias</Link> já mostra as
              datas prontas, de 7 a 365 dias.
            </li>
            <li>
              <strong>Saber quantos dias se passaram desde uma data:</strong> aí a conta é entre duas datas. Use o{" "}
              <Link href={PAGES.home.path}>contador de dias entre datas</Link> com a data de hoje como final.
            </li>
          </ul>
        </Prose>
      </Section>

      <Section id="tabela" title="Exemplos a partir de 15/01/2027">
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[28rem] text-left text-[15px]">
            <caption className="sr-only">Datas resultantes ao somar de 7 a 365 dias a 15/01/2027</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Somar</th>
                <th scope="col" className="px-4 py-3 font-bold">Dias corridos</th>
                <th scope="col" className="px-4 py-3 font-bold">Dias úteis</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.n} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {row.n} dias
                  </th>
                  <td className="px-4 py-3">{row.corridos}</td>
                  <td className="px-4 py-3">{row.uteis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            A partida é a sexta-feira, 15/01/2027. Repare como a diferença cresce: em 90 dias, a contagem em dias úteis termina mais
            de um mês depois, e em 365 dias, mais de cinco meses depois. Até os 90 dias úteis, a contagem pula sábados, domingos e{" "}
            {skipped.length ? `os feriados nacionais em dia de semana (${joinPt(skipped)})` : "os feriados nacionais"}. Carnaval e
            Corpus Christi contam como dias úteis, pois são pontos facultativos; para tratá-los como folga, ligue a opção na
            calculadora.
          </p>
          <h3>Subtrair dias</h3>
          <p>
            A operação inversa também é comum, por exemplo para saber até quando um pedido deve ser feito. 45 dias antes de 10/03/2027
            é <strong>{before.ok ? formatShortWithWeekday(before.result) : "—"}</strong>.
          </p>
        </Prose>
      </Section>

      <Section id="de-cabeca">
        <Prose>
          <h2 className="!mt-0">Como somar dias a uma data sem calculadora</h2>
          <p>
            Dá para fazer a conta no papel, mês a mês. Primeiro, veja quantos dias faltam para acabar o mês da data de partida. Depois,
            vá descontando o tamanho de cada mês seguinte até o que sobrar caber dentro de um mês.
          </p>
          <p>
            <strong>Exemplo: 15/01/2027 + 90 dias.</strong>
          </p>
          <ol>
            <li>Janeiro tem 31 dias: do dia 15 ao fim do mês faltam 31 − 15 = 16 dias. Sobram 90 − 16 = 74.</li>
            <li>Fevereiro de 2027 tem 28 dias: 74 − 28 = 46.</li>
            <li>Março tem 31 dias: 46 − 31 = 15.</li>
            <li>
              Os 15 dias que sobram caem em abril: o resultado é <strong>{formatShortWithWeekday(plus(EXAMPLE_START, 90))}</strong>.
            </li>
          </ol>
          <p>Para isso, só é preciso saber o tamanho de cada mês:</p>
        </Prose>
        <div className="mt-4 max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[24rem] text-left text-[15px]">
            <caption className="sr-only">Quantidade de dias de cada mês</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Tamanho</th>
                <th scope="col" className="px-4 py-3 font-bold">Meses</th>
              </tr>
            </thead>
            <tbody>
              {MONTH_LENGTHS.map((m) => (
                <tr key={m.days} className="border-t border-line">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">{m.days}</th>
                  <td className="px-4 py-3">{m.months}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            Um truque para lembrar: feche a mão e conte os meses nos nós dos dedos e nos espaços entre eles. Os meses que caem num nó
            têm 31 dias; os que caem num espaço têm 30, menos fevereiro. Julho cai no último nó; aí recomece do primeiro nó com agosto, e por isso os dois têm 31 dias.
          </p>
          <p>
            Para somar <strong>semanas</strong>, a conta é mais fácil: cada semana são 7 dias e o dia da semana não muda. Uma
            sexta-feira mais 4 semanas (28 dias) continua sendo sexta-feira.
          </p>
        </Prose>
      </Section>

      <Section
        id="dias-semanas-meses"
        title="Somar 30 dias, 4 semanas ou 1 mês não é a mesma coisa"
        intro="As três contas parecem iguais, mas caem em datas diferentes, principalmente no fim do mês e em anos bissextos."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[40rem] text-left text-[15px]">
            <caption className="sr-only">Comparação entre somar dias, semanas, meses e anos a uma data</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Partida</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 30 dias</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 4 semanas</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 1 mês</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 365 dias</th>
                <th scope="col" className="px-4 py-3 font-bold">+ 1 ano</th>
              </tr>
            </thead>
            <tbody>
              {unitRows.map((r) => (
                <tr key={r.start} className="border-t border-line">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">{formatBR(r.start)}</th>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatBR(r.days30)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatBR(r.weeks4)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatBR(r.month1)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatBR(r.days365)}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatBR(r.year1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <ul>
            <li>
              <strong>Fim de mês:</strong> 31 de janeiro mais 1 mês não existe em fevereiro, então a data vai para o último dia do mês,{" "}
              {formatBR(unitRows[0].month1)}. Já 30 dias levam a {formatBR(unitRows[0].days30)}.
            </li>
            <li>
              <strong>Ano bissexto:</strong> 365 dias e 1 ano só coincidem quando não há um 29 de fevereiro no caminho. A partir de
              31/03/2027, 365 dias levam a {formatBR(unitRows[1].days365)}, um dia antes de completar 1 ano ({formatBR(unitRows[1].year1)}),
              porque fevereiro de 2028 tem 29 dias. E quem parte de 29/02/2028 cai em {formatBR(unitRows[2].year1)} 1 ano depois, já que
              2029 não tem 29 de fevereiro.
            </li>
            <li>
              <strong>Qual usar:</strong> se a lei, o contrato ou o boleto fala em <em>dias</em>, some dias. Se fala em <em>meses</em>{" "}
              ou <em>anos</em>, a regra costuma ser o mesmo dia do mês ou do ano seguinte. Para contar meses e anos entre duas datas, use
              a <Link href={PAGES.idade.path}>calculadora de idade</Link>, que mostra anos, meses e dias.
            </li>
          </ul>
          <h3>No Excel ou no Google Planilhas</h3>
          <p>
            Com a data na célula A1, <code>=A1+90</code> soma 90 dias corridos e <code>=A1-45</code> subtrai 45. Para dias úteis, use{" "}
            <code>=DIATRABALHO(A1;30)</code>, que pula sábados e domingos; os feriados só são descontados se você informar uma lista
            deles como terceiro argumento. Para meses, <code>=DATAM(A1;1)</code> soma 1 mês com a mesma regra do fim de mês da tabela
            acima. Formate a célula do resultado como data.
          </p>
        </Prose>
      </Section>

      <Section id="cuidados">
        <Prose>
          <h2 className="!mt-0">Cuidados ao calcular prazos</h2>
          <ul>
            <li>
              <strong>Mês não é igual a 30 dias.</strong> “Prazo de 1 mês” e “prazo de 30 dias” podem cair em datas diferentes. Se o
              contrato fala em meses, a data final costuma ser o mesmo dia do mês seguinte.
            </li>
            <li>
              <strong>Vencimento em dia não útil.</strong> Muitos prazos que terminam em fim de semana ou feriado passam para o próximo
              dia útil, mas isso depende da regra aplicável.
            </li>
            <li>
              <strong>Feriados locais.</strong> Os dias úteis consideram os feriados nacionais e, se você escolher o estado, os feriados
              estaduais. Feriados municipais não entram.
            </li>
          </ul>
          <p>
            Para contar o intervalo entre duas datas que você já conhece, use o <Link href={PAGES.home.path}>contador de dias</Link>.
            Para prazos em dias úteis com mais detalhes, use o <Link href={PAGES.uteis.path}>contador de dias úteis</Link>. Vai trocar um
            produto ou reclamar de defeito? Veja os{" "}
            <Link href="/blog/troca-de-presentes/">prazos de 7, 30 e 90 dias para troca</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={SOMAR_FAQS} title="Perguntas sobre somar dias" />

      <RelatedPages
        pages={["home", "uteis", "corridosUteis", "faltam", "daqui30", "prazos"]}
        labels={{ home: "Contar dias entre datas", uteis: "Somar dias úteis", faltam: "Quantos dias faltam para uma data" }}
      />

      <NextStep
        title="Corridos ou úteis: qual usar?"
        text="Veja quais prazos costumam ser contados em dias corridos e quais em dias úteis, com exemplos práticos."
        href={PAGES.corridosUteis.path}
        cta="Calculadora de dias corridos"
      />
    </>
  );
}

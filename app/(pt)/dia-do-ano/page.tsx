import Link from "next/link";
import { PAGES } from "@/data/pages";
import { DIA_ANO_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { daysInMonth, daysInYear, formatBR, fromCivil, julianCode, MONTHS, toCivil, weekdayName } from "@/lib/dates";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayOfYearTool } from "@/components/tool/DayOfYearTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("diaAno");

/** Ano comum usado na tabela de números (em ano bissexto, soma-se 1 a partir de 1º de março). */
const TABLE_YEAR = 2027;

export default function DiaDoAnoPage() {
  const buildDay = getBuildDay();
  const page = PAGES.diaAno;
  const buildYear = toCivil(buildDay).year;
  const years = [buildYear, buildYear + 1];

  // Números calculados no build com as mesmas funções da ferramenta (nunca digitados à mão).
  const jan1 = fromCivil(TABLE_YEAR, 1, 1);
  const grid = Array.from({ length: 31 }, (_, i) =>
    Array.from({ length: 12 }, (_, m) => (i + 1 <= daysInMonth(TABLE_YEAR, m + 1) ? fromCivil(TABLE_YEAR, m + 1, i + 1) - jan1 + 1 : null)),
  );

  const milestones = [
    { label: "100º dia", n: () => 100 },
    { label: "Meio do ano (183º dia)", n: () => 183 },
    { label: "200º dia", n: () => 200 },
    { label: "300º dia", n: () => 300 },
    { label: "Último dia", n: (y: number) => daysInYear(y) },
  ].map((m) => ({
    label: m.label,
    dates: years.map((y) => fromCivil(y, 1, 1) + m.n(y) - 1),
  }));

  const exJulian = fromCivil(TABLE_YEAR, 2, 1);

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Dia do ano")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Dia do ano", path: page.path }]}
        eyebrow="Calendário"
        title="Que Dia do Ano É Hoje?"
        intro="Veja o número do dia de hoje no ano, quantos dias já passaram, quantos faltam para o ano acabar e em que semana estamos. Escolha outra data para ver o número dela."
      />
      <ToolOverlap>
        <DayOfYearTool buildDay={buildDay} />
      </ToolOverlap>

      <AdSlot id="dia-ano-ferramenta" />

      <Section id="como-calcular">
        <Prose>
          <h2 className="!mt-0">Como calcular o dia do ano</h2>
          <p>
            O dia do ano é a posição de uma data dentro do ano: <strong>1º de janeiro é o dia 1</strong> e 31 de dezembro é o dia 365,
            ou 366 em ano bissexto. Para calcular, some os dias dos meses que já terminaram e acrescente o dia do mês. Em 12 de
            dezembro, por exemplo, janeiro a novembro somam 334 dias (em ano comum); mais 12, é o <strong>346º dia</strong>.
          </p>
          <p>
            Com o número do dia, as outras contas ficam fáceis:
          </p>
          <ul>
            <li>
              <strong>Dias que já passaram:</strong> o número do dia menos 1, se você não contar o dia de hoje;
            </li>
            <li>
              <strong>Dias que faltam para acabar o ano:</strong> o total de dias do ano menos o número do dia;
            </li>
            <li>
              <strong>Porcentagem do ano:</strong> o número do dia dividido pelo total de dias do ano.
            </li>
          </ul>
          <p>
            Em ano bissexto, todas as datas a partir de 1º de março ganham 1 no número, por causa do 29 de fevereiro. Veja quais são
            os próximos no artigo sobre o <Link href="/blog/ano-bissexto/">último e o próximo ano bissexto</Link>.
          </p>
        </Prose>
      </Section>

      <Section
        id="tabela"
        title="Tabela do dia do ano"
        intro={`Número de cada data em um ano comum (como ${TABLE_YEAR}). Em ano bissexto, como 2028, some 1 a partir de 1º de março.`}
      >
        <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[40rem] text-center text-sm tabular-nums">
            <caption className="sr-only">Número do dia do ano para cada data de um ano comum</caption>
            <thead className="bg-field text-brand-dark">
              <tr>
                <th scope="col" className="px-2 py-2 font-bold">Dia</th>
                {MONTHS.map((month) => (
                  <th key={month} scope="col" className="px-2 py-2 font-bold">
                    {month.slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.map((row, i) => (
                <tr key={i} className="border-t border-line">
                  <th scope="row" className="bg-field px-2 py-1.5 font-bold text-brand-dark">
                    {i + 1}
                  </th>
                  {row.map((n, m) => (
                    <td key={m} className="px-2 py-1.5 text-ink-soft">
                      {n ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="datas-marcantes" title="Datas marcantes do ano" intro="Em que dia caem o 100º dia, o meio do ano e outros números redondos.">
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Datas do 100º, 183º, 200º, 300º e último dia do ano</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Dia do ano</th>
                {years.map((y) => (
                  <th key={y} scope="col" className="px-4 py-3 font-bold">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.label} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {m.label}
                  </th>
                  {m.dates.map((d) => (
                    <td key={d} className="px-4 py-3 tabular-nums">
                      {formatBR(d)} <span className="text-muted">({weekdayName(d)})</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="data-juliana">
        <Prose>
          <h2 className="!mt-0">Data juliana: o dia do ano em códigos de lote</h2>
          <p>
            Na indústria e no comércio, é comum escrever a data pelo número do dia no ano, a chamada <strong>data juliana</strong>.
            O formato mais usado tem cinco dígitos, <strong>AADDD</strong>: os dois últimos algarismos do ano seguidos do dia do ano
            com três dígitos. Assim, <strong>{julianCode(exJulian)}</strong> é o 32º dia de {TABLE_YEAR}, ou seja,{" "}
            {formatBR(exJulian)}. O código aparece em embalagens de alimentos, medicamentos e peças, perto da validade ou do número do
            lote.
          </p>
          <p>
            Para ler um código, separe o ano dos três últimos dígitos e procure o número na tabela acima (lembrando de somar 1 a partir
            de março nos anos bissextos), ou escolha datas na ferramenta até achar o número. Não confunda com o{" "}
            <strong>calendário juliano</strong>, o calendário de Júlio César que vigorou até 1582, nem com o “dia juliano” dos
            astrônomos, uma contagem contínua de dias desde 4713 a.C.
          </p>
        </Prose>
      </Section>

      <Section id="fim-do-ano">
        <Prose>
          <h2 className="!mt-0">Dias que restam no ano e contagem para o Ano Novo</h2>
          <p>
            A ferramenta mostra quantos dias faltam até 31 de dezembro, sem contar o dia de hoje. Para acompanhar a{" "}
            <Link href={PAGES.anoNovo.path}>contagem regressiva para o Ano Novo</Link> em dias, horas, minutos e
            segundos, com os dias úteis que ainda restam e o horário da virada em cada fuso, use a página{" "}
            <Link href={PAGES.anoNovo.path}>quantos dias faltam para o Ano Novo</Link>. Para saber quantos dias existem entre duas
            datas quaisquer, use o <Link href={PAGES.home.path}>contador de dias</Link>, e para ver quantos dias tem cada mês, a{" "}
            <Link href="/blog/quantos-dias-tem-cada-mes/">tabela dos meses</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={DIA_ANO_FAQS} title="Perguntas sobre o dia do ano" />

      <RelatedPages
        pages={["faltam", "diaSemana", "home", "semanas"]}
        labels={{ faltam: "Quantos dias faltam", diaSemana: "Dia da semana", home: "Contar dias entre datas", semanas: "Semanas entre datas" }}
      />

      <NextStep
        title="Quer contar os dias até uma data?"
        text="Veja quantos dias faltam para o Natal, o Ano Novo ou qualquer data, com contagem regressiva."
        href={PAGES.faltam.path}
        cta="Contagem regressiva"
      />
    </>
  );
}

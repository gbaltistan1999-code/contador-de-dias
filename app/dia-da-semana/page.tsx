import Link from "next/link";
import { PAGES } from "@/data/pages";
import { DIA_SEMANA_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { fromCivil, formatBR, weekdayName } from "@/lib/dates";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section, ShortcutsCard } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("diaSemana");

/** Exemplos calculados no build com as mesmas funções da ferramenta (nunca digitados à mão). */
const EXAMPLES: { label: string; y: number; m: number; d: number }[] = [
  { label: "Independência do Brasil", y: 1822, m: 9, d: 7 },
  { label: "Lei Áurea", y: 1888, m: 5, d: 13 },
  { label: "Proclamação da República", y: 1889, m: 11, d: 15 },
  { label: "Natal de 2026", y: 2026, m: 12, d: 25 },
  { label: "Ano Novo de 2027", y: 2027, m: 1, d: 1 },
  { label: "Natal de 2027", y: 2027, m: 12, d: 25 },
];

export default function DiaDaSemanaPage() {
  const buildDay = getBuildDay();
  const page = PAGES.diaSemana;
  const examples = EXAMPLES.map((e) => {
    const date = fromCivil(e.y, e.m, e.d);
    return { ...e, date, br: formatBR(date), weekday: weekdayName(date) };
  });

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Descobrir o dia da semana de uma data")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Dia da semana", path: page.path }]}
        eyebrow="Qualquer data, passada ou futura"
        title="Que Dia da Semana Foi?"
        intro="Descubra em que dia da semana caiu — ou vai cair — qualquer data: seu aniversário, uma data histórica, um feriado ou um prazo."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["dia"]} sidebarExtra={<ShortcutsCard />} />
      </ToolOverlap>

      <AdSlot id="dia-semana-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como descobrir o dia da semana de uma data</h2>
          <p>
            Escolha a data no campo acima (ou toque em “Hoje”) e o resultado aparece na hora: o dia da semana, a data por extenso, se
            é dia útil, fim de semana ou feriado nacional, o dia do ano, a semana ISO e quanto tempo falta ou já passou. A ferramenta
            também mostra em que dia da semana a mesma data vai cair nos próximos anos — útil para planejar aniversários e eventos.
          </p>
          <p>
            Os cálculos são feitos no seu navegador, com o calendário gregoriano e os anos bissextos corretos, para qualquer data entre
            os anos 1000 e 9999.
          </p>
        </Prose>
      </Section>

      <Section id="exemplos" title="Dias da semana de datas conhecidas">
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Dia da semana de datas conhecidas</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Data</th>
                <th scope="col" className="px-4 py-3 font-bold">Acontecimento</th>
                <th scope="col" className="px-4 py-3 font-bold">Dia da semana</th>
              </tr>
            </thead>
            <tbody>
              {examples.map((e) => (
                <tr key={e.label} className="border-t border-line">
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    <a href={`${page.path}?data=${e.y}-${String(e.m).padStart(2, "0")}-${String(e.d).padStart(2, "0")}#contador`} className="text-accent-strong hover:underline">
                      {e.br}
                    </a>
                  </td>
                  <th scope="row" className="px-4 py-3 font-normal text-ink-soft">
                    {e.label}
                  </th>
                  <td className="px-4 py-3 font-semibold">{e.weekday}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="por-que-muda">
        <Prose>
          <h2 className="!mt-0">Por que a mesma data muda de dia da semana?</h2>
          <p>
            Um ano comum tem 365 dias, o que dá 52 semanas e 1 dia. Por isso, de um ano para o outro, a mesma data avança{" "}
            <strong>um dia da semana</strong>: o Natal de 2026 cai numa sexta-feira e o de 2027, num sábado. Quando o caminho passa por um
            29 de fevereiro, o avanço é de <strong>dois dias</strong>, porque o ano bissexto tem 366 dias.
          </p>
          <h3>Um truque para fazer de cabeça</h3>
          <p>
            Em cada ano, as datas 4/4, 6/6, 8/8, 10/10 e 12/12 caem sempre no <strong>mesmo dia da semana</strong>. Em 2026, todas
            caem num sábado; em 2027, num domingo. Sabendo isso, basta contar a partir da mais próxima: se 12/12/2026 é sábado, então
            25/12/2026 (13 dias depois) é uma sexta-feira.
          </p>

          <h2>Datas antes de 1582: calendário juliano</h2>
          <p>
            O calendário gregoriano, usado hoje, começou em <strong>15 de outubro de 1582</strong>. Antes disso, Portugal — e, portanto,
            o Brasil colonial — seguia o calendário juliano. A ferramenta calcula datas antigas no calendário gregoriano estendido para
            trás, o padrão em calculadoras de datas, e avisa quando a data é anterior a 1582.
          </p>
          <p>
            Um exemplo famoso: a chegada de Cabral, em <strong>22 de abril de 1500</strong>, foi uma <strong>quarta-feira</strong> no
            calendário juliano da época, como registra a carta de Pero Vaz de Caminha. No calendário gregoriano estendido, a mesma data
            seria um domingo.
          </p>

          <p>
            Quer saber por que em português os dias se chamam segunda, terça e quarta-feira? Leia o artigo{" "}
            <Link href="/blog/dias-da-semana/">dias da semana: nomes, ordem e origem</Link>, que também traz os nomes em inglês e espanhol.
          </p>

          <h2>Outras ferramentas de datas</h2>
          <p>
            Para saber quantos dias existem entre duas datas, use o <Link href={PAGES.home.path}>contador de dias</Link>. Para descobrir a
            data daqui a X dias, use a calculadora de <Link href={PAGES.somar.path}>somar dias a uma data</Link>. E para ver quantos dias
            faltam para um evento, a <Link href={PAGES.faltam.path}>contagem regressiva</Link>. O número de uma data dentro do ano
            (de 1 a 366) está na página <Link href={PAGES.diaAno.path}>que dia do ano é hoje</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={DIA_SEMANA_FAQS} title="Perguntas sobre o dia da semana" />

      <RelatedPages
        pages={["home", "somar", "faltam", "feriados"]}
        labels={{ home: "Contar dias entre datas", somar: "Data daqui a X dias", faltam: "Quantos dias faltam", feriados: "Feriados nacionais" }}
      />

      <NextStep
        title="Quer contar os dias até essa data?"
        text="Veja quantos dias, semanas e dias úteis existem entre hoje e qualquer data."
        href={PAGES.home.path}
        cta="Contar dias"
      />
    </>
  );
}

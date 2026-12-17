import Link from "next/link";
import { PAGES } from "@/data/pages";
import { SOMAR_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { fromCivil, formatShortWithWeekday } from "@/lib/dates";
import { addDays } from "@/lib/calculations";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("somar");

function exampleRows() {
  const start = fromCivil(2026, 1, 15);
  return [30, 60, 90].map((n) => {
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
  const before = addDays(fromCivil(2026, 3, 10), 45, "subtrair");

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora para somar dias a uma data")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Somar dias", path: page.path }]}
        eyebrow="Calculadora de datas"
        title="Somar Dias a uma Data"
        intro="Descubra que data cai daqui a 30, 60 ou 90 dias — ou quantos dias antes de uma data — com o dia da semana, em dias corridos ou úteis."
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

      <Section id="tabela" title="Exemplos a partir de 15/01/2026">
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[28rem] text-left text-[15px]">
            <caption className="sr-only">Datas resultantes ao somar 30, 60 e 90 dias a 15/01/2026</caption>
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
            Repare como a diferença cresce: em 90 dias, a contagem em dias úteis termina mais de um mês depois. Os dias úteis acima
            consideram os feriados nacionais (Paixão de Cristo em 03/04, Tiradentes em 21/04 e Dia do Trabalho em 01/05) e tratam
            Carnaval e Corpus Christi como dias úteis, pois são pontos facultativos.
          </p>
          <h3>Subtrair dias</h3>
          <p>
            A operação inversa também é comum, por exemplo para saber até quando um pedido deve ser feito. 45 dias antes de 10/03/2026
            é <strong>{before.ok ? formatShortWithWeekday(before.result) : "—"}</strong>.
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
              <strong>Feriados locais.</strong> Os dias úteis consideram apenas feriados nacionais.
            </li>
          </ul>
          <p>
            Para contar o intervalo entre duas datas que você já conhece, use o <Link href={PAGES.home.path}>contador de dias</Link>.
            Para prazos em dias úteis com mais detalhes, use o <Link href={PAGES.uteis.path}>contador de dias úteis</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={SOMAR_FAQS} title="Perguntas sobre somar dias" />

      <RelatedPages
        pages={["home", "uteis", "corridosUteis", "faltam"]}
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

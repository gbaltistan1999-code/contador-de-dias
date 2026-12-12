import Link from "next/link";
import { PAGES } from "@/data/pages";
import { GRAVIDEZ_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { formatBR, fromCivil, weekdayName } from "@/lib/dates";
import { dueDate, MILESTONES, MONTH_LAST_WEEK, pregnancyOn } from "@/lib/pregnancy";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("gravidez");

function weekLabel(gaDays: number): string {
  const w = Math.floor(gaDays / 7);
  const d = gaDays % 7;
  return d === 0 ? `${w} semanas` : `${w} semanas e ${d} dias`;
}

export default function CalculadoraDeGravidezPage() {
  const buildDay = getBuildDay();
  const page = PAGES.gravidez;

  // Exemplo resolvido, calculado com as mesmas funções da ferramenta.
  const exDum = fromCivil(2026, 11, 1);
  const exOn = fromCivil(2026, 12, 12);
  const ex = pregnancyOn(exDum, exOn)!;
  const exDue = dueDate(exDum);

  const months = MONTH_LAST_WEEK.map((last, i) => ({
    month: i + 1,
    first: i === 0 ? 1 : MONTH_LAST_WEEK[i - 1] + 1,
    last,
    trimester: last <= 13 ? 1 : last <= 27 ? 2 : 3,
  }));

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de gravidez")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de gravidez", path: page.path }]}
        eyebrow="Semanas de gestação e DPP"
        title="Calculadora de Gravidez"
        intro="Descubra de quantas semanas você está, a data provável do parto e as datas dos principais exames do pré-natal. Calcule pela última menstruação, pelo ultrassom ou pela data da concepção."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["gravidez"]} />
      </ToolOverlap>

      <AdSlot id="gravidez-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de gravidez</h2>
          <p>Escolha a informação que você tem e digite a data:</p>
          <ul>
            <li>
              <strong>Última menstruação (DUM):</strong> o primeiro dia da última menstruação. É o método mais usado. Se o seu ciclo
              não tem 28 dias, informe a duração para a data se ajustar;
            </li>
            <li>
              <strong>Ultrassom:</strong> a data do exame e a idade gestacional que aparece no laudo (por exemplo, 8 semanas e 3
              dias). É o método mais preciso quando o exame foi feito no 1º trimestre;
            </li>
            <li>
              <strong>Concepção:</strong> a data provável da relação ou, na fertilização in vitro, a data da fecundação.
            </li>
          </ul>
          <p>
            O resultado mostra a idade gestacional em semanas e dias, o trimestre, o mês, a data provável do parto (DPP) e uma tabela
            com as datas dos exames e marcos da sua gestação. Para saber de quantas semanas você estará num dia específico, como o de
            uma consulta ou viagem, troque a data do campo <strong>“Calcular em”</strong>. O cálculo é feito no seu navegador: nenhuma
            data é enviada a servidor.
          </p>
        </Prose>
      </Section>

      <Section id="como-calcular">
        <Prose>
          <h2 className="!mt-0">Como a data provável do parto é calculada</h2>
          <p>
            A gestação é contada a partir do <strong>primeiro dia da última menstruação</strong>, e não da concepção. Uma gravidez
            dura, em média, <strong>280 dias, ou 40 semanas</strong>, a partir dessa data. Por isso, a conta é:
          </p>
          <p>
            <strong>DPP = DUM + 280 dias</strong>
          </p>
          <p>
            <strong>Exemplo:</strong> com a última menstruação em <strong>{formatBR(exDum)}</strong>, a data provável do parto é{" "}
            <strong>
              {formatBR(exDue)} ({weekdayName(exDue)})
            </strong>
            . Em {formatBR(exOn)}, essa gestação estava com <strong>{weekLabel(ex.gaDays)}</strong>, na {ex.weeks + 1}ª semana, no{" "}
            {ex.trimester}º trimestre.
          </p>
          <h3>A regra de Naegele</h3>
          <p>
            Para fazer a conta de cabeça, médicos usam a <strong>regra de Naegele</strong>: some 7 dias ao primeiro dia da última
            menstruação, volte 3 meses e acrescente 1 ano. No exemplo, 01/11/2026 + 7 dias = 08/11/2026; voltando 3 meses, 08/08; e
            somando 1 ano, <strong>08/08/2027</strong>. Dependendo dos meses envolvidos, a regra pode dar um ou dois dias de diferença em
            relação à soma exata de 280 dias.
          </p>
          <h3>Ciclo diferente de 28 dias</h3>
          <p>
            A conta parte de um ciclo de 28 dias, com ovulação por volta do 14º dia. Em ciclos mais longos, a ovulação tende a acontecer
            mais tarde, e a DPP é ajustada para frente: num ciclo de 32 dias, ela avança 4 dias. Em ciclos mais curtos, recua.
          </p>
        </Prose>
      </Section>

      <Section
        id="semanas-e-meses"
        title="Semanas de gravidez em meses e trimestres"
        intro="Tabela usada no Brasil para converter as semanas de gestação em meses. A semana indicada é a semana em curso: com 4 semanas e 2 dias, você está na 5ª semana."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[22rem] text-left text-[15px]">
            <caption className="sr-only">Correspondência entre meses, semanas e trimestres da gravidez</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Mês</th>
                <th scope="col" className="px-4 py-3 font-bold">Semanas</th>
                <th scope="col" className="px-4 py-3 font-bold">Trimestre</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.month} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {m.month}º mês
                  </th>
                  <td className="px-4 py-3 tabular-nums">
                    {m.first}ª a {m.last}ª semana
                  </td>
                  <td className="px-4 py-3">{m.trimester}º trimestre</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="exames"
        title="Exames e datas importantes da gestação"
        intro="Semanas mais comuns para os principais marcos do pré-natal. A calculadora mostra as datas exatas para a sua gestação."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[22rem] text-left text-[15px]">
            <caption className="sr-only">Semanas dos principais marcos do pré-natal</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Marco</th>
                <th scope="col" className="px-4 py-3 font-bold">Idade gestacional</th>
              </tr>
            </thead>
            <tbody>
              {MILESTONES.map((m) => (
                <tr key={m.label} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-normal">
                    {m.label}
                  </th>
                  <td className="px-4 py-3 font-semibold">
                    {m.to !== undefined ? `${weekLabel(m.from)} a ${weekLabel(m.to)}` : weekLabel(m.from)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          O calendário de exames e vacinas é definido pelo médico ou pela equipe do pré-natal, que podem indicar outras datas para o seu
          caso.
        </p>
      </Section>

      <Section id="precisao">
        <Prose>
          <h2 className="!mt-0">A data provável do parto é exata?</h2>
          <p>
            Não. A DPP é uma <strong>estimativa</strong>: só uma pequena parte dos bebês nasce exatamente nesse dia. A maioria nasce
            entre <strong>37 e 42 semanas</strong>, e o bebê é considerado a termo a partir de 37 semanas completas.
          </p>
          <p>
            A data pela última menstruação depende de a mulher lembrar o dia certo e de ter ciclos regulares. Por isso, o{" "}
            <strong>ultrassom do 1º trimestre</strong> costuma ser a referência mais precisa: quando ele mostra uma diferença grande em
            relação à DUM, o médico pode corrigir a data provável do parto.
          </p>
          <h2>Licença-maternidade e prazos</h2>
          <p>
            A licença-maternidade pode começar até <strong>28 dias antes do parto</strong>, com atestado médico, e tem 120 dias, ou 180
            nas empresas do Programa Empresa Cidadã. A calculadora mostra a data que corresponde a 28 dias antes da DPP. Veja como
            contar a licença e a data de volta ao trabalho em{" "}
            <Link href="/blog/licenca-maternidade-e-paternidade/">licença-maternidade e paternidade 2027</Link>. Para contar semanas entre
            duas datas quaisquer, use a calculadora de <Link href={PAGES.semanas.path}>semanas entre datas</Link>.
          </p>
          <p className="text-sm text-muted">
            Esta calculadora é informativa e usa as regras gerais de contagem da gestação. Ela não substitui a consulta e o
            acompanhamento pré-natal.
          </p>
        </Prose>
      </Section>

      <Faq items={GRAVIDEZ_FAQS} title="Perguntas sobre semanas de gravidez" />

      <RelatedPages
        pages={["semanas", "somar", "idade", "faltam"]}
        labels={{ semanas: "Semanas entre datas", somar: "Data daqui a X dias", idade: "Calculadora de idade", faltam: "Quantos dias faltam" }}
      />

      <NextStep
        title="Quer acompanhar a contagem regressiva?"
        text="Veja quantos dias faltam para a data provável do parto ou qualquer outra data."
        href={PAGES.faltam.path}
        cta="Contagem regressiva"
      />
    </>
  );
}

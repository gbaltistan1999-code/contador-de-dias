import Link from "next/link";
import { PAGES } from "@/data/pages";
import { TEMPO_SERVICO_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { formatBR, parseISO } from "@/lib/dates";
import { daysToGoal, serviceTime } from "@/lib/service-time";
import { formatInt, formatPeriod } from "@/lib/format";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { ServiceTimeCalculator } from "@/components/tool/ServiceTimeCalculator";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("tempoServico");

const d = (iso: string) => parseISO(iso)!;

/** Exemplo resolvido: três empregos com intervalos entre eles. */
const EXAMPLE: [string, string, string][] = [
  ["Empresa A", "2005-02-03", "2009-08-15"],
  ["Empresa B", "2009-10-01", "2016-06-30"],
  ["Empresa C", "2016-09-01", "2026-12-31"],
];

/** Onde o tempo de serviço é usado e qual tempo conta em cada caso. */
const USES: { what: string; how: string; link?: { href: string; label: string } }[] = [
  {
    what: "Aposentadoria pelo INSS",
    how: "Conta o tempo de contribuição de todos os vínculos, sem repetir períodos simultâneos. O número oficial está no CNIS.",
  },
  {
    what: "Aviso prévio proporcional",
    how: "30 dias, mais 3 por ano completo na mesma empresa, até 90 dias (Lei 12.506/2011). Só vale o tempo naquele emprego.",
    link: { href: "/blog/aviso-previo-como-contar/", label: "como contar o aviso prévio" },
  },
  {
    what: "Seguro-desemprego",
    how: "Exige um mínimo de meses trabalhados antes da demissão: 12 meses nos últimos 18 no 1º pedido.",
    link: { href: "/blog/seguro-desemprego-prazo-e-parcelas/", label: "prazos e parcelas do seguro-desemprego" },
  },
  {
    what: "Servidor público (adicionais e licenças)",
    how: "Quinquênios, licença-prêmio e progressões seguem o estatuto de cada ente. Na União, o tempo é contado em dias e convertido em anos de 365 dias.",
  },
  {
    what: "Concursos e processos seletivos",
    how: "Editais pontuam a experiência profissional por ano ou por mês completo, comprovada por carteira, contrato ou certidão.",
  },
  {
    what: "Férias CLT",
    how: "A cada 12 meses no emprego (período aquisitivo), o trabalhador ganha direito a 30 dias de férias.",
    link: { href: "/blog/ferias-clt-como-contar-os-dias/", label: "como contar as férias" },
  },
];

export default function CalculadoraTempoDeServicoPage() {
  const buildDay = getBuildDay();
  const page = PAGES.tempoServico;

  // Exemplos calculados no build com as mesmas funções da ferramenta.
  const example = serviceTime(EXAMPLE.map(([, s, e]) => ({ start: d(s), end: d(e) })))!;
  const exampleLink = `${page.path}?p=${EXAMPLE.map(([, s, e]) => `${s}_${e}`).join(",")}&meta=25#contador`;
  const missing25 = daysToGoal(example.totalDays, 25);
  const goalDate = example.last + missing25;

  const overlap = serviceTime([
    { start: d("2018-03-01"), end: d("2021-02-28") },
    { start: d("2020-05-01"), end: d("2022-04-30") },
  ])!;
  const oneYear = serviceTime([{ start: d("2025-03-01"), end: d("2026-02-28") }])!;

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de tempo de serviço")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de tempo de serviço", path: page.path }]}
        eyebrow="Anos, meses e dias de serviço"
        title="Calculadora de Tempo de Serviço"
        intro="Some todos os seus períodos de trabalho e veja o tempo de serviço total em anos, meses e dias. A calculadora desconta os dias em que dois empregos se sobrepõem, mostra quanto falta para uma meta de anos e serve para conferir o tempo antes de falar com o INSS, o RH ou o órgão público."
      />
      <ToolOverlap>
        <ServiceTimeCalculator buildDay={buildDay} />
      </ToolOverlap>

      <AdSlot id="tempo-servico-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de tempo de serviço</h2>
          <ol>
            <li>
              Em cada período, informe a <strong>data de entrada</strong> (admissão) e a <strong>data de saída</strong>, que é o
              último dia trabalhado. Se ainda trabalha no lugar, toque em <strong>“Hoje”</strong>.
            </li>
            <li>
              Toque em <strong>“Adicionar período”</strong> para cada emprego, contrato ou cargo. Dá para somar até 20 períodos, em
              qualquer ordem.
            </li>
            <li>
              Se quiser, escolha uma <strong>meta de tempo</strong>, como 25 ou 35 anos, para ver quantos dias faltam e em que data
              você chega lá trabalhando sem interrupção.
            </li>
          </ol>
          <p>
            O resultado mostra o total em dias, o tempo convertido em anos, meses e dias, a duração de cada período e os intervalos sem
            vínculo. Os botões de WhatsApp, link e PDF guardam a conta para mostrar ao RH, ao advogado ou ao contador. As datas ficam
            só no seu navegador.
          </p>
        </Prose>
      </Section>

      <Section
        id="exemplo"
        title="Exemplo: tempo de serviço com três empregos"
        intro="Veja a conta completa de alguém que passou por três empresas, com intervalos sem trabalho entre elas."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Exemplo de soma do tempo de serviço de três empregos</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Emprego</th>
                <th scope="col" className="px-4 py-3 font-bold">Período</th>
                <th scope="col" className="px-4 py-3 font-bold">Dias</th>
                <th scope="col" className="px-4 py-3 font-bold">Anos, meses e dias</th>
              </tr>
            </thead>
            <tbody>
              {example.periods.map((p, i) => (
                <tr key={p.start} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">{EXAMPLE[i][0]}</th>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                    {formatBR(p.start)} a {formatBR(p.end)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatInt(p.days)}</td>
                  <td className="px-4 py-3">{formatPeriod(p.calendar)}</td>
                </tr>
              ))}
              <tr className="border-t border-line bg-accent-soft font-semibold">
                <th scope="row" className="px-4 py-3">Total</th>
                <td className="px-4 py-3" />
                <td className="px-4 py-3 tabular-nums">{formatInt(example.totalDays)}</td>
                <td className="px-4 py-3">{formatPeriod(example.converted)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            Os {formatInt(example.totalDays)} dias divididos por 365 dão <strong>{example.converted.years} anos</strong>; os dias que
            sobram, divididos por 30, dão os meses e os dias: <strong>{formatPeriod(example.converted)}</strong>. Somando os anos,
            meses e dias de cada emprego pelo calendário, o resultado é {formatPeriod(example.summed)}. A diferença de poucos dias vem
            dos anos bissextos e dos meses de 31 dias, que a conversão por 365 e por 30 trata como dias a mais.
          </p>
          <p>
            Se essa pessoa continuar trabalhando sem interrupção depois de {formatBR(example.last)}, faltam{" "}
            {formatInt(missing25)} dias para completar 25 anos, que chegam em <strong>{formatBR(goalDate)}</strong>.{" "}
            <a href={exampleLink}>Abra esse exemplo na calculadora</a> para ver todos os
            detalhes.
          </p>
        </Prose>
      </Section>

      <Section id="como-calcular">
        <Prose>
          <h2 className="!mt-0">Como calcular o tempo de serviço passo a passo</h2>
          <p>Sem calculadora, a conta tem quatro etapas:</p>
          <ol>
            <li>
              <strong>Conte os dias de cada período, incluindo a entrada e a saída.</strong> O tempo de serviço é contado de data a
              data: quem entrou em 01/03/2025 e saiu em 28/02/2026 trabalhou {formatInt(oneYear.totalDays)} dias, exatamente{" "}
              {formatPeriod(oneYear.converted)}. Na subtração das datas, some 1 para não perder o último dia.
            </li>
            <li>
              <strong>Tire as sobreposições.</strong> Se dois empregos aconteceram ao mesmo tempo, os dias em comum contam uma vez só.
            </li>
            <li>
              <strong>Some os dias de todos os períodos.</strong>
            </li>
            <li>
              <strong>Converta o total.</strong> Divida por 365 para achar os anos completos; o que sobrar, divida por 30 para achar
              os meses; o resto são os dias.
            </li>
          </ol>
          <p>
            Esse é o critério da Lei 8.112/1990, o estatuto dos servidores federais: o tempo de serviço é apurado em dias, “que serão
            convertidos em anos, considerado o ano como de trezentos e sessenta e cinco dias” (art. 101). Estados e municípios têm
            estatutos próprios, que costumam seguir a mesma lógica, mas vale conferir as regras do seu órgão.
          </p>

          <h2>Dois empregos ao mesmo tempo: as sobreposições</h2>
          <p>
            Quem acumulou empregos, ou começou num lugar antes de sair do outro, tem períodos sobrepostos. Nesse caso, o tempo não
            conta em dobro: um dia com dois vínculos continua sendo um dia de tempo de serviço.
          </p>
          <p>
            Exemplo: um emprego de 01/03/2018 a 28/02/2021 e outro de 01/05/2020 a 30/04/2022. Somados sem cuidado, dão{" "}
            {formatInt(overlap.rawDays)} dias. Mas {formatInt(overlap.overlapDays)} desses dias aparecem nos dois períodos, e o tempo
            real é de <strong>{formatInt(overlap.totalDays)} dias</strong>, ou {formatPeriod(overlap.converted)}. A calculadora faz
            esse desconto sozinha e avisa quando encontra sobreposições.
          </p>
        </Prose>
      </Section>

      <Section id="tempo-de-contribuicao">
        <Prose>
          <h2 className="!mt-0">Tempo de serviço x tempo de contribuição no INSS</h2>
          <p>
            Os dois nomes aparecem juntos, mas não são a mesma coisa. <strong>Tempo de serviço</strong> é o período em que você
            trabalhou. <strong>Tempo de contribuição</strong> é o período em que houve contribuição para a Previdência, e é ele que
            conta para a aposentadoria pelo INSS desde a Emenda Constitucional 20, de 1998.
          </p>
          <p>Na prática, o INSS segue duas regras, conforme a época do trabalho:</p>
          <ul>
            <li>
              <strong>Até 13/11/2019:</strong> o tempo é contado de data a data, do início da atividade até o desligamento, como faz
              esta calculadora (Decreto 3.048/1999, art. 188-G).
            </li>
            <li>
              <strong>A partir de 14/11/2019:</strong> depois da Reforma da Previdência, o tempo passa a ser contado por mês. Cada mês
              com contribuição igual ou superior ao valor mínimo conta como um mês inteiro, mesmo que você não tenha trabalhado todos
              os dias (Decreto 3.048/1999, art. 19-C). Meses com contribuição abaixo do mínimo precisam ser ajustados (com complementação ou agrupamento de contribuições) para contar.
            </li>
          </ul>
          <p>
            Por isso, o tempo calculado aqui é uma <strong>estimativa para conferência</strong>. Trabalho informal, sem registro e sem
            contribuição, em regra não entra no INSS, e alguns períodos especiais têm regras próprias. O número oficial está no{" "}
            <strong>extrato do CNIS</strong>, no Meu INSS (site ou aplicativo, com a conta gov.br). Se um emprego estiver faltando ou
            com datas erradas, compare com a carteira de trabalho e peça a correção ao INSS.
          </p>
        </Prose>
      </Section>

      <Section
        id="onde-usar"
        title="Para que serve o tempo de serviço"
        intro="O tempo trabalhado aparece em muitas regras. Em algumas vale a soma de todos os empregos; em outras, só o tempo numa mesma empresa."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[30rem] text-left text-[15px]">
            <caption className="sr-only">Usos do tempo de serviço e como ele é contado</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Situação</th>
                <th scope="col" className="px-4 py-3 font-bold">Como o tempo conta</th>
              </tr>
            </thead>
            <tbody>
              {USES.map((u) => (
                <tr key={u.what} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-semibold">{u.what}</th>
                  <td className="px-4 py-3 text-ink-soft">
                    {u.how}
                    {u.link && (
                      <>
                        {" "}
                        Veja <Link href={u.link.href}>{u.link.label}</Link>.
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="documentos">
        <Prose>
          <h2 className="!mt-0">Onde encontrar as datas de cada emprego</h2>
          <ul>
            <li>
              <strong>Carteira de trabalho digital:</strong> no aplicativo ou no site da Carteira de Trabalho Digital, a aba de
              contratos mostra a admissão e o desligamento de cada vínculo registrado.
            </li>
            <li>
              <strong>Carteira de trabalho de papel:</strong> as páginas de contrato de trabalho trazem as datas de entrada e de saída
              anotadas pelo empregador.
            </li>
            <li>
              <strong>Extrato do CNIS:</strong> no Meu INSS, lista os vínculos e as contribuições que a Previdência registrou.
            </li>
            <li>
              <strong>Certidão de tempo de contribuição ou de serviço:</strong> para quem trabalhou no serviço público, emitida pelo
              órgão ou pelo regime próprio de previdência.
            </li>
          </ul>

          <h2>Como calcular o tempo de serviço no Excel</h2>
          <p>
            Coloque as entradas na coluna A e as saídas na coluna B. Na coluna C, a fórmula <code>=B2-A2+1</code> dá os dias de cada
            período (o <code>+1</code> inclui o dia de saída). Some a coluna C para ter o total; se o total estiver em C10,{" "}
            <code>=INT(C10/365)</code> dá os anos e <code>=INT(MOD(C10;365)/30)</code> dá os meses. A planilha só não percebe
            sozinha as sobreposições: se dois períodos se cruzam, a soma conta esses dias duas vezes.
          </p>

          <h2>Outras calculadoras úteis</h2>
          <p>
            Para contar os dias entre duas datas quaisquer, use o <Link href={PAGES.home.path}>contador de dias</Link>. Para saber a
            idade exata, a <Link href={PAGES.idade.path}>calculadora de idade</Link>. E para conferir prazos de processos e
            recursos, a <Link href={PAGES.prazos.path}>calculadora de prazos</Link>. Para saber quanto vale um mês incompleto de trabalho,
            use a <Link href={PAGES.diasTrabalhados.path}>calculadora de dias trabalhados</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={TEMPO_SERVICO_FAQS} title="Perguntas sobre o tempo de serviço" />

      <RelatedPages
        pages={["home", "idade", "prazos", "horas", "diasTrabalhados", "ferias"]}
        labels={{ home: "Contar dias entre datas", idade: "Calculadora de idade", prazos: "Calculadora de prazos", horas: "Calculadora de horas trabalhadas" }}
      />

      <NextStep
        title="Vai sair do emprego?"
        text="Veja quantos dias de aviso prévio você tem pelo tempo de casa e como contar o prazo dia a dia."
        href="/blog/aviso-previo-como-contar/"
        cta="Ver aviso prévio"
      />
    </>
  );
}

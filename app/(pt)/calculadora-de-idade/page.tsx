import Link from "next/link";
import { PAGES } from "@/data/pages";
import { IDADE_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { diffYearsMonthsDays, formatBR, fromCivil, toCivil } from "@/lib/dates";
import { ageOn, DAY_MILESTONES } from "@/lib/age";
import { formatInt, formatPeriod, plural } from "@/lib/format";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("idade");

const BIRTH_YEARS = [2020, 2015, 2010, 2005, 2000, 1995, 1990, 1985, 1980, 1975, 1970, 1965, 1960, 1955, 1950];

const LEGAL_AGES: { age: string; what: string; basis: string }[] = [
  { age: "12 anos", what: "Deixa de ser criança e passa a ser adolescente para o ECA", basis: "Lei nº 8.069/1990, art. 2º" },
  { age: "14 anos", what: "Pode trabalhar como jovem aprendiz", basis: "Constituição, art. 7º, XXXIII" },
  { age: "16 anos", what: "Pode tirar título e votar (voto facultativo), trabalhar e ser emancipado pelos pais", basis: "Constituição, arts. 7º e 14; Código Civil, art. 5º" },
  { age: "18 anos", what: "Maioridade civil e penal, voto obrigatório e idade mínima para a CNH", basis: "Código Civil, art. 5º; Constituição, arts. 14 e 228; CTB, art. 140" },
  { age: "60 anos", what: "Pessoa idosa: atendimento prioritário e demais direitos do Estatuto", basis: "Lei nº 10.741/2003" },
  { age: "62 e 65 anos", what: "Aposentadoria por idade no INSS (mulheres e homens), com tempo mínimo de contribuição", basis: "Emenda Constitucional nº 103/2019" },
  { age: "65 anos", what: "Gratuidade no transporte coletivo urbano e idade do BPC para a pessoa idosa", basis: "Lei nº 10.741/2003, art. 39; Lei nº 8.742/1993, art. 20" },
  { age: "70 anos", what: "O voto volta a ser facultativo", basis: "Constituição, art. 14" },
  { age: "75 anos", what: "Aposentadoria compulsória no serviço público", basis: "Lei Complementar nº 152/2015" },
  { age: "80 anos", what: "Prioridade especial, à frente dos demais idosos", basis: "Lei nº 13.466/2017" },
];

export default function CalculadoraDeIdadePage() {
  const buildDay = getBuildDay();
  const page = PAGES.idade;
  const year = toCivil(buildDay).year;

  // Exemplo resolvido, calculado com a mesma função da ferramenta.
  const exBirth = fromCivil(1990, 8, 15);
  const exOn = fromCivil(2026, 12, 5);
  const ex = ageOn(exBirth, exOn)!;

  const milestoneBirth = fromCivil(2000, 1, 1);
  const milestones = DAY_MILESTONES.map((days) => ({
    days,
    date: milestoneBirth + days,
    period: diffYearsMonthsDays(milestoneBirth, milestoneBirth + days),
  }));

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de idade")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de idade", path: page.path }]}
        eyebrow="Anos, meses e dias"
        title="Calculadora de Idade"
        intro="Descubra a idade exata de qualquer pessoa em anos, meses e dias, quantos dias ela já viveu e quando será o próximo aniversário. Funciona também para calcular a idade em uma data específica."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["idade"]} />
      </ToolOverlap>

      <AdSlot id="idade-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de idade</h2>
          <p>
            Informe a <strong>data de nascimento</strong> e o resultado aparece na hora. Por padrão, a idade é calculada para hoje;
            para saber quantos anos alguém tinha ou terá em outro dia, troque a data do campo <strong>“Calcular a idade em”</strong>.
          </p>
          <p>Além da idade exata, a calculadora mostra:</p>
          <ul>
            <li>o total de <strong>dias vividos</strong>, e o equivalente em semanas, meses e horas;</li>
            <li>a data e o dia da semana do <strong>próximo aniversário</strong>, e quantos dias faltam;</li>
            <li>quantos <strong>29 de fevereiro</strong> a pessoa já viveu;</li>
            <li>quando ela vai completar o próximo <strong>marco de dias</strong>, como 10.000 ou 20.000 dias.</li>
          </ul>
          <p>
            Para guardar ou enviar o resultado, use os botões de WhatsApp, copiar link ou salvar em PDF. O cálculo é feito no seu
            navegador: a data de nascimento não é enviada a nenhum servidor.
          </p>

          <h2>Como a idade exata é calculada</h2>
          <p>
            A conta segue três passos, do maior para o menor. Veja o exemplo de quem nasceu em <strong>{formatBR(exBirth)}</strong>,
            com a idade calculada em <strong>{formatBR(exOn)}</strong>:
          </p>
          <ol>
            <li>
              <strong>Anos completos:</strong> 2026 − 1990 = 36. Como o aniversário de 2026 (15 de agosto) já passou, são{" "}
              <strong>36 anos</strong>. Se ainda não tivesse passado, seriam 35.
            </li>
            <li>
              <strong>Meses completos:</strong> do último aniversário, 15/08/2026, contam-se os meses fechados: 15/09, 15/10 e 15/11.
              São <strong>3 meses</strong>.
            </li>
            <li>
              <strong>Dias restantes:</strong> de 15/11/2026 a 05/12/2026 são <strong>20 dias</strong>.
            </li>
          </ol>
          <p>
            Resultado: <strong>{formatPeriod(ex.exact)}</strong>. No total, são {formatInt(ex.totalDays)} dias vividos, ou{" "}
            {plural(ex.totalWeeks, "semana", "semanas")} completas. Você pode{" "}
            <a href={`${page.path}?nascimento=1990-08-15&em=2026-12-05#contador`}>abrir esse exemplo na calculadora</a>.
          </p>
          <p>
            Repare que os meses são contados de aniversário a aniversário, e não por uma média de 30 dias. Por isso, a calculadora
            pode dar um resultado diferente de contas feitas dividindo o total de dias por 30 ou por 365.
          </p>
        </Prose>
      </Section>

      <Section id="tabela-anos" title={`Quem nasceu em cada ano tem quantos anos em ${year}?`}>
        <Prose className="mb-5">
          <p>
            A idade muda no dia do aniversário. Por isso, quem nasceu em um mesmo ano tem duas idades possíveis ao longo de {year}:
            uma antes do aniversário e outra depois.
          </p>
        </Prose>
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Idade em {year} conforme o ano de nascimento</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Ano de nascimento</th>
                <th scope="col" className="px-4 py-3 font-bold">Antes do aniversário</th>
                <th scope="col" className="px-4 py-3 font-bold">Depois do aniversário</th>
              </tr>
            </thead>
            <tbody>
              {BIRTH_YEARS.filter((y) => y < year).map((y) => (
                <tr key={y} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold tabular-nums">
                    {y}
                  </th>
                  <td className="px-4 py-3 text-ink-soft">{plural(year - y - 1, "ano", "anos")}</td>
                  <td className="px-4 py-3 font-semibold">{plural(year - y, "ano", "anos")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="29-de-fevereiro">
        <Prose>
          <h2 className="!mt-0">Nasceu em 29 de fevereiro? Veja quando você faz aniversário</h2>
          <p>
            Quem nasce em 29 de fevereiro só tem o dia exato do aniversário nos anos bissextos, de quatro em quatro anos. Nos outros
            anos, a festa costuma ser em 28 de fevereiro ou em 1º de março, mas, para documentos e direitos, a data não é uma
            questão de gosto.
          </p>
          <p>
            O Código Civil diz que os prazos em anos terminam no dia de mesmo número do início, “ou no imediato, se faltar exata
            correspondência” (art. 132, § 3º). Como 29 de fevereiro não existe nos anos comuns, o ano se completa em{" "}
            <strong>1º de março</strong>. Exemplo: quem nasceu em 29/02/2008 completa 18 anos, e a maioridade, em{" "}
            <strong>1º de março de 2026</strong>. Em 28/02/2026, ainda tem 17 anos.
          </p>
          <p>
            A calculadora segue essa regra. Para entender por que o 29 de fevereiro existe e quais são os próximos anos bissextos,
            leia o artigo sobre o <Link href="/blog/ano-bissexto/">ano bissexto</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="marcos" title="Idade em dias: os marcos de 1.000 a 30.000 dias">
        <Prose className="mb-5">
          <p>
            Contar a idade em dias rende alguns números redondos curiosos. Muita gente comemora os <strong>10.000 dias</strong> de
            vida, que chegam pouco depois dos 27 anos. A tabela mostra quanto tempo cada marco representa e, como exemplo, a data em
            que ele chega para quem nasceu em {formatBR(milestoneBirth)}. Para ver os seus marcos, use a calculadora acima.
          </p>
        </Prose>
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Marcos de dias vividos</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Marco</th>
                <th scope="col" className="px-4 py-3 font-bold">Equivale a</th>
                <th scope="col" className="px-4 py-3 font-bold">Nascido em {formatBR(milestoneBirth)}</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.days} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold tabular-nums">
                    {formatInt(m.days)} dias
                  </th>
                  <td className="px-4 py-3 text-ink-soft">
                    cerca de {formatPeriod({ years: m.period.years, months: m.period.months, days: 0 })}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatBR(m.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="idades-na-lei" title="Idades importantes na lei brasileira">
        <Prose className="mb-5">
          <p>
            Várias regras dependem da idade exata, e não só do ano de nascimento: a maioridade, por exemplo, começa no dia em que a
            pessoa completa 18 anos. Estas são algumas das idades mais consultadas.
          </p>
        </Prose>
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Idades importantes na lei brasileira</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Idade</th>
                <th scope="col" className="px-4 py-3 font-bold">O que muda</th>
                <th scope="col" className="px-4 py-3 font-bold">Base legal</th>
              </tr>
            </thead>
            <tbody>
              {LEGAL_AGES.map((row) => (
                <tr key={row.age} className="border-t border-line">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">
                    {row.age}
                  </th>
                  <td className="px-4 py-3 text-ink-soft">{row.what}</td>
                  <td className="px-4 py-3 text-sm text-muted">{row.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-4">
          <p className="text-sm text-muted">
            Resumo informativo. Benefícios como aposentadoria e BPC têm outros requisitos além da idade; confira as regras completas
            nos órgãos oficiais.
          </p>
        </Prose>
      </Section>

      <Section id="data-especifica">
        <Prose>
          <h2 className="!mt-0">Idade em uma data específica: concursos, matrículas e documentos</h2>
          <p>
            Muitos editais de concurso exigem uma idade mínima ou máxima em uma data determinada, geralmente a da posse, e não a da
            inscrição. O mesmo acontece com matrículas escolares, que costumam usar uma data de corte, com seguros e com benefícios.
          </p>
          <p>
            Nesses casos, coloque a data exigida no campo <strong>“Calcular a idade em”</strong>. Exemplo: um edital pede 18 anos
            completos na posse, prevista para 01/03/2027. Quem nasceu em 02/03/2009 terá <strong>17 anos</strong> nessa data, porque
            só faz 18 no dia seguinte. Uma diferença de um dia que pode eliminar um candidato.
          </p>

          <h2>Como calcular a idade no Excel e no Google Sheets</h2>
          <p>
            Com a data de nascimento na célula A2, a fórmula <code>=DATADIF(A2;HOJE();&quot;Y&quot;)</code> devolve os anos
            completos. Trocando <code>&quot;Y&quot;</code> por <code>&quot;YM&quot;</code>, você tem os meses além dos anos; com{" "}
            <code>&quot;MD&quot;</code>, os dias além dos meses. A Microsoft avisa que a unidade <code>&quot;MD&quot;</code> pode dar
            resultados imprecisos em algumas datas, por isso vale conferir na calculadora quando o número de dias for importante.
          </p>

          <h2>Outras ferramentas de datas</h2>
          <p>
            Para saber em que dia da semana você nasceu, use a ferramenta <Link href={PAGES.diaSemana.path}>que dia da semana foi</Link>.
            Para contar os dias entre duas datas quaisquer, o <Link href={PAGES.home.path}>contador de dias</Link>. E para acompanhar
            quanto falta para uma data especial, a <Link href={PAGES.faltam.path}>contagem regressiva</Link>. Para somar os anos
            trabalhados em vários empregos, use a <Link href={PAGES.tempoServico.path}>calculadora de tempo de serviço</Link>. Está esperando
            um bebê? A <Link href={PAGES.gravidez.path}>calculadora de gravidez</Link> mostra as semanas e a data provável do parto.
          </p>
        </Prose>
      </Section>

      <Faq items={IDADE_FAQS} title="Perguntas sobre o cálculo da idade" />

      <RelatedPages
        pages={["diaSemana", "home", "faltam", "semanas", "gravidez", "diaAno"]}
        labels={{ diaSemana: "Dia da semana em que você nasceu", home: "Contar dias entre datas", faltam: "Quantos dias faltam", semanas: "Semanas entre datas" }}
      />

      <NextStep
        title="Quer saber em que dia da semana você nasceu?"
        text="Descubra o dia da semana de qualquer data e em que dia o seu aniversário vai cair nos próximos anos."
        href={`${PAGES.diaSemana.path}`}
        cta="Ver dia da semana"
      />
    </>
  );
}

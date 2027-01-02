import Link from "next/link";
import { PAGES } from "@/data/pages";
import { FERIAS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { formatDecimal } from "@/lib/format";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import {
  INSS_BRACKETS,
  IRRF_BRACKETS,
  IRRF_DEPENDENT,
  IRRF_SIMPLIFIED,
  TAX_YEAR,
  formatBRL,
  vacationPay,
  type VacationResult,
} from "@/lib/vacation";
import { VacationCalculator } from "@/components/tool/VacationCalculator";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("ferias");

const tableWrap = "max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft";
const th = "px-4 py-3 font-bold";
const td = "px-4 py-3 tabular-nums";

const pct = (rate: number) => `${formatDecimal(rate * 100, 1)}%`;

/** Linhas do demonstrativo de um exemplo resolvido. */
function exampleLines(r: VacationResult): { label: string; value: string; strong?: boolean }[] {
  return [
    { label: `Férias (${r.restDays} dias)`, value: formatBRL(r.vacation) },
    { label: "1/3 constitucional", value: formatBRL(r.third) },
    ...(r.soldDays
      ? [
          { label: `Abono pecuniário (${r.soldDays} dias)`, value: formatBRL(r.allowance) },
          { label: "1/3 sobre o abono", value: formatBRL(r.allowanceThird) },
        ]
      : []),
    { label: "Total bruto", value: formatBRL(r.gross), strong: true },
    { label: "INSS", value: `− ${formatBRL(r.inss)}` },
    { label: "Imposto de renda", value: `− ${formatBRL(r.ir.tax)}` },
    { label: "Valor líquido", value: formatBRL(r.net), strong: true },
  ];
}

function ExampleTable({ caption, result }: { caption: string; result: VacationResult }) {
  return (
    <div className={tableWrap}>
      <table className="w-full min-w-[20rem] text-left text-[15px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-field text-sm text-brand-dark">
          <tr>
            <th scope="col" className={th}>Item</th>
            <th scope="col" className={`${th} text-right`}>Valor</th>
          </tr>
        </thead>
        <tbody>
          {exampleLines(result).map((line) => (
            <tr key={line.label} className={`border-t border-line ${line.strong ? "bg-accent-soft font-semibold" : ""}`}>
              <th scope="row" className="px-4 py-3 font-semibold">{line.label}</th>
              <td className={`${td} text-right`}>{line.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** O que incide sobre cada parcela. */
const CHARGES: { item: string; inss: string; ir: string; fgts: string }[] = [
  { item: "Férias (dias de descanso)", inss: "Sim", ir: "Sim", fgts: "Sim" },
  { item: "1/3 constitucional", inss: "Sim", ir: "Sim", fgts: "Sim" },
  { item: "Abono pecuniário (dias vendidos) e o 1/3 dele", inss: "Não", ir: "Não", fgts: "Não" },
  { item: "Férias indenizadas na rescisão (vencidas ou proporcionais) e o 1/3", inss: "Não", ir: "Não", fgts: "Não" },
];

export default function CalculadoraDeFeriasPage() {
  const buildDay = getBuildDay();
  const page = PAGES.ferias;

  // Exemplos calculados no build com as mesmas funções da ferramenta.
  const ex1 = vacationPay({ salary: 350000, entitled: 30 });
  const ex2 = vacationPay({ salary: 600000, entitled: 30, sellThird: true, dependents: 1 });
  const ex2NoSale = vacationPay({ salary: 600000, entitled: 30, dependents: 1 });
  const ex1Link = `${page.path}?salario=3500#contador`;
  const ex2Link = `${page.path}?salario=6000&vender=1&dep=1#contador`;

  const inssRows = INSS_BRACKETS.map((b, i) => ({
    from: i === 0 ? "Até" : `De ${formatBRL(INSS_BRACKETS[i - 1].upTo + 1)} até`,
    to: formatBRL(b.upTo),
    rate: pct(b.rate),
  }));

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de férias")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de férias", path: page.path }]}
        eyebrow="Valor líquido, 1/3 e abono"
        title="Calculadora de Férias"
        intro="Descubra quanto você vai receber de férias. Informe o salário e veja o valor bruto, o 1/3 constitucional, o abono se vender 10 dias, os descontos de INSS e imposto de renda e o valor líquido, com o prazo de pagamento e o dia da volta ao trabalho."
      />
      <ToolOverlap>
        <VacationCalculator buildDay={buildDay} />
      </ToolOverlap>

      <AdSlot id="ferias-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de férias</h2>
          <ol>
            <li>
              Informe o <strong>salário bruto mensal</strong>, o valor da carteira antes dos descontos. Se você recebe horas extras,
              adicional noturno ou comissões com frequência, coloque a <strong>média mensal</strong> no campo de extras.
            </li>
            <li>
              Marque as <strong>faltas sem justificativa</strong> no período aquisitivo. Até 5 faltas, o direito é de 30 dias.
            </li>
            <li>
              Ative <strong>“Vender dias”</strong> se for pedir o abono pecuniário. Se for dividir as férias, informe os{" "}
              <strong>dias de descanso</strong> deste período.
            </li>
            <li>
              Escolha o número de <strong>dependentes</strong> no imposto de renda e, se quiser, a <strong>data de início</strong> das
              férias para ver até quando a empresa precisa pagar e quando você volta.
            </li>
          </ol>
          <p>
            O resultado mostra cada parcela, os descontos e o valor líquido, linha por linha, como num recibo de férias. Os valores ficam
            só no seu navegador, e os botões de WhatsApp, link e PDF guardam a conta para conferir com o RH.
          </p>
        </Prose>
      </Section>

      <Section
        id="exemplo"
        title="Exemplo: férias de 30 dias com salário de R$ 3.500"
        intro="Um trabalhador sem dependentes e sem faltas tira 30 dias de férias. Veja cada linha do cálculo."
      >
        <ExampleTable caption="Cálculo das férias de 30 dias com salário de R$ 3.500" result={ex1} />
        <Prose className="mt-6">
          <p>
            O salário dividido por 30 dá o valor de um dia; vezes 30 dias, as férias são {formatBRL(ex1.vacation)}. O terço
            constitucional acrescenta {formatBRL(ex1.third)}, e o total bruto fica em {formatBRL(ex1.gross)}.
          </p>
          <p>
            O INSS é calculado sobre esse total, faixa por faixa, e dá {formatBRL(ex1.inss)}. Para o imposto de renda, o desconto
            simplificado de {formatBRL(IRRF_SIMPLIFIED)} é maior que o INSS, então a base fica em {formatBRL(ex1.ir.base)}. Pela tabela,
            o imposto seria de {formatBRL(ex1.ir.tableTax)}, mas como o rendimento não passa de R$ 5.000, a redução da Lei
            15.270/2025 zera o imposto. O trabalhador recebe <strong>{formatBRL(ex1.net)}</strong>.{" "}
            <a href={ex1Link}>Abra esse exemplo na calculadora</a>.
          </p>
        </Prose>
      </Section>

      <Section
        id="vender-10-dias"
        title="Exemplo: vendendo 10 dias, com salário de R$ 6.000"
        intro="Agora um trabalhador com 1 dependente, que descansa 20 dias e vende os outros 10."
      >
        <ExampleTable caption="Cálculo das férias com abono pecuniário e salário de R$ 6.000" result={ex2} />
        <Prose className="mt-6">
          <p>
            O abono de {formatBRL(ex2.allowance)} e o 1/3 dele, {formatBRL(ex2.allowanceThird)}, chegam inteiros: não têm INSS nem
            imposto de renda. Os descontos incidem só sobre os 20 dias de descanso e o 1/3, que somam{" "}
            {formatBRL(ex2.vacation + ex2.third)}. Como esse valor fica entre R$ 5.000 e R$ 7.350, a redução de 2026 corta parte do
            imposto: de {formatBRL(ex2.ir.tableTax)} pela tabela para {formatBRL(ex2.ir.tax)}.
          </p>
          <p>
            Se essa pessoa tirasse os 30 dias, as férias com o 1/3 seriam de {formatBRL(ex2NoSale.gross)}, acima do limite da redução,
            e o imposto subiria para {formatBRL(ex2NoSale.ir.tax)}, com líquido de {formatBRL(ex2NoSale.net)}. Vendendo 10 dias, ela
            recebe {formatBRL(ex2.net)} no pagamento das férias e ainda ganha o salário normal pelos 10 dias em que trabalha.{" "}
            <a href={ex2Link}>Abra esse exemplo na calculadora</a>.
          </p>
        </Prose>
      </Section>

      <Section id="como-calcular">
        <Prose>
          <h2 className="!mt-0">Como calcular as férias passo a passo</h2>
          <ol>
            <li>
              <strong>Ache a remuneração do mês.</strong> É o salário bruto mais a média das parcelas habituais: horas extras,
              adicional noturno, insalubridade, periculosidade e comissões (art. 142 da CLT).
            </li>
            <li>
              <strong>Calcule o valor dos dias.</strong> Divida a remuneração por 30 e multiplique pelos dias de descanso. Para 30 dias,
              é o salário inteiro; para 20 dias, dois terços dele.
            </li>
            <li>
              <strong>Some o terço constitucional.</strong> A Constituição garante férias com pelo menos um terço a mais que o salário
              normal (art. 7º, XVII). Divida o valor das férias por 3.
            </li>
            <li>
              <strong>Se vender dias, some o abono.</strong> O abono pecuniário paga os dias vendidos, até 1/3 das férias, também com o
              adicional de 1/3 (art. 143 da CLT).
            </li>
            <li>
              <strong>Desconte o INSS</strong> sobre as férias e o 1/3, pela tabela progressiva.
            </li>
            <li>
              <strong>Desconte o imposto de renda</strong> sobre as férias e o 1/3, menos o INSS e os dependentes (ou o desconto
              simplificado, se for maior), aplicando a redução de 2026.
            </li>
          </ol>
          <p>
            O cálculo das médias segue regras próprias: horas extras entram pela quantidade média de horas do período aquisitivo,
            multiplicada pelo valor atual da hora, e comissões pela média dos 12 meses anteriores às férias. Se a parte variável do seu
            salário muda muito, peça ao RH a memória de cálculo.
          </p>
        </Prose>
      </Section>

      <Section
        id="descontos"
        title="O que tem desconto nas férias"
        intro="Nem todo dinheiro das férias sofre os mesmos descontos. O abono e as férias pagas na rescisão chegam sem INSS e sem imposto de renda."
      >
        <div className={tableWrap}>
          <table className="w-full min-w-[32rem] text-left text-[15px]">
            <caption className="sr-only">Incidência de INSS, imposto de renda e FGTS sobre as parcelas de férias</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Parcela</th>
                <th scope="col" className={th}>INSS</th>
                <th scope="col" className={th}>Imposto de renda</th>
                <th scope="col" className={th}>FGTS</th>
              </tr>
            </thead>
            <tbody>
              {CHARGES.map((c) => (
                <tr key={c.item} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-semibold">{c.item}</th>
                  <td className="px-4 py-3">{c.inss}</td>
                  <td className="px-4 py-3">{c.ir}</td>
                  <td className="px-4 py-3">{c.fgts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            O FGTS não é descontado do trabalhador: a empresa deposita 8% na conta do FGTS, além do valor das férias. O abono e as
            férias indenizadas ficam fora do INSS pela Lei 8.212/1991 (art. 28, § 9º), e a Receita Federal também os trata como
            isentos de imposto de renda.
          </p>
        </Prose>
      </Section>

      <Section id="tabelas">
        <Prose>
          <h2 className="!mt-0">Tabelas de INSS e imposto de renda de {TAX_YEAR}</h2>
          <p>
            A calculadora usa as tabelas em vigor em {TAX_YEAR}. A do INSS é reajustada todo mês de janeiro, junto com o salário
            mínimo; a do imposto de renda muda quando sai uma lei nova.
          </p>
          <h3>INSS do empregado</h3>
          <p>
            Cada alíquota vale só para a parte do valor que está dentro da faixa, e o desconto para no teto de{" "}
            {formatBRL(INSS_BRACKETS[INSS_BRACKETS.length - 1].upTo)} (Portaria Interministerial MPS/MF nº 13/2026).
          </p>
        </Prose>
        <div className={`${tableWrap} mt-4`}>
          <table className="w-full min-w-[22rem] text-left text-[15px]">
            <caption className="sr-only">Tabela de contribuição do INSS do empregado em {TAX_YEAR}</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Salário de contribuição</th>
                <th scope="col" className={th}>Alíquota</th>
              </tr>
            </thead>
            <tbody>
              {inssRows.map((r) => (
                <tr key={r.to} className="border-t border-line">
                  <td className={td}>
                    {r.from} {r.to}
                  </td>
                  <td className={td}>{r.rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-8">
          <h3 className="!mt-0">Imposto de renda retido na fonte</h3>
          <p>
            A base é o valor das férias com o 1/3, menos o INSS e {formatBRL(IRRF_DEPENDENT)} por dependente. Se o desconto
            simplificado de {formatBRL(IRRF_SIMPLIFIED)} for maior, ele é usado no lugar. As férias são tributadas separadamente do
            salário do mês.
          </p>
        </Prose>
        <div className={`${tableWrap} mt-4`}>
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Tabela progressiva mensal do imposto de renda em {TAX_YEAR}</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Base de cálculo</th>
                <th scope="col" className={th}>Alíquota</th>
                <th scope="col" className={th}>Parcela a deduzir</th>
              </tr>
            </thead>
            <tbody>
              {IRRF_BRACKETS.map((b, i) => (
                <tr key={i} className="border-t border-line">
                  <td className={td}>
                    {i === 0
                      ? `Até ${formatBRL(b.upTo)}`
                      : b.upTo === Infinity
                        ? `Acima de ${formatBRL(IRRF_BRACKETS[i - 1].upTo)}`
                        : `De ${formatBRL(IRRF_BRACKETS[i - 1].upTo + 1)} até ${formatBRL(b.upTo)}`}
                  </td>
                  <td className={td}>{b.rate === 0 ? "Isento" : pct(b.rate)}</td>
                  <td className={td}>{b.deduction ? formatBRL(b.deduction) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            <strong>A redução de 2026.</strong> Depois de aplicar a tabela, entra a redução da Lei 15.270/2025: quem tem rendimento
            tributável de até R$ 5.000 no mês fica com imposto zero, e entre R$ 5.000,01 e R$ 7.350 o desconto diminui aos poucos
            (R$ 978,62 menos 0,133145 vezes o rendimento). Acima de R$ 7.350 não há redução. Nas férias, o rendimento considerado é o
            valor das férias somado ao 1/3, por isso um salário de R$ 4.000 gera férias de R$ 5.333,33 e já não tem isenção total.
          </p>
        </Prose>
      </Section>

      <Section id="pagamento">
        <Prose>
          <h2 className="!mt-0">Quando o dinheiro das férias cai</h2>
          <p>
            A empresa deve pagar as férias e o 1/3 <strong>até 2 dias antes do início</strong> do descanso (art. 145 da CLT), e avisar
            as férias por escrito com pelo menos <strong>30 dias de antecedência</strong> (art. 135). Informe a data de início na
            calculadora para ver as duas datas.
          </p>
          <p>
            Se as férias forem dadas depois do fim do período concessivo, os 12 meses seguintes ao período aquisitivo, a empresa paga
            em dobro (art. 137). Já o simples atraso no pagamento não gera mais o dobro automaticamente: em 2022, o Supremo Tribunal
            Federal (ADPF 501) derrubou a súmula do TST que previa essa punição.
          </p>
          <h2>Por que o salário seguinte vem menor</h2>
          <p>
            Como as férias são pagas adiantadas, o holerite do mês em que você descansa traz só os dias trabalhados. Quem sai de férias
            no dia 10, por exemplo, recebe antes das férias o valor dos dias de descanso com o 1/3, e no fim do mês só os 9 dias de
            trabalho. O dinheiro não sumiu: ele chegou antes. Vale guardar parte do valor das férias para fechar o mês seguinte.
          </p>
          <h2>Férias proporcionais</h2>
          <p>
            Quem ainda não completou 12 meses tem direito a 2,5 dias de férias por mês trabalhado, contando como mês inteiro a fração de
            15 dias ou mais (art. 146 da CLT). Com 4 meses são 10 dias, com 8 meses, 20 dias. As férias proporcionais aparecem
            principalmente na rescisão, pagas com o 1/3 e sem INSS nem imposto de renda. Em geral, elas só não são pagas na demissão
            por justa causa.
          </p>
          <h2>As datas das férias</h2>
          <p>
            As férias são contadas em dias corridos, incluindo sábados, domingos e feriados, e não podem começar nos 2 dias antes de um
            feriado ou do descanso semanal. Para quem descansa no sábado e no domingo, isso exclui a quinta e a sexta-feira. Para os períodos aquisitivo e concessivo, a divisão em até 3 partes e os exemplos de datas,
            veja o guia <Link href="/blog/ferias-clt-como-contar-os-dias/">férias CLT: como contar os dias</Link>. Para contar outros
            prazos, use a <Link href={PAGES.somar.path}>calculadora de somar dias</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={FERIAS_FAQS} title="Perguntas sobre o cálculo de férias" />

      <RelatedPages
        pages={["tempoServico", "horas", "somar", "prazos"]}
        labels={{
          tempoServico: "Calculadora de tempo de serviço",
          horas: "Calculadora de horas trabalhadas",
          somar: "Somar dias a uma data",
          prazos: "Calculadora de prazos",
        }}
      />

      <NextStep
        title="Vai receber o 13º também?"
        text="Veja como calcular o décimo terceiro salário, as datas das parcelas e os descontos."
        href="/blog/decimo-terceiro-salario-como-calcular/"
        cta="Ver 13º salário"
      />
    </>
  );
}

import Link from "next/link";
import { PAGES } from "@/data/pages";
import { DIAS_TRABALHADOS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { fromCivil } from "@/lib/dates";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { TAX_YEAR, formatBRL } from "@/lib/vacation";
import { WEEKLY_HOURS, workedDays, type WorkedDaysInput, type WorkedDaysResult } from "@/lib/worked-days";
import { WorkedDaysCalculator } from "@/components/tool/WorkedDaysCalculator";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("diasTrabalhados");

const tableWrap = "max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft";
const th = "px-4 py-3 font-bold";
const td = "px-4 py-3 tabular-nums";

function calc(input: WorkedDaysInput): WorkedDaysResult {
  const out = workedDays(input);
  if (!out.ok) throw new Error(out.error);
  return out.result;
}

export default function CalculadoraDeDiasTrabalhadosPage() {
  const buildDay = getBuildDay();
  const page = PAGES.diasTrabalhados;
  const salary = 300000; // R$ 3.000,00 em todos os exemplos

  // Exemplos calculados no build com as mesmas funções da ferramenta.
  const full = calc({ salary, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31) });
  const admCom = calc({ salary, start: fromCivil(2027, 3, 10), end: fromCivil(2027, 3, 31) });
  const admReal = calc({ salary, start: fromCivil(2027, 3, 10), end: fromCivil(2027, 3, 31), method: "real" });
  const febCom = calc({ salary, start: fromCivil(2027, 2, 15), end: fromCivil(2027, 2, 28) });
  const febReal = calc({ salary, start: fromCivil(2027, 2, 15), end: fromCivil(2027, 2, 28), method: "real" });
  const exit = calc({ salary, start: fromCivil(2027, 8, 1), end: fromCivil(2027, 8, 12) });
  const absence = calc({ salary, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31), absences: 1, dsrWeeks: 1 });

  const link = (q: string) => `${page.path}?salario=3000&${q}#contador`;
  const divisors = WEEKLY_HOURS.map((h) => ({ h, divisor: h * 5, hour: formatBRL(salary / (h * 5)) }));

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de dias trabalhados")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de dias trabalhados", path: page.path }]}
        eyebrow="Salário proporcional e saldo de salário"
        title="Calculadora de Dias Trabalhados"
        intro="Descubra quanto você recebe pelos dias trabalhados no mês. Informe o salário e o período e veja o salário proporcional, o saldo de salário na saída, o valor do dia e da hora, o desconto de faltas com o DSR e o valor líquido estimado."
      />
      <ToolOverlap>
        <WorkedDaysCalculator buildDay={buildDay} />
      </ToolOverlap>

      <AdSlot id="dias-trabalhados-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de dias trabalhados</h2>
          <ol>
            <li>
              Informe o <strong>salário bruto mensal</strong>, o valor da carteira antes dos descontos.
            </li>
            <li>
              Escolha o <strong>primeiro e o último dia trabalhados</strong> no mês. Os atalhos preenchem o mês inteiro, a entrada no meio
              do mês ou a saída no meio do mês.
            </li>
            <li>
              Escolha a <strong>contagem</strong>: o mês de 30 dias, usado pela maioria das folhas de pagamento, ou os dias reais do mês.
            </li>
            <li>
              Se houver <strong>faltas injustificadas</strong>, informe quantas e em quantas semanas elas aconteceram, para descontar o
              DSR.
            </li>
            <li>
              Veja o salário proporcional, o valor do dia e da hora, o INSS, o imposto de renda e o <strong>valor líquido estimado</strong>.
            </li>
          </ol>
        </Prose>
      </Section>

      <Section id="como-calcular" title="Como calcular o salário por dias trabalhados">
        <Prose>
          <p>
            Para quem recebe por mês, a conta tem duas etapas. Primeiro, você acha o <strong>valor do dia</strong> dividindo o salário por
            30. Depois, multiplica pelos dias trabalhados:
          </p>
          <p className="rounded-2xl bg-accent-soft p-5 text-center font-display text-xl font-bold text-brand-dark">
            salário proporcional = salário ÷ 30 × dias trabalhados
          </p>
          <p>
            O divisor 30 vem do art. 64 da CLT, que calcula o salário do mensalista sobre um mês de 30 dias. Com salário de{" "}
            {formatBRL(salary)}, o dia vale <strong>{formatBRL(full.dailyValue)}</strong>. Quem trabalha 12 dias recebe{" "}
            <strong>{formatBRL(exit.gross)}</strong> brutos.
          </p>
          <p>
            Uma consequência importante: quem trabalha o <strong>mês inteiro recebe o salário cheio</strong>, seja fevereiro, com 28 dias,
            seja um mês de 31 dias. Na folha, todo mês completo vale 30 dias.
          </p>
        </Prose>
      </Section>

      <Section id="mes-de-30-dias" title="Mês de 30 dias ou dias reais do mês?">
        <Prose>
          <p>
            Nos meses incompletos, como o primeiro e o último mês de trabalho, as empresas podem contar os dias de dois jeitos, e o
            resultado muda um pouco:
          </p>
          <ul>
            <li>
              <strong>Mês de 30 dias (padrão da folha):</strong> o dia vale salário ÷ 30. Na entrada no meio do mês, a folha costuma pagar
              30 menos os dias que faltaram antes da admissão.
            </li>
            <li>
              <strong>Dias reais:</strong> o dia vale salário ÷ dias do mês (28, 29, 30 ou 31), multiplicado pelos dias corridos
              trabalhados.
            </li>
          </ul>
          <p>Veja a diferença com salário de {formatBRL(salary)}:</p>
        </Prose>
        <div className={`${tableWrap} mt-6`}>
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Comparação entre o mês de 30 dias e os dias reais do mês</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Situação</th>
                <th scope="col" className={th}>Mês de 30 dias</th>
                <th scope="col" className={th}>Dias reais</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-semibold">Mês inteiro (março, 31 dias)</th>
                <td className={td}>30 dias · {formatBRL(full.gross)}</td>
                <td className={td}>31 dias · {formatBRL(full.gross)}</td>
              </tr>
              <tr className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-semibold">Entrada em 10/03/2027</th>
                <td className={td}>
                  {admCom.payDays} dias · {formatBRL(admCom.gross)}
                </td>
                <td className={td}>
                  {admReal.payDays} dias · {formatBRL(admReal.gross)}
                </td>
              </tr>
              <tr className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-semibold">Entrada em 15/02/2027</th>
                <td className={td}>
                  {febCom.payDays} dias · {formatBRL(febCom.gross)}
                </td>
                <td className={td}>
                  {febReal.payDays} dias · {formatBRL(febReal.gross)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            Repare em fevereiro: no mês de 30 dias, quem entra no dia 15 recebe por {febCom.payDays} dias, mais do que os{" "}
            {febReal.payDays} dias corridos. Em março, acontece o contrário. Quer refazer as contas? Abra o{" "}
            <Link href={link("inicio=2027-03-10&fim=2027-03-31")}>exemplo da entrada em 10 de março</Link> na calculadora e troque a
            contagem. Para saber qual método a sua empresa usa, confira o holerite.
          </p>
        </Prose>
      </Section>

      <AdSlot id="dias-trabalhados-meio" />

      <Section id="saldo-de-salario" title="Saldo de salário na rescisão">
        <Prose>
          <p>
            <strong>Saldo de salário</strong> é o valor dos dias trabalhados no mês em que o contrato termina. Ele entra na rescisão em
            qualquer tipo de saída: pedido de demissão, demissão sem justa causa, acordo e até justa causa. O último dia trabalhado entra
            na conta.
          </p>
          <p>
            Exemplo: saída com último dia de trabalho em <strong>12/08/2027</strong> e salário de {formatBRL(salary)}. São{" "}
            {exit.payDays} dias × {formatBRL(exit.dailyValue)} = <strong>{formatBRL(exit.gross)}</strong> de saldo de salário, antes do
            INSS. Veja o <Link href={link("inicio=2027-08-01&fim=2027-08-12")}>exemplo na calculadora</Link>.
          </p>
          <p>
            Pela CLT, as verbas rescisórias devem ser pagas em até <strong>10 dias</strong> depois do fim do contrato (art. 477, § 6º).
            Além do saldo de salário, a rescisão pode trazer o{" "}
            <Link href="/blog/decimo-terceiro-salario-como-calcular/">13º proporcional</Link>, as{" "}
            <Link href={PAGES.ferias.path}>férias com 1/3</Link> e o <Link href="/blog/aviso-previo-como-contar/">aviso prévio</Link>. Se
            a demissão foi sem justa causa, veja também os prazos do{" "}
            <Link href="/blog/seguro-desemprego-prazo-e-parcelas/">seguro-desemprego</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="faltas-e-dsr" title="Faltas injustificadas e o DSR">
        <Prose>
          <p>
            Uma falta sem justificativa desconta o <strong>valor do dia</strong>. E não para por aí: pela Lei 605/1949 (art. 6º), quem
            falta sem justificativa durante a semana perde também a remuneração do <strong>descanso semanal remunerado (DSR)</strong>
            daquela semana.
          </p>
          <p>
            Com salário de {formatBRL(salary)}, uma única falta pode custar {formatBRL(absence.absenceDiscount)} do dia mais{" "}
            {formatBRL(absence.dsrDiscount)} do DSR: o salário do mês cai para <strong>{formatBRL(absence.gross)}</strong>. Duas faltas na
            mesma semana tiram só um DSR; faltas em semanas diferentes tiram um DSR por semana.
          </p>
          <p>
            <strong>Faltas justificadas não são descontadas.</strong> O art. 473 da CLT garante, entre outras, até 2 dias consecutivos
            pelo falecimento de cônjuge, pais, filhos, irmãos ou dependente, até 3 dias pelo casamento, 1 dia a cada 12 meses para doar
            sangue e o tempo necessário para comparecer à Justiça. A falta por doença comprovada com atestado médico também não pode ser
            descontada. Acordos e convenções coletivas podem garantir outras.
          </p>
        </Prose>
      </Section>

      <Section id="valor-da-hora" title="Valor do dia e da hora de trabalho">
        <Prose>
          <p>
            O valor da hora do mensalista é o salário dividido pelo <strong>divisor</strong> da jornada. O divisor é a jornada semanal ×
            5, que equivale a 30 dias de jornada diária (art. 64 da CLT). Desde 16/12/2026, o limite geral é de 42 horas por semana, com
            divisor <strong>210</strong> (Decreto 13.173/2026, art. 5º). Com salário de {formatBRL(salary)}:
          </p>
        </Prose>
        <div className={`${tableWrap} mt-6`}>
          <table className="w-full min-w-[22rem] text-left text-[15px]">
            <caption className="sr-only">Divisor e valor da hora por jornada semanal</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Jornada semanal</th>
                <th scope="col" className={th}>Divisor</th>
                <th scope="col" className={`${th} text-right`}>Valor da hora</th>
              </tr>
            </thead>
            <tbody>
              {divisors.map((d) => (
                <tr key={d.h} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">{d.h} horas{d.h === 44 && " (até 15/12/2026)"}</th>
                  <td className={td}>{d.divisor}</td>
                  <td className={`${td} text-right`}>{d.hour}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            O valor da hora é a base das <Link href="/blog/hora-extra-como-calcular/">horas extras</Link>, que valem pelo menos 50% a
            mais. Para somar as horas trabalhadas no dia ou na semana, use a{" "}
            <Link href={PAGES.horas.path}>calculadora de horas</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="dias-uteis" title="Dias trabalhados, dias corridos e dias úteis">
        <Prose>
          <p>
            No salário do mensalista, os dias trabalhados são contados em <strong>dias corridos</strong>: sábados, domingos e feriados
            entram, porque o descanso semanal já está pago dentro do salário. Por isso, quem trabalha de 1º a 12 de agosto recebe por 12
            dias, mesmo que alguns sejam fim de semana.
          </p>
          <p>
            Já para saber <strong>quantos dias de trabalho</strong> há num período, o que importa são os dias úteis. Março de 2027, por
            exemplo, tem {full.businessDays} dias úteis de segunda a sexta, já descontada a Sexta-feira Santa. Para contar os dias úteis
            entre quaisquer datas, com feriados nacionais e estaduais, use o{" "}
            <Link href={PAGES.uteis.path}>contador de dias úteis</Link>. Para contar anos, meses e dias de carreira, use a{" "}
            <Link href={PAGES.tempoServico.path}>calculadora de tempo de serviço</Link>.
          </p>
          <p>
            <strong>13º salário:</strong> um mês só conta para o 13º se você trabalhou pelo menos 15 dias nele (Lei 4.090/1962). Veja{" "}
            <Link href="/blog/decimo-terceiro-salario-como-calcular/">como calcular o 13º salário</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="descontos" title="INSS e imposto de renda sobre os dias trabalhados">
        <Prose>
          <p>
            O salário proporcional tem os mesmos descontos de um salário cheio. A calculadora usa a{" "}
            <strong>tabela progressiva do INSS de {TAX_YEAR}</strong> e a tabela mensal do imposto de renda, com a redução da Lei
            15.270/2025, que zera o imposto para quem recebe até R$ 5.000,00 no mês. No exemplo do mês inteiro com {formatBRL(salary)}, o
            INSS é de {formatBRL(full.inss)} e o imposto de renda é zero: o líquido estimado é <strong>{formatBRL(full.net)}</strong>.
          </p>
          <p>
            O resultado é uma estimativa. A folha real pode ter outros descontos, como vale-transporte (até 6% do salário), plano de saúde
            ou pensão, e outros ganhos, como horas extras, adicional noturno e comissões.
          </p>
        </Prose>
      </Section>

      <Faq items={DIAS_TRABALHADOS_FAQS} />

      <RelatedPages pages={["ferias", "horas", "uteis", "tempoServico"]} />

      <NextStep
        title="Vai sair de férias?"
        text="Calcule o valor das férias com 1/3, o abono e os descontos na calculadora de férias."
        href={PAGES.ferias.path}
        cta="Calcular férias"
      />
    </>
  );
}

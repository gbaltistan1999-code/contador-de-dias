import Image from "next/image";
import Link from "next/link";
import { PAGES } from "@/data/pages";
import { HORAS_FAQS } from "@/data/faqs";
import { formatDecimalHours, formatHM, formatHMS, formatHMSLong, sumDurations, workedTime } from "@/lib/hours";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { HoursCalculator } from "@/components/tool/HoursCalculator";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("horas");

const DECIMAL_MINUTES = [6, 10, 12, 15, 20, 30, 40, 45, 50];

const CLT_RULES: { rule: string; what: string; basis: string }[] = [
  { rule: "Jornada normal", what: "Até 8 horas por dia e 42 horas por semana até 15/12/2027; 40 horas por semana a partir de 16/12/2027", basis: "Constituição, art. 7º, XIII; Emenda Constitucional 141/2026, art. 6º" },
  { rule: "Hora extra", what: "Até 2 por dia, com adicional de no mínimo 50%", basis: "Constituição, art. 7º, XVI; CLT, art. 59" },
  { rule: "Intervalo para refeição", what: "1 a 2 horas na jornada acima de 6 horas; 15 minutos de 4 a 6 horas", basis: "CLT, art. 71" },
  { rule: "Descanso entre jornadas", what: "No mínimo 11 horas seguidas entre o fim de um dia e o início do outro", basis: "CLT, art. 66" },
  { rule: "Trabalho noturno (urbano)", what: "Das 22h às 5h, com adicional de no mínimo 20% e hora de 52 minutos e 30 segundos", basis: "CLT, art. 73" },
  { rule: "Banco de horas", what: "Compensação em até 6 meses por acordo individual escrito, ou até 1 ano por acordo coletivo", basis: "CLT, art. 59, §§ 2º e 5º" },
];

export default function CalculadoraDeHorasPage() {
  const page = PAGES.horas;

  // Exemplos calculados com as mesmas funções da ferramenta.
  const day = workedTime(8 * 60, 17 * 60 + 24, 12 * 60, 13 * 60);
  const dayWorked = day.ok ? day.value.worked : 0;
  const week = sumDurations(Array.from({ length: 5 }, () => ({ minutes: dayWorked, sign: 1 as const })));
  // Exemplos da calculadora de tempo, em segundos.
  const sec = (h: number, m: number, s = 0) => h * 3600 + m * 60 + s;
  const playlist = [sec(0, 3, 25), sec(0, 4, 10), sec(0, 2, 58), sec(0, 5, 47)];
  const runs = [sec(0, 42, 15), sec(0, 38, 50), sec(1, 5, 30)];
  const project = sec(3, 20) + sec(2, 45) + sec(4, 10) - sec(1, 30);
  const between = workedTime(9 * 60 + 40, 15 * 60 + 5);
  const overnight = workedTime(22 * 60 + 50, 6 * 60 + 15);
  const sumExample = sumDurations([
    { minutes: 7 * 60 + 45, sign: 1 },
    { minutes: 8 * 60 + 30, sign: 1 },
  ]);

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de horas")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de horas", path: page.path }]}
        eyebrow="Horas trabalhadas, soma e decimal"
        title="Calculadora de Horas"
        intro="Calculadora de horas e minutos: calcule as horas trabalhadas no dia descontando o intervalo, some ou subtraia horas, minutos e segundos e converta horas em decimal para a folha de pagamento."
      />
      <ToolOverlap>
        <HoursCalculator />
      </ToolOverlap>

      <AdSlot id="horas-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de horas</h2>
          <p>A ferramenta tem três modos. Escolha o que você precisa na barra acima da calculadora:</p>
          <ul>
            <li>
              <strong>Horas trabalhadas:</strong> informe a entrada, a saída e, se houver, o início e o fim do intervalo. A
              calculadora mostra o tempo trabalhado em horas e em decimal e compara com a jornada do dia para indicar hora extra ou
              horas a menos. Também funciona para turnos que passam da meia-noite.
            </li>
            <li>
              <strong>Somar e subtrair:</strong> em cada linha, preencha as caixas de horas (h), minutos (m) e segundos (s). Caixas vazias valem zero. Toque no sinal de + para trocar
              por −. É útil para fechar o total da semana, do mês ou do banco de horas.
            </li>
            <li>
              <strong>Horas em decimal:</strong> converte horas e minutos em horas decimais (7:45 = 7,75) e o contrário.
            </li>
          </ul>
          <p>O cálculo é feito no seu navegador. Nenhum horário é enviado ou armazenado.</p>

          <h2>Exemplo: um dia e uma semana de trabalho</h2>
          <figure>
            <Image
              src="/blog/calculadora-de-horas-banner.webp"
              alt="Ilustração de um relógio dourado com o mostrador dividido em três partes: verde com um notebook para o trabalho da manhã, creme com uma xícara de café para o intervalo e amarela com uma pasta para o trabalho da tarde; ao redor, um sol, uma lua, um relógio de ponto com cartão, botões de mais e de menos e uma ampulheta, sobre uma mesa com planta e caderno, em fundo verde-escuro"
              width={1200}
              height={628}
              loading="lazy"
            />
            <figcaption>Um dia de trabalho em três partes: manhã, intervalo e tarde. As horas trabalhadas são o total menos o intervalo.</figcaption>
          </figure>
          <p>
            Quem entra às <strong>8:00</strong>, almoça das <strong>12:00 às 13:00</strong> e sai às <strong>17:24</strong> fica 9:24
            na empresa e trabalha <strong>{formatHM(dayWorked)}</strong>, ou {formatDecimalHours(dayWorked)} horas em decimal. Em cinco
            dias, de segunda a sexta, são <strong>{formatHM(week)}</strong>: exatamente o limite semanal em vigor até
            15/12/2027. Veja no guia de <Link href="/blog/hora-extra-como-calcular/">hora extra</Link> quando os 24 minutos acima de 8
            horas contam como extra.{" "}
            <a href={`${page.path}?modo=trabalhadas&entrada=08:00&ini=12:00&fim=13:00&saida=17:24&jornada=8:24#contador`}>
              Abrir esse exemplo na calculadora
            </a>
            .
          </p>
        </Prose>
      </Section>

      <Section id="somar-horas">
        <Prose>
          <h2 className="!mt-0">Como somar horas sem calculadora</h2>
          <p>
            A diferença em relação a uma soma comum é que a hora tem 60 minutos, e não 100. Por isso, a conta é feita em duas partes:
          </p>
          <ol>
            <li>
              <strong>Some as horas e os minutos separadamente.</strong> 7:45 + 8:30 dá 15 horas e 75 minutos.
            </li>
            <li>
              <strong>Converta o excesso de minutos.</strong> 75 minutos são 1 hora e 15 minutos. Resultado:{" "}
              <strong>{formatHM(sumExample)}</strong>.
            </li>
          </ol>
          <p>
            Para subtrair, faça o caminho inverso: se os minutos de cima forem menores, “empreste” 1 hora, que vale 60 minutos. Exemplo:
            10:15 − 7:40. Como 15 é menor que 40, a conta vira 9:75 − 7:40 = <strong>2:35</strong>.
          </p>
          <p>
            Uma calculadora comum não serve para isso: ela trata 7,45 + 8,30 como números decimais e dá 15,75, que não é o total
            correto.
          </p>
        </Prose>
      </Section>

      <Section id="calculadora-de-tempo">
        <Prose>
          <h2 className="!mt-0">Calculadora de horas e minutos: some e subtraia durações</h2>
          <p>
            A mesma ferramenta funciona como <strong>calculadora de tempo</strong> para qualquer duração, não só para o ponto do
            trabalho. Ela soma e subtrai horas, minutos e segundos e já faz a conversão de 60 em 60, que é onde a conta de cabeça
            costuma errar. Alguns usos do dia a dia, cada um com o exemplo pronto na calculadora:
          </p>
          <ul>
            <li>
              <strong>Duração de músicas, vídeos ou aulas.</strong> Quatro faixas de 3:25, 4:10, 2:58 e 5:47 somam{" "}
              <strong>{formatHMSLong(playlist.reduce((a, b) => a + b, 0))}</strong>.{" "}
              <a href={`${page.path}?modo=somar&t=0:3:25,0:4:10,0:2:58,0:5:47#contador`}>Abrir na calculadora</a>.
            </li>
            <li>
              <strong>Tempo de treino.</strong> Corridas de 42:15, 38:50 e 1:05:30 na semana dão{" "}
              <strong>{formatHMS(runs.reduce((a, b) => a + b, 0))}</strong> de treino.{" "}
              <a href={`${page.path}?modo=somar&t=0:42:15,0:38:50,1:5:30#contador`}>Abrir na calculadora</a>.
            </li>
            <li>
              <strong>Horas de um projeto ou de estudo.</strong> Sessões de 3h20, 2h45 e 4h10, descontando 1h30 de pausas, somam{" "}
              <strong>{formatHM(project / 60)}</strong>.{" "}
              <a href={`${page.path}?modo=somar&t=3:20,2:45,4:10,-1:30#contador`}>Abrir na calculadora</a>.
            </li>
            <li>
              <strong>Tempo entre dois horários.</strong> De 9:40 às 15:05 passam{" "}
              <strong>{between.ok ? formatHM(between.value.worked) : "—"}</strong>; de 22:50 às 6:15 do dia seguinte, como num voo
              ou num plantão, são <strong>{overnight.ok ? formatHM(overnight.value.worked) : "—"}</strong>. Use o modo Horas
              trabalhadas, sem preencher o intervalo.{" "}
              <a href={`${page.path}?modo=trabalhadas&entrada=22:50&saida=06:15#contador`}>Abrir na calculadora</a>.
            </li>
          </ul>
          <p>
            Para contar tempo em dias, meses ou anos, como a idade ou o
            intervalo entre duas datas, use o <Link href={PAGES.home.path}>contador de dias</Link> ou a{" "}
            <Link href={PAGES.idade.path}>calculadora de idade</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="decimal" title="Horas em decimal: tabela de conversão dos minutos">
        <Prose className="mb-5">
          <p>
            Sistemas de folha de pagamento e planilhas costumam usar <strong>horas decimais</strong> (também chamadas de horas
            centesimais), em que 1 hora é dividida em 100 partes, e não em 60 minutos. Para converter, divida os minutos por 60:
          </p>
        </Prose>
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[22rem] text-left text-[15px]">
            <caption className="sr-only">Conversão de minutos para horas decimais</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Minutos</th>
                <th scope="col" className="px-4 py-3 font-bold">Em decimal</th>
                <th scope="col" className="px-4 py-3 font-bold">Exemplo</th>
              </tr>
            </thead>
            <tbody>
              {DECIMAL_MINUTES.map((m) => (
                <tr key={m} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold tabular-nums">
                    {m} min
                  </th>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatDecimalHours(m)}</td>
                  <td className="px-4 py-3 text-ink-soft tabular-nums">
                    {formatHM(8 * 60 + m)} = {formatDecimalHours(8 * 60 + m)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-5">
          <p>
            <strong>O erro mais comum:</strong> escrever 7h30 como “7,30”. Em decimal, 7h30 é <strong>7,50</strong>; o número 7,30
            corresponde a 7 horas e 18 minutos. Numa conta de pagamento com hora de R$ 10, a diferença é de R$ 2 por dia, e ela se
            acumula ao longo do mês.
          </p>
        </Prose>
      </Section>

      <Section id="clt" title="Jornada de trabalho: as principais regras da CLT">
        <Prose className="mb-5">
          <p>
            Ao calcular horas trabalhadas, vale conhecer os limites da lei. A calculadora avisa quando o intervalo parece menor que o
            mínimo ou quando as horas extras passam de 2 no dia.
          </p>
        </Prose>
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Regras de jornada de trabalho na CLT</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Regra</th>
                <th scope="col" className="px-4 py-3 font-bold">O que diz</th>
                <th scope="col" className="px-4 py-3 font-bold">Base legal</th>
              </tr>
            </thead>
            <tbody>
              {CLT_RULES.map((row) => (
                <tr key={row.rule} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {row.rule}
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
            Resumo informativo das regras gerais. Acordos e convenções coletivas, categorias com jornada especial e o trabalho rural
            têm regras próprias.
          </p>
        </Prose>
      </Section>

      <Section id="valor-hora-extra">
        <Prose>
          <h2 className="!mt-0">Quanto vale uma hora extra?</h2>
          <p>
            Primeiro, descubra o valor da hora normal. Para quem trabalha 42 horas por semana, o limite geral desde 16/12/2026,
            divida o salário mensal por <strong>210</strong>, que é o número de horas mensais dessa jornada contando o
            descanso semanal remunerado. Depois, aplique o adicional:
          </p>
          <ul>
            <li>
              Salário de <strong>R$ 2.100</strong> ÷ 210 = <strong>R$ 10</strong> por hora normal;
            </li>
            <li>
              Hora extra com 50%: R$ 10 × 1,5 = <strong>R$ 15</strong>;
            </li>
            <li>
              1:30 de hora extra = 1,50 hora × R$ 15 = <strong>R$ 22,50</strong>.
            </li>
          </ul>
          <p>
            Repare no último passo: para multiplicar por um valor em reais, as horas precisam estar em <strong>decimal</strong>. Por
            isso a calculadora mostra os dois formatos.
          </p>
          <p>
            Para o cálculo completo, com adicional de 100% em dias de repouso e feriados, divisores de outras jornadas, reflexo no DSR e
            hora extra noturna, veja o guia <Link href="/blog/hora-extra-como-calcular/">hora extra: como calcular o valor</Link>.
          </p>

          <h2>Somar horas no Excel e no Google Sheets</h2>
          <p>
            Nas planilhas, um horário é guardado como uma fração do dia. Para somar horas, use <code>=SOMA(A2:A10)</code> e formate a
            célula do total como <code>[h]:mm</code>. Os colchetes fazem a planilha mostrar totais acima de 24 horas (como 44:00) em
            vez de “voltar” para 20:00. Para converter um total em horas decimais, multiplique por 24: <code>=A11*24</code>, com a célula
            formatada como número.
          </p>

          <h2>Outras ferramentas</h2>
          <p>
            Para contar dias em vez de horas, use o <Link href={PAGES.home.path}>contador de dias</Link> ou o{" "}
            <Link href={PAGES.uteis.path}>contador de dias úteis</Link>. Para saber o prazo de um aviso prévio, veja o artigo{" "}
            <Link href="/blog/aviso-previo-como-contar/">aviso prévio proporcional</Link>, e para as férias,{" "}
            <Link href="/blog/ferias-clt-como-contar-os-dias/">como contar os dias de férias</Link>. Para converter minutos em horas ou
            contar os minutos entre dois horários, use a <Link href={PAGES.minutos.path}>calculadora de minutos</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={HORAS_FAQS} title="Perguntas sobre o cálculo de horas" />

      <RelatedPages
        pages={["uteis", "home", "somar", "idade", "minutos", "diasTrabalhados"]}
        labels={{ uteis: "Contar dias úteis", home: "Contar dias entre datas", somar: "Data daqui a X dias", idade: "Calculadora de idade" }}
      />

      <NextStep
        title="Precisa contar dias úteis?"
        text="Conte dias úteis entre duas datas, descontando fins de semana e feriados nacionais."
        href={PAGES.uteis.path}
        cta="Contar dias úteis"
      />
    </>
  );
}

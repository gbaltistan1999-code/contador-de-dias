import Link from "next/link";
import { PAGES } from "@/data/pages";
import { MINUTOS_FAQS } from "@/data/faqs";
import { formatDecimalHours, formatHM, formatHMLong } from "@/lib/hours";
import { addMinutesToClock, minutesBetween } from "@/lib/minutes";
import { formatInt } from "@/lib/format";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { MinutesCalculator } from "@/components/tool/MinutesCalculator";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("minutos");

const tableWrap = "max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft";
const th = "px-4 py-3 font-bold";
const td = "px-4 py-3 tabular-nums";

/** Valores mais procurados na conversão de minutos em horas. */
const TABLE_MINUTES = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 75, 80, 90, 100, 105, 110, 120, 135, 150, 165, 180, 200, 210, 240, 270, 300,
  360, 420, 480, 500, 504, 600, 720, 900, 1000, 1200, 1440,
];

/** Quantos minutos têm as durações do dia a dia. */
const MINUTES_IN: { what: string; minutes: number; how: string }[] = [
  { what: "1 hora", minutes: 60, how: "60" },
  { what: "Jornada de 8 horas", minutes: 480, how: "8 × 60" },
  { what: "Jornada de 8h24 (42 horas em 5 dias)", minutes: 504, how: "8 × 60 + 24" },
  { what: "1 dia", minutes: 1440, how: "24 × 60" },
  { what: "Semana de 42 horas (limite até 15/12/2027)", minutes: 2520, how: "42 × 60" },
  { what: "1 semana", minutes: 10080, how: "7 × 1.440" },
  { what: "Mês de 30 dias", minutes: 43200, how: "30 × 1.440" },
  { what: "Ano de 365 dias", minutes: 525600, how: "365 × 1.440" },
  { what: "Ano bissexto (366 dias)", minutes: 527040, how: "366 × 1.440" },
];

/** Regras da CLT medidas em minutos. */
const CLT_MINUTES: { rule: string; what: string; basis: string }[] = [
  {
    rule: "Tolerância no ponto",
    what: "Até 5 minutos por marcação, no máximo 10 por dia, não são descontados nem viram hora extra",
    basis: "CLT, art. 58, § 1º",
  },
  { rule: "Intervalo de 15 minutos", what: "Para jornadas de mais de 4 e até 6 horas", basis: "CLT, art. 71, § 1º" },
  { rule: "Intervalo de 1 hora (60 minutos)", what: "Mínimo para jornadas acima de 6 horas, até o máximo de 2 horas", basis: "CLT, art. 71" },
  { rule: "Hora noturna de 52 minutos e 30 segundos", what: "No trabalho urbano das 22h às 5h, cada 52min30s contam como 1 hora", basis: "CLT, art. 73, § 1º" },
  { rule: "Pausa de 10 minutos a cada 90", what: "Em serviços permanentes de digitação (mecanografia), sem desconto no salário", basis: "CLT, art. 72" },
  { rule: "Amamentação: 2 descansos de 30 minutos", what: "Por dia, até o bebê completar 6 meses", basis: "CLT, art. 396" },
];

export default function CalculadoraDeMinutosPage() {
  const page = PAGES.minutos;

  // Exemplos calculados com as mesmas funções da ferramenta.
  const between = minutesBetween(9 * 60 + 40, 15 * 60 + 5);
  const overnight = minutesBetween(22 * 60 + 50, 6 * 60 + 15);
  const added = addMinutesToClock(14 * 60 + 35, 95);
  const pastMidnight = addMinutesToClock(23 * 60, 90);

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de minutos")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de minutos", path: page.path }]}
        eyebrow="Minutos em horas e muito mais"
        title="Calculadora de Minutos"
        intro="Converta minutos em horas e horas em minutos, descubra quantos minutos há entre dois horários e some ou subtraia minutos de um horário. O resultado sai em horas e minutos, por extenso, em horas decimais e em segundos."
      />
      <ToolOverlap>
        <MinutesCalculator />
      </ToolOverlap>

      <AdSlot id="minutos-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de minutos</h2>
          <p>Escolha o modo na barra acima da calculadora:</p>
          <ul>
            <li>
              <strong>Minutos ⇄ horas:</strong> digite os minutos para ver quantas horas são, ou troque para “Horas em minutos” e
              digite as horas como 2:30, 2h30 ou 2,5.
            </li>
            <li>
              <strong>Minutos entre horários:</strong> informe o horário inicial e o final. Se o final for menor, a conta atravessa a
              meia-noite, como num plantão das 22:00 às 06:00.
            </li>
            <li>
              <strong>Somar a um horário:</strong> informe um horário e os minutos para somar ou subtrair. A calculadora avisa quando o
              resultado cai no dia seguinte ou no anterior.
            </li>
          </ul>
          <p>
            Os resultados ficam só no seu navegador. Os botões de WhatsApp, link e PDF guardam a conta. Para calcular as horas
            trabalhadas com intervalo ou somar várias durações, use a <Link href={PAGES.horas.path}>calculadora de horas</Link>.
            Se for calcular horas extras, veja <Link href="/blog/hora-extra-como-calcular/">como transformar os minutos em valor</Link>.
          </p>
        </Prose>
      </Section>

      <Section id="minutos-em-horas">
        <Prose>
          <h2 className="!mt-0">Como converter minutos em horas</h2>
          <p>
            Uma hora tem 60 minutos. Para converter, <strong>divida os minutos por 60</strong>: a parte inteira são as horas, e o resto
            da divisão são os minutos que sobram.
          </p>
          <ul>
            <li>
              <strong>135 minutos:</strong> 135 ÷ 60 = 2, com resto 15 → <strong>{formatHM(135)}</strong>, ou {formatHMLong(135)}.
            </li>
            <li>
              <strong>250 minutos:</strong> 250 ÷ 60 = 4, com resto 10 → <strong>{formatHM(250)}</strong>.
            </li>
            <li>
              <strong>1.000 minutos:</strong> 1.000 ÷ 60 = 16, com resto 40 → <strong>{formatHM(1000)}</strong>.
            </li>
          </ul>
          <p>
            Para fazer o contrário, <strong>multiplique as horas por 60 e some os minutos</strong>: 3h20 são 3 × 60 + 20 ={" "}
            {formatInt(200)} minutos.
          </p>
          <h3>Cuidado com as horas decimais</h3>
          <p>
            Na divisão, a calculadora do celular mostra 135 ÷ 60 = 2,25. Esse número está certo, mas está em{" "}
            <strong>horas decimais</strong>: 2,25 horas são 2 horas e um quarto de hora, ou seja, 2h15, e não 2h25. A parte depois da
            vírgula é uma fração da hora. Para voltar aos minutos, multiplique só essa parte por 60: 0,25 × 60 = 15 minutos. O mesmo
            vale para 1,5 hora, que é 1h30, e para 0,75 hora, que é 45 minutos.
          </p>
        </Prose>
      </Section>

      <Section
        id="tabela"
        title="Tabela de minutos em horas"
        intro="Os valores mais procurados, em horas e minutos, por extenso e em horas decimais."
      >
        <div className={tableWrap}>
          <table className="w-full min-w-[30rem] text-left text-[15px]">
            <caption className="sr-only">Conversão de minutos em horas e minutos e em horas decimais</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Minutos</th>
                <th scope="col" className={th}>Horas</th>
                <th scope="col" className={th}>Por extenso</th>
                <th scope="col" className={th}>Decimal</th>
              </tr>
            </thead>
            <tbody>
              {TABLE_MINUTES.map((m) => (
                <tr key={m} className="border-t border-line">
                  <th scope="row" className="px-4 py-2.5 font-semibold tabular-nums">{formatInt(m)}</th>
                  <td className="px-4 py-2.5 tabular-nums">{formatHM(m)}</td>
                  <td className="px-4 py-2.5">{formatHMLong(m)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatDecimalHours(m)} h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="quantos-minutos"
        title="Quantos minutos tem uma hora, um dia e um ano"
        intro="Para saber quantos minutos tem qualquer período, multiplique: horas × 60, dias × 1.440."
      >
        <div className={tableWrap}>
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Quantidade de minutos em períodos comuns</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Período</th>
                <th scope="col" className={th}>Conta</th>
                <th scope="col" className={th}>Minutos</th>
              </tr>
            </thead>
            <tbody>
              {MINUTES_IN.map((r) => (
                <tr key={r.what} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">{r.what}</th>
                  <td className={td}>{r.how}</td>
                  <td className={`${td} font-semibold`}>{formatInt(r.minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="entre-horarios">
        <Prose>
          <h2 className="!mt-0">Como calcular os minutos entre dois horários</h2>
          <p>
            Transforme cada horário em minutos desde a meia-noite (horas × 60 + minutos) e subtraia o inicial do final. De{" "}
            <strong>09:40 a 15:05</strong>: 15 × 60 + 5 = 905 e 9 × 60 + 40 = 580. A diferença é{" "}
            <strong>{formatInt(between.minutes)} minutos</strong>, ou {formatHM(between.minutes)}.
          </p>
          <p>
            Quando o horário final é menor que o inicial, a conta passa da meia-noite e é preciso somar 1.440 minutos (um dia) ao
            final. Num plantão das <strong>22:50 às 06:15</strong>: 6 × 60 + 15 + 1.440 = 1.815, menos 22 × 60 + 50 = 1.370, dá{" "}
            <strong>{formatInt(overnight.minutes)} minutos</strong>, ou {formatHMLong(overnight.minutes)}.
          </p>
          <h2>Como somar minutos a um horário</h2>
          <p>
            Converta os minutos em horas e minutos e some. <strong>14:35 + 95 minutos</strong>: 95 minutos são 1h35; 14:35 + 1h35 ={" "}
            <strong>{formatHM(added.time)}</strong>. Se os minutos da soma passarem de 59, transforme cada 60 em mais uma hora.
          </p>
          <p>
            Se o resultado passar de 23:59, ele cai no dia seguinte: 23:00 + 90 minutos = {formatHM(pastMidnight.time)} do outro dia.
            Para subtrair, faça o caminho inverso: 08:10 − 25 minutos = 07:45. É a conta de quem quer saber, por exemplo, a que horas
            tomar o próximo remédio, quando o forno vai desligar ou a que horas sair para chegar a tempo.
          </p>
        </Prose>
      </Section>

      <Section
        id="clt"
        title="Minutos que contam no trabalho"
        intro="Várias regras da CLT são medidas em minutos. Elas ajudam a conferir o ponto e os intervalos."
      >
        <div className={tableWrap}>
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Regras da CLT medidas em minutos</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className={th}>Regra</th>
                <th scope="col" className={th}>O que diz</th>
                <th scope="col" className={th}>Base legal</th>
              </tr>
            </thead>
            <tbody>
              {CLT_MINUTES.map((r) => (
                <tr key={r.rule} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-semibold">{r.rule}</th>
                  <td className="px-4 py-3 text-ink-soft">{r.what}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{r.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            A tolerância do ponto funciona como um limite: se as variações do dia passarem de 10 minutos, todo o tempo é contado, e não
            só o que excedeu. Na hora noturna, 7 horas de relógio, das 22h às 5h, valem 8 horas de trabalho, porque 420 minutos
            divididos por 52,5 dão 8.
          </p>
        </Prose>
      </Section>

      <Section id="excel">
        <Prose>
          <h2 className="!mt-0">Minutos em horas no Excel e no Google Planilhas</h2>
          <p>
            As planilhas guardam horários como fração do dia, e um dia tem 1.440 minutos. Por isso, com os minutos na célula A1:
          </p>
          <ul>
            <li>
              <code>=A1/1440</code> transforma os minutos em horas; formate a célula como <code>[h]:mm</code> para ver 135 como 2:15
              (os colchetes deixam passar de 24 horas);
            </li>
            <li>
              <code>=A1/60</code> dá as horas em decimal (135 → 2,25);
            </li>
            <li>
              <code>=A1*1440</code>, com um horário ou uma duração em A1, faz o contrário e dá o total em minutos.
            </li>
          </ul>
          <p>
            Para os minutos entre dois horários em A1 e B1, use <code>=(B1-A1)*1440</code>, ou <code>=MOD(B1-A1;1)*1440</code> se o
            período passar da meia-noite.
          </p>
        </Prose>
      </Section>

      <Faq items={MINUTOS_FAQS} title="Perguntas sobre minutos e horas" />

      <RelatedPages
        pages={["horas", "home", "diaAno", "faltam"]}
        labels={{
          horas: "Calculadora de horas trabalhadas",
          home: "Contar dias entre datas",
        }}
      />

      <NextStep
        title="Precisa das horas trabalhadas?"
        text="Calcule a jornada com intervalo, a hora extra e o total da semana na calculadora de horas."
        href={PAGES.horas.path}
        cta="Calculadora de horas"
      />
    </>
  );
}

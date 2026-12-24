import Link from "next/link";
import { PAGES } from "@/data/pages";
import { ANO_NOVO_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { fromCivil, isLeapYear, toCivil, weekday, weekdayName } from "@/lib/dates";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { NewYearCountdown } from "@/components/tool/NewYearCountdown";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("anoNovo");

/** Fusos em janeiro (com horário de verão onde ele vale nessa época). Brasil sem horário de verão desde 2019. */
const BRAZIL_ZONES: { where: string; offset: number }[] = [
  { where: "Fernando de Noronha", offset: -2 },
  { where: "Brasília, São Paulo, Rio de Janeiro e a maior parte do país", offset: -3 },
  { where: "Amazonas (Manaus), Roraima, Rondônia, Mato Grosso e Mato Grosso do Sul", offset: -4 },
  { where: "Acre e o sudoeste do Amazonas", offset: -5 },
];

const WORLD_ZONES: { where: string; offset: number }[] = [
  { where: "Ilha Christmas (Kiritimati), Kiribati: a primeira", offset: 14 },
  { where: "Auckland, Nova Zelândia", offset: 13 },
  { where: "Sydney, Austrália", offset: 11 },
  { where: "Tóquio, Japão", offset: 9 },
  { where: "Pequim, China", offset: 8 },
  { where: "Dubai, Emirados Árabes", offset: 4 },
  { where: "Paris, Roma e Berlim", offset: 1 },
  { where: "Lisboa e Londres", offset: 0 },
  { where: "Brasília", offset: -3 },
  { where: "Nova York, EUA", offset: -5 },
  { where: "Los Angeles, EUA", offset: -8 },
  { where: "Samoa Americana e Niue: as últimas habitadas", offset: -11 },
];

/** Horário de Brasília (UTC−3) em que a meia-noite de 1º de janeiro chega a um fuso UTC+offset. */
function brasiliaTimeOfMidnight(offset: number): string {
  const hour = 21 - offset; // 24 − offset (hora UTC em 31/12) − 3
  return hour >= 24 ? `${String(hour - 24).padStart(2, "0")}:00 de 1º/01` : `${String(hour).padStart(2, "0")}:00 de 31/12`;
}

function utcLabel(offset: number): string {
  return offset === 0 ? "UTC" : `UTC${offset > 0 ? "+" : "−"}${Math.abs(offset)}`;
}

function longWeekendNote(wd: number): string {
  if (wd === 5) return "fim de semana prolongado (sexta a domingo)";
  if (wd === 1) return "fim de semana prolongado (sábado a segunda)";
  if (wd === 6 || wd === 0) return "cai no fim de semana";
  if (wd === 2) return "pode haver emenda na segunda-feira (31/12)";
  if (wd === 4) return "pode haver emenda na sexta-feira (02/01)";
  return "feriado no meio da semana";
}

export default function AnoNovoPage() {
  const buildDay = getBuildDay();
  const page = PAGES.anoNovo;
  const buildYear = toCivil(buildDay).year;

  // Calculado no build com as mesmas funções da ferramenta.
  const upcoming = Array.from({ length: 10 }, (_, i) => {
    const y = buildYear + 1 + i;
    const day = fromCivil(y, 1, 1);
    return { year: y, weekday: weekdayName(day), note: longWeekendNote(weekday(day)), leap: isLeapYear(y) };
  });

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Contagem regressiva para o Ano Novo")]} />
      <Hero
        overlap
        breadcrumbs={[
          { name: "Quantos dias faltam", path: PAGES.faltam.path },
          { name: "Ano Novo", path: page.path },
        ]}
        eyebrow="Contagem regressiva"
        title="Quantos Dias Faltam para o Ano Novo?"
        intro="Acompanhe a contagem regressiva até a meia-noite de 1º de janeiro, em dias, horas, minutos e segundos, e veja quantos dias faltam para acabar o ano, quantos dias úteis ainda restam e em que horário é a virada em cada parte do Brasil."
      />
      <ToolOverlap>
        <NewYearCountdown buildDay={buildDay} />
      </ToolOverlap>

      <AdSlot id="ano-novo-ferramenta" />

      <Section id="como-funciona">
        <Prose>
          <h2 className="!mt-0">Como funciona a contagem regressiva</h2>
          <p>
            A contagem vai até a <strong>meia-noite (00:00) de 1º de janeiro no horário de Brasília</strong>, a referência usada
            pela maior parte do país e pelas festas de réveillon transmitidas na TV. O número de dias usa a data do seu dispositivo, e
            as horas, minutos e segundos são recalculados a cada segundo a partir do relógio dele. Quando o Ano Novo chega, a página
            passa sozinha a contar para o 1º de janeiro seguinte: não é preciso atualizar nada.
          </p>
          <p>
            Logo abaixo da contagem, você vê também quantos dias restam no ano, quantas semanas faltam, quantos <strong>dias úteis</strong>{" "}
            ainda sobram até 31 de dezembro (de segunda a sexta, sem os feriados nacionais, como o Natal) e em que dia da semana o próximo
            ano começa.
          </p>

          <h2>Faltam quantos dias para acabar o ano?</h2>
          <p>
            “Quantos dias faltam para o Ano Novo” e “quantos dias faltam para acabar o ano” parecem a mesma pergunta, mas a resposta
            muda em <strong>1 dia</strong>:
          </p>
          <ul>
            <li>
              <strong>Para o Ano Novo:</strong> a conta vai até 1º de janeiro. Em 13 de dezembro de 2026, faltam{" "}
              <strong>19 dias</strong>;
            </li>
            <li>
              <strong>Para acabar o ano:</strong> a conta vai até 31 de dezembro, sem contar o dia de hoje. No mesmo dia 13, restam{" "}
              <strong>18 dias</strong> no ano (de 14 a 31 de dezembro).
            </li>
          </ul>
          <p>
            Se você contar também o dia de hoje como um dia que ainda resta, some 1. Para ver o número do dia de hoje dentro do ano e
            quantos dias já passaram, use a página <Link href={PAGES.diaAno.path}>que dia do ano é hoje</Link>.
          </p>
        </Prose>
      </Section>

      <Section
        id="dia-da-semana"
        title="Em que dia da semana cai o Ano Novo"
        intro="O 1º de janeiro é feriado nacional. Quando cai numa sexta ou numa segunda-feira, forma um fim de semana prolongado."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Dia da semana do Ano Novo nos próximos anos</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Ano Novo</th>
                <th scope="col" className="px-4 py-3 font-bold">Dia da semana</th>
                <th scope="col" className="px-4 py-3 font-bold">Observação</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map((u) => (
                <tr key={u.year} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold tabular-nums">
                    <a href={`${PAGES.diaSemana.path}?data=${u.year}-01-01#contador`} className="text-accent-strong hover:underline">
                      01/01/{u.year}
                    </a>
                  </th>
                  <td className="px-4 py-3 font-semibold">{u.weekday}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {u.note}
                    {u.leap ? "; ano bissexto" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Veja todos os feriados e os feriados prolongados do ano que vem em{" "}
          <Link href="/blog/feriados-2027/" className="text-accent-strong hover:underline">
            Feriados 2027
          </Link>
          .
        </p>
      </Section>

      <Section
        id="virada-no-brasil"
        title="A que horas é a virada em cada parte do Brasil"
        intro="O Brasil tem quatro fusos horários e não adota horário de verão desde 2019. Por isso, o Ano Novo chega em quatro momentos diferentes."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Horário de Brasília em que o Ano Novo chega a cada fuso do Brasil</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Onde</th>
                <th scope="col" className="px-4 py-3 font-bold">Fuso</th>
                <th scope="col" className="px-4 py-3 font-bold">Virada no horário de Brasília</th>
              </tr>
            </thead>
            <tbody>
              {BRAZIL_ZONES.map((z) => (
                <tr key={z.where} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-normal">
                    {z.where}
                  </th>
                  <td className="px-4 py-3 tabular-nums">{utcLabel(z.offset)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{brasiliaTimeOfMidnight(z.offset)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Quem está no Acre, por exemplo, ainda espera duas horas pela meia-noite quando os fogos de Copacabana já acabaram.
        </p>
      </Section>

      <Section
        id="virada-no-mundo"
        title="Onde o Ano Novo chega primeiro e por último"
        intro="A virada dá a volta ao mundo em cerca de 26 horas. A tabela mostra o horário de Brasília em que a meia-noite chega a algumas cidades."
      >
        <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full min-w-[26rem] text-left text-[15px]">
            <caption className="sr-only">Horário de Brasília em que o Ano Novo chega a cidades do mundo</caption>
            <thead className="bg-field text-sm text-brand-dark">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Lugar</th>
                <th scope="col" className="px-4 py-3 font-bold">Fuso em janeiro</th>
                <th scope="col" className="px-4 py-3 font-bold">Horário de Brasília</th>
              </tr>
            </thead>
            <tbody>
              {WORLD_ZONES.map((z) => (
                <tr key={z.where} className={`border-t border-line ${z.offset === -3 ? "bg-accent-soft" : ""}`}>
                  <th scope="row" className="px-4 py-3 font-normal">
                    {z.where}
                  </th>
                  <td className="px-4 py-3 tabular-nums">{utcLabel(z.offset)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{brasiliaTimeOfMidnight(z.offset)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Sydney e Auckland estão no horário de verão em janeiro; os horários da tabela já consideram isso. Portugal, que fica três
          horas à frente de Brasília no inverno europeu, comemora às 21:00 do dia 31 no horário de Brasília.
        </p>
      </Section>

      <Section id="feriado">
        <Prose>
          <h2 className="!mt-0">1º de janeiro é feriado? E o dia 31?</h2>
          <p>
            O <strong>1º de janeiro</strong>, Dia da Confraternização Universal, é <strong>feriado nacional</strong>, previsto na Lei nº
            662/1949. Vale em todo o país, para empresas, bancos e órgãos públicos. Em 2027, ele cai numa <strong>sexta-feira</strong>,
            formando um fim de semana prolongado de 1º a 3 de janeiro.
          </p>
          <p>
            Já o <strong>31 de dezembro não é feriado</strong>. O governo federal costuma declarar ponto facultativo à tarde para os
            seus servidores, e muitas empresas, lojas e bancos funcionam em horário reduzido, mas, para a maioria dos trabalhadores, é
            um dia útil comum, salvo acordo, convenção coletiva ou lei local. Também não há feriado nacional em 24 de dezembro: o
            feriado é o dia 25, Natal.
          </p>
          <p>
            Quem trabalha com prazos deve lembrar ainda do <strong>recesso forense</strong>, que suspende os prazos processuais do fim
            de dezembro ao fim de janeiro. As datas estão em{" "}
            <Link href="/blog/recesso-forense/">recesso forense 2026/2027</Link>.
          </p>

          <h2>Por que o ano começa em 1º de janeiro?</h2>
          <p>
            A data vem da Roma antiga. A partir de <strong>153 a.C.</strong>, os cônsules romanos passaram a assumir o cargo em 1º de
            janeiro, e o <strong>calendário juliano</strong>, criado por Júlio César em 46 a.C., manteve essa data como o início do ano.
            O nome do mês homenageia <strong>Jano</strong> (Ianus), o deus romano das portas e dos começos, representado com dois
            rostos: um olhando para o passado e outro para o futuro. O calendário gregoriano, que usamos hoje desde 1582, conservou o
            1º de janeiro.
          </p>
          <p>
            Outros calendários têm o seu próprio Ano Novo: o <strong>Ano Novo chinês</strong> cai entre o fim de janeiro e meados de
            fevereiro, conforme a Lua, e o <strong>Ano Novo judaico</strong> (Rosh Hashaná) acontece em setembro ou outubro.
          </p>

          <h2>Tradições da virada no Brasil</h2>
          <p>
            A palavra <strong>réveillon</strong> vem do francês <em>réveiller</em>, “despertar”, e passou a nomear a ceia e a festa que
            atravessam a noite de 31 de dezembro. No Brasil, algumas tradições se repetem todo ano:
          </p>
          <ul>
            <li>
              <strong>Roupa branca</strong>, associada à paz, um costume ligado às religiões de matriz africana e às homenagens a
              Iemanjá na beira do mar;
            </li>
            <li>
              <strong>Pular sete ondas</strong> à meia-noite, fazendo um pedido a cada onda;
            </li>
            <li>
              <strong>Lentilha</strong> na ceia, para atrair dinheiro, e <strong>sementes de romã</strong> guardadas na carteira;
            </li>
            <li>
              <strong>Queima de fogos</strong>, com as festas na praia de Copacabana, no Rio de Janeiro, e na Avenida Paulista, em São
              Paulo, entre as mais conhecidas.
            </li>
          </ul>

          <h2>Prepare-se para o ano que vem</h2>
          <p>
            Antes da virada, vale olhar as datas de 2027: os <Link href="/blog/feriados-2027/">feriados e feriados prolongados</Link>, o{" "}
            <Link href="/blog/carnaval-2027/">Carnaval de 2027</Link> e o <Link href="/blog/quinto-dia-util-2027/">quinto dia útil de cada
            mês</Link>, para saber quando cai o salário. Para contar os dias até qualquer outra data, como uma viagem ou um aniversário,
            use a <Link href={PAGES.faltam.path}>contagem regressiva para qualquer data</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={ANO_NOVO_FAQS} title="Perguntas sobre o Ano Novo" />

      <RelatedPages
        pages={["faltam", "diaAno", "feriados", "diaSemana"]}
        labels={{ faltam: "Contagem para outras datas", diaAno: "Que dia do ano é hoje", feriados: "Feriados nacionais", diaSemana: "Dia da semana" }}
      />

      <NextStep
        title="Contando os dias para outra data?"
        text="Veja quantos dias faltam para o Natal, o Carnaval, um aniversário ou qualquer data."
        href={PAGES.faltam.path}
        cta="Contagem regressiva"
      />
    </>
  );
}

import Link from "next/link";
import { PAGES } from "@/data/pages";
import { PRAZOS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { formatBR, fromCivil, weekdayName } from "@/lib/dates";
import { computeDeadline } from "@/lib/deadlines";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("prazos");

const COMMON_DEADLINES: { area: string; items: { act: string; days: string; basis: string }[] }[] = [
  {
    area: "Processo civil (CPC, dias úteis)",
    items: [
      { act: "Contestação", days: "15", basis: "art. 335" },
      { act: "Réplica", days: "15", basis: "arts. 350 e 351" },
      { act: "Apelação e contrarrazões", days: "15", basis: "arts. 1.003, § 5º, e 1.010, § 1º" },
      { act: "Agravo de instrumento", days: "15", basis: "art. 1.003, § 5º" },
      { act: "Agravo interno", days: "15", basis: "art. 1.070" },
      { act: "Embargos de declaração", days: "5", basis: "art. 1.023" },
      { act: "Recurso especial e extraordinário", days: "15", basis: "art. 1.003, § 5º" },
      { act: "Pagamento no cumprimento de sentença", days: "15", basis: "art. 523" },
      { act: "Impugnação ao cumprimento de sentença", days: "15", basis: "art. 525" },
      { act: "Embargos à execução", days: "15", basis: "art. 915" },
      { act: "Ato sem prazo na lei nem fixado pelo juiz", days: "5", basis: "art. 218, § 3º" },
    ],
  },
  {
    area: "Processo do trabalho (CLT, dias úteis)",
    items: [
      { act: "Recurso ordinário", days: "8", basis: "art. 895" },
      { act: "Recurso de revista", days: "8", basis: "art. 896" },
      { act: "Agravo de petição e agravo de instrumento", days: "8", basis: "art. 897" },
      { act: "Embargos de declaração", days: "5", basis: "art. 897-A" },
      { act: "Embargos à execução", days: "5", basis: "art. 884" },
    ],
  },
  {
    area: "Juizados Especiais (Lei 9.099/1995, dias úteis)",
    items: [
      { act: "Recurso inominado", days: "10", basis: "art. 42" },
      { act: "Embargos de declaração", days: "5", basis: "art. 49" },
    ],
  },
  {
    area: "Processo penal (CPP, dias corridos)",
    items: [
      { act: "Resposta à acusação", days: "10", basis: "art. 396" },
      { act: "Apelação (interposição)", days: "5", basis: "art. 593" },
      { act: "Recurso em sentido estrito", days: "5", basis: "art. 586" },
      { act: "Memoriais (alegações finais)", days: "5", basis: "art. 403, § 3º" },
      { act: "Embargos de declaração", days: "2", basis: "art. 619" },
    ],
  },
];

export default function CalculadoraDePrazosPage() {
  const buildDay = getBuildDay();
  const page = PAGES.prazos;

  // Exemplos resolvidos com a mesma função da calculadora (nunca digitados à mão).
  const djeDate = fromCivil(2027, 3, 4);
  const djeEx = computeDeadline(djeDate, { type: "uteis", days: 15, dje: true, recesso: true })!;
  const recessoDate = fromCivil(2026, 12, 10);
  const recessoEx = computeDeadline(recessoDate, { type: "uteis", days: 15, recesso: true })!;
  const penalDate = fromCivil(2027, 3, 1);
  const penalEx = computeDeadline(penalDate, { type: "penal", days: 5, recesso: true })!;

  const d = (day: number) => `${weekdayName(day)}, ${formatBR(day)}`;

  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de prazos processuais")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Calculadora de prazos", path: page.path }]}
        eyebrow="CPC, CLT, Juizados e CPP"
        title="Calculadora de Prazos"
        intro="Descubra o vencimento de um prazo processual em segundos. A calculadora de prazos conta em dias úteis ou corridos, exclui o dia do começo, aplica a suspensão de 20/12 a 20/01, entende a publicação no DJe e calcula o prazo em dobro."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["prazos"]} />
      </ToolOverlap>

      <AdSlot id="prazos-ferramenta" />

      <Section id="como-usar">
        <Prose>
          <h2 className="!mt-0">Como usar a calculadora de prazo</h2>
          <ol>
            <li>
              <strong>Escolha o tipo de prazo.</strong> “Dias úteis” serve para o processo civil, o trabalhista e os juizados. “Penal”
              segue o Código de Processo Penal, que conta dias corridos. “Corridos” é para prazos fora do processo, como contratos,
              direito do consumidor e processo administrativo.
            </li>
            <li>
              <strong>Informe a data.</strong> Use a data em que a intimação foi feita. Se você tem a data em que a decisão apareceu no
              Diário de Justiça eletrônico, ligue a opção do DJe: a calculadora descobre sozinha a data da publicação.
            </li>
            <li>
              <strong>Digite a quantidade de dias</strong> ou toque em um dos atalhos (5, 8, 10, 15 ou 30 dias).
            </li>
            <li>
              <strong>Ajuste as opções:</strong> a suspensão de fim de ano já vem ligada; ligue o prazo em dobro se você atua pela
              Fazenda Pública, pelo Ministério Público ou pela Defensoria, e os feriados forenses se o processo corre na Justiça
              Federal.
            </li>
          </ol>
          <p>
            O resultado mostra o dia do vencimento, o primeiro dia contado e, em “Ver a contagem dia a dia”, a lista completa: quais
            dias contaram e quais ficaram de fora, e por quê. Dá para enviar o resultado pelo WhatsApp ou copiar o link, que abre a
            calculadora com os mesmos dados. Tudo é calculado no seu navegador; nenhuma data é enviada a servidor.
          </p>
        </Prose>
      </Section>

      <Section id="regras">
        <Prose>
          <h2 className="!mt-0">Como contar prazos processuais: as 5 regras</h2>
          <p>
            Quase todo erro de contagem acontece em um destes pontos. A calculadora de prazos aplica todos eles, mas vale entender a
            lógica para conferir o resultado.
          </p>

          <h3>1. No cível e no trabalhista, só contam os dias úteis</h3>
          <p>
            Desde o CPC de 2015, os prazos processuais fixados em dias contam apenas os <strong>dias úteis</strong> (art. 219). A
            Reforma Trabalhista levou a mesma regra para a CLT (art. 775), e a Lei 13.728/2018 fez o mesmo nos Juizados Especiais.
            Sábados, domingos, feriados e dias sem expediente forense ficam de fora. A regra vale para prazos <strong>processuais</strong>:
            prazos de direito material, como prescrição, decadência e prazos de contrato, continuam em dias corridos.
          </p>

          <h3>2. O dia do começo não conta; o do vencimento, sim</h3>
          <p>
            O dia da intimação é excluído e o último dia é incluído (CPC, art. 224). Com intimação numa segunda-feira, o dia 1 do prazo
            é a terça. Se a intimação acontece num dia sem expediente, como um sábado ou feriado, ela vale como feita no primeiro dia
            útil seguinte, e o prazo começa no dia útil depois dele.
          </p>

          <h3>3. Publicação no DJe: dois passos antes de começar</h3>
          <p>
            Quando a intimação é feita pelo Diário de Justiça eletrônico, existem três datas: a <strong>disponibilização</strong>, a{" "}
            <strong>publicação</strong>, que é o primeiro dia útil seguinte, e o <strong>início do prazo</strong>, que é o dia útil
            depois da publicação (Lei 11.419/2006, art. 4º, §§ 3º e 4º; CPC, art. 224, §§ 2º e 3º).
          </p>
          <p>
            <strong>Exemplo:</strong> decisão disponibilizada na {d(djeDate)}. A publicação é na {d(djeEx.publication!)}, o primeiro
            dia do prazo é {d(djeEx.firstCounted)} e um prazo de 15 dias úteis vence na <strong>{d(djeEx.due)}</strong>.
          </p>
          <p>
            Se a intimação chegou pelo portal eletrônico (o Domicílio Judicial Eletrônico ou o sistema do tribunal), a regra é outra:
            ela se considera feita no dia em que o advogado consulta o teor ou, se ninguém abrir, ao fim de <strong>10 dias corridos</strong>{" "}
            do envio (Lei 11.419/2006, art. 5º, § 3º). Nesse caso, informe essa data na calculadora e deixe a opção do DJe desligada.
          </p>

          <h3>4. De 20 de dezembro a 20 de janeiro, o prazo para</h3>
          <p>
            Os prazos processuais ficam <strong>suspensos</strong> de 20 de dezembro a 20 de janeiro, inclusive (CPC, art. 220; CLT,
            art. 775-A). A suspensão pausa a contagem, que recomeça de onde parou em 21 de janeiro. Uma intimação feita nesse período
            vale como feita em 21 de janeiro, e o prazo começa no dia útil seguinte.
          </p>
          <p>
            <strong>Exemplo:</strong> intimação na {d(recessoDate)}, prazo de 15 dias úteis. Seis dias correm antes do recesso, a
            contagem para e retoma em 21/01. O prazo vence na <strong>{d(recessoEx.due)}</strong>. Veja as datas do fim de ano e as
            exceções no artigo <Link href="/blog/recesso-forense/">recesso forense 2026/2027</Link>.
          </p>

          <h3>5. Vencimento em dia sem expediente vai para o dia útil seguinte</h3>
          <p>
            Nos prazos em dias úteis, o vencimento já cai sempre em dia útil. Nos prazos em dias corridos, se o último dia for sábado,
            domingo ou feriado, o prazo termina no primeiro dia útil seguinte. O mesmo acontece quando o tribunal fecha mais cedo ou o
            sistema eletrônico fica fora do ar no último dia (CPC, art. 224, § 1º).
          </p>
        </Prose>
      </Section>

      <Section
        id="prazos-comuns"
        title="Prazos processuais mais comuns"
        intro="Os prazos mais usados no dia a dia, com a base legal. Na calculadora, escolha o tipo indicado em cada grupo e digite o número de dias."
      >
        <div className="grid max-w-5xl gap-4 lg:grid-cols-2">
          {COMMON_DEADLINES.map((group) => (
            <div key={group.area} className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
              <table className="w-full text-left text-[15px]">
                <caption className="bg-field px-4 py-3 text-left font-display font-bold text-brand-dark">{group.area}</caption>
                <thead className="text-sm text-muted">
                  <tr className="border-t border-line">
                    <th scope="col" className="px-4 py-2 font-semibold">Ato</th>
                    <th scope="col" className="px-4 py-2 font-semibold">Dias</th>
                    <th scope="col" className="px-4 py-2 font-semibold">Base legal</th>
                  </tr>
                </thead>
                <tbody>
                  {group.items.map((item) => (
                    <tr key={item.act} className="border-t border-line">
                      <th scope="row" className="px-4 py-2.5 font-normal">
                        {item.act}
                      </th>
                      <td className="px-4 py-2.5 font-semibold tabular-nums">{item.days}</td>
                      <td className="px-4 py-2.5 text-sm text-ink-soft">{item.basis}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          No processo penal, a apelação tem 5 dias para a interposição e mais 8 dias para as razões (CPP, art. 600). Leis especiais e o
          próprio juiz podem fixar prazos diferentes: confira sempre a intimação.
        </p>
      </Section>

      <Section id="dobro-e-penal">
        <Prose>
          <h2 className="!mt-0">Prazo em dobro: quem tem direito</h2>
          <ul>
            <li>
              <strong>Fazenda Pública</strong> (União, estados, Distrito Federal, municípios, autarquias e fundações públicas), em todas as
              manifestações (CPC, art. 183);
            </li>
            <li>
              <strong>Ministério Público</strong> (art. 180) e <strong>Defensoria Pública</strong> (art. 186), inclusive os escritórios
              de prática jurídica das faculdades e as entidades que prestam assistência jurídica gratuita em convênio com a Defensoria;
            </li>
            <li>
              <strong>Litisconsortes com advogados de escritórios diferentes</strong>, mas só em <strong>processos físicos</strong>. Nos
              processos eletrônicos, que hoje são a grande maioria, o prazo é simples (art. 229, § 2º).
            </li>
          </ul>
          <p>
            Não há prazo em dobro quando a lei já fixa um prazo próprio para o ente público (art. 183, § 2º), nem nos Juizados Especiais
            Federais e da Fazenda Pública (Lei 10.259/2001, art. 9º; Lei 12.153/2009, art. 7º).
          </p>

          <h2>Prazos penais: dias corridos, mas com regras próprias</h2>
          <p>
            O Código de Processo Penal não adotou a contagem em dias úteis: os prazos penais são <strong>contínuos</strong> e incluem
            fins de semana e feriados (CPP, art. 798). Duas regras, porém, protegem o início e o fim:
          </p>
          <ul>
            <li>
              o prazo <strong>começa no primeiro dia útil</strong> depois da intimação: se ela foi numa sexta-feira, o dia 1 é a segunda
              (Súmula 310 do STF);
            </li>
            <li>
              se o último dia não for útil, o prazo <strong>vence no dia útil seguinte</strong> (art. 798, § 3º).
            </li>
          </ul>
          <p>
            <strong>Exemplo:</strong> intimação na {d(penalDate)}, prazo de 5 dias para apelar. Os dias 1 a 5 vão de{" "}
            {formatBR(penalEx.firstCounted)} a {formatBR(penalEx.lastCounted)}, um sábado; por isso, o prazo vence na{" "}
            <strong>{d(penalEx.due)}</strong>.
          </p>
          <p>
            A suspensão de 20/12 a 20/01 também vale no processo penal desde a Lei 14.365/2022 (CPP, art. 798-A), mas{" "}
            <strong>não se aplica</strong> a processos com réu preso, aos procedimentos da Lei Maria da Penha e às medidas urgentes. Nesses
            casos, desligue a opção de suspensão na calculadora.
          </p>

          <h2>Quando o prazo é em dias corridos</h2>
          <p>
            Fora do processo judicial, a regra geral continua sendo a do Código Civil: exclui-se o dia do começo, inclui-se o do
            vencimento, e o prazo que termina em feriado vai para o dia útil seguinte (art. 132). Contam-se em dias corridos, por
            exemplo:
          </p>
          <ul>
            <li>
              os <strong>prazos do processo administrativo federal</strong>, como recursos no INSS e na Receita (Lei 9.784/1999, art. 66);
            </li>
            <li>
              os prazos do <strong>consumidor</strong>, como os{" "}
              <Link href="/blog/direito-de-arrependimento-7-dias/">7 dias do direito de arrependimento</Link>;
            </li>
            <li>
              os prazos de <strong>contratos</strong>, notificações e boletos;
            </li>
            <li>
              os prazos de <strong>prescrição e decadência</strong>, que não ficam suspensos no recesso.
            </li>
          </ul>
          <p>
            Prazos fixados em <strong>meses ou anos</strong> não são contados dia a dia: terminam no dia de mesmo número do mês final
            (Código Civil, art. 132, § 3º). Veja a diferença em{" "}
            <Link href="/blog/quantos-dias-tem-cada-mes/">quantos dias tem cada mês</Link>. Para somar dias a uma data sem nenhuma regra
            processual, use a calculadora de <Link href={PAGES.corridosUteis.path}>dias corridos</Link> ou o{" "}
            <Link href={PAGES.uteis.path}>contador de dias úteis</Link>.
          </p>

          <h2>Feriados locais: o que a calculadora não sabe</h2>
          <p>
            A calculadora de prazos já desconta os feriados nacionais, a Sexta-feira Santa e, se você quiser, os feriados forenses da
            Justiça Federal. O que ela não sabe são os <strong>feriados estaduais e municipais</strong> e os dias em que cada tribunal
            suspende o expediente por portaria, como pontes de feriado, falhas no sistema ou eventos locais. Antes de protocolar,
            confira o calendário do tribunal. E, na dúvida entre duas datas, trabalhe com a mais cedo: protocolar um dia antes nunca
            causa preclusão.
          </p>
          <p className="text-sm text-muted">
            Esta calculadora é uma ferramenta de apoio e resume as regras gerais do CPC, da CLT, da Lei 9.099/1995 e do CPP. Ela não
            substitui a conferência do prazo pelo advogado responsável no processo.
          </p>
        </Prose>
      </Section>

      <Faq items={PRAZOS_FAQS} title="Perguntas sobre a contagem de prazos" />

      <RelatedPages
        pages={["uteis", "corridosUteis", "feriados", "somar"]}
        labels={{ uteis: "Dias úteis entre datas", corridosUteis: "Dias corridos", feriados: "Feriados nacionais", somar: "Somar dias a uma data" }}
      />

      <NextStep
        title="Precisa contar os dias úteis entre duas datas?"
        text="Veja quantos dias úteis existem num período, com os feriados nacionais descontados."
        href={PAGES.uteis.path}
        cta="Contar dias úteis"
      />
    </>
  );
}

import Link from "next/link";
import { PAGES } from "@/data/pages";
import { UTEIS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("uteis");

export default function DiasUteisPage() {
  const buildDay = getBuildDay();
  const page = PAGES.uteis;
  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Contador de Dias Úteis")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Dias úteis", path: page.path }]}
        eyebrow="Com feriados nacionais"
        title="Contador e Calculadora de Dias Úteis"
        intro="Conte quantos dias úteis há entre duas datas ou descubra a data final de um prazo em dias úteis, descontando sábados, domingos e feriados nacionais."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["entre", "somar"]} variant="uteis" />
      </ToolOverlap>

      <AdSlot id="uteis-ferramenta" />

      <Section id="como-funciona">
        <Prose>
          <h2 className="!mt-0">Como o contador de dias úteis funciona</h2>
          <p>
            Um dia útil é, em regra, um dia de segunda a sexta-feira que não é feriado. Para contar dias úteis entre duas datas, o
            contador percorre cada dia do período, descarta os fins de semana e desconta os feriados nacionais que caem em dias de
            semana. O resultado sempre fecha: <strong>dias úteis + fins de semana + feriados em dias úteis = total de dias</strong>.
          </p>
          <p>
            Assim como na contagem de dias corridos, o dia inicial não entra por padrão e o dia final entra. Para saber quantos dias
            úteis tem um mês inteiro, informe o primeiro e o último dia do mês e ative “Contar também o dia inicial”.
          </p>
          <h3>Opções que mudam o resultado</h3>
          <ul>
            <li>
              <strong>Semana de trabalho:</strong> “Segunda a sexta” é o padrão de bancos, repartições e prazos processuais. “Segunda a
              sábado” serve para regras em que o sábado é útil, como o pagamento de salário até o{" "}
              <Link href="/blog/quinto-dia-util-2027/">quinto dia útil</Link>. Para prazos de
              processos, com a suspensão de fim de ano e a publicação no DJe, use a{" "}
              <Link href={PAGES.prazos.path}>calculadora de prazos processuais</Link>.
            </li>
            <li>
              <strong>Pontos facultativos:</strong> Carnaval, Quarta-feira de Cinzas e Corpus Christi não são feriados nacionais. Ative
              a opção se o seu local de trabalho ou órgão não funciona nesses dias.
            </li>
          </ul>
        </Prose>
      </Section>

      <Section id="exemplos">
        <Prose>
          <h2 className="!mt-0">Exemplos de contagem de dias úteis</h2>
          <h3>Quantos dias úteis tem outubro de 2026?</h3>
          <p>
            Outubro de 2026 tem 31 dias. Contando do dia 1º ao dia 31 (incluindo o dia inicial), há 9 dias de fim de semana e um
            feriado em dia de semana, Nossa Senhora Aparecida (segunda-feira, 12/10). Resultado: <strong>21 dias úteis</strong>.
          </p>
          <h3>15 dias úteis depois de 16/11/2026</h3>
          <p>
            Começando a contar no dia seguinte, 17/11, e pulando os fins de semana e o feriado de 20/11 (Dia Nacional de Zumbi e da
            Consciência Negra), o 15º dia útil cai em <strong>terça-feira, 08/12/2026</strong>. Se fossem 15 dias corridos, a data
            seria 01/12/2026 — uma semana de diferença.
          </p>
          <h3>O ano de 2026 inteiro: 252 dias úteis</h3>
          <p>
            Com semana de segunda a sexta e apenas feriados nacionais, 2026 tem <strong>252 dias úteis</strong>: 365 dias, menos 104
            dias de fim de semana, menos 9 feriados que caem em dias de semana (o 15 de novembro cai num domingo). Considerando também
            os pontos facultativos de Carnaval, Cinzas e Corpus Christi, são <strong>248 dias úteis</strong>.
          </p>
        </Prose>
      </Section>

      <Section id="erros-comuns">
        <Prose>
          <h2 className="!mt-0">Erros comuns e limitações</h2>
          <ul>
            <li>
              <strong>Contar o dia de partida.</strong> Em prazos, o dia em que você recebe a notificação normalmente não conta. Se o
              seu resultado está com um dia a mais, confira a opção do dia inicial.
            </li>
            <li>
              <strong>Esquecer feriados locais.</strong> Por padrão, o contador considera só os feriados nacionais. Para incluir os
              estaduais (como 9 de julho em São Paulo), escolha o estado nas opções de contagem. Os municipais precisam ser descontados
              por você.
            </li>
            <li>
              <strong>Ignorar recessos e suspensões.</strong> Os tribunais <Link href="/blog/recesso-forense/">suspendem os prazos de 20/12 a 20/01</Link> e podem suspender prazos por
              outros motivos. Isso não entra no cálculo.
            </li>
            <li>
              <strong>Pontos facultativos extras.</strong> Todo ano o governo federal pode decretar pontos facultativos adicionais
              (como emendas de feriado), que variam por órgão. Eles não estão incluídos.
            </li>
          </ul>
          <p>
            Os feriados foram conferidos em {siteConfig.holidaysVerifiedOn} com base na {siteConfig.holidaysSource}. Para prazos com
            consequências jurídicas ou financeiras, confirme a contagem com um profissional. Veja também o{" "}
            <Link href={PAGES.aviso.path}>aviso legal</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={UTEIS_FAQS} title="Perguntas sobre dias úteis" />

      <RelatedPages
        pages={["home", "corridosUteis", "feriados", "somar", "prazos", "diasTrabalhados"]}
        labels={{ home: "Contador de dias entre datas", corridosUteis: "Calculadora de dias corridos", somar: "Somar dias a uma data" }}
      />

      <NextStep
        title="Quer ver todos os feriados do ano?"
        text="Consulte o calendário de feriados nacionais e pontos facultativos deste ano e do próximo, com o dia da semana de cada um."
        href={PAGES.feriados.path}
        cta="Ver feriados"
      />
    </>
  );
}

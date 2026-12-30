import Image from "next/image";
import Link from "next/link";
import { Baby, Briefcase, CalendarCheck, ChevronRight, FolderKanban, Info, ListChecks, PartyPopper, Plane, Receipt } from "lucide-react";
import { PAGES } from "@/data/pages";
import { HOME_FAQS } from "@/data/faqs";
import { getAllPosts } from "@/lib/blog";
import { BlogCover } from "@/components/content/BlogCover";
import { getBuildDay } from "@/lib/build-date";
import { authorSchema, organizationSchema, pageMetadata, webApplicationSchema, webPageSchema, websiteSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { HREFLANG_LANGUAGES } from "@/lib/hreflang";
import { countBetween } from "@/lib/calculations";
import { formatInt, formatPeriod } from "@/lib/format";
import { fromCivil } from "@/lib/dates";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section, ShortcutsCard } from "@/components/content/blocks";
import {
  CalendarIllustration,
  CalendarLegend,
  CurvedCard,
  Hero,
  IconItem,
  NumberedPoint,
  Ribbon,
  Split,
  SpreadsheetMock,
  Steps,
  ToolOverlap,
  ToolPreview,
  UseCaseCard,
} from "@/components/content/visuals";
import { HolidayList } from "@/components/content/HolidayTable";
import { UpcomingEvents } from "@/components/content/UpcomingEvents";

const homeMetadata = pageMetadata("home");
export const metadata = {
  ...homeMetadata,
  alternates: { ...homeMetadata.alternates, languages: HREFLANG_LANGUAGES },
  other: { "p:domain_verify": siteConfig.pinterestDomainVerify },
};

export default function HomePage() {
  const buildDay = getBuildDay();
  const page = PAGES.home;
  const posts = getAllPosts().slice(0, 3);
  // Exemplo de "contar dias até hoje", com data fixa para o texto não envelhecer.
  const sinceExample = countBetween(fromCivil(2026, 3, 1), fromCivil(2026, 12, 24));

  return (
    <>
      <JsonLd data={[websiteSchema(), organizationSchema(), webPageSchema(page), { ...webApplicationSchema(page, "Contador de Dias"), creator: authorSchema() }]} />

      <Hero
        home
        overlap
        eyebrow="Dias corridos e dias úteis"
        title="Contador de Dias e Calculadora de Dias entre Datas"
        intro="Faça a contagem de dias entre datas na hora: descubra quantos dias existem entre duas datas, quantos são dias úteis, que data cai daqui a X dias e quanto falta para o seu próximo evento. Um contador de datas grátis e sem cadastro."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} sidebarExtra={<ShortcutsCard />} />
        <nav aria-label="Outras ferramentas" className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-sm font-semibold text-muted">Outras ferramentas:</span>
          {(["uteis", "somar", "faltam", "semanas", "diaSemana", "idade", "horas", "feriados"] as const).map((key) => {
            const label = {
              uteis: "Contador de dias úteis",
              somar: "Somar dias a uma data",
              faltam: "Quantos dias faltam",
              semanas: "Semanas entre datas",
              diaSemana: "Dia da semana de uma data",
              idade: "Calculadora de idade",
              horas: "Calculadora de horas",
              feriados: "Feriados nacionais",
            }[key];
            return (
              <Link
                key={key}
                href={PAGES[key].path}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink-soft shadow-soft hover:border-accent hover:text-accent-strong"
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </ToolOverlap>

      <AdSlot id="home-ferramenta" />

      <Section id="como-usar" title="Como usar o contador de dias">
        <Steps
          steps={[
            {
              title: "Escolha o modo",
              text: "Use “Diferença entre datas” para contar dias, “Adicionar dias” para achar uma data futura ou passada e “Quantos dias faltam” para uma contagem regressiva.",
            },
            {
              title: "Informe as datas",
              text: "Digite ou escolha no calendário a data inicial e a data final. Se uma delas for hoje, basta tocar no botão “Hoje” ao lado do campo.",
            },
            {
              title: "Ajuste as opções",
              text: "Em “Opções de contagem”, decida se o dia inicial entra na conta, se os pontos facultativos contam e se a semana de trabalho inclui o sábado.",
            },
            {
              title: "Veja e compartilhe",
              text: "O resultado aparece na hora, com dias úteis, semanas, meses e feriados do período. Copie o resultado ou envie o link pelo WhatsApp.",
            },
          ]}
        />
      </Section>

      <Section id="contador-online">
        <Split visual={<ToolPreview />}>
          <h2 className="font-display text-3xl font-extrabold leading-tight text-brand-dark sm:text-4xl">Use nosso contador de dias online</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">
            Contar dias de cabeça parece simples até aparecer um mês de 31 dias, um fevereiro de ano bissexto ou um feriado no meio do
            caminho. Esta calculadora de dias faz a conta exata com o calendário real e mostra o mesmo resultado de várias formas: em
            dias, em semanas, em anos, meses e dias e em horas aproximadas.
          </p>
          <div className="mt-6">
            <Ribbon>Exemplo: quantos dias você já viveu?</Ribbon>
          </div>
          <ul className="mt-6 space-y-4">
            <IconItem icon={CalendarCheck}>
              Quem nasceu em <strong>14/05/1998</strong> (uma quinta-feira) tinha, em <strong>20/01/2026</strong>, exatamente{" "}
              <strong>10.113 dias</strong> de vida.
            </IconItem>
            <IconItem icon={ListChecks}>
              Isso equivale a <strong>1.444 semanas e 5 dias</strong>, ou <strong>27 anos, 8 meses e 6 dias</strong>.
            </IconItem>
            <IconItem icon={Info}>
              Para fazer a sua conta, coloque a data de nascimento como data inicial e toque em “Hoje” na data final.
            </IconItem>
          </ul>
        </Split>
      </Section>

      <Section id="corridos-ou-uteis">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <CurvedCard title="Dias corridos ou dias úteis?">
            <ol className="mt-4 space-y-5">
              <NumberedPoint n={1}>
                <strong>Dias corridos</strong> são todos os dias do calendário, inclusive sábados, domingos e feriados. Outubro de 2026
                tem <strong>31 dias corridos</strong>.
              </NumberedPoint>
              <NumberedPoint n={2}>
                <strong>Dias úteis</strong> excluem fins de semana e feriados. No mesmo outubro de 2026, descontando 9 dias de fim de
                semana e o feriado de 12/10, sobram <strong>21 dias úteis</strong>.
              </NumberedPoint>
            </ol>
            <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">
              Para prazos em dias úteis, use o{" "}
              <Link href={PAGES.uteis.path} className="font-semibold text-accent-strong underline underline-offset-2">
                contador de dias úteis
              </Link>
              . Para somar dias corridos a uma data e ver quais prazos usam cada regra, use a{" "}
              <Link href={PAGES.corridosUteis.path} className="font-semibold text-accent-strong underline underline-offset-2">
                calculadora de dias corridos
              </Link>
              .
            </p>
          </CurvedCard>
          <figure className="flex flex-col items-center rounded-[2rem] bg-tool-bg p-6 sm:p-8">
            <CalendarIllustration year={2026} month={10} />
            <figcaption>
              <CalendarLegend />
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section id="excel">
        <Split reverse visual={<SpreadsheetMock />}>
          <h2 className="font-display text-3xl font-extrabold leading-tight text-brand-dark sm:text-4xl">
            Como contar dias no Excel e no Google Sheets
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">
            Se você precisa contar dias dentro de uma planilha, as duas ferramentas têm funções prontas em português. Elas seguem a
            mesma lógica do nosso contador padrão: a diferença entre as datas, sem contar o dia inicial.
          </p>
          <ol className="mt-5 space-y-4">
            <NumberedPoint n={1}>
              Digite a data inicial em <strong>A1</strong> e a data final em <strong>A3</strong>, no formato dd/mm/aaaa.
            </NumberedPoint>
            <NumberedPoint n={2}>
              Em outra célula, escreva <code className="rounded bg-field px-1.5 py-0.5 text-[15px]">=DIAS(A3; A1)</code>. Com 14/05/1998
              e 20/01/2026, o resultado é <strong>10113</strong>.
            </NumberedPoint>
            <NumberedPoint n={3}>
              Para dias úteis, use <code className="rounded bg-field px-1.5 py-0.5 text-[15px]">=DIATRABALHOTOTAL(A1; A3; feriados)</code>
              , onde “feriados” é um intervalo com as datas dos feriados. Atenção: essa função conta o dia inicial e o final.
            </NumberedPoint>
            <NumberedPoint n={4}>
              Para somar dias úteis a uma data, use <code className="rounded bg-field px-1.5 py-0.5 text-[15px]">=DIATRABALHO(A1; 15; feriados)</code>.
            </NumberedPoint>
          </ol>
        </Split>
      </Section>

      <Section
        id="para-que-serve"
        title="Para que serve um contador de dias"
        intro="Muitas decisões do dia a dia dependem de uma contagem de dias correta. Estes são os usos mais comuns:"
      >
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <UseCaseCard icon={Briefcase} title="Prazos contratuais">
            Aviso prévio, período de experiência, prazo de entrega ou de garantia: saiba exatamente em que dia o prazo termina.
          </UseCaseCard>
          <UseCaseCard icon={Receipt} title="Vencimentos">
            Boletos, faturas e parcelas com vencimento “em 30 dias” ou “no 5º dia útil”. Veja a data e o dia da semana.
          </UseCaseCard>
          <UseCaseCard icon={Baby} title="Gestação">
            Acompanhe as semanas desde a data da última menstruação. A data provável do parto deve ser confirmada pelo médico.
          </UseCaseCard>
          <UseCaseCard icon={Plane} title="Viagens">
            Quantos dias faltam para as férias, quantas diárias tem a hospedagem e por quanto tempo vale o visto.
          </UseCaseCard>
          <UseCaseCard icon={FolderKanban} title="Projetos">
            Calcule a duração de um cronograma em dias úteis e descubra a data de entrega descontando feriados.
          </UseCaseCard>
          <UseCaseCard icon={PartyPopper} title="Datas especiais">
            Aniversários de namoro, dias de vida de um bebê, tempo sem fumar ou a contagem para o casamento.
          </UseCaseCard>
        </ul>
        <div className="mt-6 flex gap-3 rounded-2xl bg-amber-soft p-5 text-[15px] leading-relaxed text-ink">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8a6100]" aria-hidden="true" />
          <p>
            <strong>Atenção:</strong> prazos legais, processuais e contratuais podem ter regras próprias (feriados locais, recessos,
            prorrogação para o próximo dia útil). Use o resultado como referência e confirme prazos importantes com um profissional.
          </p>
        </div>
      </Section>

      <Section id="como-contar">
        <Prose>
          <h2 className="!mt-0">Como contar dias entre datas manualmente</h2>
          <p>
            A contagem de dias manual funciona assim: conte quantos dias faltam para terminar o mês da data inicial, some os dias
            completos dos meses do meio e, por fim, some o dia do mês da data final. De <strong>31/01/2026 a 01/03/2026</strong>, por
            exemplo, sobram 0 dias de janeiro, fevereiro de 2026 tem 28 dias e março contribui com 1: são <strong>29 dias</strong>. Em
            2028, que é bissexto, o mesmo intervalo daria <strong>30 dias</strong>. É justamente nesses detalhes que a conta de cabeça
            costuma errar — e é por isso que vale a pena usar uma calculadora de dias.
          </p>

          <h2>Incluir ou não a data inicial?</h2>
          <p>
            Por padrão, o contador não conta o dia inicial e conta o dia final. É a regra usada na maioria dos prazos no Brasil — o
            Código Civil (art. 132) e o Código de Processo Civil (art. 224) mandam excluir o dia do começo e incluir o do vencimento.
            Assim, de segunda a quarta-feira há 2 dias.
          </p>
          <p>
            Quando você quer saber a duração de algo que ocupa os dois dias — um evento de 01/10 a 31/10, uma hospedagem, um período
            de férias — ative <strong>“Contar também o dia inicial (+1 dia)”</strong>. Nesse caso outubro inteiro dá 31 dias, ou
            exatamente 1 mês.
          </p>

          <h2>Feriados nacionais considerados</h2>
          <p>
            No cálculo de dias úteis, o contador desconta automaticamente os feriados nacionais abaixo, incluindo os móveis, calculados
            a partir da data da Páscoa. Carnaval, Quarta-feira de Cinzas e Corpus Christi são pontos facultativos e só são descontados
            se você ativar a opção correspondente.
          </p>
        </Prose>
        <div className="mt-6 max-w-3xl">
          <HolidayList buildDay={buildDay} />
          <p className="mt-3 text-sm text-muted">
            A lista mostra só os feriados nacionais;
            para incluir os estaduais na conta, escolha o estado nas opções de contagem. Veja o{" "}
            <Link href={PAGES.feriados.path} className="font-semibold text-accent-strong underline underline-offset-2">
              calendário completo de feriados nacionais
            </Link>
            .
          </p>
          <p className="mt-4 text-[15px] text-ink-soft">
            Planejando 2027? Veja os feriadões e os dias úteis de cada mês em{" "}
            <Link href="/blog/feriados-2027/" className="font-semibold text-accent-strong underline underline-offset-2">
              Feriados 2027: calendário completo e feriados prolongados
            </Link>{" "}
            e as datas de pagamento do salário em{" "}
            <Link href="/blog/quinto-dia-util-2027/" className="font-semibold text-accent-strong underline underline-offset-2">
              Quinto dia útil 2027: datas de pagamento de cada mês
            </Link>
            .
          </p>
        </div>

        <Prose className="mt-12">
          <h2 className="!mt-0">Contar dias até hoje</h2>
          <p>
            Para saber <strong>quantos dias se passaram desde uma data até hoje</strong>, informe essa data como data inicial e toque
            em <strong>“Hoje”</strong> na data final. O contador usa a data do seu aparelho e mostra o total de dias, as semanas e o
            período em anos, meses e dias.
          </p>
          <p>
            Exemplo: quem começou num emprego, numa dieta ou num tratamento em <strong>01/03/2026</strong> e quer saber quantos dias se
            passaram até <strong>24/12/2026</strong> encontra <strong>{formatInt(sinceExample.totalDays)} dias</strong>, ou{" "}
            {formatPeriod(sinceExample.period)}. Se o primeiro dia também precisa contar, como em “estou no dia X do tratamento”, ative
            “Contar também o dia inicial (+1 dia)” e o resultado passa a {formatInt(sinceExample.totalDays + 1)}.
          </p>
          <p>
            A conta muda a cada dia: em 25/12/2026, já seriam {formatInt(sinceExample.totalDays + 1)} dias desde 01/03/2026. Ao copiar o link do
            resultado, a data final fica gravada nele. Para atualizar, abra o link e toque em “Hoje” de novo. Para saber há quantos
            dias você nasceu, a <Link href={PAGES.idade.path}>calculadora de idade</Link> mostra o total de dias vividos.
          </p>

          <h2>Quantos dias faltam?</h2>
          <p>
            Para saber quantos dias faltam para uma data, use o modo “Quantos dias faltam” na ferramenta acima ou veja a tabela das
            próximas datas comemorativas, atualizada automaticamente com a data de hoje. Para uma contagem regressiva completa, com
            horas, minutos e segundos, acesse a página{" "}
            <Link href={PAGES.faltam.path}>quantos dias faltam</Link>.
          </p>
        </Prose>
        <div className="mt-6 max-w-3xl">
          <UpcomingEvents buildDay={buildDay} limit={5} />
        </div>
      </Section>

      {posts.length > 0 && (
        <Section
          id="artigos-recentes"
          title="Artigos recentes"
          intro="Guias práticos sobre feriados, dias úteis e datas, com exemplos e tabelas prontas."
        >
          <ul className="grid gap-5 md:grid-cols-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={post.path}
                  className="group flex h-full flex-col rounded-3xl border border-line bg-white p-4 shadow-soft transition hover:border-accent"
                >
                  <BlogCover label={post.coverLabel} month={post.coverMonth} showCaption={false} />
                  <h3 className="mt-4 px-1 font-display text-lg font-bold leading-snug text-brand-dark group-hover:text-accent-strong">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 px-1 text-[15px] leading-relaxed text-ink-soft">{post.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 px-1 text-sm font-semibold text-accent-strong">
                    Ler artigo
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <Link
              href={PAGES.blog.path}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-white px-5 text-sm font-semibold text-accent-strong shadow-soft hover:border-accent"
            >
              Ver todos os artigos do blog
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </p>
        </Section>
      )}

      <Section id="quem-faz">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 rounded-3xl border border-line bg-white p-6 text-center shadow-soft sm:flex-row sm:text-left">
          <Image
            src={siteConfig.author.image}
            alt={`Foto de ${siteConfig.author.name}`}
            width={96}
            height={96}
            className="h-20 w-20 shrink-0 rounded-full object-cover sm:h-24 sm:w-24"
          />
          <div>
            <h2 className="font-display text-xl font-bold text-brand-dark">Quem faz o Contador de Dias</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
              As calculadoras e os guias do site são feitos por <strong>{siteConfig.author.name}</strong>, desenvolvedor web. As
              regras de contagem são conferidas na lei e em fontes oficiais, e os cálculos passam por testes automáticos.
            </p>
            <Link
              href={siteConfig.author.path}
              className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent-strong hover:underline"
            >
              Conheça o autor
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      <AdSlot id="home-faq" />

      <Faq items={HOME_FAQS} />

      <RelatedPages
        pages={["uteis", "somar", "faltam", "semanas", "corridosUteis", "feriados"]}
        title="Outras ferramentas e guias"
        labels={{
          uteis: "Contador de dias úteis",
          somar: "Somar dias a uma data",
          faltam: "Contagem regressiva",
          semanas: "Contar semanas entre datas",
          corridosUteis: "Calculadora de dias corridos",
          feriados: "Feriados nacionais",
        }}
      />

      <NextStep
        title="Precisa de um prazo em dias úteis?"
        text="Some dias úteis a uma data descontando fins de semana e feriados nacionais, ou conte quantos dias úteis há em um período."
        href={PAGES.uteis.path}
        cta="Contar dias úteis"
      />
    </>
  );
}

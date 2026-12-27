import Link from "next/link";
import { PAGES } from "@/data/pages";
import { FALTAM_FAQS } from "@/data/faqs";
import { EVENTS, type EventId } from "@/lib/events";
import { getBuildDay } from "@/lib/build-date";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";
import { UpcomingEvents } from "@/components/content/UpcomingEvents";
import { MonthCountdown } from "@/components/content/MonthCountdown";

export const metadata = pageMetadata("faltam");

/** Artigo com a data explicada de cada evento (quando existe). */
const EVENT_ARTICLES: Partial<Record<EventId, { href: string; label: string }>> = {
  carnaval: { href: "/blog/carnaval-2027/", label: "datas do Carnaval 2027" },
  pascoa: { href: "/blog/pascoa-2027/", label: "Páscoa e Semana Santa 2027" },
  "dia-das-maes": { href: "/blog/dia-das-maes-2027/", label: "Dia das Mães 2027" },
};

export default function QuantosDiasFaltamPage() {
  const buildDay = getBuildDay();
  const page = PAGES.faltam;
  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Contagem regressiva de dias")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Quantos dias faltam", path: page.path }]}
        eyebrow="Contagem regressiva"
        title="Quantos Dias Faltam?"
        intro="Escolha uma data comemorativa ou informe a data do seu evento e acompanhe a contagem regressiva em dias, horas, minutos e segundos."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["faltam"]} />
      </ToolOverlap>

      <AdSlot id="faltam-ferramenta" />

      <Section
        id="proximos-eventos"
        title="Próximas datas comemorativas"
        intro="A tabela é atualizada automaticamente com a data de hoje no seu dispositivo. Toque no nome de um evento para abrir a contagem regressiva."
      >
        <div className="max-w-3xl">
          <UpcomingEvents buildDay={buildDay} />
        </div>
      </Section>

      <Section
        id="por-mes"
        title="Quantos dias faltam para cada mês"
        intro="Contagem até o primeiro dia de cada um dos próximos 12 meses. Para outro dia do mês, toque no nome do mês e troque a data."
      >
        <div className="max-w-3xl">
          <MonthCountdown buildDay={buildDay} />
        </div>
      </Section>

      <Section id="como-calculamos">
        <Prose>
          <h2 className="!mt-0">Como calculamos quantos dias faltam</h2>
          <p>
            O número de dias é a diferença de calendário entre hoje e a data do evento. Se o evento é amanhã, falta 1 dia; se é hoje,
            mostramos “Hoje”. Quando a data já passou, o contador informa quantos dias se passaram desde então.
          </p>
          <p>
            A contagem regressiva detalhada usa o <strong>horário de Brasília</strong> (UTC−3) como referência, para que o resultado
            seja o mesmo em qualquer lugar do país. Sem horário informado, ela vai até a meia-noite (00:00) do dia do evento.
          </p>
          <h3>Como cada data é definida</h3>
          <ul>
            {EVENTS.map((event) => {
              const article = EVENT_ARTICLES[event.id];
              return (
                <li key={event.id}>
                  <strong>{event.name}:</strong> {event.rule}.
                  {article && (
                    <>
                      {" "}
                      Veja <Link href={article.href}>{article.label}</Link>.
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          <p>
            As datas que dependem da Páscoa são calculadas pelo algoritmo de Meeus/Jones/Butcher, o mesmo usado para os feriados
            móveis. Nenhuma data está fixada para um ano específico: no ano que vem, a tabela muda sozinha.
          </p>
          <h3>Limitações</h3>
          <p>
            A contagem depende do relógio do seu dispositivo. Para economizar bateria, ela pausa quando a aba não está visível e se
            atualiza assim que você volta. Se você prefere menos animação (configuração de movimento reduzido), os segundos ficam
            ocultos e a contagem é atualizada a cada minuto.
          </p>
          <p>
            Quer saber o intervalo entre duas datas passadas? Use o <Link href={PAGES.home.path}>contador de dias entre datas</Link>.
            Para a virada do ano, há uma página só para o{" "}
            <Link href={PAGES.anoNovo.path}>Ano Novo</Link>, com contagem regressiva, dias úteis restantes e o horário da virada em
            cada fuso. Para ver que dia do ano é hoje e quantos dias do ano já passaram, use a página{" "}
            <Link href={PAGES.diaAno.path}>dia do ano</Link>.
          </p>
        </Prose>
      </Section>

      <Faq items={FALTAM_FAQS} title="Perguntas sobre a contagem regressiva" />

      <RelatedPages
        pages={["home", "somar", "feriados", "semanas", "anoNovo", "daqui30"]}
        labels={{ home: "Contador de dias", somar: "Data daqui a X dias", feriados: "Próximos feriados" }}
      />

      <NextStep
        title="Planejando com antecedência?"
        text="Descubra a data exata daqui a 30, 60 ou 90 dias, em dias corridos ou úteis."
        href={PAGES.somar.path}
        cta="Somar dias"
      />
    </>
  );
}

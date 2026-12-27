import Link from "next/link";
import { PAGES } from "@/data/pages";
import { SEMANAS_FAQS } from "@/data/faqs";
import { getBuildDay } from "@/lib/build-date";
import { pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { DayCounterTool } from "@/components/tool/DayCounterTool";
import { AdSlot, Faq, JsonLd, NextStep, Prose, RelatedPages, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

export const metadata = pageMetadata("semanas");

export default function SemanasPage() {
  const buildDay = getBuildDay();
  const page = PAGES.semanas;
  return (
    <>
      <JsonLd data={[webPageSchema(page), webApplicationSchema(page, "Calculadora de semanas entre datas")]} />
      <Hero
        overlap
        breadcrumbs={[{ name: "Semanas entre datas", path: page.path }]}
        eyebrow="Calculadora de semanas"
        title="Contar Semanas Entre Datas"
        intro="Veja quantas semanas e dias existem entre duas datas — útil para cronogramas, cursos, treinos e acompanhamento de gestação."
      />
      <ToolOverlap>
        <DayCounterTool buildDay={buildDay} modes={["entre"]} variant="semanas" />
      </ToolOverlap>

      <AdSlot id="semanas-ferramenta" />

      <Section id="como-contar-semanas">
        <Prose>
          <h2 className="!mt-0">Como contar semanas entre datas</h2>
          <p>
            Primeiro contamos os dias entre as duas datas (sem contar o dia inicial). Depois dividimos por 7: a parte inteira é o
            número de semanas completas e o resto são os dias que sobram. O contador faz isso automaticamente e mostra o resultado no
            formato “10 semanas e 3 dias”.
          </p>
          <h3>Exemplo: de 02/03/2026 a 14/05/2026</h3>
          <p>
            Entre segunda-feira, 02/03/2026, e quinta-feira, 14/05/2026, há <strong>73 dias</strong>. Como 73 ÷ 7 = 10 com resto 3,
            são <strong>10 semanas e 3 dias</strong>.
          </p>
          <h3>Exemplo: 40 semanas a partir de uma data</h3>
          <p>
            40 semanas são 280 dias. Somando 280 dias a 02/03/2026, chegamos a <strong>segunda-feira, 07/12/2026</strong>. Esse é o
            raciocínio usado na estimativa da data provável do parto a partir da data da última menstruação — mas é apenas uma
            estimativa. A data e o acompanhamento da gestação devem ser definidos pelo seu médico. Para fazer contas desse tipo, use a
            ferramenta de <Link href={PAGES.somar.path}>somar dias a uma data</Link> com 280 dias, ou a{" "}
            <Link href={PAGES.gravidez.path}>calculadora de gravidez</Link>, que mostra as semanas de gestação, o trimestre e a data
            provável do parto.
          </p>
        </Prose>
      </Section>

      <Section id="erros-semanas">
        <Prose>
          <h2 className="!mt-0">Erros comuns ao contar semanas</h2>
          <ul>
            <li>
              <strong>Confundir semana do calendário com semana de duração.</strong> “Semana 10 do ano” (semana ISO) é diferente de “10
              semanas desde uma data”. Os Fatos rápidos ao lado da ferramenta mostram a semana ISO de hoje.
            </li>
            <li>
              <strong>Contar o dia inicial.</strong> Se você ativar “Contar também o dia inicial”, o total aumenta 1 dia, o que pode
              mudar o número de semanas completas.
            </li>
            <li>
              <strong>Arredondar.</strong> 73 dias não são “10,4 semanas” no sentido usual: são 10 semanas completas e 3 dias.
            </li>
          </ul>
        </Prose>
      </Section>

      <Faq items={SEMANAS_FAQS} title="Perguntas sobre semanas" />

      <RelatedPages
        pages={["home", "somar", "uteis", "faltam", "gravidez", "daqui30"]}
        labels={{ home: "Contar dias entre datas", somar: "Somar semanas ou dias", faltam: "Contagem regressiva para uma data" }}
      />

      <NextStep
        title="Precisa da data final?"
        text="Some dias ou semanas a uma data e veja o dia da semana do resultado."
        href={PAGES.somar.path}
        cta="Somar dias"
      />
    </>
  );
}

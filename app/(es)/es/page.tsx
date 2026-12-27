import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getBuildDay } from "@/lib/build-date";
import { ogImage } from "@/lib/og";
import { siteConfig } from "@/lib/site-config";
import { HREFLANG_LANGUAGES } from "@/lib/hreflang";
import { ContadorEs } from "@/components/tool/es/ContadorEs";
import { JsonLd, Prose, Section } from "@/components/content/blocks";
import { Hero, ToolOverlap } from "@/components/content/visuals";

const URL_ES = `${siteConfig.url}/es/`;
const TITLE = "Contador de Días: Calcula los Días entre Fechas";
const DESCRIPTION =
  "Contador de días gratis. Calcula los días entre dos fechas, cuenta días corridos o hábiles, suma o resta días y descubre cuántos faltan.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL_ES, languages: HREFLANG_LANGUAGES },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: URL_ES,
    siteName: siteConfig.name,
    title: TITLE,
    description: DESCRIPTION,
    images: [ogImage("/es/", TITLE)],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogImage("/es/", TITLE)] },
};

const FAQS = [
  {
    question: "¿Cómo calculo los días entre dos fechas?",
    answer: "Elige la fecha inicial y la fecha final. La calculadora muestra el total de días entre ambas.",
  },
  {
    question: "¿La calculadora tiene en cuenta los años bisiestos?",
    answer: "Sí. El 29 de febrero se incluye cuando corresponde.",
  },
  {
    question: "¿Los días hábiles incluyen el sábado?",
    answer: "Depende del país y del tipo de plazo. Puedes elegir una semana de lunes a viernes o de lunes a sábado.",
  },
  {
    question: "¿El resultado descuenta los feriados?",
    answer: "No. Solo se excluyen los días de descanso de la semana que elijas.",
  },
  {
    question: "¿Qué diferencia hay entre días corridos y días naturales?",
    answer: "En general significan lo mismo: todos los días del calendario. El término cambia según el país.",
  },
  {
    question: "¿Es gratis?",
    answer: "Sí. Puedes usarla gratis y sin registrarte.",
  },
];

const STEPS = [
  "Elige la fecha inicial.",
  "Elige la fecha final.",
  "Selecciona días corridos o días hábiles.",
  "Indica si quieres incluir el día inicial y revisa el resultado.",
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${URL_ES}#webpage`,
    url: URL_ES,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "es",
    isPartOf: { "@id": `${siteConfig.url}/#website` },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Contador de días",
    url: URL_ES,
    description: DESCRIPTION,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    inLanguage: "es",
    isAccessibleForFree: true,
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "es",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  },
];

const code = "rounded bg-field px-1.5 py-0.5 font-mono text-[15px] text-ink";

export default function SpanishHomePage() {
  const buildDay = getBuildDay();
  return (
    <>
      <JsonLd data={jsonLd} />

      <Hero
        home
        overlap
        title="Contador de días entre fechas"
        intro="Elige dos fechas y descubre cuántos días hay entre ellas. Puedes contar días corridos o hábiles, incluir el día inicial y ver el resultado en semanas, meses y años. También puedes sumar o restar días a una fecha."
      />
      <ToolOverlap>
        <ContadorEs buildDay={buildDay} />
      </ToolOverlap>

      <Section id="como-usar" title="Cómo usar el contador de días">
        <Prose>
          <ol>
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Prose>
      </Section>

      <Section id="corridos-habiles" title="¿Días corridos o días hábiles?">
        <Prose>
          <p>
            Los días corridos, también llamados días naturales, incluyen todos los días del calendario. Los días hábiles excluyen los
            días de descanso. En esta calculadora puedes elegir una semana de lunes a viernes o de lunes a sábado.
          </p>
          <p>
            Por ejemplo, del 1 al 12 de junio de 2026, contando ambos días, hay 12 días corridos y 10 días hábiles de lunes a viernes.
          </p>
          <p>
            Si planificas por semanas, ten en cuenta que un año de 365 días equivale a 52 semanas y 1 día. Mira{" "}
            <Link href="/es/blog/cuantas-semanas-tiene-un-ano/">cuántas semanas tiene un año</Link> y qué años llegan a 53.
          </p>
          <p>Esta herramienta no descuenta feriados. Si tu plazo incluye alguno, réstalo del resultado.</p>
        </Prose>
      </Section>

      <Section id="sumar-restar" title="Cómo sumar o restar días a una fecha">
        <Prose>
          <p>
            Abre la opción para sumar o restar días, elige una fecha y escribe la cantidad. Por ejemplo, 30 días después del 10 de marzo
            es el 9 de abril.
          </p>
        </Prose>
      </Section>

      <Section id="cuantos-faltan" title="¿Cuántos días faltan?">
        <Prose>
          <p>
            Elige la fecha de un viaje, examen, cumpleaños o evento y verás cuántos días faltan desde hoy. También puedes usar los accesos
            rápidos para Navidad y Año Nuevo.
          </p>
        </Prose>
      </Section>

      <Section id="excel" title="Cómo contar días en Excel">
        <Prose>
          <p>Escribe la fecha inicial en A1 y la fecha final en B1:</p>
          <ul>
            <li>
              Días corridos: <code className={code}>=DIAS(B1;A1)</code>
            </li>
            <li>
              Días hábiles de lunes a viernes: <code className={code}>=DIAS.LAB(A1;B1)</code>
            </li>
          </ul>
          <p>
            DIAS.LAB incluye la fecha inicial y la final. Según tu configuración regional, quizá debas usar coma en lugar de punto y
            coma.
          </p>
        </Prose>
      </Section>

      <Section id="dia-inicial" title="¿Se cuenta el día inicial?">
        <Prose>
          <p>
            Depende de lo que necesites calcular. Del 1 al 31 de marzo hay 30 días de diferencia, pero son 31 si cuentas también el día
            inicial. Para un plazo legal o un contrato, revisa la norma o el documento correspondiente.
          </p>
        </Prose>
      </Section>

      <Section id="preguntas" title="Preguntas frecuentes">
        <div className="max-w-3xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          {FAQS.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[17px] font-bold text-brand-dark hover:bg-field">
                <h3>{item.question}</h3>
                <Plus className="faq-icon h-5 w-5 shrink-0 text-accent transition-transform" aria-hidden="true" />
              </summary>
              <p className="px-5 pb-5 text-[16px] leading-relaxed text-ink-soft">{item.answer}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  );
}

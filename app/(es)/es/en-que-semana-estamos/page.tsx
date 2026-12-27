import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { getBuildDay } from "@/lib/build-date";
import { ogImage } from "@/lib/og";
import { siteConfig } from "@/lib/site-config";
import { JsonLd, Prose, Section } from "@/components/content/blocks";
import { ToolOverlap } from "@/components/content/visuals";
import { Container } from "@/components/content/blocks";
import { WeekNumberEs, WeekTableEs } from "@/components/tool/es/WeekNumberEs";

const PATH = "/es/en-que-semana-estamos/";
const URL_PAGE = `${siteConfig.url}${PATH}`;
const TITLE = "¿En qué semana estamos? Número de semana de hoy";
const DESCRIPTION =
  "Descubre en qué semana del año estamos hoy y sus fechas de lunes a domingo. Busca el número de semana de cualquier fecha y ve todas las semanas de 2027.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL_PAGE },
  robots: { index: true, follow: true },
  openGraph: { type: "website", locale: "es_ES", url: URL_PAGE, siteName: siteConfig.name, title: TITLE, description: DESCRIPTION, images: [ogImage("/es/en-que-semana-estamos/", TITLE)] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogImage("/es/en-que-semana-estamos/", TITLE)] },
};

const FAQS = [
  {
    question: "¿En qué semana estamos hoy?",
    answer:
      "El número aparece arriba, en «Semana actual», junto con las fechas de lunes a domingo. Se calcula con la fecha de tu dispositivo, así que cambia solo cada lunes.",
  },
  {
    question: "¿Cuántas semanas tiene un año?",
    answer:
      "Según la norma ISO 8601, un año tiene 52 o 53 semanas. 2026 tiene 53 semanas y 2027 tiene 52. Los próximos años con 53 semanas son 2032, 2037 y 2043.",
  },
  {
    question: "¿Cuándo empieza la semana 1 de 2027?",
    answer:
      "La semana 1 de 2027 empieza el lunes 4 de enero y termina el domingo 10 de enero de 2027. Los días 1, 2 y 3 de enero de 2027 pertenecen a la semana 53 de 2026.",
  },
  {
    question: "¿La semana empieza el lunes o el domingo?",
    answer:
      "En la norma ISO 8601, que usa esta página, la semana empieza el lunes. En Estados Unidos y en algunos calendarios y programas empieza el domingo, por eso el número puede ser distinto.",
  },
  {
    question: "¿Por qué el 1 de enero puede estar en la semana 52 o 53?",
    answer:
      "Porque la semana 1 es la que contiene el primer jueves del año. Si el año empieza en viernes, sábado o domingo, esos primeros días todavía cuentan en la última semana del año anterior.",
  },
  {
    question: "¿Cómo saco el número de semana en Excel?",
    answer:
      "Con la fecha en A1, usa =ISO.NUM.DE.SEMANA(A1) para la numeración ISO 8601. La función =NUM.DE.SEMANA(A1) usa por defecto semanas que empiezan en domingo y puede dar otro número.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${URL_PAGE}#webpage`,
    url: URL_PAGE,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "es",
    isPartOf: { "@id": `${siteConfig.url}/#website` },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Número de semana",
    url: URL_PAGE,
    description: DESCRIPTION,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    inLanguage: "es",
    isAccessibleForFree: true,
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${siteConfig.url}/es/` },
      { "@type": "ListItem", position: 2, name: "¿En qué semana estamos?", item: URL_PAGE },
    ],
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

export default function WeekNumberPage() {
  const buildDay = getBuildDay();
  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="hero-pattern pb-32 pt-10 sm:pb-36 sm:pt-14">
        <Container className="text-center">
          <nav aria-label="Ruta de navegación" className="mb-5 flex justify-center">
            <ol className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted">
              <li>
                <Link href="/es/" className="font-semibold text-accent-strong hover:underline">
                  Inicio
                </Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span aria-current="page" className="font-semibold text-ink-soft">
                  ¿En qué semana estamos?
                </span>
              </li>
            </ol>
          </nav>
          <p className="font-display text-sm font-bold uppercase tracking-[0.18em] text-accent sm:text-base">Número de semana de hoy</p>
          <h1 className="mx-auto mt-2 max-w-4xl font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-brand-dark sm:text-5xl">
            ¿En qué semana estamos?
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft sm:text-lg">
            Mira el número de la semana actual, con sus fechas de lunes a domingo y las semanas que faltan para terminar el año. También
            puedes buscar la semana de cualquier fecha o ver qué días corresponden a un número de semana.
          </p>
        </Container>
      </div>
      <ToolOverlap>
        <WeekNumberEs buildDay={buildDay} />
      </ToolOverlap>

      <Section id="como-se-cuenta" title="Cómo se cuentan las semanas del año">
        <Prose>
          <p>
            Esta página usa la norma internacional <strong>ISO 8601</strong>, la numeración habitual en España y en buena parte de
            Europa. Sus reglas son sencillas:
          </p>
          <ul>
            <li>Cada semana empieza el <strong>lunes</strong> y termina el <strong>domingo</strong>.</li>
            <li>
              La <strong>semana 1</strong> es la que contiene el primer jueves del año. Dicho de otro modo, es siempre la semana del 4
              de enero.
            </li>
            <li>Un año tiene <strong>52 o 53 semanas</strong>, nunca semanas incompletas.</li>
          </ul>
          <p>
            Por eso los primeros días de enero pueden pertenecer al año anterior. El viernes 1 de enero de 2027, por ejemplo, está en
            la <strong>semana 53 de 2026</strong>, que va del lunes 28 de diciembre de 2026 al domingo 3 de enero de 2027. La semana 1
            de 2027 empieza el lunes 4 de enero.
          </p>
        </Prose>
      </Section>

      <Section id="lunes-o-domingo" title="¿Semana de lunes a domingo o de domingo a sábado?">
        <Prose>
          <p>
            En Estados Unidos y en algunos calendarios y programas, la semana empieza el <strong>domingo</strong> y la semana 1 es la
            que contiene el 1 de enero, aunque tenga un solo día. Con ese sistema, el número no siempre coincide con el de ISO 8601. En
            2026 solo cambia los domingos. En 2027 la diferencia es mayor: de lunes a sábado el número es una semana más alto que el
            ISO, y los domingos, dos semanas más.
          </p>
          <p>
            Ejemplo: el domingo 27 de diciembre de 2026 es la <strong>semana 52</strong> según ISO 8601, pero la{" "}
            <strong>semana 53</strong> si cuentas las semanas desde el domingo. Y el lunes 4 de enero de 2027 es la semana 1 en ISO 8601,
            pero la semana 2 contando desde el domingo. La herramienta muestra los dos números para que puedas
            comparar con tu agenda, tu empresa o tu escuela.
          </p>
        </Prose>
      </Section>

      <Section id="semanas-53" title="¿Qué años tienen 53 semanas?">
        <Prose>
          <p>
            Un año tiene 53 semanas ISO cuando empieza en jueves, o cuando es bisiesto y empieza en miércoles. Pasa más o menos cada
            cinco o seis años:
          </p>
          <ul>
            <li><strong>2020</strong>: bisiesto que empezó en miércoles.</li>
            <li><strong>2026</strong>: empezó en jueves. Su semana 53 va del 28 de diciembre de 2026 al 3 de enero de 2027.</li>
            <li><strong>2032, 2037 y 2043</strong>: los próximos años con 53 semanas.</li>
          </ul>
          <p>2027 tiene 52 semanas: la última va del lunes 27 de diciembre de 2027 al domingo 2 de enero de 2028.</p>
          <p>
            Para ver las semanas de cada año hasta 2036, las semanas de cada mes y los días laborables, lee{" "}
            <Link href="/es/blog/cuantas-semanas-tiene-un-ano/">¿Cuántas semanas tiene un año?</Link>
          </p>
        </Prose>
      </Section>

      <Section id="calendario" title="Todas las semanas del año" intro="Semanas según ISO 8601, de lunes a domingo. La semana actual aparece resaltada.">
        <WeekTableEs buildDay={buildDay} />
      </Section>

      <Section id="excel" title="Cómo ver el número de semana en Excel">
        <Prose>
          <p>Escribe la fecha en la celda A1 y usa una de estas fórmulas:</p>
          <ul>
            <li>
              Semana ISO 8601 (de lunes a domingo): <code className={code}>=ISO.NUM.DE.SEMANA(A1)</code>
            </li>
            <li>
              Semana que empieza en domingo: <code className={code}>=NUM.DE.SEMANA(A1)</code>
            </li>
          </ul>
          <p>
            Si las dos fórmulas dan números distintos, no es un error: cada una sigue un sistema diferente. Según tu configuración
            regional, quizá debas usar coma en lugar de punto y coma entre argumentos.
          </p>
        </Prose>
      </Section>

      <Section id="contar-dias" title="¿Necesitas contar días entre fechas?">
        <Prose>
          <p>
            Para saber cuántos días o semanas hay entre dos fechas, sumar días a una fecha o ver cuántos días faltan para un evento,
            usa el <Link href="/es/">contador de días</Link>.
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

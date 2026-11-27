import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CalendarCheck, CalendarClock, ChevronRight, Plus, Star } from "lucide-react";
import { PAGES, type PageKey } from "@/data/pages";
import type { FaqItem } from "@/data/faqs";
import { breadcrumbSchema, faqSchema, serializeJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function Section({
  id,
  title,
  intro,
  children,
  className = "",
}: {
  id?: string;
  title?: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mt-20 ${className}`} aria-labelledby={id && title ? `${id}-titulo` : undefined}>
      <Container>
        {title && (
          <h2 id={id ? `${id}-titulo` : undefined} className="font-display text-3xl font-extrabold leading-tight text-brand-dark sm:text-4xl">
            {title}
          </h2>
        )}
        {intro && <div className="mt-3 max-w-3xl text-[17px] leading-relaxed text-ink-soft">{intro}</div>}
        <div className={title || intro ? "mt-8" : ""}>{children}</div>
      </Container>
    </section>
  );
}

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`prose-content max-w-3xl text-[17px] ${className}`}>{children}</div>;
}

export interface Crumb {
  name: string;
  path: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Início", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Trilha de navegação" className="mb-5 flex justify-center">
        <ol className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted">
          {all.map((item, i) => {
            const last = i === all.length - 1;
            return (
              <li key={item.path} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
                {last ? (
                  <span aria-current="page" className="font-semibold text-ink-soft">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="font-semibold text-accent-strong hover:underline">
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(all)} />
    </>
  );
}

export function Faq({ items, title = "Perguntas frequentes", id = "perguntas" }: { items: FaqItem[]; title?: string; id?: string }) {
  return (
    <Section id={id} title={title}>
      <div className="max-w-3xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        {items.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[17px] font-bold text-brand-dark hover:bg-field">
              <h3>{item.question}</h3>
              <Plus className="faq-icon h-5 w-5 shrink-0 text-accent transition-transform" aria-hidden="true" />
            </summary>
            <p className="px-5 pb-5 text-[16px] leading-relaxed text-ink-soft">{item.answer}</p>
          </details>
        ))}
      </div>
      <JsonLd data={faqSchema(items)} />
    </Section>
  );
}

export function RelatedPages({
  pages,
  title = "Páginas relacionadas",
  labels = {},
}: {
  pages: PageKey[];
  title?: string;
  /** Texto âncora personalizado por página (variação de âncoras). */
  labels?: Partial<Record<PageKey, string>>;
}) {
  return (
    <Section id="relacionadas" title={title}>
      <ul className="grid gap-4 md:grid-cols-2">
        {pages.map((key) => {
          const page = PAGES[key];
          return (
            <li key={key}>
              <Link
                href={page.path}
                className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:border-accent"
              >
                <span>
                  <span className="block font-display text-lg font-bold text-brand-dark group-hover:text-accent-strong">
                    {labels[key] ?? page.label}
                  </span>
                  <span className="mt-1 block text-[15px] text-muted">{page.summary}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function NextStep({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <Section>
      <div className="flex flex-col items-start gap-5 rounded-3xl bg-brand-dark p-7 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="font-display text-sm font-bold uppercase tracking-widest text-amber">Próximo passo</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h2>
          <p className="mt-2 text-white/80">{text}</p>
        </div>
        <Link
          href={href}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-amber px-6 font-display font-bold uppercase tracking-wide text-brand-darker hover:brightness-105"
        >
          {cta}
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </Section>
  );
}

/** Espaço reservado para anúncios: não renderiza nada enquanto showAdSlots = false. Altura fixa evita mudança de layout. */
export function AdSlot({ id }: { id: string }) {
  if (!siteConfig.showAdSlots) return null;
  return (
    <Container className="mt-12">
      <div
        id={`ad-${id}`}
        aria-label="Publicidade"
        className="flex min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-line-strong text-xs uppercase tracking-widest text-muted"
      >
        Publicidade
      </div>
    </Container>
  );
}

/** Cartão "Atalhos" da barra lateral da ferramenta. */
export function ShortcutsCard() {
  const items = [
    { href: PAGES.uteis.path, label: "Contar dias úteis", icon: CalendarCheck, plain: false },
    { href: `${PAGES.somar.path}?dias=90`, label: "Data daqui a 90 dias", icon: CalendarClock, plain: true },
    { href: PAGES.feriados.path, label: "Feriados nacionais", icon: Star, plain: false },
  ];
  return (
    <nav aria-labelledby="atalhos" className="rounded-2xl bg-white p-5 shadow-soft">
      <h2 id="atalhos" className="font-display text-lg font-bold text-brand-dark">
        Atalhos
      </h2>
      <ul className="mt-3 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const className = "flex min-h-11 items-center gap-3 rounded-xl px-2 text-[15px] font-semibold text-ink-soft hover:bg-field hover:text-accent-strong";
          const content = (
            <>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              {item.label}
            </>
          );
          return (
            <li key={item.href}>
              {item.plain ? (
                // Link com parâmetro: carregamento completo para a ferramenta ler a URL.
                <a href={item.href} className={className}>
                  {content}
                </a>
              ) : (
                <Link href={item.href} className={className}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

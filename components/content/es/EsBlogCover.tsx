import { MONTHS_ES } from "@/lib/i18n/es";
import { ES_CELL_COLORS, ES_WEEK_HEADERS, esMonthGrid } from "@/lib/blog-es";
import { LogoMark } from "@/components/layout/Logo";

/** Portada de artículo en español (mismo diseño que la del blog en portugués, con calendario de lunes a domingo). */
export function EsBlogCover({
  label,
  month,
  range,
  highlight,
  alt,
  caption,
  decorative = false,
  className = "",
}: {
  label: string;
  month?: { year: number; month: number };
  range: number[];
  highlight: number[];
  alt: string;
  caption?: string;
  /** Na lista de artigos a capa é só decorativa (o título vem logo abaixo). */
  decorative?: boolean;
  className?: string;
}) {
  const weeks = month ? esMonthGrid(month.year, month.month, range, highlight) : [];
  return (
    <figure className={className} aria-hidden={decorative ? true : undefined}>
      <div
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : alt}
        className="@container relative aspect-[1200/630] w-full overflow-hidden rounded-[1.5rem] bg-brand-dark sm:rounded-[2rem]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22'%3E%3Ccircle cx='2' cy='2' r='1.4' fill='%23ffffff' fill-opacity='0.08'/%3E%3C/svg%3E\")",
          }}
        />
        <div aria-hidden="true" className="absolute -right-[8cqw] -top-[14cqw] h-[40cqw] w-[40cqw] rounded-full bg-accent/25" />
        <div aria-hidden="true" className="relative flex h-full items-center gap-[5cqw] px-[6cqw]">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[2.1cqw] font-bold uppercase tracking-[0.18em] text-amber">Blog · Contador de Dias</p>
            <p className="mt-[1.5cqw] font-display text-[6.2cqw] font-black uppercase leading-[0.95] text-white">{label}</p>
            <p className="mt-[2.5cqw] inline-flex items-center gap-[1cqw] rounded-full bg-white/10 px-[1.8cqw] py-[0.7cqw] text-[1.8cqw] font-semibold text-white/85">
              contadordediases.com
            </p>
          </div>
          <div className="w-[36cqw] shrink-0 -rotate-3 rounded-[2.4cqw] bg-white p-[1.8cqw] shadow-[1.2cqw_1.2cqw_0_#f5b301]">
            {month ? (
              <div className="flex flex-col gap-[0.6cqw]">
                <p className="rounded-[1.2cqw] bg-brand-dark py-[0.9cqw] text-center font-display text-[2.2cqw] font-extrabold uppercase tracking-wide text-white">
                  {MONTHS_ES[month.month - 1]} {month.year}
                </p>
                <div className="grid grid-cols-7 gap-[0.6cqw] text-center">
                  {ES_WEEK_HEADERS.map((h) => (
                    <span key={h} className="text-[1.5cqw] font-bold text-muted">
                      {h}
                    </span>
                  ))}
                  {weeks.flat().map((cell, i) =>
                    cell ? (
                      <span
                        key={i}
                        className="flex aspect-square items-center justify-center rounded-[0.8cqw] text-[1.7cqw] font-bold"
                        style={{ background: ES_CELL_COLORS[cell.kind].bg, color: ES_CELL_COLORS[cell.kind].fg }}
                      >
                        {cell.day}
                      </span>
                    ) : (
                      <span key={i} />
                    ),
                  )}
                </div>
              </div>
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-[1.6cqw] bg-tool-bg">
                <LogoMark className="h-[22cqw] w-[22cqw]" />
              </div>
            )}
          </div>
        </div>
      </div>
      {caption && !decorative && <figcaption className="mt-3 text-center text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

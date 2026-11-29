import { MONTHS } from "@/lib/dates";
import { CELL_COLORS, monthGrid } from "@/lib/month-grid";
import { LogoMark } from "@/components/layout/Logo";

const WEEK_HEADERS = ["D", "S", "T", "Q", "Q", "S", "S"];

/** Calendário do mês desenhado em HTML (tamanhos em cqw: acompanha a largura da capa). */
function CoverCalendar({ year, month }: { year: number; month: number }) {
  const weeks = monthGrid(year, month);
  return (
    <div className="flex flex-col gap-[0.6cqw]">
      <p className="rounded-[1.2cqw] bg-brand-dark py-[0.9cqw] text-center font-display text-[2.2cqw] font-extrabold uppercase tracking-wide text-white">
        {MONTHS[month - 1]} {year}
      </p>
      <div className="grid grid-cols-7 gap-[0.6cqw] text-center">
        {WEEK_HEADERS.map((h, i) => (
          <span key={i} className="text-[1.5cqw] font-bold text-muted">
            {h}
          </span>
        ))}
        {weeks.flat().map((cell, i) =>
          cell ? (
            <span
              key={i}
              className="flex aspect-square items-center justify-center rounded-[0.8cqw] text-[1.7cqw] font-bold"
              style={{ background: CELL_COLORS[cell.kind].bg, color: CELL_COLORS[cell.kind].fg }}
            >
              {cell.day}
            </span>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
    </div>
  );
}

/**
 * Capa do artigo (sem fotos de banco de imagens): faixa verde com o tema do artigo
 * e, quando informado, o calendário real do mês com os feriados destacados.
 */
export function BlogCover({
  label,
  month,
  alt,
  caption,
  showCaption = true,
  className = "",
}: {
  label: string;
  month?: { year: number; month: number };
  /** Texto alternativo: descreve a imagem. */
  alt?: string;
  /** Legenda visível: explica a imagem (não repete o alt). */
  caption?: string;
  showCaption?: boolean;
  className?: string;
}) {
  return (
    <figure className={className} aria-hidden={showCaption ? undefined : true}>
      <div
        role={showCaption ? "img" : undefined}
        aria-label={showCaption ? (alt ?? `Capa “${label}”.`) : undefined}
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
              <CoverCalendar year={month.year} month={month.month} />
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-[1.6cqw] bg-tool-bg">
                <LogoMark className="h-[22cqw] w-[22cqw]" />
              </div>
            )}
          </div>
        </div>
      </div>
      {showCaption && caption && <figcaption className="mt-3 text-center text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

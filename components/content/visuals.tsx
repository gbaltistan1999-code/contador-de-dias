import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { fromCivil, daysInMonth, weekday, MONTHS } from "@/lib/dates";
import { nationalHolidays } from "@/lib/holidays";
import { Breadcrumbs, Container, type Crumb } from "./blocks";

/* ---------- Hero ---------- */

export function Hero({
  title,
  eyebrow,
  intro,
  breadcrumbs,
  overlap = false,
  home = false,
  meta,
}: {
  title: string;
  eyebrow?: string;
  intro?: ReactNode;
  breadcrumbs?: Crumb[];
  overlap?: boolean;
  home?: boolean;
  meta?: ReactNode;
}) {
  return (
    <div className={`hero-pattern ${overlap ? "pb-32 sm:pb-36" : "pb-14"} pt-10 sm:pt-14`}>
      <Container className="text-center">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        {eyebrow && <p className="font-display text-sm font-bold uppercase tracking-[0.18em] text-accent sm:text-base">{eyebrow}</p>}
        <h1
          className={`mx-auto mt-2 max-w-4xl font-display font-black uppercase leading-[0.95] tracking-tight text-brand-dark ${
            home ? "text-4xl sm:text-6xl" : "text-3xl sm:text-5xl"
          }`}
        >
          {title}
        </h1>
        {intro && <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft sm:text-lg">{intro}</p>}
        {meta && <div className="mt-4 text-sm text-muted">{meta}</div>}
      </Container>
    </div>
  );
}

/** Envolve a ferramenta sobrepondo o hero. */
export function ToolOverlap({ children }: { children: ReactNode }) {
  return <Container className="relative -mt-24">{children}</Container>;
}

/* ---------- Passos ---------- */

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:pt-8">
      {steps.map((step, i) => {
        const dark = i % 2 === 1;
        return (
          <li
            key={step.title}
            className={`rounded-3xl p-6 ${
              dark ? "bg-brand-dark text-white shadow-soft lg:-translate-y-8" : "border border-line bg-white text-ink"
            }`}
          >
            <span
              className={`inline-block rounded-full px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wider ${
                dark ? "bg-white text-brand-dark" : "bg-brand-dark text-white"
              }`}
            >
              Passo {i + 1}
            </span>
            <h3 className={`mt-4 font-display text-xl font-bold leading-snug ${dark ? "text-white" : "text-brand-dark"}`}>{step.title}</h3>
            <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-white/80" : "text-ink-soft"}`}>{step.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Seção dividida ---------- */

export function Split({ children, visual, reverse = false }: { children: ReactNode; visual: ReactNode; reverse?: boolean }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <div className={`min-w-0 ${reverse ? "lg:order-2" : ""}`}>{children}</div>
      <div className={`min-w-0 ${reverse ? "lg:order-1" : ""}`}>{visual}</div>
    </div>
  );
}

export function VisualFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <figure className="rounded-[2rem] bg-tool-bg p-5 sm:p-8" aria-label={label}>
      {children}
    </figure>
  );
}

export function Ribbon({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block -skew-x-6 bg-brand-dark px-4 py-1.5 shadow-[5px_5px_0_var(--color-amber)]">
      <span className="inline-block skew-x-6 font-display text-sm font-bold italic uppercase tracking-wide text-white">{children}</span>
    </span>
  );
}

export function IconItem({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 pt-1.5 text-[16px] leading-relaxed text-ink-soft">{children}</div>
    </li>
  );
}

export function UseCaseCard({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <li className="rounded-3xl border border-line bg-white p-6 shadow-soft">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-dark text-amber">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-xl font-bold text-brand-dark">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{children}</p>
    </li>
  );
}

/* ---------- Mockups estáticos ---------- */

export function ToolPreview() {
  const rows = [
    ["Número de semanas", "1.444 semanas e 5 dias"],
    ["Período", "27 anos, 8 meses e 6 dias"],
    ["Data inicial", "quinta-feira, 14 de maio de 1998"],
    ["Data final", "terça-feira, 20 de janeiro de 2026"],
  ];
  return (
    <VisualFrame label="Exemplo de resultado do contador de dias">
      <div className="overflow-hidden rounded-2xl bg-white shadow-soft" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-line bg-field px-5 py-3">
          <span className="font-display font-bold text-brand-dark">Resultado</span>
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber" />
          </span>
        </div>
        <div className="p-5">
          <div className="rounded-xl bg-accent-soft p-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-strong">Número de dias</p>
            <p className="font-display text-4xl font-extrabold text-brand-dark">10.113 dias</p>
            <p className="text-sm text-ink-soft">14/05/1998 → 20/01/2026</p>
          </div>
          <dl className="mt-3 overflow-hidden rounded-xl border border-line text-sm">
            {rows.map(([label, value], i) => (
              <div key={label} className={`flex justify-between gap-3 px-3 py-2 ${i % 2 ? "bg-field" : "bg-white"}`}>
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </VisualFrame>
  );
}

export function SpreadsheetMock() {
  const cells: [string, string, string][] = [
    ["1", "14/05/1998", "Data inicial"],
    ["2", "", ""],
    ["3", "20/01/2026", "Data final"],
    ["4", "", ""],
    ["5", "10113", "=DIAS(A3; A1)"],
  ];
  return (
    <VisualFrame label="Exemplo de planilha com a função DIAS">
      <div className="overflow-hidden rounded-2xl border border-line bg-white font-mono text-[13px] shadow-soft sm:text-sm" aria-hidden="true">
        <div className="flex items-center gap-2 border-b border-line bg-field px-3 py-2">
          <span className="rounded bg-white px-2 py-0.5 font-semibold text-muted">A5</span>
          <span className="font-semibold italic text-accent-strong">fx</span>
          <span className="truncate text-ink">=DIAS(A3; A1)</span>
        </div>
        <div className="grid grid-cols-[2.25rem_1fr_1fr]">
          <div className="border-b border-r border-line bg-field" />
          <div className="border-b border-r border-line bg-field py-1 text-center font-semibold text-muted">A</div>
          <div className="border-b border-line bg-field py-1 text-center font-semibold text-muted">B</div>
          {cells.map(([row, a, b]) => (
            <div key={row} className="contents">
              <div className="border-b border-r border-line bg-field py-2 text-center text-muted">{row}</div>
              <div
                className={`border-b border-r border-line px-2 py-2 ${row === "5" ? "bg-accent-soft font-bold text-brand-dark ring-2 ring-inset ring-accent" : ""}`}
              >
                {a}
              </div>
              <div className="truncate border-b border-line px-2 py-2 text-muted">{b}</div>
            </div>
          ))}
        </div>
      </div>
    </VisualFrame>
  );
}

export function CurvedCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
      <div className="relative bg-brand-dark px-6 pb-14 pt-8 text-center">
        <h3 className="font-display text-2xl font-extrabold text-white">{title}</h3>
        <svg className="absolute inset-x-0 -bottom-px h-10 w-full" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 C 120 0, 280 0, 400 40 Z" fill="#ffffff" />
        </svg>
      </div>
      <div className="px-6 pb-8 pt-2 sm:px-8">{children}</div>
    </div>
  );
}

export function NumberedPoint({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber font-display font-extrabold text-brand-darker">
        {n}
      </span>
      <div className="min-w-0 pt-1 text-[16px] leading-relaxed text-ink-soft">{children}</div>
    </li>
  );
}

/** Calendário mensal em SVG, gerado a partir das funções de datas (fins de semana e feriados reais). */
export function CalendarIllustration({ year, month }: { year: number; month: number }) {
  const first = fromCivil(year, month, 1);
  const total = daysInMonth(year, month);
  const offset = weekday(first); // domingo = 0
  const holidays = new Set(nationalHolidays(year).filter((h) => h.kind === "feriado").map((h) => h.date));
  const cell = 44;
  const top = 76;
  const rows = Math.ceil((offset + total) / 7);
  const height = top + rows * cell + 14;
  const headers = ["D", "S", "T", "Q", "Q", "S", "S"];

  return (
    <svg viewBox={`0 0 ${7 * cell + 16} ${height}`} className="h-auto w-full max-w-sm" role="img" aria-label={`Calendário de ${MONTHS[month - 1]} de ${year}`}>
      <rect x="0" y="0" width={7 * cell + 16} height={height} rx="22" fill="#ffffff" />
      <rect x="0" y="0" width={7 * cell + 16} height="44" rx="22" fill="#0c3b2e" />
      <rect x="0" y="24" width={7 * cell + 16} height="20" fill="#0c3b2e" />
      <text x={(7 * cell + 16) / 2} y="29" textAnchor="middle" fontSize="16" fontWeight="800" fill="#ffffff" fontFamily="Saira Variable, system-ui">
        {MONTHS[month - 1].toUpperCase()} {year}
      </text>
      {headers.map((h, i) => (
        <text key={i} x={8 + i * cell + cell / 2} y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5f6b65">
          {h}
        </text>
      ))}
      {Array.from({ length: total }, (_, i) => {
        const day = first + i;
        const position = offset + i;
        const col = position % 7;
        const row = Math.floor(position / 7);
        const weekend = col === 0 || col === 6;
        const holiday = holidays.has(day);
        const fill = holiday ? "#f5b301" : weekend ? "#edf2ef" : "#e6f4ec";
        const color = holiday ? "#082a20" : weekend ? "#5f6b65" : "#0b5e3d";
        return (
          <g key={i}>
            <rect x={8 + col * cell + 3} y={top + row * cell + 3} width={cell - 6} height={cell - 6} rx="9" fill={fill} />
            <text x={8 + col * cell + cell / 2} y={top + row * cell + cell / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={color}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function CalendarLegend() {
  const items = [
    ["#e6f4ec", "Dia útil"],
    ["#edf2ef", "Fim de semana"],
    ["#f5b301", "Feriado nacional"],
  ];
  return (
    <ul className="mt-4 flex flex-wrap gap-4 text-sm text-ink-soft">
      {items.map(([color, label]) => (
        <li key={label} className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-line" style={{ background: color }} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

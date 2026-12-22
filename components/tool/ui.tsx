"use client";

import { forwardRef, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { AlertTriangle, ArrowRight, CalendarCheck, CalendarDays, Check, Copy, FileDown, Info, Link2, MessageCircle } from "lucide-react";
import { buildToolUrl, whatsappUrl, withSlash } from "@/lib/links";
import { siteConfig } from "@/lib/site-config";
import { STATES, STATE_NOTES, isUF, type UF } from "@/lib/state-holidays";

/* ---------- Cartão de entrada ---------- */

export function InputCard({ title, onClear, children }: { title: string; onClear?: () => void; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-soft sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-dark">
          <Info className="h-5 w-5 text-accent" aria-hidden="true" />
          {title}
        </h2>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="min-h-11 rounded-lg px-2 text-sm font-semibold text-accent-strong underline-offset-4 hover:underline"
          >
            Limpar
          </button>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted";
export const inputClass =
  "h-12 w-full min-w-0 rounded-xl border border-line bg-field px-3 text-base text-ink outline-none transition focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/25 aria-[invalid=true]:border-red-600";

export function FieldError({ id, message }: { id: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-red-700">
      {message}
    </p>
  );
}

export function DateField({
  label,
  value,
  onChange,
  onToday,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onToday?: () => void;
  error?: string | null;
  hint?: string;
}) {
  const id = useId();
  const errorId = `${id}-erro`;
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="date"
          min="1000-01-01"
          max="9999-12-31"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={inputClass}
        />
        {onToday && (
          <button
            type="button"
            onClick={onToday}
            className="h-12 shrink-0 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-accent-strong hover:border-accent"
          >
            Hoje
          </button>
        )}
      </div>
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function Switch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-d` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-accent" : "bg-line-strong"
        }`}
      >
        <span className="sr-only">{label}</span>
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-[15px] font-semibold text-ink">
          {label}
        </label>
        {description && (
          <p id={`${id}-d`} className="mt-0.5 text-sm leading-snug text-muted">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- Estado (feriados estaduais) ---------- */

/** Lê a UF do parâmetro ?uf= da URL (ou null para só feriados nacionais). */
export function ufFromParam(value: string | null): UF | null {
  return isUF(value) ? (value.toUpperCase() as UF) : null;
}

export function StateSelect({ value, onChange }: { value: UF | null; onChange: (value: UF | null) => void }) {
  const id = useId();
  const note = value ? STATE_NOTES[value] : null;
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        Feriados estaduais
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange(isUF(e.target.value) ? (e.target.value as UF) : null)}
        aria-describedby={`${id}-d`}
        className={inputClass}
      >
        <option value="">Só feriados nacionais</option>
        {STATES.map((s) => (
          <option key={s.uf} value={s.uf}>
            {s.name} ({s.uf})
          </option>
        ))}
      </select>
      <p id={`${id}-d`} className="mt-1.5 text-xs leading-snug text-muted">
        {note ? `${note} ` : ""}
        Entram os feriados estaduais previstos em lei. Feriados municipais não entram, e o governo do estado ou o tribunal pode
        mudar datas por decreto ou portaria.
      </p>
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id}>
      <span id={id} className={labelClass}>
        {label}
      </span>
      <div className="grid gap-1 rounded-xl bg-field p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`min-h-11 rounded-lg px-2 text-sm font-semibold transition ${
                active ? "bg-white text-accent-strong shadow-soft" : "text-ink-soft hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Pills<T extends string>({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onSelect: (value: T) => void;
}) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.value)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition ${
                active ? "border-accent bg-accent text-white" : "border-line bg-white text-ink-soft hover:border-accent hover:text-accent-strong"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Notice({ tone = "amber", children }: { tone?: "amber" | "info"; children: ReactNode }) {
  return (
    <div
      className={`flex gap-2.5 rounded-xl p-3 text-sm leading-snug ${
        tone === "amber" ? "bg-amber-soft text-ink" : "bg-accent-soft text-ink"
      }`}
    >
      {tone === "amber" ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6100]" aria-hidden="true" />
      ) : (
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function ShowResultButton({ target, onClick }: { target: RefObject<HTMLDivElement | null>; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        const el = target.current;
        if (!el) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        el.focus({ preventScroll: true });
      }}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-accent font-display text-lg font-bold text-white shadow-glow transition hover:bg-accent-strong"
    >
      <ArrowRight className="h-5 w-5" aria-hidden="true" />
      Mostrar resultado
    </button>
  );
}

/* ---------- Cartão de resultado ---------- */

type CopyStatus = { kind: "ok" | "erro"; text: string } | null;

async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function ResultActions({ summary, params }: { summary: string | null; params: Record<string, string | undefined> }) {
  const pathname = withSlash(usePathname() || "/");
  const [status, setStatus] = useState<CopyStatus>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = (next: CopyStatus) => {
    setStatus(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(null), 3000);
  };

  const shareLink = buildToolUrl(siteConfig.url, pathname, params);
  const disabled = !summary;
  const btn =
    "inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[13px] font-semibold transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex flex-col items-start gap-1 @lg:items-end">
      <div className="flex flex-wrap gap-1.5 @lg:justify-end">
        {disabled ? (
          <span className={`${btn} text-whatsapp opacity-50`} aria-disabled="true">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </span>
        ) : (
          <a
            href={whatsappUrl(`${summary}\n${shareLink}`)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} text-whatsapp`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
        <button
          type="button"
          disabled={disabled}
          className={`${btn} text-ink-soft`}
          onClick={async () => {
            const url = buildToolUrl(window.location.origin, window.location.pathname, params);
            show((await copyText(url)) ? { kind: "ok", text: "Link copiado!" } : { kind: "erro", text: "Não foi possível copiar o link. Copie pela barra de endereço." });
          }}
        >
          <Link2 className="h-4 w-4" aria-hidden="true" />
          Copiar link
        </button>
        <button
          type="button"
          disabled={disabled}
          className={`${btn} text-ink-soft`}
          onClick={async () => {
            if (!summary) return;
            show((await copyText(summary)) ? { kind: "ok", text: "Resultado copiado!" } : { kind: "erro", text: "Não foi possível copiar. Selecione o texto e copie manualmente." });
          }}
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copiar resultado
        </button>
        <button
          type="button"
          disabled={disabled}
          className={`${btn} text-ink-soft`}
          title="Abre a janela de impressão: escolha “Salvar como PDF”"
          onClick={(e) => {
            // Imprime só este cartão de resultado (o navegador oferece "Salvar como PDF"). Sem biblioteca extra.
            const card = e.currentTarget.closest<HTMLElement>("[data-result-card]");
            if (!card) return;
            document.getElementById("print-root")?.remove();
            const root = document.createElement("div");
            root.id = "print-root";
            const header = document.createElement("p");
            header.className = "print-brand";
            header.textContent = `${siteConfig.name} · ${siteConfig.url.replace("https://", "")}`;
            const footer = document.createElement("p");
            footer.className = "print-note";
            footer.textContent = `Gerado em ${new Date().toLocaleDateString("pt-BR")}. Resultado informativo: confirme prazos importantes. Link: ${buildToolUrl(siteConfig.url, pathname, params)}`;
            root.append(header, card.cloneNode(true), footer);
            document.body.append(root);
            document.documentElement.setAttribute("data-printing", "");
            const cleanup = () => {
              root.remove();
              document.documentElement.removeAttribute("data-printing");
              window.removeEventListener("afterprint", cleanup);
            };
            window.addEventListener("afterprint", cleanup);
            window.print();
          }}
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          Salvar PDF
        </button>
      </div>
      <p role="status" aria-live="polite" className={`min-h-5 text-xs font-semibold ${status?.kind === "erro" ? "text-red-700" : "text-accent-strong"}`}>
        {status && (
          <span className="inline-flex items-center gap-1">
            {status.kind === "ok" && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            {status.text}
          </span>
        )}
      </p>
    </div>
  );
}

export const ResultCard = forwardRef<
  HTMLDivElement,
  { actions?: ReactNode; srSummary: string; children: ReactNode; title?: string }
>(function ResultCard({ actions, srSummary, children, title = "Resultado" }, ref) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-result-card=""
      className="@container overflow-hidden rounded-2xl bg-white shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="flex flex-col gap-2 border-b border-line bg-field px-4 py-3 @lg:flex-row @lg:items-start @lg:justify-between sm:px-6">
        <h2 className="pt-2 font-display text-lg font-bold text-brand-dark">{title}</h2>
        <div data-print-hide="">{actions}</div>
      </div>
      <p className="sr-only" aria-live="polite">
        {srSummary}
      </p>
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
});

export function Highlight({ label, value, sub }: { label: string; value: string; sub?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-success/20 bg-success-soft p-5 text-center sm:p-6">
      <CalendarCheck
        className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-success/10"
        aria-hidden="true"
      />
      <p className="relative text-xs font-semibold uppercase tracking-wider text-success-strong">{label}</p>
      <p className="relative mt-1 break-words font-display text-4xl font-extrabold leading-tight text-success-strong sm:text-5xl">{value}</p>
      {sub && <div className="relative mt-1.5 text-[15px] text-ink-soft">{sub}</div>}
    </div>
  );
}

/**
 * Linha do tempo do período: início → fim, com o total no meio e, se informada,
 * a divisão proporcional entre dias úteis, fins de semana e feriados.
 */
export function Timeline({
  start,
  end,
  total,
  parts,
}: {
  start: { label: string; date: string; sub?: string };
  end: { label: string; date: string; sub?: string };
  total: string;
  parts?: { label: string; value: number; className: string }[];
}) {
  const sum = parts?.reduce((s, p) => s + p.value, 0) ?? 0;
  const shown = parts?.filter((p) => p.value > 0) ?? [];
  return (
    <figure className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
      <figcaption className="text-xs font-semibold uppercase tracking-wider text-muted">Linha do tempo</figcaption>
      <div className="relative mt-4 px-2">
        <div className="absolute inset-x-2 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gradient-to-r from-accent to-success" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          <span className="h-4 w-4 rounded-full border-[3px] border-white bg-accent shadow ring-2 ring-accent" aria-hidden="true" />
          <span className="rounded-full bg-success px-3 py-1 font-display text-sm font-bold text-white shadow-[0_4px_12px_-4px_rgb(21_128_61/0.6)]">
            {total}
          </span>
          <span className="h-4 w-4 rounded-full border-[3px] border-white bg-success shadow ring-2 ring-success" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-3 flex justify-between gap-4 text-sm">
        <div>
          <p className="text-xs text-muted">{start.label}</p>
          <p className="font-semibold tabular-nums text-ink">{start.date}</p>
          {start.sub && <p className="text-xs text-muted">{start.sub}</p>}
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">{end.label}</p>
          <p className="font-semibold tabular-nums text-ink">{end.date}</p>
          {end.sub && <p className="text-xs text-muted">{end.sub}</p>}
        </div>
      </div>
      {sum > 0 && shown.length > 1 && (
        <div className="mt-4">
          <div className="flex h-3 overflow-hidden rounded-full bg-field" aria-hidden="true">
            {shown.map((p) => (
              <span key={p.label} className={p.className} style={{ width: `${(p.value / sum) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
            {shown.map((p) => (
              <li key={p.label} className="inline-flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${p.className}`} aria-hidden="true" />
                {p.label}: <strong className="font-semibold text-ink">{p.value}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}

export function Rows({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="mt-4 overflow-hidden rounded-xl border border-line">
      {rows.map((row, i) => (
        <div
          key={row.label}
          className={`flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 ${i % 2 ? "bg-field" : "bg-white"}`}
        >
          <dt className="text-sm text-muted">{row.label}</dt>
          <dd className="text-[15px] font-semibold text-ink sm:text-right">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center text-muted">
      <CalendarDays className="h-12 w-12 text-line-strong" aria-hidden="true" />
      <p className="max-w-xs text-[15px]">{message}</p>
    </div>
  );
}

export function PrivacyLine() {
  return (
    <p className="mt-3 px-1 text-center text-sm text-muted">
      Os cálculos são feitos no seu navegador. Nenhuma data é enviada ou armazenada. Não é preciso cadastro.
    </p>
  );
}

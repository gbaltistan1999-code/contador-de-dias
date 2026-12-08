"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeftRight, Briefcase, Minus, Plus, Sigma, Trash2, type LucideIcon } from "lucide-react";
import {
  formatDecimalHours,
  formatHM,
  formatHMLong,
  formatHMS,
  formatHMSLong,
  parseClock,
  parseDecimalHours,
  parseDuration,
  parseTimeParts,
  workedTime,
} from "@/lib/hours";
import {
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  Notice,
  PrivacyLine,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
  inputClass,
  labelClass,
} from "./ui";
import { formatInt, plural } from "@/lib/format";
import { useSearch } from "./useToday";

type HoursMode = "trabalhadas" | "somar" | "converter";

const MODES: { id: HoursMode; icon: LucideIcon; short: string; full: string }[] = [
  { id: "trabalhadas", icon: Briefcase, short: "Trabalhadas", full: "Horas trabalhadas" },
  { id: "somar", icon: Sigma, short: "Somar", full: "Somar e subtrair" },
  { id: "converter", icon: ArrowLeftRight, short: "Decimal", full: "Horas em decimal" },
];

/* ---------- campos ---------- */

function ClockField({ label, value, onChange, error, optional }: { label: string; value: string; onChange: (v: string) => void; error?: string | null; optional?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional && <span className="ml-1 normal-case tracking-normal text-muted">(opcional)</span>}
      </label>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-erro` : undefined}
        className={inputClass}
      />
      <FieldError id={`${id}-erro`} message={error} />
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  hint,
  inputMode = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  placeholder?: string;
  hint?: string;
  inputMode?: "text" | "decimal" | "numeric";
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-erro` : undefined}
        className={inputClass}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      <FieldError id={`${id}-erro`} message={error} />
    </div>
  );
}

/* ---------- modo: horas trabalhadas ---------- */

function WorkedHours({ params }: { params: URLSearchParams }) {
  const [inputs, setInputs] = useState<Record<string, string | null>>({});
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const get = (key: string, fallback = "") => inputs[key] ?? params.get(key) ?? fallback;
  const set = (key: string) => (v: string) => setInputs((s) => ({ ...s, [key]: v }));

  const entradaV = get("entrada");
  const saidaV = get("saida");
  const iniV = get("ini");
  const fimV = get("fim");
  const jornadaV = get("jornada", "8:00");

  const entrada = parseClock(entradaV);
  const saida = parseClock(saidaV);
  const ini = parseClock(iniV);
  const fim = parseClock(fimV);
  const jornada = jornadaV.trim() ? parseDuration(jornadaV) : null;

  const showErr = (r: { ok: boolean; empty?: boolean; error?: string }) => (r.ok || (r.empty && !showEmptyErrors) ? null : (r as { error: string }).error);
  let breakError: string | null = null;
  if (Boolean(iniV.trim()) !== Boolean(fimV.trim())) {
    breakError = "Preencha o início e o fim do intervalo, ou deixe os dois em branco.";
  }

  let summary: string | null = null;
  let content: ReactNode = null;

  if (entrada.ok && saida.ok && !breakError) {
    const result = workedTime(entrada.value, saida.value, ini.ok ? ini.value : undefined, fim.ok ? fim.value : undefined);
    if (!result.ok) {
      breakError = result.error;
    } else {
      const r = result.value;
      summary = `De ${entradaV} a ${saidaV}${r.breakMinutes ? `, com ${formatHM(r.breakMinutes)} de intervalo` : ""}: ${formatHM(r.worked)} trabalhadas (${formatDecimalHours(r.worked)} em decimal).`;
      const diff = jornada && jornada.ok ? r.worked - jornada.value : null;
      const notes: ReactNode[] = [];
      if (r.overnight) notes.push("A saída é menor que a entrada, por isso o cálculo considera que o expediente passou da meia-noite.");
      if (r.worked > 360 && r.breakMinutes < 60)
        notes.push("Pela CLT (art. 71), jornadas acima de 6 horas exigem intervalo de pelo menos 1 hora. Acordo ou convenção coletiva pode reduzi-lo para 30 minutos.");
      else if (r.worked > 240 && r.worked <= 360 && r.breakMinutes < 15)
        notes.push("Pela CLT (art. 71, § 1º), jornadas de mais de 4 até 6 horas exigem intervalo de 15 minutos.");
      if (diff !== null && diff > 120) notes.push("Pela CLT (art. 59), as horas extras não devem passar de 2 por dia, salvo exceções previstas em lei.");

      content = (
        <>
          <Highlight label="Horas trabalhadas" value={formatHM(r.worked)} sub={`${formatHMLong(r.worked)} · ${formatDecimalHours(r.worked)} em decimal`} />
          {notes.length > 0 && (
            <div className="mt-4 space-y-2">
              {notes.map((n, i) => (
                <Notice key={i} tone={i === 0 && r.overnight ? "info" : "amber"}>
                  {n}
                </Notice>
              ))}
            </div>
          )}
          <Rows
            rows={[
              { label: "Da entrada à saída", value: formatHM(r.span) },
              { label: "Intervalo", value: r.breakMinutes ? formatHM(r.breakMinutes) : "sem intervalo" },
              { label: "Horas trabalhadas", value: `${formatHM(r.worked)} (${formatDecimalHours(r.worked)} h)` },
              ...(diff !== null && jornada?.ok
                ? [
                    {
                      label: `Em relação à jornada de ${formatHM(jornada.value)}`,
                      value: diff === 0 ? "exatamente a jornada" : diff > 0 ? `${formatHM(diff)} a mais (hora extra)` : `${formatHM(-diff)} a menos`,
                    },
                  ]
                : []),
            ]}
          />
        </>
      );
    }
  }

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Informe os horários"
        onClear={() => {
          setShowEmptyErrors(false);
          setInputs({ entrada: "", saida: "", ini: "", fim: "", jornada: "8:00" });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ClockField label="Entrada" value={entradaV} onChange={set("entrada")} error={showErr(entrada)} />
          <ClockField label="Saída" value={saidaV} onChange={set("saida")} error={showErr(saida)} />
          <ClockField label="Início do intervalo" value={iniV} onChange={set("ini")} optional />
          <ClockField label="Fim do intervalo" value={fimV} onChange={set("fim")} optional />
        </div>
        <FieldError id="intervalo-erro" message={breakError} />
        <TextField
          label="Jornada do dia (para ver hora extra)"
          value={jornadaV}
          onChange={set("jornada")}
          error={jornada && !jornada.ok && !jornada.empty ? jornada.error : null}
          placeholder="8:00"
          hint="Ex.: 8:00, 6:00 ou 8:48. Deixe em branco se não quiser comparar."
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{ modo: "trabalhadas", entrada: entradaV || undefined, saida: saidaV || undefined, ini: iniV || undefined, fim: fimV || undefined, jornada: jornadaV && jornadaV !== "8:00" ? jornadaV : undefined }}
          />
        }
      >
        {content ?? <EmptyState message="Informe a entrada e a saída para ver as horas trabalhadas." />}
      </ResultCard>
    </div>
  );
}

/* ---------- modo: somar e subtrair ---------- */

interface Line {
  id: number;
  sign: 1 | -1;
  h: string;
  m: string;
  s: string;
}

const emptyLine = (id: number, sign: 1 | -1 = 1): Line => ({ id, sign, h: "", m: "", s: "" });

/** Lê o parâmetro t=8:30,-1:15:30 (horas:minutos ou horas:minutos:segundos). */
function parseLinesParam(raw: string | null): Line[] | null {
  if (!raw) return null;
  const parts = raw.split(",").filter(Boolean).slice(0, 50);
  if (!parts.length) return null;
  return parts.map((p, i) => {
    const [h = "", m = "", s = ""] = p.replace(/^[+-]/, "").split(":");
    const strip = (v: string) => (v ? String(Number(v) || 0) : "");
    return { id: i, sign: p.startsWith("-") ? -1 : 1, h: strip(h), m: strip(m), s: strip(s) };
  });
}

const UNITS = [
  { key: "h", label: "h", name: "horas" },
  { key: "m", label: "m", name: "minutos" },
  { key: "s", label: "s", name: "segundos" },
] as const;

function SumHours({ params }: { params: URLSearchParams }) {
  const initial = useMemo(() => parseLinesParam(params.get("t")) ?? [emptyLine(0), emptyLine(1)], [params]);
  const [linesInput, setLines] = useState<Line[] | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const lines = linesInput ?? initial;

  const update = (id: number, patch: Partial<Line>) => setLines(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const nextId = () => Math.max(...lines.map((l) => l.id)) + 1;

  const parsed = lines.map((l) => ({ line: l, result: parseTimeParts(l.h, l.m, l.s) }));
  const filled = parsed.filter((p) => p.result.ok) as { line: Line; result: { ok: true; value: number } }[];
  const hasInvalid = parsed.some((p) => !p.result.ok && !p.result.empty);
  const usesSeconds = filled.some((p) => p.result.value % 60 !== 0);
  const fmt = (sec: number) => (usesSeconds ? formatHMS(sec) : formatHM(sec / 60));

  let summary: string | null = null;
  let content: ReactNode = null;
  if (filled.length > 0 && !hasInvalid) {
    const total = filled.reduce((acc, p) => acc + p.line.sign * p.result.value, 0);
    const expr = filled.map((p, i) => `${i === 0 ? (p.line.sign < 0 ? "-" : "") : p.line.sign < 0 ? " - " : " + "}${fmt(p.result.value)}`).join("");
    const abs = Math.abs(total);
    summary = `${expr} = ${fmt(total)} (${formatDecimalHours(total / 60)} em decimal).`;
    content = (
      <>
        <Highlight label={total < 0 ? "Total (negativo)" : "Total"} value={fmt(total)} sub={`${formatHMSLong(total)} · ${formatDecimalHours(total / 60)} em decimal`} />
        <Rows
          rows={[
            { label: "Conta", value: expr },
            { label: "Em minutos", value: `${formatInt(Math.trunc(total / 60))} min${total % 60 ? ` e ${abs % 60} s` : ""}` },
            ...(usesSeconds ? [{ label: "Em segundos", value: `${formatInt(total)} s` }] : []),
            ...(abs >= 86400 ? [{ label: "Em dias de 24 horas", value: `${plural(Math.floor(abs / 86400), "dia", "dias")} e ${fmt(abs % 86400)}` }] : []),
          ]}
        />
      </>
    );
  }

  const addLine = (sign: 1 | -1) => setLines([...lines, emptyLine(nextId(), sign)]);
  const smallButton = "inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold disabled:opacity-50";

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Some ou subtraia horas"
        onClear={() => {
          setShowEmptyErrors(false);
          setLines([emptyLine(0), emptyLine(1)]);
        }}
      >
        <ul className="space-y-3">
          {parsed.map(({ line, result }, index) => {
            const error = result.ok || result.empty ? null : result.error;
            const errorId = `linha-${line.id}-erro`;
            return (
              <li key={line.id}>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => update(line.id, { sign: line.sign === 1 ? -1 : 1 })}
                    aria-label={line.sign === 1 ? `Linha ${index + 1}: somar. Tocar para subtrair` : `Linha ${index + 1}: subtrair. Tocar para somar`}
                    className={`flex h-12 w-10 shrink-0 items-center justify-center rounded-xl border text-lg font-bold transition sm:w-12 ${
                      line.sign === 1 ? "border-accent bg-accent-soft text-accent-strong" : "border-red-300 bg-red-50 text-red-700"
                    }`}
                  >
                    {line.sign === 1 ? <Plus className="h-5 w-5" aria-hidden="true" /> : <Minus className="h-5 w-5" aria-hidden="true" />}
                  </button>
                  {UNITS.map((u) => (
                    <label key={u.key} className="flex min-w-0 flex-1 items-center gap-1">
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={5}
                        value={line[u.key]}
                        placeholder="0"
                        aria-label={`${u.name}, linha ${index + 1}`}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? errorId : undefined}
                        onChange={(e) => update(line.id, { [u.key]: e.target.value.replace(/\D/g, "") })}
                        className={`${inputClass} px-2 text-center`}
                      />
                      <span className="text-base font-semibold text-muted" aria-hidden="true">
                        {u.label}
                      </span>
                    </label>
                  ))}
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLines(lines.filter((l) => l.id !== line.id))}
                      aria-label={`Remover linha ${index + 1}`}
                      className="flex h-12 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-muted hover:border-red-300 hover:text-red-700 sm:w-12"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <FieldError id={errorId} message={error} />
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => addLine(1)} disabled={lines.length >= 50} className={`${smallButton} text-accent-strong hover:border-accent`}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Linha para somar
          </button>
          <button type="button" onClick={() => addLine(-1)} disabled={lines.length >= 50} className={`${smallButton} text-red-700 hover:border-red-300`}>
            <Minus className="h-4 w-4" aria-hidden="true" /> Linha para subtrair
          </button>
        </div>
        <p className="text-xs text-muted">
          Preencha horas (h), minutos (m) e segundos (s). Caixas vazias valem zero, e 90 minutos viram 1h30 automaticamente. Toque no + para trocar por −.
        </p>
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "somar",
              t: filled.length ? filled.map((p) => `${p.line.sign < 0 ? "-" : ""}${fmt(p.result.value)}`).join(",") : undefined,
            }}
          />
        }
      >
        {content ?? (
          <EmptyState
            message={hasInvalid ? "Corrija as horas destacadas para ver o total." : showEmptyErrors ? "Preencha pelo menos uma linha para ver o total." : "Digite as horas para ver o total."}
          />
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- modo: converter ---------- */

type Direction = "para-decimal" | "para-horas";

function ConvertHours({ params }: { params: URLSearchParams }) {
  const [dirInput, setDir] = useState<Direction | null>(null);
  const [valueInput, setValue] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const dir: Direction = dirInput ?? (params.get("de") === "decimal" ? "para-horas" : "para-decimal");
  const value = valueInput ?? params.get("v") ?? "";
  const parsed = dir === "para-decimal" ? parseDuration(value) : parseDecimalHours(value);

  let summary: string | null = null;
  let content: ReactNode = null;
  if (parsed.ok) {
    const minutes = parsed.value;
    summary =
      dir === "para-decimal"
        ? `${formatHM(minutes)} = ${formatDecimalHours(minutes)} horas em decimal.`
        : `${value.trim()} horas em decimal = ${formatHM(minutes)} (${formatHMLong(minutes)}).`;
    content = (
      <>
        <Highlight
          label={dir === "para-decimal" ? "Em horas decimais" : "Em horas e minutos"}
          value={dir === "para-decimal" ? formatDecimalHours(minutes) : formatHM(minutes)}
          sub={formatHMLong(minutes)}
        />
        <Rows
          rows={[
            { label: "Horas:minutos", value: formatHM(minutes) },
            { label: "Horas decimais", value: formatDecimalHours(minutes) },
            { label: "Total em minutos", value: `${formatInt(minutes)} min` },
          ]}
        />
      </>
    );
  }

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Converta horas"
        onClear={() => {
          setValue("");
        }}
      >
        <Segmented<Direction>
          label="Converter"
          value={dir}
          options={[
            { value: "para-decimal", label: "Horas → decimal" },
            { value: "para-horas", label: "Decimal → horas" },
          ]}
          onChange={(d) => {
            setDir(d);
            setValue("");
          }}
        />
        <TextField
          label={dir === "para-decimal" ? "Horas e minutos" : "Horas em decimal"}
          value={value}
          onChange={setValue}
          inputMode={dir === "para-decimal" ? "numeric" : "decimal"}
          placeholder={dir === "para-decimal" ? "7:45" : "7,75"}
          error={!parsed.ok && !parsed.empty ? parsed.error : null}
        />
        <ShowResultButton target={resultRef} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={<ResultActions summary={summary} params={{ modo: "converter", de: dir === "para-horas" ? "decimal" : undefined, v: value.trim() || undefined }} />}
      >
        {content ?? <EmptyState message="Digite um valor para converter." />}
      </ResultCard>
    </div>
  );
}

/* ---------- ferramenta ---------- */

export function HoursCalculator() {
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [modeInput, setMode] = useState<HoursMode | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const urlMode = params.get("modo") as HoursMode | null;
  const mode: HoursMode = modeInput ?? (urlMode && MODES.some((m) => m.id === urlMode) ? urlMode : "trabalhadas");

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const index = MODES.findIndex((m) => m.id === mode);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % MODES.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + MODES.length) % MODES.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = MODES.length - 1;
    if (next === null) return;
    e.preventDefault();
    setMode(MODES[next].id);
    tabRefs.current[MODES[next].id]?.focus();
  };

  return (
    <div id="contador" className="relative rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
      <div role="tablist" aria-label="Modo da calculadora" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-white p-1.5 shadow-soft">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = m.id === mode;
          return (
            <button
              key={m.id}
              ref={(el) => {
                tabRefs.current[m.id] = el;
              }}
              id={`tab-${m.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`painel-${m.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setMode(m.id)}
              onKeyDown={onKeyDown}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition sm:text-[15px] ${
                active ? "bg-accent text-white shadow-glow" : "text-ink-soft hover:bg-field hover:text-ink"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{m.short}</span>
              <span className="hidden sm:inline">{m.full}</span>
            </button>
          );
        })}
      </div>

      <div id="painel-trabalhadas" role="tabpanel" aria-labelledby="tab-trabalhadas" hidden={mode !== "trabalhadas"}>
        <WorkedHours params={params} />
      </div>
      <div id="painel-somar" role="tabpanel" aria-labelledby="tab-somar" hidden={mode !== "somar"}>
        <SumHours params={params} />
      </div>
      <div id="painel-converter" role="tabpanel" aria-labelledby="tab-converter" hidden={mode !== "converter"}>
        <ConvertHours params={params} />
      </div>
      <PrivacyLine />
    </div>
  );
}

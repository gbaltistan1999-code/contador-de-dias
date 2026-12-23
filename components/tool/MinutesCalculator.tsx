"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeftRight, Clock, TimerReset, type LucideIcon } from "lucide-react";
import { formatDecimalHours, formatHM, formatHMLong, parseClock } from "@/lib/hours";
import {
  addMinutesToClock,
  breakdown,
  formatDaysHoursMinutes,
  minutesBetween,
  parseHoursToMinutes,
  parseMinutes,
} from "@/lib/minutes";
import { formatInt, plural } from "@/lib/format";
import {
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  Notice,
  Pills,
  PrivacyLine,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
  inputClass,
  labelClass,
} from "./ui";
import { useSearch } from "./useToday";

type MinutesMode = "converter" | "entre" | "somar";

const MODES: { id: MinutesMode; icon: LucideIcon; short: string; full: string }[] = [
  { id: "converter", icon: ArrowLeftRight, short: "Converter", full: "Minutos ⇄ horas" },
  { id: "entre", icon: Clock, short: "Entre horários", full: "Minutos entre horários" },
  { id: "somar", icon: TimerReset, short: "Somar", full: "Somar a um horário" },
];

const QUICK_MINUTES = ["30", "45", "90", "120", "150", "180", "240", "480"];

function TextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  hint,
  inputMode = "numeric",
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
        aria-describedby={error ? `${id}-erro` : hint ? `${id}-d` : undefined}
        className={inputClass}
      />
      {hint && !error && (
        <p id={`${id}-d`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-erro`} message={error} />
    </div>
  );
}

function ClockField({ label, value, onChange, error }: { label: string; value: string; onChange: (v: string) => void; error?: string | null }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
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

const shown = (check: { ok: boolean; error?: string; empty?: boolean }, showEmpty: boolean) =>
  check.ok || (check.empty && !showEmpty) ? null : (check.error ?? null);

/** Linhas comuns a qualquer duração em minutos. */
function durationRows(minutes: number) {
  const b = breakdown(minutes);
  return [
    { label: "Em minutos", value: plural(minutes, "minuto", "minutos") },
    { label: "Em horas e minutos", value: formatHM(minutes) },
    { label: "Por extenso", value: formatHMLong(minutes) },
    { label: "Em horas decimais", value: `${formatDecimalHours(minutes)} h` },
    { label: "Em segundos", value: plural(b.seconds, "segundo", "segundos") },
    ...(minutes >= 1440 ? [{ label: "Em dias", value: formatDaysHoursMinutes(minutes) }] : []),
  ];
}

/* ---------- modo: converter ---------- */

type Direction = "min-horas" | "horas-min";

function Convert({ params }: { params: URLSearchParams }) {
  const resultRef = useRef<HTMLDivElement>(null);
  const [dirInput, setDir] = useState<Direction | null>(null);
  const [valueInput, setValue] = useState<string | null>(null);
  const [showEmpty, setShowEmpty] = useState(false);

  const dir: Direction = dirInput ?? (params.get("modo") === "converter" && params.get("de") === "horas" ? "horas-min" : "min-horas");
  const fromUrl = params.get("modo") === "converter" || !params.get("modo") ? (params.get("v") ?? "") : "";
  const value = valueInput ?? fromUrl;

  const minCheck = parseMinutes(value);
  const hourCheck = parseHoursToMinutes(value);
  const check = dir === "min-horas" ? minCheck : hourCheck;
  const minutes = dir === "min-horas" ? (minCheck.ok ? minCheck.value : null) : hourCheck.ok ? hourCheck.value.minutes : null;

  let summary: string | null = null;
  let main = "";
  let label = "";
  if (minutes !== null) {
    if (dir === "min-horas") {
      label = `${plural(minutes, "minuto", "minutos")} em horas`;
      main = formatHM(minutes);
      summary = `${plural(minutes, "minuto", "minutos")} = ${formatHM(minutes)} (${formatHMLong(minutes)}), ou ${formatDecimalHours(minutes)} h.`;
    } else {
      label = `${value.trim()} ${hourCheck.ok && hourCheck.value.decimal ? "horas" : ""} em minutos`.replace(/\s+/g, " ");
      main = plural(minutes, "minuto", "minutos");
      summary = `${value.trim()}${hourCheck.ok && hourCheck.value.decimal ? " h" : ""} = ${plural(minutes, "minuto", "minutos")} (${formatHMLong(minutes)}).`;
    }
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <InputCard
        title="Converter minutos e horas"
        onClear={() => {
          setShowEmpty(false);
          setValue("");
        }}
      >
        <Segmented
          label="Converter"
          value={dir}
          onChange={(d) => {
            setDir(d);
            setValue("");
            setShowEmpty(false);
          }}
          options={[
            { value: "min-horas", label: "Minutos em horas" },
            { value: "horas-min", label: "Horas em minutos" },
          ]}
        />
        {dir === "min-horas" ? (
          <>
            <TextField
              label="Minutos"
              value={value}
              onChange={setValue}
              placeholder="135"
              error={shown(minCheck, showEmpty)}
              hint="Números inteiros, com ou sem ponto de milhar (1.500)."
            />
            <Pills
              label="Atalhos"
              options={QUICK_MINUTES.map((n) => ({ value: n, label: n }))}
              value={minCheck.ok ? String(minCheck.value) : null}
              onSelect={setValue}
            />
          </>
        ) : (
          <TextField
            label="Horas"
            value={value}
            onChange={setValue}
            placeholder="2:30"
            inputMode="text"
            error={shown(hourCheck, showEmpty)}
            hint="Horas e minutos (2:30 ou 2h30) ou horas decimais (2,5)."
          />
        )}
        <ShowResultButton target={resultRef} onClick={() => setShowEmpty(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={<ResultActions summary={summary} params={{ modo: "converter", de: dir === "horas-min" ? "horas" : undefined, v: value || undefined }} />}
      >
        {minutes === null ? (
          <EmptyState message={!check.ok && !check.empty ? "Corrija o valor para ver a conversão." : "Digite um valor para converter."} />
        ) : (
          <>
            <Highlight label={label} value={main} sub={formatHMLong(minutes)} />
            {dir === "horas-min" && hourCheck.ok && hourCheck.value.decimal && (
              <div className="mt-4">
                <Notice tone="info">
                  {value.trim()} em horas decimais é {formatHMLong(minutes)} ({formatHM(minutes)}). Na hora decimal, a parte depois da
                  vírgula é fração de hora, e não minutos: 0,5 h são 30 minutos.
                </Notice>
              </div>
            )}
            <Rows rows={durationRows(minutes)} />
          </>
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- modo: entre horários ---------- */

function Between({ params }: { params: URLSearchParams }) {
  const resultRef = useRef<HTMLDivElement>(null);
  const own = params.get("modo") === "entre";
  const [startInput, setStart] = useState<string | null>(null);
  const [endInput, setEnd] = useState<string | null>(null);
  const [showEmpty, setShowEmpty] = useState(false);
  const start = startInput ?? (own ? (params.get("inicio") ?? "") : "");
  const end = endInput ?? (own ? (params.get("fim") ?? "") : "");

  const s = parseClock(start);
  const e = parseClock(end);
  const result = s.ok && e.ok ? minutesBetween(s.value, e.value) : null;
  const summary = result
    ? `De ${start} a ${end}${result.overnight ? " (do dia seguinte)" : ""}: ${plural(result.minutes, "minuto", "minutos")} (${formatHM(result.minutes)}).`
    : null;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <InputCard
        title="Minutos entre dois horários"
        onClear={() => {
          setShowEmpty(false);
          setStart("");
          setEnd("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ClockField label="Horário inicial" value={start} onChange={setStart} error={shown(s, showEmpty)} />
          <ClockField label="Horário final" value={end} onChange={setEnd} error={shown(e, showEmpty)} />
        </div>
        <p className="text-xs text-muted">Se o horário final for menor que o inicial, a conta passa da meia-noite (ex.: 22:00 às 06:00).</p>
        <ShowResultButton target={resultRef} onClick={() => setShowEmpty(true)} />
      </InputCard>
      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={<ResultActions summary={summary} params={{ modo: "entre", inicio: start || undefined, fim: end || undefined }} />}
      >
        {!result ? (
          <EmptyState message="Informe os dois horários para ver os minutos entre eles." />
        ) : (
          <>
            <Highlight
              label="Minutos entre os horários"
              value={plural(result.minutes, "minuto", "minutos")}
              sub={
                <>
                  {start} → {end}
                  {result.overnight ? " do dia seguinte" : ""} · {formatHMLong(result.minutes)}
                </>
              }
            />
            {result.overnight && (
              <div className="mt-4">
                <Notice tone="info">O horário final é menor que o inicial, então a conta atravessou a meia-noite.</Notice>
              </div>
            )}
            <Rows rows={durationRows(result.minutes)} />
          </>
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- modo: somar minutos a um horário ---------- */

function AddToClock({ params }: { params: URLSearchParams }) {
  const resultRef = useRef<HTMLDivElement>(null);
  const own = params.get("modo") === "somar";
  const [clockInput, setClock] = useState<string | null>(null);
  const [amountInput, setAmount] = useState<string | null>(null);
  const [opInput, setOp] = useState<"somar" | "subtrair" | null>(null);
  const [showEmpty, setShowEmpty] = useState(false);
  const clock = clockInput ?? (own ? (params.get("hora") ?? "") : "");
  const amount = amountInput ?? (own ? (params.get("min") ?? "") : "");
  const op = opInput ?? (own && params.get("op") === "subtrair" ? "subtrair" : "somar");

  const c = parseClock(clock);
  const a = parseMinutes(amount);
  const result = c.ok && a.ok ? addMinutesToClock(c.value, a.value, op) : null;

  const dayText = (offset: number) =>
    offset === 0
      ? "no mesmo dia"
      : offset === 1
        ? "do dia seguinte"
        : offset === -1
          ? "do dia anterior"
          : offset > 0
            ? `${formatInt(offset)} dias depois`
            : `${formatInt(-offset)} dias antes`;

  const summary =
    result && a.ok
      ? `${clock} ${op === "somar" ? "+" : "−"} ${plural(a.value, "minuto", "minutos")} = ${formatHM(result.time)} ${dayText(result.dayOffset)}.`
      : null;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <InputCard
        title="Somar minutos a um horário"
        onClear={() => {
          setShowEmpty(false);
          setClock("");
          setAmount("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ClockField label="Horário" value={clock} onChange={setClock} error={shown(c, showEmpty)} />
          <TextField label="Minutos" value={amount} onChange={setAmount} placeholder="95" error={shown(a, showEmpty)} />
        </div>
        <Segmented
          label="Operação"
          value={op}
          onChange={setOp}
          options={[
            { value: "somar", label: "Somar" },
            { value: "subtrair", label: "Subtrair" },
          ]}
        />
        <Pills
          label="Atalhos"
          options={QUICK_MINUTES.map((n) => ({ value: n, label: n }))}
          value={a.ok ? String(a.value) : null}
          onSelect={setAmount}
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmpty(true)} />
      </InputCard>
      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{ modo: "somar", hora: clock || undefined, min: amount || undefined, op: op === "subtrair" ? "subtrair" : undefined }}
          />
        }
      >
        {!result || !a.ok ? (
          <EmptyState message="Informe o horário e os minutos para ver o resultado." />
        ) : (
          <>
            <Highlight
              label="Horário resultante"
              value={formatHM(result.time)}
              sub={
                <>
                  {clock} {op === "somar" ? "+" : "−"} {plural(a.value, "minuto", "minutos")} · {dayText(result.dayOffset)}
                </>
              }
            />
            <Rows
              rows={[
                { label: "Horário resultante", value: `${formatHM(result.time)} ${dayText(result.dayOffset)}` },
                { label: "Horário de partida", value: clock },
                { label: `Minutos ${op === "somar" ? "somados" : "subtraídos"}`, value: `${plural(a.value, "minuto", "minutos")} (${formatHM(a.value)})` },
              ]}
            />
          </>
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- ferramenta ---------- */

export function MinutesCalculator() {
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [modeInput, setMode] = useState<MinutesMode | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const urlMode = params.get("modo") as MinutesMode | null;
  const mode: MinutesMode = modeInput ?? (urlMode && MODES.some((m) => m.id === urlMode) ? urlMode : "converter");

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
    <div id="contador" className="relative scroll-mt-24 rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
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

      <div id="painel-converter" role="tabpanel" aria-labelledby="tab-converter" hidden={mode !== "converter"}>
        <Convert params={params} />
      </div>
      <div id="painel-entre" role="tabpanel" aria-labelledby="tab-entre" hidden={mode !== "entre"}>
        <Between params={params} />
      </div>
      <div id="painel-somar" role="tabpanel" aria-labelledby="tab-somar" hidden={mode !== "somar"}>
        <AddToClock params={params} />
      </div>
      <PrivacyLine />
    </div>
  );
}

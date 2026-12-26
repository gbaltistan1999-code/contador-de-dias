"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeftRight, CalendarPlus, CalendarRange, Hourglass, type LucideIcon } from "lucide-react";
import { dayOfYear, daysInYear, formatBR, fromCivil, isoWeek, toCivil, toISO, type DayNumber } from "@/lib/dates";
import type { Workweek } from "@/lib/calculations";
import { formatInt } from "@/lib/format";
import {
  EVENTS_ES,
  addDaysEs,
  countBetweenEs,
  formatBusinessDaysEs,
  formatDaysEs,
  formatDecimalEs,
  formatLongEs,
  formatPeriodEs,
  formatWeeksEs,
  getEventEs,
  nextBusinessDayEs,
  parseDayAmountEs,
  parseTimeEs,
  validateDateEs,
  weekdayEs,
  type EsEventId,
} from "@/lib/i18n/es";
import {
  DateField,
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
  Switch,
  Timeline,
  inputClass,
  labelClass,
} from "../ui";
import { UiLocaleProvider } from "../ui-locale";
import { CountdownBox, splitDuration } from "../Countdown";
import { useNow, useReducedMotion, useSearch, useToday } from "../useToday";

type ModeEs = "entre" | "sumar" | "faltan";

const MODES: ModeEs[] = ["entre", "sumar", "faltan"];

const TAB_META: Record<ModeEs, { icon: LucideIcon; short: string; full: string }> = {
  entre: { icon: CalendarRange, short: "Diferencia", full: "Diferencia entre fechas" },
  sumar: { icon: CalendarPlus, short: "Sumar", full: "Sumar o restar días" },
  faltan: { icon: Hourglass, short: "Faltan", full: "Cuántos días faltan" },
};

const WORKWEEK_OPTIONS: { value: Workweek; label: string }[] = [
  { value: "seg-sex", label: "Lunes a viernes" },
  { value: "seg-sab", label: "Lunes a sábado" },
];

const workweekFromParam = (value: string | null): Workweek => (value === "lun-sab" ? "seg-sab" : "seg-sex");
const workweekParam = (workweek: Workweek) => (workweek === "seg-sab" ? "lun-sab" : undefined);

function NoHolidaysNote() {
  return <p className="mt-1.5 text-xs font-semibold text-muted">No incluye feriados.</p>;
}

/* ---------- Diferencia entre fechas ---------- */

function BetweenDatesEs({ today, params }: { today: DayNumber; params: URLSearchParams }) {
  const [startInput, setStartInput] = useState<string | null>(null);
  const [endInput, setEndInput] = useState<string | null>(null);
  const [inclusiveInput, setInclusive] = useState<boolean | null>(null);
  const [workweekInput, setWorkweek] = useState<Workweek | null>(null);
  const [typeInput, setType] = useState<"corridos" | "habiles" | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const start = startInput ?? params.get("inicio") ?? "";
  const end = endInput ?? params.get("fin") ?? "";
  const inclusive = inclusiveInput ?? params.get("incluir") === "1";
  const workweek = workweekInput ?? workweekFromParam(params.get("semana"));
  const type = typeInput ?? (params.get("tipo") === "habiles" ? "habiles" : "corridos");

  const startCheck = validateDateEs(start, "Indica la fecha inicial.");
  const endCheck = validateDateEs(end, "Indica la fecha final.");
  const fieldError = (check: ReturnType<typeof validateDateEs>) =>
    check.ok || (check.empty && !showEmptyErrors) ? null : check.error;
  const result = startCheck.ok && endCheck.ok ? countBetweenEs(startCheck.value, endCheck.value, { inclusive, workweek }) : null;

  const weekText = workweek === "seg-sab" ? "de lunes a sábado" : "de lunes a viernes";
  let summary: string | null = null;
  if (result) {
    summary =
      `Del ${formatBR(result.from)} al ${formatBR(result.to)}: ${formatDaysEs(result.totalDays)}` +
      ` (${formatBusinessDaysEs(result.businessDays)} ${weekText}), ${formatWeeksEs(result.totalDays)}` +
      (inclusive ? ", contando el día inicial." : ", sin contar el día inicial.") +
      " No incluye feriados.";
    if (result.reversed) summary += " La fecha final es anterior a la inicial.";
  }

  const restLabel = workweek === "seg-sab" ? "Domingos" : "Fines de semana";

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Fechas"
        onClear={() => {
          setShowEmptyErrors(false);
          setStartInput("");
          setEndInput("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            label="Fecha inicial"
            value={start}
            onChange={setStartInput}
            onToday={() => setStartInput(toISO(today))}
            error={fieldError(startCheck)}
          />
          <DateField
            label="Fecha final"
            value={end}
            onChange={setEndInput}
            onToday={() => setEndInput(toISO(today))}
            error={fieldError(endCheck)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented
            label="Tipo de días"
            value={type}
            onChange={setType}
            options={[
              { value: "corridos", label: "Días corridos" },
              { value: "habiles", label: "Días hábiles" },
            ]}
          />
          <div>
            <Segmented label="Semana laboral" value={workweek} onChange={setWorkweek} options={WORKWEEK_OPTIONS} />
            <NoHolidaysNote />
          </div>
        </div>
        <Switch
          label="Incluir también el día inicial (+1 día)"
          description="Por defecto no se cuenta el día inicial y sí el final, como en la mayoría de los plazos. Actívalo para contar los dos días, por ejemplo la duración de un evento."
          checked={inclusive}
          onChange={setInclusive}
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "entre",
              inicio: start || undefined,
              fin: end || undefined,
              incluir: inclusive ? "1" : undefined,
              tipo: type === "habiles" ? "habiles" : undefined,
              semana: workweekParam(workweek),
            }}
          />
        }
      >
        {!result ? (
          <EmptyState
            message={
              startCheck.ok || startCheck.empty
                ? endCheck.ok || endCheck.empty
                  ? "Completa las dos fechas para ver el resultado."
                  : "Corrige la fecha final para ver el resultado."
                : "Corrige la fecha inicial para ver el resultado."
            }
          />
        ) : (
          <>
            {result.reversed && (
              <div className="mb-4">
                <Notice>
                  <p>La fecha final es anterior a la fecha inicial. Mostramos el intervalo como un período que ya pasó.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setStartInput(end);
                      setEndInput(start);
                    }}
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-accent-strong"
                  >
                    <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    Invertir fechas
                  </button>
                </Notice>
              </div>
            )}
            <Highlight
              label={type === "habiles" ? "Días hábiles" : "Número de días"}
              value={type === "habiles" ? formatInt(result.businessDays) : formatDaysEs(result.totalDays)}
              sub={
                <>
                  {formatBR(result.from)} → {formatBR(result.to)} · {inclusive ? "contando el día inicial" : "sin contar el día inicial"}
                </>
              }
            />
            <Timeline
              start={{ label: "Inicio", date: formatBR(result.from), sub: weekdayEs(result.from) }}
              end={{ label: "Fin", date: formatBR(result.to), sub: weekdayEs(result.to) }}
              total={formatDaysEs(result.totalDays)}
              parts={[
                { label: "Días hábiles", value: result.businessDays, className: "bg-success" },
                { label: workweek === "seg-sab" ? "Domingos" : "Sábados y domingos", value: result.restDays, className: "bg-line-strong" },
              ]}
            />
            <Rows
              rows={[
                ...(type === "habiles"
                  ? [{ label: "Días corridos", value: formatDaysEs(result.totalDays) }]
                  : [{ label: `Días hábiles (${weekText})`, value: formatBusinessDaysEs(result.businessDays) }]),
                { label: restLabel, value: formatDaysEs(result.restDays) },
                { label: "Semanas", value: formatWeeksEs(result.totalDays) },
                { label: "Período", value: formatPeriodEs(result.period) },
                { label: "Meses (aprox.)", value: formatDecimalEs(result.monthsApprox, 1) },
                { label: "Horas (aprox.)", value: formatInt(result.hours) },
                { label: "Fecha inicial", value: formatLongEs(startCheck.ok ? startCheck.value : result.from) },
                { label: "Fecha final", value: formatLongEs(endCheck.ok ? endCheck.value : result.to) },
              ]}
            />
            <p className="mt-3 text-sm text-muted">Los días hábiles no descuentan feriados. Si tu plazo incluye alguno, réstalo del resultado.</p>
          </>
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- Sumar o restar días ---------- */

const QUICK_AMOUNTS = ["7", "15", "30", "45", "60", "90", "120", "180"];

function AddDaysEs({ today, params }: { today: DayNumber; params: URLSearchParams }) {
  const [startInput, setStartInput] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const [opInput, setOp] = useState<"sumar" | "restar" | null>(null);
  const [typeInput, setType] = useState<"corridos" | "habiles" | null>(null);
  const [workweekInput, setWorkweek] = useState<Workweek | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const amountId = useId();

  const start = startInput ?? params.get("fecha") ?? toISO(today);
  const amount = amountInput ?? params.get("dias") ?? "30";
  const op = opInput ?? (params.get("op") === "restar" ? "restar" : "sumar");
  const type = typeInput ?? (params.get("tipo") === "habiles" ? "habiles" : "corridos");
  const workweek = workweekInput ?? workweekFromParam(params.get("semana"));

  const startCheck = validateDateEs(start, "Indica la fecha inicial.");
  const amountCheck = parseDayAmountEs(amount);
  const result = startCheck.ok && amountCheck.ok ? addDaysEs(startCheck.value, amountCheck.value, op, type, workweek) : null;
  const ok = result && result.ok ? result : null;

  const unitAmount = amountCheck.ok ? amountCheck.value : 0;
  const amountText = type === "habiles" ? formatBusinessDaysEs(unitAmount) : `${formatDaysEs(unitAmount)} ${unitAmount === 1 ? "corrido" : "corridos"}`;

  let summary: string | null = null;
  if (ok) summary = `${formatBR(ok.start)} ${op === "sumar" ? "+" : "−"} ${amountText} = ${formatBR(ok.result)} (${weekdayEs(ok.result)}).`;

  let warning: string | null = null;
  if (ok && type === "corridos") {
    const wd = weekdayEs(ok.result);
    if (wd === "domingo" || (wd === "sábado" && workweek === "seg-sex")) {
      const next = nextBusinessDayEs(ok.result, workweek);
      warning = `Esta fecha cae en ${wd}. El siguiente día hábil (${workweek === "seg-sab" ? "lunes a sábado" : "lunes a viernes"}) es el ${weekdayEs(next)}, ${formatBR(next)}.`;
    }
  }

  const year = ok ? toCivil(ok.result).year : 0;
  const week = ok ? isoWeek(ok.result) : null;

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Fecha y cantidad"
        onClear={() => {
          setStartInput("");
          setAmountInput("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            label="Fecha inicial"
            value={start}
            onChange={setStartInput}
            onToday={() => setStartInput(toISO(today))}
            error={startCheck.ok ? null : startCheck.error}
            hint="La fecha de partida no se cuenta."
          />
          <div>
            <label htmlFor={amountId} className={labelClass}>
              Cantidad de días
            </label>
            <input
              id={amountId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-invalid={amountCheck.ok || amountCheck.empty ? undefined : true}
              aria-describedby={amountCheck.ok ? undefined : `${amountId}-error`}
              className={inputClass}
            />
            <FieldError id={`${amountId}-error`} message={amountCheck.ok ? null : amountCheck.error} />
          </div>
        </div>
        <Pills
          label="Accesos rápidos"
          options={QUICK_AMOUNTS.map((n) => ({ value: n, label: n }))}
          value={amountCheck.ok ? String(amountCheck.value) : null}
          onSelect={setAmountInput}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented
            label="Operación"
            value={op}
            onChange={setOp}
            options={[
              { value: "sumar", label: "Sumar" },
              { value: "restar", label: "Restar" },
            ]}
          />
          <Segmented
            label="Tipo de días"
            value={type}
            onChange={setType}
            options={[
              { value: "corridos", label: "Días corridos" },
              { value: "habiles", label: "Días hábiles" },
            ]}
          />
        </div>
        {type === "habiles" && (
          <div className="rounded-xl border border-line p-4">
            <Segmented label="Semana laboral" value={workweek} onChange={setWorkweek} options={WORKWEEK_OPTIONS} />
            <NoHolidaysNote />
          </div>
        )}
        <ShowResultButton target={resultRef} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "sumar",
              fecha: start || undefined,
              dias: amount || undefined,
              op: op === "restar" ? "restar" : undefined,
              tipo: type === "habiles" ? "habiles" : undefined,
              semana: type === "habiles" ? workweekParam(workweek) : undefined,
            }}
          />
        }
      >
        {!ok ? (
          result && !result.ok ? (
            <div className="py-6">
              <Notice>{result.error}</Notice>
            </div>
          ) : (
            <EmptyState
              message={
                !startCheck.ok && !startCheck.empty
                  ? "Corrige la fecha inicial para ver el resultado."
                  : !amountCheck.ok && !amountCheck.empty
                    ? "Corrige la cantidad de días para ver el resultado."
                    : "Completa la fecha y la cantidad de días para ver el resultado."
              }
            />
          )
        ) : (
          <>
            <Highlight label="Fecha resultante" value={formatBR(ok.result)} sub={formatLongEs(ok.result)} />
            {(() => {
              const partida = { label: "Fecha de partida", date: formatBR(ok.start), sub: weekdayEs(ok.start) };
              const resultado = { label: "Fecha resultante", date: formatBR(ok.result), sub: weekdayEs(ok.result) };
              const total = type === "habiles" ? formatBusinessDaysEs(unitAmount) : formatDaysEs(ok.calendarDays);
              return ok.result >= ok.start ? (
                <Timeline start={partida} end={resultado} total={total} />
              ) : (
                <Timeline start={resultado} end={partida} total={total} />
              );
            })()}
            {warning && (
              <div className="mt-4">
                <Notice>{warning}</Notice>
              </div>
            )}
            <Rows
              rows={[
                { label: "Fecha resultante", value: formatBR(ok.result) },
                { label: "Día de la semana", value: weekdayEs(ok.result) },
                { label: "Fecha de partida", value: `${formatBR(ok.start)} (${weekdayEs(ok.start)})` },
                { label: type === "habiles" ? "Días corridos en el intervalo" : "Días corridos", value: formatDaysEs(ok.calendarDays) },
                ...(type === "habiles" ? [{ label: "Días hábiles contados", value: formatBusinessDaysEs(unitAmount) }] : []),
                { label: "Día del año", value: `${formatInt(dayOfYear(ok.result))} de ${daysInYear(year)}` },
                ...(week ? [{ label: "Semana ISO", value: `Semana ${week.week} de ${week.year}` }] : []),
              ]}
            />
            {type === "habiles" && <p className="mt-3 text-sm text-muted">No incluye feriados: solo se saltan los días de descanso de la semana elegida.</p>}
          </>
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- Cuántos días faltan ---------- */

function nextOccurrenceEs(month: number, day: number, today: DayNumber): DayNumber {
  const { year } = toCivil(today);
  const thisYear = fromCivil(year, month, day);
  return thisYear >= today ? thisYear : fromCivil(year + 1, month, day);
}

function CountdownEs({ today, params }: { today: DayNumber; params: URLSearchParams }) {
  const urlEvent = getEventEs(params.get("evento") ?? "")?.id;
  const urlTarget = params.get("objetivo");
  const [eventInput, setEventInput] = useState<EsEventId | null | undefined>(undefined);
  const [dateInput, setDateInput] = useState<string | null>(null);
  const [timeInput, setTimeInput] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const timeId = useId();
  const reduced = useReducedMotion();
  const now = useNow(reduced ? 60_000 : 1000);

  const eventId: EsEventId | null = eventInput !== undefined ? eventInput : (urlEvent ?? (urlTarget ? null : "navidad"));
  const event = eventId ? getEventEs(eventId) : undefined;
  const date = event ? toISO(nextOccurrenceEs(event.month, event.day, today)) : (dateInput ?? urlTarget ?? toISO(today + 30));
  const time = timeInput ?? params.get("hora") ?? "";

  const dateCheck = validateDateEs(date, "Indica la fecha del evento.");
  const timeCheck = parseTimeEs(time);
  const target = dateCheck.ok ? dateCheck.value : null;
  const hm = timeCheck.ok ? timeCheck.value : null;
  const daysLeft = target !== null ? target - today : null;

  // Hora local del dispositivo del visitante.
  const instant = (() => {
    if (target === null) return null;
    const { year, month, day } = toCivil(target);
    const d = new Date(2000, month - 1, day, hm?.hours ?? 0, hm?.minutes ?? 0, 0, 0);
    d.setFullYear(year);
    return d.getTime();
  })();
  const remaining = instant !== null && now !== null ? instant - now : null;
  const parts = remaining !== null ? splitDuration(remaining) : null;
  const pad = (n: number) => String(n).padStart(2, "0");
  const timeText = hm ? `${pad(hm.hours)}:${pad(hm.minutes)}` : "00:00";

  let headline = "";
  let label = "";
  if (daysLeft !== null) {
    if (daysLeft > 0) {
      label = `${daysLeft === 1 ? "Falta" : "Faltan"} para ${event ? event.name : "la fecha"}`;
      headline = formatDaysEs(daysLeft);
    } else if (daysLeft === 0) {
      label = event ? event.name : "Fecha elegida";
      headline = "Hoy";
    } else {
      label = "Ya pasaron";
      headline = `${formatDaysEs(-daysLeft)} desde`;
    }
  }

  let summary: string | null = null;
  if (target !== null && daysLeft !== null) {
    const when = `${formatBR(target)}${hm ? ` a las ${timeText}` : ""}`;
    const name = event?.name ?? "la fecha elegida";
    summary =
      daysLeft > 0
        ? `${daysLeft === 1 ? "Falta" : "Faltan"} ${formatDaysEs(daysLeft)} para ${name} (${when}).`
        : daysLeft === 0
          ? `¡${event ? event.name : "La fecha elegida"} es hoy (${when})!`
          : `Ya pasaron ${formatDaysEs(-daysLeft)} desde el ${formatBR(target)}.`;
  }

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Evento o fecha"
        onClear={() => {
          setEventInput(null);
          setDateInput("");
          setTimeInput("");
        }}
      >
        <Pills
          label="Accesos rápidos"
          options={EVENTS_ES.map((e) => ({ value: e.id, label: e.name }))}
          value={eventId}
          onSelect={(id) => setEventInput(id)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            label="Fecha del evento"
            value={date}
            onChange={(value) => {
              setEventInput(null);
              setDateInput(value);
            }}
            error={dateCheck.ok ? null : dateCheck.error}
            hint={event ? `${event.name}: ${event.rule}.` : undefined}
          />
          <div>
            <label htmlFor={timeId} className={labelClass}>
              Hora (opcional)
            </label>
            <input
              id={timeId}
              type="time"
              value={time}
              onChange={(e) => setTimeInput(e.target.value)}
              aria-invalid={timeCheck.ok ? undefined : true}
              aria-describedby={timeCheck.ok ? undefined : `${timeId}-error`}
              className={inputClass}
            />
            <FieldError id={`${timeId}-error`} message={timeCheck.ok ? null : timeCheck.error} />
          </div>
        </div>
        <ShowResultButton target={resultRef} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "faltan",
              evento: eventId ?? undefined,
              objetivo: eventId ? undefined : date || undefined,
              hora: time || undefined,
            }}
          />
        }
      >
        {target === null || daysLeft === null ? (
          <EmptyState
            message={
              dateCheck.ok || dateCheck.empty
                ? "Elige un evento o indica una fecha para ver la cuenta regresiva."
                : "Corrige la fecha del evento para ver la cuenta regresiva."
            }
          />
        ) : (
          <>
            <Highlight label={label} value={headline} sub={<>{formatLongEs(target)}{hm ? ` · ${timeText}` : ""}</>} />
            <div className={`mt-4 grid gap-2 ${reduced ? "grid-cols-3" : "grid-cols-4"}`} aria-hidden="true">
              <CountdownBox value={parts ? formatInt(parts.days) : "--"} label="días" />
              <CountdownBox value={parts ? pad(parts.hours) : "--"} label="horas" />
              <CountdownBox value={parts ? pad(parts.minutes) : "--"} label="min" />
              {!reduced && <CountdownBox value={parts ? pad(parts.seconds) : "--"} label="seg" />}
            </div>
            <p className="mt-3 text-center text-sm text-muted">
              {remaining !== null && remaining <= 0
                ? "La fecha ya llegó: la cuenta regresiva terminó."
                : `Cuenta regresiva hasta las ${timeText} del ${formatBR(target)}, en la hora local de tu dispositivo.`}
            </p>
          </>
        )}
      </ResultCard>
    </div>
  );
}

/* ---------- Datos rápidos ---------- */

function TodayFactsEs({ today }: { today: DayNumber }) {
  const { year } = toCivil(today);
  const doy = dayOfYear(today);
  const total = daysInYear(year);
  const facts = [
    { label: "Hoy", value: formatBR(today) },
    { label: "Día de la semana", value: weekdayEs(today) },
    { label: "Día del año", value: `${formatInt(doy)} de ${total}` },
    {
      label: "Semana ISO",
      value: (
        <a href="/es/en-que-semana-estamos/" className="text-accent-strong underline-offset-2 hover:underline">
          {`Semana ${isoWeek(today).week}`}
        </a>
      ),
    },
    { label: `Hasta el fin de ${year}`, value: formatDaysEs(total - doy) },
  ];
  return (
    <section aria-labelledby="datos-rapidos" className="rounded-2xl bg-white p-5 shadow-soft">
      <h2 id="datos-rapidos" className="font-display text-lg font-bold text-brand-dark">
        Datos rápidos
      </h2>
      <dl className="mt-3 divide-y divide-line">
        {facts.map((fact) => (
          <div key={fact.label} className="flex items-baseline justify-between gap-3 py-2.5">
            <dt className="text-sm text-muted">{fact.label}</dt>
            <dd className="text-right text-[15px] font-semibold text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- Herramienta completa ---------- */

export function ContadorEs({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [modeInput, setMode] = useState<ModeEs | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const urlMode = params.get("modo") as ModeEs | null;
  const mode: ModeEs = modeInput ?? (urlMode && MODES.includes(urlMode) ? urlMode : "entre");

  const select = (next: ModeEs, focus = false) => {
    setMode(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const index = MODES.indexOf(mode);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % MODES.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + MODES.length) % MODES.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = MODES.length - 1;
    if (next === null) return;
    e.preventDefault();
    select(MODES[next], true);
  };

  const panels: Record<ModeEs, ReactNode> = {
    entre: <BetweenDatesEs today={today} params={params} />,
    sumar: <AddDaysEs today={today} params={params} />,
    faltan: <CountdownEs today={today} params={params} />,
  };

  return (
    <UiLocaleProvider locale="es">
      <div id="contador" className="relative rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_18rem] lg:gap-6">
          <div className="min-w-0">
            <div
              role="tablist"
              aria-label="Modo del contador"
              className="mb-4 grid gap-1 rounded-2xl bg-white p-1.5 shadow-soft"
              style={{ gridTemplateColumns: `repeat(${MODES.length}, minmax(0, 1fr))` }}
            >
              {MODES.map((m) => {
                const meta = TAB_META[m];
                const Icon = meta.icon;
                const active = m === mode;
                return (
                  <button
                    key={m}
                    ref={(el) => {
                      tabRefs.current[m] = el;
                    }}
                    id={`tab-${m}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`panel-${m}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(m)}
                    onKeyDown={onKeyDown}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition sm:text-[15px] ${
                      active ? "bg-accent text-white shadow-glow" : "text-ink-soft hover:bg-field hover:text-ink"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">{meta.short}</span>
                    <span className="hidden sm:inline">{meta.full}</span>
                  </button>
                );
              })}
            </div>

            {MODES.map((m) => (
              <div key={m} id={`panel-${m}`} role="tabpanel" aria-labelledby={`tab-${m}`} hidden={m !== mode}>
                {panels[m]}
              </div>
            ))}
            <PrivacyLine />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start" aria-label="Datos rápidos">
            <TodayFactsEs today={today} />
          </aside>
        </div>
      </div>
    </UiLocaleProvider>
  );
}

"use client";

import { useId, useMemo, useState } from "react";
import { formatBR, toISO, weekday, type DayNumber } from "@/lib/dates";
import { formatLongEs, formatRangeEs, pluralEs, validateDateEs, weekdayEs } from "@/lib/i18n/es";
import { isoWeekInfo, isoWeekStart, isoWeeksInYear, isoWeeksOfYear, sundayWeek } from "@/lib/weeks";
import {
  DateField,
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  PrivacyLine,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  inputClass,
  labelClass,
} from "../ui";
import { UiLocaleProvider } from "../ui-locale";
import { useSearch, useToday } from "../useToday";

type Lookup = "fecha" | "numero";

/** Linhas comuns a "hoje" e à busca por data. */
function weekRows(day: DayNumber) {
  const info = isoWeekInfo(day);
  const wd = weekday(day) || 7;
  return [
    { label: "Fechas de la semana", value: `${formatBR(info.start)} – ${formatBR(info.end)}` },
    { label: "Día de la semana", value: `${weekdayEs(day)} (día ${wd} de 7)` },
    { label: `Semanas en ${info.year}`, value: String(info.weeksInYear) },
    { label: `Semanas que faltan en ${info.year}`, value: info.weeksLeft === 0 ? "Es la última semana del año" : String(info.weeksLeft) },
    { label: "Contando desde el domingo", value: `Semana ${sundayWeek(day)}` },
  ];
}

function TodayWeek({ today }: { today: DayNumber }) {
  const info = isoWeekInfo(today);
  const summary = `Hoy, ${formatLongEs(today)}, estamos en la semana ${info.week} de ${info.year}: ${formatRangeEs(info.start, info.end)}.`;
  return (
    <ResultCard title="Semana actual" srSummary={summary} actions={<ResultActions summary={summary} params={{}} />}>
      <Highlight
        label={`Hoy estamos en la semana`}
        value={`${info.week}`}
        sub={<>{formatRangeEs(info.start, info.end)}</>}
      />
      {info.year !== Number(toISO(today).slice(0, 4)) && (
        <p className="mt-3 text-center text-sm text-muted">
          Según la norma ISO 8601, esta semana pertenece al año {info.year}.
        </p>
      )}
      <Rows rows={weekRows(today)} />
    </ResultCard>
  );
}

function parseWeek(value: string, max: number): { ok: true; value: number } | { ok: false; error: string; empty?: boolean } {
  const text = value.trim();
  if (!text) return { ok: false, error: "Indica el número de semana.", empty: true };
  if (!/^\d{1,2}$/.test(text)) return { ok: false, error: `Escribe un número entero del 1 al ${max}.` };
  const week = Number(text);
  if (week < 1 || week > max) return { ok: false, error: `Ese año tiene ${max} semanas. Escribe un número del 1 al ${max}.` };
  return { ok: true, value: week };
}

function parseYear(value: string): { ok: true; value: number } | { ok: false; error: string; empty?: boolean } {
  const text = value.trim();
  if (!text) return { ok: false, error: "Indica el año.", empty: true };
  if (!/^\d{4}$/.test(text)) return { ok: false, error: "Escribe el año con cuatro cifras, por ejemplo 2027." };
  const year = Number(text);
  if (year < 1001 || year > 9998) return { ok: false, error: "Usa un año entre 1001 y 9998." };
  return { ok: true, value: year };
}

function LookupWeek({ today, params }: { today: DayNumber; params: URLSearchParams }) {
  const id = useId();
  const [modeInput, setMode] = useState<Lookup | null>(null);
  const [dateInput, setDate] = useState<string | null>(null);
  const [weekInput, setWeek] = useState<string | null>(null);
  const [yearInput, setYear] = useState<string | null>(null);

  const mode: Lookup = modeInput ?? (params.get("semana") ? "numero" : "fecha");
  const date = dateInput ?? params.get("fecha") ?? "";
  const weekText = weekInput ?? params.get("semana") ?? "";
  const yearText = yearInput ?? params.get("anio") ?? String(isoWeekInfo(today).year);

  const dateCheck = validateDateEs(date, "Elige una fecha.");
  const yearCheck = parseYear(yearText);
  const maxWeeks = yearCheck.ok ? isoWeeksInYear(yearCheck.value) : 53;
  const weekCheck = parseWeek(weekText, maxWeeks);

  let summary: string | null = null;
  let body;
  if (mode === "fecha") {
    if (dateCheck.ok) {
      const info = isoWeekInfo(dateCheck.value);
      summary = `El ${formatLongEs(dateCheck.value)} está en la semana ${info.week} de ${info.year}: ${formatRangeEs(info.start, info.end)}.`;
      body = (
        <>
          <Highlight label={`Semana de ${info.year}`} value={`${info.week}`} sub={<>{formatLongEs(dateCheck.value)}</>} />
          <Rows rows={weekRows(dateCheck.value)} />
        </>
      );
    } else {
      body = <EmptyState message={dateCheck.empty ? "Elige una fecha para ver su número de semana." : "Corrige la fecha para ver el resultado."} />;
    }
  } else if (weekCheck.ok && yearCheck.ok) {
    const start = isoWeekStart(yearCheck.value, weekCheck.value);
    const end = start + 6;
    summary = `La semana ${weekCheck.value} de ${yearCheck.value} va ${formatRangeEs(start, end)}.`;
    body = (
      <>
        <Highlight label={`Semana ${weekCheck.value} de ${yearCheck.value}`} value={`${formatBR(start)} – ${formatBR(end)}`} sub={<>{formatRangeEs(start, end)}</>} />
        <Rows
          rows={[
            { label: "Lunes (primer día)", value: formatLongEs(start) },
            { label: "Domingo (último día)", value: formatLongEs(end) },
            { label: `Semanas en ${yearCheck.value}`, value: String(maxWeeks) },
            { label: "Semanas que faltan después de esta", value: String(maxWeeks - weekCheck.value) },
          ]}
        />
      </>
    );
  } else {
    body = (
      <EmptyState
        message={weekCheck.ok || weekCheck.empty ? "Escribe un número de semana para ver sus fechas." : "Corrige el número de semana para ver sus fechas."}
      />
    );
  }

  const fieldError = (check: { ok: boolean; error?: string; empty?: boolean }) => (check.ok || check.empty ? null : check.error);

  return (
    <div className="grid items-start gap-4">
      <InputCard
        title="Buscar una semana"
        onClear={() => {
          setDate("");
          setWeek("");
        }}
      >
        <Segmented
          label="Buscar por"
          value={mode}
          onChange={setMode}
          options={[
            { value: "fecha", label: "Fecha" },
            { value: "numero", label: "Número de semana" },
          ]}
        />
        {mode === "fecha" ? (
          <DateField label="Fecha" value={date} onChange={setDate} onToday={() => setDate(toISO(today))} error={fieldError(dateCheck)} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-semana`} className={labelClass}>
                Número de semana
              </label>
              <input
                id={`${id}-semana`}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Ej.: 23"
                value={weekText}
                onChange={(e) => setWeek(e.target.value)}
                aria-invalid={fieldError(weekCheck) ? true : undefined}
                aria-describedby={fieldError(weekCheck) ? `${id}-semana-error` : undefined}
                className={inputClass}
              />
              <FieldError id={`${id}-semana-error`} message={fieldError(weekCheck)} />
            </div>
            <div>
              <label htmlFor={`${id}-anio`} className={labelClass}>
                Año
              </label>
              <input
                id={`${id}-anio`}
                inputMode="numeric"
                autoComplete="off"
                value={yearText}
                onChange={(e) => setYear(e.target.value)}
                aria-invalid={fieldError(yearCheck) ? true : undefined}
                aria-describedby={fieldError(yearCheck) ? `${id}-anio-error` : undefined}
                className={inputClass}
              />
              <FieldError id={`${id}-anio-error`} message={fieldError(yearCheck)} />
            </div>
          </div>
        )}
      </InputCard>

      <ResultCard
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={
              mode === "fecha"
                ? { fecha: date || undefined }
                : { semana: weekText || undefined, anio: yearText || undefined }
            }
          />
        }
      >
        {body}
      </ResultCard>
    </div>
  );
}

export function WeekNumberEs({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  return (
    <UiLocaleProvider locale="es">
      <div id="semana" className="relative rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <TodayWeek today={today} />
          <LookupWeek today={today} params={params} />
        </div>
        <PrivacyLine />
      </div>
    </UiLocaleProvider>
  );
}

/** Tabela com todas as semanas do ano ISO, com a semana atual destacada. */
export function WeekTableEs({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const current = isoWeekInfo(today);
  const years = [current.year, current.year + 1];
  const [yearInput, setYear] = useState<string | null>(null);
  const year = Number(yearInput ?? String(current.year));
  const weeks = isoWeeksOfYear(year);
  return (
    <UiLocaleProvider locale="es">
      <div className="max-w-3xl">
        <div className="max-w-sm">
          <Segmented
            label="Año"
            value={String(year)}
            onChange={setYear}
            options={years.map((y) => ({ value: String(y), label: `${y} (${pluralEs(isoWeeksInYear(y), "semana", "semanas")})` }))}
          />
        </div>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
          <table className="w-full text-left text-[15px]">
            <caption className="sr-only">Semanas de {year} según la norma ISO 8601, de lunes a domingo</caption>
            <thead className="bg-field text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3">Semana</th>
                <th scope="col" className="px-4 py-3">Lunes</th>
                <th scope="col" className="px-4 py-3">Domingo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {weeks.map((w) => {
                const isCurrent = year === current.year && w.week === current.week;
                return (
                  <tr key={w.week} className={isCurrent ? "bg-success-soft font-semibold text-success-strong" : ""} aria-current={isCurrent ? "date" : undefined}>
                    <th scope="row" className="px-4 py-2.5 font-semibold">
                      {w.week}
                      {isCurrent && <span className="ml-2 text-xs uppercase tracking-wider">(hoy)</span>}
                    </th>
                    <td className="px-4 py-2.5 tabular-nums">{formatBR(w.start)}</td>
                    <td className="px-4 py-2.5 tabular-nums">{formatBR(w.end)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </UiLocaleProvider>
  );
}

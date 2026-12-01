"use client";

import { useRef, useState } from "react";
import {
  GREGORIAN_START,
  dayOfYear,
  daysInYear,
  formatBR,
  formatDayMonthYear,
  formatLong,
  isLeapYear,
  isoWeek,
  sameDateInYears,
  toCivil,
  toISO,
  weekdayName,
  weekdayWithArticle,
  type DayNumber,
} from "@/lib/dates";
import { checkBusinessDay } from "@/lib/calculations";
import { isHolidayYearSupported } from "@/lib/holidays";
import { formatDays, formatInt } from "@/lib/format";
import { validateDate } from "@/lib/validation";
import { DateField, EmptyState, Highlight, InputCard, Notice, ResultActions, ResultCard, Rows, ShowResultButton } from "./ui";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function dayType(date: DayNumber): string {
  const { year } = toCivil(date);
  const wd = weekdayName(date);
  const weekend = wd === "sábado" || wd === "domingo";
  if (!isHolidayYearSupported(year)) return weekend ? "fim de semana" : "dia de semana";
  const check = checkBusinessDay(date);
  const feriado = check.holidays.filter((h) => h.kind === "feriado").map((h) => h.name);
  const ponto = check.holidays.filter((h) => h.kind === "ponto-facultativo").map((h) => h.name);
  if (feriado.length) return `feriado nacional (${feriado.join(", ")})`;
  if (ponto.length) return `ponto facultativo (${ponto.join(", ")})`;
  return weekend ? "fim de semana" : "dia útil";
}

export function WeekdayFinder({ today, params, twoColumns }: { today: DayNumber; params: URLSearchParams; twoColumns: string }) {
  const [dateInput, setDateInput] = useState<string | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const value = dateInput ?? params.get("data") ?? "";
  const check = validateDate(value, "Informe uma data.");
  const date = check.ok ? check.value : null;
  const error = check.ok || (check.empty && !showEmptyErrors) ? null : check.error;

  let summary: string | null = null;
  let content = null;

  if (date !== null) {
    const verb = date < today ? "foi" : date === today ? "é" : "será";
    summary = `${formatBR(date)} ${verb} ${weekdayWithArticle(date)}.`;
    const { year } = toCivil(date);
    const relative =
      date === today ? "hoje" : date < today ? `há ${formatDays(today - date)}` : `daqui a ${formatDays(date - today)}`;
    const nextYears = sameDateInYears(date, Math.max(year + 1, toCivil(today).year), 5);
    const week = isoWeek(date);

    content = (
      <>
        <Highlight
          label={date === today ? "Hoje é" : "Dia da semana"}
          value={capitalize(weekdayName(date))}
          sub={`${formatDayMonthYear(date)} ${verb} ${weekdayWithArticle(date)}`}
        />
        {date < GREGORIAN_START && (
          <div className="mt-4">
            <Notice tone="info">
              Datas anteriores a 15/10/1582 são mostradas no calendário gregoriano estendido para trás. Na época, Portugal e o Brasil
              usavam o calendário juliano, então documentos históricos podem indicar outro dia da semana.
            </Notice>
          </div>
        )}
        <Rows
          rows={[
            { label: "Data completa", value: formatLong(date) },
            { label: "Em relação a hoje", value: relative },
            { label: "Tipo de dia", value: dayType(date) },
            { label: "Dia do ano", value: `${formatInt(dayOfYear(date))}º de ${daysInYear(year)}` },
            { label: "Semana ISO", value: `Semana ${week.week} de ${week.year}` },
            { label: `${year} é bissexto?`, value: isLeapYear(year) ? "sim (366 dias)" : "não (365 dias)" },
          ]}
        />
        <div className="mt-5">
          <h3 className="font-display text-base font-bold text-brand-dark">
            {formatBR(date).slice(0, 5)} nos próximos anos
          </h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {nextYears.map(({ year: y, date: d }) => (
              <li key={y} className="flex items-baseline justify-between gap-3 rounded-xl border border-line px-3 py-2 text-[15px]">
                <span className="font-semibold tabular-nums">{y}</span>
                <span className="text-ink-soft">{d === null ? "não existe (ano não bissexto)" : weekdayName(d)}</span>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  }

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard
        title="Escolha a data"
        onClear={() => {
          setShowEmptyErrors(false);
          setDateInput("");
        }}
      >
        <DateField label="Data" value={value} onChange={setDateInput} onToday={() => setDateInput(toISO(today))} error={error} />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={<ResultActions summary={summary} params={{ modo: "dia", data: value || undefined }} />}
      >
        {content ?? (
          <EmptyState
            message={check.ok || check.empty ? "Escolha uma data para ver o dia da semana." : "Corrija a data para ver o dia da semana."}
          />
        )}
      </ResultCard>
    </div>
  );
}

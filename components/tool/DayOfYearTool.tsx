"use client";

import { useState } from "react";
import { dayOfYear, daysInYear, formatDayMonthYear, isLeapYear, isoWeek, julianCode, MONTHS, parseISO, toCivil, toISO, weekdayName, type DayNumber } from "@/lib/dates";
import { formatDays, formatDecimal, formatInt } from "@/lib/format";
import { DateField, Highlight, Rows } from "./ui";
import { useToday } from "./useToday";

export function DayOfYearTool({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const [value, setValue] = useState("");
  const parsed = value ? parseISO(value) : null;
  const day = parsed ?? today;
  const isToday = day === today;
  const error = value && parsed === null ? "Data inválida. Use uma data entre os anos 1000 e 9999." : null;

  const { year, month } = toCivil(day);
  const doy = dayOfYear(day);
  const total = daysInYear(year);
  const passed = doy - 1;
  const remaining = total - doy;
  const percent = (doy / total) * 100;
  const week = isoWeek(day);

  return (
    <div id="contador" className="scroll-mt-24 rounded-2xl bg-white p-5 shadow-soft sm:p-6">
      <div className="max-w-sm">
        <DateField
          label="Data"
          value={value || toISO(today)}
          onChange={setValue}
          onToday={() => setValue("")}
          error={error}
          hint="Hoje, por padrão. Escolha outra data para ver o número dela no ano."
        />
      </div>

      <div className="mt-5" aria-live="polite">
        <Highlight
          label={isToday ? "Hoje é o dia do ano" : "Dia do ano"}
          value={`${formatInt(doy)}º`}
          sub={
            <>
              {formatDayMonthYear(day)} ({weekdayName(day)}) é o {formatInt(doy)}º dia de {year}, que tem {total} dias.
            </>
          }
        />

        <div className="mt-4" aria-hidden="true">
          <div className="h-3 overflow-hidden rounded-full bg-field">
            <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1.5 text-right text-sm text-muted">{formatDecimal(percent)}% do ano</p>
        </div>

        <Rows
          rows={[
            { label: `Dias de ${year} que já passaram (sem contar ${isToday ? "hoje" : "a data"})`, value: formatDays(passed) },
            { label: `Dias que faltam para acabar ${year} (sem contar ${isToday ? "hoje" : "a data"})`, value: formatDays(remaining) },
            { label: "Mês e ano", value: `${MONTHS[month - 1]} (mês ${month}) de ${year}` },
            { label: "Semana do ano (ISO 8601)", value: week.year === year ? `semana ${week.week}` : `semana ${week.week} de ${week.year}` },
            { label: "Data juliana (AADDD)", value: julianCode(day) },
            { label: `${year} é bissexto?`, value: isLeapYear(year) ? "sim, 366 dias" : "não, 365 dias" },
          ]}
        />
      </div>
    </div>
  );
}

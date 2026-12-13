"use client";

import { countBetween } from "@/lib/calculations";
import { dayOfYear, daysInYear, formatBR, fromCivil, toCivil, weekdayName, type DayNumber } from "@/lib/dates";
import { brasiliaInstant } from "@/lib/events";
import { formatDays, formatDecimal, formatInt, formatWeeks } from "@/lib/format";
import { CountdownBox, splitDuration } from "./Countdown";
import { Rows } from "./ui";
import { useNow, useReducedMotion, useToday } from "./useToday";

const pad = (n: number) => String(n).padStart(2, "0");

/** Contagem regressiva para o próximo 1º de janeiro, com os números do fim do ano. */
export function NewYearCountdown({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const reduced = useReducedMotion();
  const now = useNow(reduced ? 60_000 : 1000);

  const { year } = toCivil(today);
  const nextYear = year + 1;
  const target = fromCivil(nextYear, 1, 1);
  const daysLeft = target - today;
  const doy = dayOfYear(today);
  const total = daysInYear(year);
  const isNewYearsDay = doy === 1;
  const isNewYearsEve = daysLeft === 1;

  const remaining = now !== null ? brasiliaInstant(target) - now : null;
  const parts = remaining !== null ? splitDuration(remaining) : null;

  // Do dia seguinte a hoje até 31/12 (hoje não entra; 31/12 entra).
  const rest = countBetween(today, target - 1);
  const percent = (doy / total) * 100;

  const label = isNewYearsDay
    ? `Feliz ${year}! Próximo Ano Novo em`
    : isNewYearsEve
      ? "Hoje é véspera de Ano Novo"
      : `Faltam para o Ano Novo de ${nextYear}`;

  return (
    <div id="contador" className="scroll-mt-24 rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
      <div className="rounded-2xl bg-white p-4 shadow-soft sm:p-6">
        <p className="text-center text-xs font-semibold uppercase tracking-wider text-accent-strong">{label}</p>
        <p className="mt-1 text-center font-display text-4xl font-extrabold leading-tight text-brand-dark sm:text-5xl">
          {isNewYearsEve ? "Falta 1 dia" : formatDays(daysLeft)}
        </p>
        <p className="mt-1.5 text-center text-[15px] text-ink-soft">
          até {weekdayName(target)}, 1º de janeiro de {nextYear}, à meia-noite (horário de Brasília)
        </p>

        <div className={`mt-5 grid gap-2 ${reduced ? "grid-cols-3" : "grid-cols-4"}`} aria-hidden="true">
          <CountdownBox value={parts ? formatInt(parts.days) : "--"} label="dias" />
          <CountdownBox value={parts ? pad(parts.hours) : "--"} label="horas" />
          <CountdownBox value={parts ? pad(parts.minutes) : "--"} label="min" />
          {!reduced && <CountdownBox value={parts ? pad(parts.seconds) : "--"} label="seg" />}
        </div>
        <p className="sr-only" aria-live="polite">
          Faltam {formatDays(daysLeft)} para o Ano Novo de {nextYear}.
        </p>

        <div className="mt-5" aria-hidden="true">
          <div className="h-3 overflow-hidden rounded-full bg-field">
            <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1.5 text-right text-sm text-muted">
            {formatDecimal(percent)}% de {year} já passou
          </p>
        </div>

        <Rows
          rows={[
            { label: `Dias que restam em ${year} (sem contar hoje)`, value: formatDays(total - doy) },
            { label: "Em semanas", value: formatWeeks(daysLeft) },
            {
              label: `Dias úteis até 31/12 (seg. a sex., sem feriados nacionais)`,
              value: rest.businessDays !== null ? formatDays(rest.businessDays) : "—",
            },
            { label: "Sábados e domingos até 31/12", value: formatDays(rest.restDays) },
            { label: `Hoje é o dia do ano`, value: `${formatInt(doy)}º de ${total}` },
            { label: `1º de janeiro de ${nextYear} cai em`, value: `${weekdayName(target)} (${formatBR(target)})` },
          ]}
        />
      </div>
    </div>
  );
}

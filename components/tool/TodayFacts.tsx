"use client";

import { dayOfYear, daysInYear, formatBR, isoWeek, toCivil, weekdayName, type DayNumber } from "@/lib/dates";
import { formatDays, formatInt } from "@/lib/format";
import { useToday } from "./useToday";

export function TodayFacts({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const { year } = toCivil(today);
  const doy = dayOfYear(today);
  const total = daysInYear(year);
  const week = isoWeek(today);

  const facts = [
    { label: "Hoje", value: formatBR(today) },
    { label: "Dia da semana", value: weekdayName(today) },
    { label: "Dia do ano", value: `${formatInt(doy)}º de ${total}` },
    { label: "Semana ISO", value: `${week.week}` },
    { label: `Até o fim de ${year}`, value: formatDays(total - doy) },
  ];

  return (
    <section aria-labelledby="fatos-rapidos" className="rounded-2xl bg-white p-5 shadow-soft">
      <h2 id="fatos-rapidos" className="font-display text-lg font-bold text-brand-dark">
        Fatos rápidos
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

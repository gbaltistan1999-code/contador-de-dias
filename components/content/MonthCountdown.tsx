"use client";

import { formatBR, fromCivil, MONTHS, toCivil, toISO, weekdayName, type DayNumber } from "@/lib/dates";
import { formatDays, formatWeeks } from "@/lib/format";
import { useToday } from "@/components/tool/useToday";

/** Quantos dias faltam para o dia 1º de cada um dos próximos 12 meses, a partir da data do visitante. */
export function MonthCountdown({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const { year, month } = toCivil(today);
  const rows = Array.from({ length: 12 }, (_, i) => {
    const index = month + i; // meses contados a partir de janeiro do ano atual (0 = janeiro)
    const y = year + Math.floor(index / 12);
    const m = (index % 12) + 1;
    return { name: `${MONTHS[m - 1]} de ${y}`, date: fromCivil(y, m, 1) };
  });

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
      <table className="w-full min-w-[30rem] text-left text-[15px]">
        <caption className="sr-only">Quantos dias faltam para o primeiro dia de cada mês, a partir de {formatBR(today)}</caption>
        <thead className="bg-field text-sm text-brand-dark">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">Mês</th>
            <th scope="col" className="px-4 py-3 font-bold">Dia 1º cai em</th>
            <th scope="col" className="px-4 py-3 text-right font-bold">Faltam</th>
            <th scope="col" className="px-4 py-3 text-right font-bold">Em semanas</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, date }) => (
            <tr key={date} className="border-t border-line">
              <th scope="row" className="px-4 py-3 font-semibold text-ink">
                <a href={`/quantos-dias-faltam/?alvo=${toISO(date)}#contador`} className="text-accent-strong hover:underline">
                  {name}
                </a>
              </th>
              <td className="px-4 py-3 text-ink-soft">{weekdayName(date)}</td>
              <td className="px-4 py-3 text-right font-semibold">{formatDays(date - today)}</td>
              <td className="px-4 py-3 text-right text-ink-soft">{formatWeeks(date - today)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

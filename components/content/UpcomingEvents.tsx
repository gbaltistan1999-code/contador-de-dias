"use client";

import { formatBR, weekdayName, type DayNumber } from "@/lib/dates";
import { upcomingEvents } from "@/lib/events";
import { formatDays } from "@/lib/format";
import { useToday } from "@/components/tool/useToday";

/** Tabela dinâmica "quantos dias faltam" — renderiza com a data do build e troca para a data do visitante. */
export function UpcomingEvents({ buildDay, limit }: { buildDay: DayNumber; limit?: number }) {
  const today = useToday(buildDay);
  const list = upcomingEvents(today).slice(0, limit);

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
      <table className="w-full min-w-[30rem] text-left text-[15px]">
        <caption className="sr-only">Quantos dias faltam para as próximas datas comemorativas, a partir de {formatBR(today)}</caption>
        <thead className="bg-field text-sm text-brand-dark">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">Evento</th>
            <th scope="col" className="px-4 py-3 font-bold">Data</th>
            <th scope="col" className="px-4 py-3 font-bold">Dia da semana</th>
            <th scope="col" className="px-4 py-3 text-right font-bold">Faltam</th>
          </tr>
        </thead>
        <tbody>
          {list.map(({ event, date, daysLeft }) => (
            <tr key={event.id} className="border-t border-line">
              <th scope="row" className="px-4 py-3 font-semibold text-ink">
                <a href={event.id === "ano-novo" ? "/quantos-dias-faltam-para-o-ano-novo/" : `/quantos-dias-faltam/?evento=${event.id}#contador`} className="text-accent-strong hover:underline">
                  {event.name}
                </a>
              </th>
              <td className="px-4 py-3">{formatBR(date)}</td>
              <td className="px-4 py-3 text-ink-soft">{weekdayName(date)}</td>
              <td className="px-4 py-3 text-right font-semibold">{daysLeft === 0 ? "É hoje!" : formatDays(daysLeft)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-line px-4 py-2.5 text-xs text-muted">Contagem a partir de hoje, {formatBR(today)}.</p>
    </div>
  );
}

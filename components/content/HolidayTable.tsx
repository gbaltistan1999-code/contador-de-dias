"use client";

import { formatBR, toCivil, weekdayName, type DayNumber } from "@/lib/dates";
import { siteConfig } from "@/lib/site-config";
import { nationalHolidays } from "@/lib/holidays";
import { useToday } from "@/components/tool/useToday";

function YearTable({ year }: { year: number }) {
  const list = nationalHolidays(year);
  const feriados = list.filter((h) => h.kind === "feriado").length;
  return (
    <section aria-labelledby={`feriados-${year}`} className="min-w-0">
      <h2 id={`feriados-${year}`} className="font-display text-2xl font-extrabold text-brand-dark sm:text-3xl">
        Feriados nacionais de {year}
      </h2>
      <p className="mt-1 text-[15px] text-muted">
        {feriados} feriados nacionais e {list.length - feriados} pontos facultativos.
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
        <table className="w-full min-w-[34rem] text-left text-[15px]">
          <caption className="sr-only">Feriados nacionais e pontos facultativos de {year}</caption>
          <thead className="bg-field text-sm text-brand-dark">
            <tr>
              <th scope="col" className="px-4 py-3 font-bold">Data</th>
              <th scope="col" className="px-4 py-3 font-bold">Dia da semana</th>
              <th scope="col" className="px-4 py-3 font-bold">Nome</th>
              <th scope="col" className="px-4 py-3 font-bold">Tipo</th>
            </tr>
          </thead>
          <tbody>
            {list.map((h) => (
              <tr key={`${h.date}-${h.name}`} className="border-t border-line">
                <td className="px-4 py-3 font-semibold tabular-nums">{formatBR(h.date)}</td>
                <td className="px-4 py-3 text-ink-soft">{weekdayName(h.date)}</td>
                <th scope="row" className="px-4 py-3 font-semibold text-ink">
                  {h.name}
                  {h.note && <span className="block text-xs font-normal text-muted">{h.note}</span>}
                </th>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                      h.kind === "feriado" ? "bg-amber-soft text-[#6b4b00]" : "bg-accent-soft text-accent-strong"
                    }`}
                  >
                    {h.kind === "feriado" ? "Feriado" : "Ponto facultativo"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function HolidayTables({ buildDay }: { buildDay: DayNumber }) {
  const year = toCivil(useToday(buildDay)).year;
  return (
    <div className="space-y-12">
      <YearTable year={year} />
      <YearTable year={year + 1} />
    </div>
  );
}

/**
 * Lista compacta para a página inicial: feriados do ano atual e, a partir de dezembro, do ano seguinte
 * (quem planeja prazos em dezembro já olha para o próximo ano).
 */
export function HolidayList({ buildDay }: { buildDay: DayNumber }) {
  const today = toCivil(useToday(buildDay));
  const year = today.month === 12 ? today.year + 1 : today.year;
  const list = nationalHolidays(year).filter((h) => h.kind === "feriado");
  return (
    <>
      <h3 className="mb-3 font-display text-lg font-bold text-brand-dark">Feriados nacionais de {year}</h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {list.map((h) => (
          <li key={h.date} className="flex items-baseline gap-3 rounded-xl border border-line bg-white px-4 py-2.5 text-[15px]">
            <span className="font-semibold tabular-nums text-brand-dark">{formatBR(h.date)}</span>
            <span className="text-ink-soft">{h.name}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">
        {year === siteConfig.holidaysVerifiedYear
          ? `Fonte: ${siteConfig.holidaysSource}. Conferido em ${siteConfig.holidaysVerifiedOn}.`
          : `Datas de ${year} calculadas pelas leis federais de feriados (Lei nº 662/1949, Lei nº 6.802/1980, Lei nº 9.093/1995 e Lei nº 14.759/2023) e pela data da Páscoa; confirme no calendário oficial que o governo federal publica no fim de cada ano.`}
      </p>
    </>
  );
}

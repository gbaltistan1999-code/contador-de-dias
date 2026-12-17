"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PAGES } from "@/data/pages";
import { addDays, checkBusinessDay, countBetween } from "@/lib/calculations";
import { addMonthsClamped, formatBR, formatDayMonthYear, formatLong, formatShortWithWeekday, weekdayName, type DayNumber } from "@/lib/dates";
import { formatDays, formatWeeks, joinPt, plural } from "@/lib/format";
import { FieldError, Highlight, inputClass, labelClass, Pills, ResultActions, Rows } from "./ui";
import { useSearch, useToday } from "./useToday";

const PRESETS = ["7", "15", "28", "30", "45", "60", "90", "180"] as const;
const MAX_DAYS = 3650;

/** Próximo dia útil (seg. a sex., sem feriados nacionais) a partir de `day`, inclusive. */
function nextBusinessDay(day: DayNumber): DayNumber {
  let d = day;
  while (!checkBusinessDay(d).isBusinessDay) d++;
  return d;
}

function parseDays(raw: string): number | null {
  const value = raw.trim();
  if (!/^\d{1,4}$/.test(value)) return null;
  const n = Number(value);
  return n >= 1 && n <= MAX_DAYS ? n : null;
}

/** Data daqui a N dias a partir de hoje, em dias corridos e úteis. */
export function DaquiDiasTool({ buildDay, defaultDays = 30 }: { buildDay: DayNumber; defaultDays?: number }) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [input, setInput] = useState<string | null>(null);

  const raw = input ?? params.get("dias") ?? String(defaultDays);
  const n = parseDays(raw);
  const error = n === null ? `Digite um número de dias entre 1 e ${MAX_DAYS}.` : null;

  const result = useMemo(() => {
    if (n === null) return null;
    const target = today + n;
    const check = checkBusinessDay(target);
    const uteis = addDays(today, n, "somar", "uteis");
    const period = countBetween(today, target);
    const holidays = period.holidays.filter((h) => h.holiday.kind === "feriado");
    const months = n % 30 === 0 && n <= 360 ? n / 30 : null;
    return { target, check, uteis, period, holidays, months };
  }, [n, today]);

  const summary =
    n !== null && result
      ? `Daqui a ${formatDays(n)} (a partir de ${formatBR(today)}): ${formatLong(result.target)}.`
      : null;

  return (
    <div id="contador" className="scroll-mt-24 rounded-2xl bg-white p-5 shadow-soft sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,11rem)_1fr] sm:items-end">
        <div>
          <label htmlFor="daqui-dias" className={labelClass}>
            Quantos dias a partir de hoje
          </label>
          <input
            id="daqui-dias"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={raw}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "daqui-dias-erro" : undefined}
            className={inputClass}
          />
        </div>
        <Pills
          label="Atalhos"
          options={PRESETS.map((v) => ({ value: v, label: `${v} dias` }))}
          value={(PRESETS as readonly string[]).includes(raw.trim()) ? (raw.trim() as (typeof PRESETS)[number]) : null}
          onSelect={(v) => setInput(v)}
        />
      </div>
      <FieldError id="daqui-dias-erro" message={error} />

      {n !== null && result && (
        <div className="mt-5" aria-live="polite">
          <Highlight
            label={`Daqui a ${formatDays(n)} será`}
            value={formatBR(result.target)}
            sub={
              <>
                <strong className="text-ink">{weekdayName(result.target)}</strong>, {formatDayMonthYear(result.target)}
                <br />
                contando a partir de hoje, {formatBR(today)} ({weekdayName(today)})
              </>
            }
          />

          {!result.check.isBusinessDay && (
            <p className="mt-3 rounded-xl bg-amber-soft p-3 text-sm text-ink">
              Essa data cai {result.check.reason === "fim-de-semana" ? "num fim de semana" : `num feriado (${result.check.holidays[0]?.name})`}.
              Se for o vencimento de um prazo ou de uma conta, o próximo dia útil é{" "}
              <strong>{formatLong(nextBusinessDay(result.target))}</strong>.
            </p>
          )}

          <Rows
            rows={[
              {
                label: `${plural(n, "dia útil", "dias úteis")} a partir de hoje`,
                value: result.uteis.ok ? formatLong(result.uteis.result) : "—",
              },
              ...(result.months
                ? [
                    {
                      label: `${result.months === 1 ? "1 mês" : `${result.months} meses`} a partir de hoje (mesmo dia do mês)`,
                      value: formatShortWithWeekday(addMonthsClamped(today, result.months)),
                    },
                  ]
                : []),
              { label: "Em semanas", value: formatWeeks(n) },
              {
                label: "Dias úteis no período (seg. a sex., sem feriados nacionais)",
                value: result.period.businessDays !== null ? formatDays(result.period.businessDays) : "—",
              },
              { label: "Sábados e domingos no período", value: formatDays(result.period.restDays) },
              {
                label: "Feriados nacionais no período",
                value: result.holidays.length
                  ? joinPt(result.holidays.map((h) => `${h.holiday.name} (${formatBR(h.holiday.date)})`))
                  : "nenhum",
              },
            ]}
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              Hoje não entra na conta: amanhã é o dia 1.{" "}
              <Link href={`${PAGES.somar.path}?dias=${n}#contador`} className="font-semibold text-accent-strong hover:underline">
                Contar a partir de outra data
              </Link>
            </p>
            <ResultActions summary={summary} params={{ dias: String(n) }} />
          </div>
        </div>
      )}
    </div>
  );
}

const TABLE_DAYS = [7, 10, 15, 20, 28, 30, 45, 60, 90, 120, 180, 365];

/** Tabela com as datas daqui a 7, 15, 30… dias, sempre a partir do dia de hoje do visitante. */
export function DaquiDiasTable({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  return (
    <div className="max-w-3xl overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
      <table className="w-full min-w-[30rem] text-left text-[15px]">
        <caption className="sr-only">Datas daqui a vários números de dias, a partir de hoje</caption>
        <thead className="bg-field text-sm text-brand-dark">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">A partir de hoje</th>
            <th scope="col" className="px-4 py-3 font-bold">Dias corridos</th>
            <th scope="col" className="px-4 py-3 font-bold">Dias úteis</th>
          </tr>
        </thead>
        <tbody>
          {TABLE_DAYS.map((n) => {
            const uteis = addDays(today, n, "somar", "uteis");
            return (
              <tr key={n} className={`border-t border-line ${n === 30 ? "bg-accent-soft" : ""}`}>
                <th scope="row" className="px-4 py-3 font-semibold">
                  <a href={`?dias=${n}#contador`} className="text-accent-strong hover:underline">
                    Daqui a {n} dias
                  </a>
                </th>
                <td className="px-4 py-3 tabular-nums">{formatShortWithWeekday(today + n)}</td>
                <td className="px-4 py-3 tabular-nums">{uteis.ok ? formatShortWithWeekday(uteis.result) : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

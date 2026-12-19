"use client";

import { useMemo, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { formatBR, formatLong, toISO, type DayNumber } from "@/lib/dates";
import { daysToGoal, daysToYearsMonthsDays, goalReachedOn, serviceTime, type ServicePeriod } from "@/lib/service-time";
import { formatDays, formatDecimal, formatPeriod, plural } from "@/lib/format";
import { validateDate } from "@/lib/validation";
import { DateField, EmptyState, Highlight, InputCard, Notice, Pills, ResultActions, ResultCard, Rows, ShowResultButton } from "./ui";
import { useSearch, useToday } from "./useToday";

const MAX_PERIODS = 20;
const GOALS = ["5", "10", "15", "20", "25", "30", "35"] as const;
type Goal = (typeof GOALS)[number];

interface Row {
  id: number;
  start: string;
  end: string;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Lê "?p=2005-02-03_2009-08-15,2009-10-01_2016-06-30". */
function rowsFromParam(raw: string | null): Row[] | null {
  if (!raw) return null;
  const rows = raw
    .split(",")
    .slice(0, MAX_PERIODS)
    .map((pair, i) => {
      const [start = "", end = ""] = pair.split("_");
      return { id: i, start: ISO.test(start) ? start : "", end: ISO.test(end) ? end : "" };
    })
    .filter((r) => r.start || r.end);
  return rows.length ? rows : null;
}

interface RowCheck {
  period: ServicePeriod | null;
  startError: string | null;
  endError: string | null;
}

function checkRow(row: Row, showEmpty: boolean): RowCheck {
  if (!row.start && !row.end) return { period: null, startError: null, endError: null };
  const s = validateDate(row.start, "Informe a data de entrada.");
  const e = validateDate(row.end, "Informe a data de saída (ou toque em Hoje).");
  if (s.ok && e.ok) {
    if (e.value < s.value) return { period: null, startError: null, endError: "A saída precisa ser igual ou posterior à entrada." };
    return { period: { start: s.value, end: e.value }, startError: null, endError: null };
  }
  // Campo vazio só vira erro depois de "Ver resultado"; data inválida aparece na hora.
  const show = (c: typeof s) => (c.ok || (c.empty && !showEmpty) ? null : c.error);
  return { period: null, startError: show(s), endError: show(e) };
}

/** Calculadora de tempo de serviço: soma vários períodos de trabalho, sem contar duas vezes os dias sobrepostos. */
export function ServiceTimeCalculator({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [rowsInput, setRowsInput] = useState<Row[] | null>(null);
  const [goalInput, setGoalInput] = useState<Goal | "" | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const nextId = useRef(100);
  const resultRef = useRef<HTMLDivElement>(null);

  const rows = rowsInput ?? rowsFromParam(params.get("p")) ?? [{ id: 0, start: "", end: "" }];
  const goalParam = params.get("meta");
  const goal: Goal | "" = goalInput ?? ((GOALS as readonly string[]).includes(goalParam ?? "") ? (goalParam as Goal) : "");

  const update = (id: number, patch: Partial<Row>) => setRowsInput(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = (id: number) => {
    const left = rows.filter((r) => r.id !== id);
    setRowsInput(left.length ? left : [{ id: nextId.current++, start: "", end: "" }]);
  };
  const add = () => setRowsInput([...rows, { id: nextId.current++, start: "", end: "" }]);

  const checks = rows.map((r) => checkRow(r, showEmptyErrors));
  const valid = checks.flatMap((c) => (c.period ? [c.period] : []));
  const result = serviceTime(valid);
  const invalidCount = checks.filter((c) => c.startError || c.endError).length;

  const filled = rows.filter((r) => r.start || r.end);
  const shareParams = {
    p: filled.length ? filled.map((r) => `${r.start}_${r.end}`).join(",") : undefined,
    meta: goal || undefined,
  };

  let summary: string | null = null;
  let content = null;

  if (result) {
    const total = formatPeriod(result.converted);
    summary = `Tempo de serviço: ${total} (${formatDays(result.totalDays)}) em ${plural(result.merged.length, "período", "períodos")}.`;

    const gaps = result.merged.slice(1).reduce((sum, p, i) => sum + (p.start - result.merged[i].end - 1), 0);

    let goalRow: { label: string; value: string } | null = null;
    if (goal) {
      const years = Number(goal);
      const target = years * 365;
      const missing = daysToGoal(result.totalDays, years);
      if (missing === 0) {
        const reached = goalReachedOn(result.merged, target);
        goalRow = { label: `Meta de ${years} anos`, value: reached ? `completada em ${formatBR(reached)}` : "completada" };
      } else {
        const base = Math.max(today, result.last);
        goalRow = {
          label: `Falta para ${years} anos`,
          value: `${formatDays(missing)} (${formatPeriod(daysToYearsMonthsDays(missing))}). Sem interrupção a partir de ${formatBR(base + 1)}, completa em ${formatBR(base + missing)}`,
        };
      }
    }

    content = (
      <>
        <Highlight
          label="Tempo de serviço total"
          value={result.converted.years > 0 ? plural(result.converted.years, "ano", "anos") : total}
          sub={
            <>
              <strong className="text-ink">{total}</strong>
              <br />
              {formatDays(result.totalDays)}, contando o dia de entrada e o de saída
            </>
          }
        />
        {result.overlapDays > 0 && (
          <div className="mt-4">
            <Notice>
              {plural(result.overlapDays, "dia aparece", "dias aparecem")} em mais de um período (trabalhos ao mesmo tempo). Eles foram
              contados uma vez só: tempo concomitante não conta em dobro.
            </Notice>
          </div>
        )}
        {invalidCount > 0 && (
          <div className="mt-4">
            <Notice>
              {plural(invalidCount, "período com erro ficou", "períodos com erro ficaram")} fora da conta. Corrija as datas marcadas em
              vermelho.
            </Notice>
          </div>
        )}
        <Rows
          rows={[
            { label: "Total em dias", value: formatDays(result.totalDays) },
            { label: "Convertido (ano de 365 dias, mês de 30 dias)", value: total },
            { label: "Somando anos, meses e dias de cada período", value: formatPeriod(result.summed) },
            { label: "Em anos, com decimais", value: `${formatDecimal(result.totalDays / 365, 2)} anos` },
            ...(goalRow ? [goalRow] : []),
            ...result.merged.map((p, i) => ({
              label: result.merged.length > 1 ? `Período ${i + 1}: ${formatBR(p.start)} a ${formatBR(p.end)}` : `De ${formatBR(p.start)} a ${formatBR(p.end)}`,
              value: `${formatPeriod(p.calendar)} (${formatDays(p.days)})`,
            })),
            ...(result.merged.length > 1 ? [{ label: "Dias sem vínculo entre os períodos", value: formatDays(gaps) }] : []),
            { label: "Primeiro e último dia contados", value: `${formatLong(result.first)} a ${formatLong(result.last)}` },
          ]}
        />
      </>
    );
  }

  return (
    <div id="contador" className="grid scroll-mt-24 items-start gap-4 lg:grid-cols-2">
      <InputCard
        title="Informe os períodos de trabalho"
        onClear={() => {
          setShowEmptyErrors(false);
          setRowsInput([{ id: nextId.current++, start: "", end: "" }]);
          setGoalInput("");
        }}
      >
        <ol className="space-y-4">
          {rows.map((row, i) => (
            <li key={row.id} className="rounded-xl border border-line p-3 sm:p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-display text-sm font-bold text-brand-dark">Período {i + 1}</p>
                {(rows.length > 1 || row.start || row.end) && (
                  <button
                    type="button"
                    onClick={() => remove(row.id)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-muted hover:text-red-700"
                    aria-label={`Remover o período ${i + 1}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remover
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <DateField label="Entrada (admissão)" value={row.start} onChange={(v) => update(row.id, { start: v })} error={checks[i].startError} />
                <DateField
                  label="Saída (último dia)"
                  value={row.end}
                  onChange={(v) => update(row.id, { end: v })}
                  onToday={() => update(row.id, { end: toISO(today) })}
                  error={checks[i].endError}
                />
              </div>
            </li>
          ))}
        </ol>
        {rows.length < MAX_PERIODS && (
          <button
            type="button"
            onClick={add}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-accent px-4 text-sm font-semibold text-accent-strong hover:bg-accent-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Adicionar período
          </button>
        )}
        <p className="text-xs text-muted">Ainda trabalha no emprego? Na saída, toque em “Hoje”.</p>
        <Pills
          label="Meta de tempo (opcional)"
          options={GOALS.map((g) => ({ value: g, label: `${g} anos` }))}
          value={goal || null}
          onSelect={(g) => setGoalInput(g === goal ? "" : g)}
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard ref={resultRef} srSummary={summary ?? ""} actions={<ResultActions summary={summary} params={shareParams} />}>
        {content ?? (
          <EmptyState
            message={
              invalidCount > 0
                ? "Corrija as datas marcadas para ver o tempo de serviço."
                : "Informe a entrada e a saída de pelo menos um período para ver o tempo de serviço."
            }
          />
        )}
      </ResultCard>
    </div>
  );
}

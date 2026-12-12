"use client";

import { useId, useRef, useState } from "react";
import { formatBR, formatLong, toISO, weekdayName, type DayNumber } from "@/lib/dates";
import { formatDays, formatDecimal, plural } from "@/lib/format";
import {
  DEFAULT_CYCLE,
  lmpFromConception,
  lmpFromDum,
  lmpFromUltrasound,
  MAX_CYCLE,
  MAX_GESTATION_DAYS,
  MILESTONES,
  MIN_CYCLE,
  pregnancyOn,
  TERM_DAYS,
  termLabel,
  type PregnancyMethod,
} from "@/lib/pregnancy";
import { validateDate } from "@/lib/validation";
import {
  DateField,
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  inputClass,
  labelClass,
  Notice,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
} from "./ui";

const METHODS: { value: PregnancyMethod; label: string }[] = [
  { value: "dum", label: "Menstruação" },
  { value: "ultrassom", label: "Ultrassom" },
  { value: "concepcao", label: "Concepção" },
];

const DATE_LABEL: Record<PregnancyMethod, string> = {
  dum: "1º dia da última menstruação (DUM)",
  ultrassom: "Data do ultrassom",
  concepcao: "Data da concepção",
};

function weeksDays(gaDays: number): string {
  const w = Math.floor(gaDays / 7);
  const d = gaDays % 7;
  return d === 0 ? plural(w, "semana", "semanas") : `${plural(w, "semana", "semanas")} e ${formatDays(d)}`;
}

/** Inteiro dentro de [min, max], ou null. */
function parseIntIn(value: string, min: number, max: number): number | null {
  if (!/^\d{1,3}$/.test(value.trim())) return null;
  const n = Number(value);
  return n >= min && n <= max ? n : null;
}

function NumberField({
  label,
  value,
  onChange,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-erro` : undefined}
        className={inputClass}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      <FieldError id={`${id}-erro`} message={error} />
    </div>
  );
}

export function PregnancyCalculator({ today, params, twoColumns }: { today: DayNumber; params: URLSearchParams; twoColumns: string }) {
  const urlMethod = params.get("metodo") as PregnancyMethod | null;
  const [methodInput, setMethod] = useState<PregnancyMethod | null>(null);
  const [dateInput, setDateInput] = useState<string | null>(null);
  const [cycleInput, setCycleInput] = useState<string | null>(null);
  const [weeksInput, setWeeksInput] = useState<string | null>(null);
  const [daysInput, setDaysInput] = useState<string | null>(null);
  const [onInput, setOnInput] = useState<string | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const method: PregnancyMethod = methodInput ?? (urlMethod && METHODS.some((m) => m.value === urlMethod) ? urlMethod : "dum");
  const dateValue = dateInput ?? params.get("data") ?? "";
  const cycleValue = cycleInput ?? params.get("ciclo") ?? String(DEFAULT_CYCLE);
  const weeksValue = weeksInput ?? params.get("semanas") ?? "";
  const daysValue = daysInput ?? params.get("dias") ?? "0";
  const onParam = onInput ?? params.get("em") ?? "";
  const onValue = onParam || toISO(today);

  const dateCheck = validateDate(dateValue, "Informe a data.");
  const onCheck = validateDate(onValue, "Informe a data do cálculo.");
  const date = dateCheck.ok ? dateCheck.value : null;
  const on = onCheck.ok ? onCheck.value : null;
  const isToday = on === today;

  const cycle = parseIntIn(cycleValue, MIN_CYCLE, MAX_CYCLE);
  const usWeeks = parseIntIn(weeksValue, 0, 42);
  const usDays = parseIntIn(daysValue, 0, 6);

  let dateError = dateCheck.ok || (dateCheck.empty && !showEmptyErrors) ? null : dateCheck.error;
  const onError = onCheck.ok ? null : onCheck.error;
  const cycleError = method === "dum" && cycle === null ? `Informe um ciclo entre ${MIN_CYCLE} e ${MAX_CYCLE} dias.` : null;
  const weeksError =
    method === "ultrassom" && usWeeks === null && (weeksValue !== "" || showEmptyErrors) ? "Informe as semanas do exame (0 a 42)." : null;
  const daysError = method === "ultrassom" && usDays === null ? "Informe os dias (0 a 6)." : null;

  let lmp: DayNumber | null = null;
  if (date !== null) {
    if (method === "dum" && cycle !== null) lmp = lmpFromDum(date, cycle);
    else if (method === "concepcao") lmp = lmpFromConception(date);
    else if (method === "ultrassom" && usWeeks !== null && usDays !== null) lmp = lmpFromUltrasound(date, usWeeks, usDays);
  }

  let result = lmp !== null && on !== null ? pregnancyOn(lmp, on) : null;
  if (lmp !== null && on !== null && !result) {
    dateError = isToday
      ? "A data informada está no futuro. Confira o dia, o mês e o ano."
      : "A data do cálculo é anterior ao início da gestação.";
  }
  if (result && result.gaDays > MAX_GESTATION_DAYS) {
    dateError = "O resultado passa de 44 semanas de gestação. Confira a data informada.";
    result = null;
  }

  let summary: string | null = null;
  let content = null;

  if (result) {
    const r = result;
    const ga = weeksDays(result.gaDays);
    const verb = isToday ? "está com" : on! < today ? "estava com" : "estará com";
    summary = `Gestação ${verb} ${ga}${isToday ? "" : ` em ${formatBR(on!)}`}. Data provável do parto: ${formatBR(result.due)} (${weekdayName(result.due)}).`;
    const percent = Math.min(100, (result.gaDays / TERM_DAYS) * 100);
    const dueText =
      result.daysToDue > 0
        ? `faltam ${formatDays(result.daysToDue)}`
        : result.daysToDue === 0
          ? isToday
            ? "é hoje"
            : "é nesse dia"
          : `passou há ${formatDays(-result.daysToDue)}`;

    content = (
      <>
        <Highlight
          label={isToday ? "Idade gestacional hoje" : `Idade gestacional em ${formatBR(on!)}`}
          value={ga}
          sub={`${result.weeks + 1}ª semana · ${result.trimester}º trimestre · ${result.month}º mês`}
        />

        <div className="mt-4" aria-hidden="true">
          <div className="h-3 overflow-hidden rounded-full bg-field">
            <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1.5 text-right text-sm text-muted">{formatDecimal(percent)}% das 40 semanas</p>
        </div>

        <Rows
          rows={[
            { label: "Data provável do parto (DPP)", value: `${formatLong(result.due)}: ${dueText}` },
            { label: "Início da gestação (DUM)", value: formatBR(result.lmp) },
            { label: "Concepção provável", value: `por volta de ${formatBR(result.conception)}` },
            { label: "Trimestre", value: `${result.trimester}º trimestre` },
            { label: "Se o parto fosse nesse dia", value: termLabel(result.gaDays) },
          ]}
        />

        <h3 className="mt-6 font-display text-base font-bold text-brand-dark">Datas da sua gestação</h3>
        <div className="mt-2 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[22rem] text-left text-sm">
            <caption className="sr-only">Datas dos principais marcos da gestação</caption>
            <thead className="bg-field text-brand-dark">
              <tr>
                <th scope="col" className="px-3 py-2 font-bold">Marco</th>
                <th scope="col" className="px-3 py-2 font-bold">Data</th>
              </tr>
            </thead>
            <tbody>
              {MILESTONES.map((m) => {
                const past = on! > r.lmp + (m.to ?? m.from);
                return (
                  <tr key={m.label} className={`border-t border-line ${past ? "text-muted" : ""}`}>
                    <th scope="row" className="px-3 py-2 font-normal">
                      {m.label}
                    </th>
                    <td className="px-3 py-2 font-semibold tabular-nums">
                      {m.to !== undefined
                        ? `${formatBR(r.lmp + m.from)} a ${formatBR(r.lmp + m.to)}`
                        : formatBR(r.lmp + m.from)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4">
          <Notice tone="info">
            Estimativa pela regra das 40 semanas. Só uma pequena parte dos bebês nasce exatamente na DPP; o médico pode ajustar a data
            pelo ultrassom. Este cálculo não substitui o acompanhamento pré-natal.
          </Notice>
        </div>
      </>
    );
  }

  const clear = () => {
    setShowEmptyErrors(false);
    setDateInput("");
    setWeeksInput("");
    setDaysInput("0");
    setCycleInput(String(DEFAULT_CYCLE));
    setOnInput("");
  };

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard title="Calcule pela data que você sabe" onClear={clear}>
        <Segmented label="Calcular pela" value={method} options={METHODS} onChange={setMethod} />
        <DateField label={DATE_LABEL[method]} value={dateValue} onChange={setDateInput} error={dateError} />
        {method === "dum" && (
          <NumberField
            label="Duração do ciclo (dias)"
            value={cycleValue}
            onChange={setCycleInput}
            error={cycleError}
            hint="28 dias é o padrão. Se o seu ciclo é mais longo ou mais curto, a data se ajusta."
          />
        )}
        {method === "ultrassom" && (
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Semanas no exame" value={weeksValue} onChange={setWeeksInput} error={weeksError} />
            <NumberField label="Dias" value={daysValue} onChange={setDaysInput} error={daysError} />
          </div>
        )}
        <DateField
          label="Calcular em"
          value={onValue}
          onChange={setOnInput}
          onToday={() => setOnInput("")}
          error={onError}
          hint="Hoje, por padrão. Mude para saber de quantas semanas estará numa data."
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "gravidez",
              metodo: method === "dum" ? undefined : method,
              data: dateValue || undefined,
              ciclo: method === "dum" && cycleValue !== String(DEFAULT_CYCLE) ? cycleValue : undefined,
              semanas: method === "ultrassom" ? weeksValue || undefined : undefined,
              dias: method === "ultrassom" && daysValue !== "0" ? daysValue : undefined,
              em: onParam || undefined,
            }}
          />
        }
      >
        {content ?? (
          <EmptyState
            message={
              dateError && !(!dateCheck.ok && dateCheck.empty)
                ? "Corrija a data para ver as semanas de gestação."
                : "Informe a data para ver as semanas de gestação e a data provável do parto."
            }
          />
        )}
      </ResultCard>
    </div>
  );
}

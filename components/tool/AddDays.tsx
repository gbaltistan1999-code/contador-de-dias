"use client";

import { useId, useRef, useState } from "react";
import { daysInYear, formatBR, formatLong, toCivil, toISO, weekdayName, type DayNumber } from "@/lib/dates";
import { addDays, type AddOperation, type AddType, type Workweek } from "@/lib/calculations";
import { formatDays, formatInt, plural } from "@/lib/format";
import { stateHolidayProvider, type UF } from "@/lib/state-holidays";
import { parseDayAmount, validateDate } from "@/lib/validation";
import {
  DateField,
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  Notice,
  Pills,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
  StateSelect,
  Switch,
  inputClass,
  labelClass,
  Timeline,
  ufFromParam,
} from "./ui";

const QUICK_AMOUNTS = ["7", "15", "30", "45", "60", "90", "120", "180"];

export function AddDays({
  today,
  params,
  defaultType = "corridos",
  twoColumns,
}: {
  today: DayNumber;
  params: URLSearchParams;
  defaultType?: AddType;
  twoColumns: string;
}) {
  const [startInput, setStartInput] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const [opInput, setOp] = useState<AddOperation | null>(null);
  const [typeInput, setType] = useState<AddType | null>(null);
  const [workweekInput, setWorkweek] = useState<Workweek | null>(null);
  const [pfInput, setPf] = useState<boolean | null>(null);
  const [ufInput, setUf] = useState<UF | "" | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const amountId = useId();

  const start = startInput ?? params.get("data") ?? toISO(today);
  const amount = amountInput ?? params.get("dias") ?? "30";
  const op: AddOperation = opInput ?? (params.get("op") === "subtrair" ? "subtrair" : "somar");
  const urlType = params.get("tipo");
  const type: AddType = typeInput ?? (urlType === "uteis" ? "uteis" : urlType === "corridos" ? "corridos" : defaultType);
  const workweek: Workweek = workweekInput ?? (params.get("semana") === "seg-sab" ? "seg-sab" : "seg-sex");
  const pf = pfInput ?? params.get("pf") === "1";
  const uf: UF | null = ufInput === null ? ufFromParam(params.get("uf")) : ufInput || null;

  const startCheck = validateDate(start, "Informe a data inicial.");
  const amountCheck = parseDayAmount(amount);
  const options = { workweek, pontosFacultativos: pf, extraHolidays: uf ? [stateHolidayProvider(uf)] : [] };
  const result = startCheck.ok && amountCheck.ok ? addDays(startCheck.value, amountCheck.value, op, type, options) : null;
  const ok = result && result.ok ? result : null;

  const unit =
    type === "uteis"
      ? amountCheck.ok && amountCheck.value === 1
        ? "dia útil"
        : "dias úteis"
      : amountCheck.ok && amountCheck.value === 1
        ? "dia corrido"
        : "dias corridos";

  let summary: string | null = null;
  if (ok && amountCheck.ok) {
    summary = `${formatBR(ok.start)} ${op === "somar" ? "+" : "−"} ${formatInt(amountCheck.value)} ${unit} = ${formatBR(ok.result)} (${weekdayName(ok.result)}).`;
  }

  // Aviso quando a data cai em dia não útil (só faz sentido para dias corridos).
  let warning: string | null = null;
  if (ok && type === "corridos" && !ok.check.isBusinessDay && ok.holidaysSupported) {
    const next = addDays(ok.result, 1, "somar", "uteis", options);
    const what =
      ok.check.reason === "fim-de-semana"
        ? `um ${weekdayName(ok.result) === "sábado" ? "sábado" : "domingo"}`
        : `um ${ok.check.reason === "feriado" ? "feriado" : "ponto facultativo"} (${ok.check.holidays
            .filter((h) => (ok.check.reason === "feriado" ? h.kind === "feriado" : true))
            .map((h) => h.name)
            .join(", ")})`;
    warning =
      `Esta data cai em ${what}. Em muitos prazos, o vencimento passa para o próximo dia útil` +
      (next.ok ? ` (${formatBR(next.result)})` : "") +
      " — confirme a regra que se aplica ao seu caso.";
  }

  const year = ok ? toCivil(ok.result).year : 0;

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard
        title="Data e quantidade"
        onClear={() => {
          setStartInput("");
          setAmountInput("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            label="Data inicial"
            value={start}
            onChange={setStartInput}
            onToday={() => setStartInput(toISO(today))}
            error={startCheck.ok ? null : startCheck.error}
            hint="A data de partida não entra na contagem."
          />
          <div>
            <label htmlFor={amountId} className={labelClass}>
              Quantidade de dias
            </label>
            <input
              id={amountId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-invalid={amountCheck.ok || amountCheck.empty ? undefined : true}
              aria-describedby={amountCheck.ok ? undefined : `${amountId}-erro`}
              className={inputClass}
            />
            <FieldError id={`${amountId}-erro`} message={amountCheck.ok ? null : amountCheck.error} />
          </div>
        </div>
        <Pills
          label="Atalhos"
          options={QUICK_AMOUNTS.map((n) => ({ value: n, label: n }))}
          value={amountCheck.ok ? String(amountCheck.value) : null}
          onSelect={setAmountInput}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented
            label="Operação"
            value={op}
            onChange={setOp}
            options={[
              { value: "somar", label: "Somar" },
              { value: "subtrair", label: "Subtrair" },
            ]}
          />
          <Segmented
            label="Tipo"
            value={type}
            onChange={setType}
            options={[
              { value: "corridos", label: "Dias corridos" },
              { value: "uteis", label: "Dias úteis" },
            ]}
          />
        </div>
        {type === "uteis" && (
          <div className="space-y-4 rounded-xl border border-line p-4">
            <Segmented
              label="Semana de trabalho"
              value={workweek}
              onChange={setWorkweek}
              options={[
                { value: "seg-sex", label: "Segunda a sexta" },
                { value: "seg-sab", label: "Segunda a sábado" },
              ]}
            />
            <Switch
              label="Considerar pontos facultativos"
              description="Pula também Carnaval, Quarta-feira de Cinzas e Corpus Christi."
              checked={pf}
              onChange={setPf}
            />
          </div>
        )}
        <StateSelect value={uf} onChange={(v) => setUf(v ?? "")} />
        <ShowResultButton target={resultRef} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "somar",
              data: start || undefined,
              dias: amount || undefined,
              op: op === "subtrair" ? "subtrair" : undefined,
              tipo: type === "uteis" ? "uteis" : type !== defaultType ? "corridos" : undefined,
              semana: type === "uteis" && workweek === "seg-sab" ? "seg-sab" : undefined,
              pf: type === "uteis" && pf ? "1" : undefined,
              uf: uf ?? undefined,
            }}
          />
        }
      >
        {!ok ? (
          result && !result.ok ? (
            <div className="py-6">
              <Notice>{result.error}</Notice>
            </div>
          ) : (
            <EmptyState
              message={
                !startCheck.ok && !startCheck.empty
                  ? "Corrija a data inicial para ver o resultado."
                  : !amountCheck.ok && !amountCheck.empty
                    ? "Corrija a quantidade de dias para ver o resultado."
                    : "Preencha a data e a quantidade de dias para ver o resultado."
              }
            />
          )
        ) : (
          <>
            <Highlight label="Data resultante" value={formatBR(ok.result)} sub={formatLong(ok.result)} />
            {(() => {
              const partida = { label: "Data de partida", date: formatBR(ok.start), sub: weekdayName(ok.start) };
              const resultado = { label: "Data resultante", date: formatBR(ok.result), sub: weekdayName(ok.result) };
              const total =
                type === "uteis" && amountCheck.ok ? plural(amountCheck.value, "dia útil", "dias úteis") : formatDays(ok.calendarDays);
              return ok.result >= ok.start ? (
                <Timeline start={partida} end={resultado} total={total} />
              ) : (
                <Timeline start={resultado} end={partida} total={total} />
              );
            })()}
            {warning && (
              <div className="mt-4">
                <Notice>{warning}</Notice>
              </div>
            )}
            <Rows
              rows={[
                { label: "Data resultante", value: formatBR(ok.result) },
                { label: "Dia da semana", value: weekdayName(ok.result) },
                { label: "Data de partida", value: `${formatBR(ok.start)} (${weekdayName(ok.start)})` },
                {
                  label: type === "uteis" ? "Dias corridos no intervalo" : "Dias corridos",
                  value: formatDays(ok.calendarDays),
                },
                ...(type === "uteis" && amountCheck.ok
                  ? [{ label: "Dias úteis contados", value: plural(amountCheck.value, "dia útil", "dias úteis") }]
                  : []),
                { label: "Dia do ano", value: `${formatInt(ok.dayOfYear)}º de ${daysInYear(year)}` },
                { label: "Semana ISO", value: `Semana ${ok.isoWeek.week} de ${ok.isoWeek.year}` },
              ]}
            />
          </>
        )}
      </ResultCard>
    </div>
  );
}

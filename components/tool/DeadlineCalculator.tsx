"use client";

import { useId, useRef, useState } from "react";
import { formatBR, formatLong, toISO, weekdayName, WEEKDAYS_SHORT, weekday, type DayNumber } from "@/lib/dates";
import { computeDeadline, MAX_DEADLINE_DAYS, type DayStatus, type DeadlineType } from "@/lib/deadlines";
import { formatDays, plural } from "@/lib/format";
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
  Pills,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
  Switch,
} from "./ui";

const TYPES: { value: DeadlineType; label: string }[] = [
  { value: "uteis", label: "Dias úteis" },
  { value: "penal", label: "Penal" },
  { value: "corridos", label: "Corridos" },
];

const TYPE_HINT: Record<DeadlineType, string> = {
  uteis: "Processo civil, trabalhista e juizados: conta só dias úteis (CPC, art. 219; CLT, art. 775).",
  penal: "Processo penal: dias corridos, começando no primeiro dia útil após a intimação (CPP, art. 798).",
  corridos: "Fora do processo: contratos, CDC, processo administrativo. Conta todos os dias do calendário.",
};

const PRESETS = ["5", "8", "10", "15", "30"] as const;

const STATUS_TEXT: Record<DayStatus, string> = {
  conta: "conta",
  "fim-de-semana": "fim de semana",
  feriado: "feriado",
  "feriado-forense": "feriado forense",
  suspensao: "prazo suspenso (20/12 a 20/01)",
  prorrogado: "vencimento prorrogado",
};

const flag = (value: string | null, fallback: boolean) => (value === null ? fallback : value === "1");

export function DeadlineCalculator({ today, params, twoColumns }: { today: DayNumber; params: URLSearchParams; twoColumns: string }) {
  const urlType = params.get("tipo") as DeadlineType | null;
  const [typeInput, setType] = useState<DeadlineType | null>(null);
  const [dateInput, setDateInput] = useState<string | null>(null);
  const [daysInput, setDaysInput] = useState<string | null>(null);
  const [djeInput, setDje] = useState<boolean | null>(null);
  const [recessoInput, setRecesso] = useState<boolean | null>(null);
  const [doubleInput, setDouble] = useState<boolean | null>(null);
  const [federalInput, setFederal] = useState<boolean | null>(null);
  const [extendInput, setExtend] = useState<boolean | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const daysId = useId();

  const type: DeadlineType = typeInput ?? (urlType && TYPES.some((t) => t.value === urlType) ? urlType : "uteis");
  const judicial = type !== "corridos";
  const dateValue = dateInput ?? params.get("data") ?? "";
  const daysValue = daysInput ?? params.get("dias") ?? "15";
  const dje = judicial && (djeInput ?? flag(params.get("dje"), false));
  const recesso = judicial && (recessoInput ?? flag(params.get("recesso"), true));
  const doubled = doubleInput ?? flag(params.get("dobro"), false);
  const federal = judicial && (federalInput ?? flag(params.get("federal"), false));
  const extend = extendInput ?? flag(params.get("prorrogar"), true);

  const dateCheck = validateDate(dateValue, "Informe a data.");
  const date = dateCheck.ok ? dateCheck.value : null;
  const dateError = dateCheck.ok || (dateCheck.empty && !showEmptyErrors) ? null : dateCheck.error;

  const daysText = daysValue.trim();
  const days = /^\d{1,3}$/.test(daysText) ? Number(daysText) : NaN;
  const daysError =
    daysText === ""
      ? showEmptyErrors
        ? "Informe a quantidade de dias do prazo."
        : null
      : !Number.isInteger(days) || days < 1 || days > MAX_DEADLINE_DAYS
        ? `Use um número inteiro de 1 a ${MAX_DEADLINE_DAYS}.`
        : null;

  const result =
    date !== null && !daysError && Number.isInteger(days)
      ? computeDeadline(date, { type, days, doubled, recesso, dje, federal, prorrogar: extend })
      : null;

  const unit = type === "uteis" ? "dias úteis" : "dias corridos";
  const unitOne = type === "uteis" ? "dia útil" : "dia corrido";
  const dateLabel = dje ? "Data da disponibilização no DJe/DJEN" : judicial ? "Data da intimação" : "Data de início (ciência, recebimento ou assinatura)";

  let summary: string | null = null;
  let content = null;

  if (result && date !== null) {
    const r = result;
    summary = `Prazo de ${plural(r.total, unitOne, unit)} a partir de ${formatBR(date)}: vence em ${weekdayName(r.due)}, ${formatBR(r.due)}.`;

    const skipped = { fds: 0, feriado: 0, forense: 0, suspensao: 0 };
    for (const d of r.timeline) {
      if (d.status === "fim-de-semana") skipped.fds++;
      else if (d.status === "feriado") skipped.feriado++;
      else if (d.status === "feriado-forense") skipped.forense++;
      else if (d.status === "suspensao") skipped.suspensao++;
    }
    const skippedParts = [
      skipped.fds && `${plural(skipped.fds, "dia", "dias")} de fim de semana`,
      skipped.feriado && plural(skipped.feriado, "feriado", "feriados"),
      skipped.forense && plural(skipped.forense, "feriado forense", "feriados forenses"),
      skipped.suspensao && `${plural(skipped.suspensao, "dia", "dias")} de suspensão`,
    ].filter(Boolean) as string[];
    const holidaysOnWay = r.timeline.filter((d) => (d.status === "feriado" || d.status === "feriado-forense") && d.label);

    content = (
      <>
        <Highlight
          label="O prazo vence em"
          value={formatBR(r.due)}
          sub={
            <>
              {weekdayName(r.due)}
              {r.extended ? " · prorrogado para o dia útil seguinte" : ""}
            </>
          }
        />
        <Rows
          rows={[
            { label: dje ? "Disponibilização no DJe" : judicial ? "Intimação" : "Data de início", value: formatLong(date) },
            ...(r.publication !== null ? [{ label: "Publicação (dia útil seguinte)", value: formatLong(r.publication) }] : []),
            ...(r.startDay !== (r.publication ?? date)
              ? [{ label: "Intimação considerada feita em", value: `${formatLong(r.startDay)} (primeiro dia útil)` }]
              : []),
            { label: "Primeiro dia contado", value: formatLong(r.firstCounted) },
            { label: "Prazo", value: `${plural(r.total, unitOne, unit)}${doubled ? " (em dobro)" : ""}` },
            ...(r.extended ? [{ label: "Último dia da contagem", value: `${formatBR(r.lastCounted)}, sem expediente` }] : []),
            { label: "Vencimento", value: formatLong(r.due) },
            { label: "Dias de calendário até o vencimento", value: formatDays(r.calendarDays) },
            ...(type === "uteis" && skippedParts.length ? [{ label: "Dias que não contaram", value: skippedParts.join(", ") }] : []),
          ]}
        />

        {holidaysOnWay.length > 0 && (
          <p className="mt-3 text-sm text-ink-soft">
            Feriados no caminho:{" "}
            {holidaysOnWay.map((d, i) => (
              <span key={d.day}>
                {i > 0 && "; "}
                {formatBR(d.day)} ({d.label})
              </span>
            ))}
            .
          </p>
        )}

        <details className="mt-4 rounded-xl border border-line">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-accent-strong">Ver a contagem dia a dia</summary>
          <div className="max-h-96 overflow-y-auto border-t border-line">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Contagem do prazo dia a dia</caption>
              <thead className="sticky top-0 bg-field text-brand-dark">
                <tr>
                  <th scope="col" className="px-3 py-2 font-bold">Data</th>
                  <th scope="col" className="px-3 py-2 font-bold">Dia do prazo</th>
                  <th scope="col" className="px-3 py-2 font-bold">Situação</th>
                </tr>
              </thead>
              <tbody>
                {r.timeline.map((d) => (
                  <tr
                    key={d.day}
                    className={`border-t border-line ${d.day === r.due ? "bg-accent-soft font-semibold" : d.n === null ? "text-muted" : ""}`}
                  >
                    <td className="px-3 py-1.5 tabular-nums">
                      {WEEKDAYS_SHORT[weekday(d.day)]} {formatBR(d.day)}
                    </td>
                    <td className="px-3 py-1.5 tabular-nums">{d.n ?? "—"}</td>
                    <td className="px-3 py-1.5">
                      {d.day === r.due ? "vencimento" : STATUS_TEXT[d.status]}
                      {d.label && d.status !== "conta" ? ` (${d.label})` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <div className="mt-4">
          <Notice>
            A contagem considera os feriados nacionais{judicial && federal ? " e os forenses da Justiça Federal" : ""}. Feriados
            estaduais, municipais e dias sem expediente decretados pelo tribunal não entram: confira o calendário do tribunal antes de
            cumprir o prazo.
          </Notice>
        </div>
      </>
    );
  }

  const clear = () => {
    setShowEmptyErrors(false);
    setDateInput("");
    setDaysInput("15");
    setDje(false);
    setRecesso(true);
    setDouble(false);
    setFederal(false);
    setExtend(true);
  };

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard title="Dados do prazo" onClear={clear}>
        <div>
          <Segmented label="Tipo de prazo" value={type} options={TYPES} onChange={setType} />
          <p className="mt-1.5 text-xs text-muted">{TYPE_HINT[type]}</p>
        </div>
        <DateField label={dateLabel} value={dateValue} onChange={setDateInput} onToday={() => setDateInput(toISO(today))} error={dateError} />
        <div>
          <label htmlFor={daysId} className={labelClass}>
            Prazo em dias
          </label>
          <input
            id={daysId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={daysValue}
            onChange={(e) => setDaysInput(e.target.value)}
            aria-invalid={daysError ? true : undefined}
            aria-describedby={daysError ? `${daysId}-erro` : undefined}
            className={inputClass}
          />
          <FieldError id={`${daysId}-erro`} message={daysError} />
          <div className="mt-2">
            <Pills
              label="Atalhos"
              options={PRESETS.map((p) => ({ value: p, label: `${p} dias` }))}
              value={(PRESETS as readonly string[]).includes(daysText) ? (daysText as (typeof PRESETS)[number]) : null}
              onSelect={(p) => setDaysInput(p)}
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl bg-field p-3">
          {judicial && (
            <>
              <Switch
                label="A data é a da disponibilização no DJe/DJEN"
                description="A publicação é o dia útil seguinte e a contagem começa no próximo dia útil."
                checked={dje}
                onChange={setDje}
              />
              <Switch
                label="Suspender de 20/12 a 20/01"
                description="Suspensão de fim de ano (CPC, art. 220; CLT, art. 775-A; CPP, art. 798-A)."
                checked={recesso}
                onChange={setRecesso}
              />
            </>
          )}
          <Switch
            label="Prazo em dobro"
            description="Fazenda Pública, Ministério Público, Defensoria e litisconsortes com advogados diferentes em autos físicos."
            checked={doubled}
            onChange={setDouble}
          />
          {judicial && (
            <Switch
              label="Feriados forenses da Justiça Federal"
              description="Carnaval, quarta e quinta-feira santas, 11/08, 1º/11, 8/12 e recesso de 20/12 a 6/1 (Lei 5.010/1966)."
              checked={federal}
              onChange={setFederal}
            />
          )}
          {!judicial && (
            <Switch
              label="Prorrogar se vencer em fim de semana ou feriado"
              description="Regra do Código Civil (art. 132, § 1º), seguida pela maioria dos contratos e prazos administrativos."
              checked={extend}
              onChange={setExtend}
            />
          )}
        </div>

        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "prazos",
              tipo: type === "uteis" ? undefined : type,
              data: dateValue || undefined,
              dias: daysValue !== "15" ? daysValue : undefined,
              dje: dje ? "1" : undefined,
              recesso: judicial && !recesso ? "0" : undefined,
              dobro: doubled ? "1" : undefined,
              federal: federal ? "1" : undefined,
              prorrogar: !judicial && !extend ? "0" : undefined,
            }}
          />
        }
      >
        {content ?? (
          <EmptyState
            message={
              dateError || daysError
                ? "Corrija os campos destacados para ver o vencimento."
                : "Informe a data e o prazo para ver o vencimento."
            }
          />
        )}
      </ResultCard>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { ArrowLeftRight, ChevronDown } from "lucide-react";
import { formatBR, formatLong, toISO, weekdayName, type DayNumber } from "@/lib/dates";
import { countBetween, type HolidayEffect, type Workweek } from "@/lib/calculations";
import { formatDays, formatDecimal, formatInt, formatPeriod, formatWeeks } from "@/lib/format";
import { stateHolidayProvider, type UF } from "@/lib/state-holidays";
import { validateDate } from "@/lib/validation";
import {
  DateField,
  EmptyState,
  Highlight,
  InputCard,
  Notice,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
  StateSelect,
  Switch,
  Timeline,
  ufFromParam,
} from "./ui";

export type BetweenVariant = "padrao" | "uteis" | "semanas";

const EFFECT_LABEL: Record<HolidayEffect, string> = {
  reduz: "feriado — reduz os dias úteis",
  "fim-de-semana": "cai no fim de semana — não altera a conta",
  "ponto-contado": "ponto facultativo — contado como dia útil",
  "ponto-reduz": "ponto facultativo — considerado não útil",
};

const EFFECT_STYLE: Record<HolidayEffect, string> = {
  reduz: "bg-amber-soft text-[#6b4b00]",
  "fim-de-semana": "bg-field text-muted",
  "ponto-contado": "bg-accent-soft text-accent-strong",
  "ponto-reduz": "bg-amber-soft text-[#6b4b00]",
};

export function BetweenDates({
  today,
  params,
  variant = "padrao",
  twoColumns,
}: {
  today: DayNumber;
  params: URLSearchParams;
  variant?: BetweenVariant;
  twoColumns: string;
}) {
  // null = usar o padrão (hoje / hoje + 30 / parâmetros da URL). Assim a data do visitante substitui a do build sem efeitos.
  const [startInput, setStartInput] = useState<string | null>(null);
  const [endInput, setEndInput] = useState<string | null>(null);
  const [inclusiveInput, setInclusive] = useState<boolean | null>(null);
  const [pfInput, setPf] = useState<boolean | null>(null);
  const [workweekInput, setWorkweek] = useState<Workweek | null>(null);
  const [ufInput, setUf] = useState<UF | "" | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(variant === "uteis" || ufFromParam(params.get("uf")) !== null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Campos começam vazios: o visitante informa as duas datas (links compartilhados ainda preenchem pela URL).
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const start = startInput ?? params.get("inicio") ?? "";
  const end = endInput ?? params.get("fim") ?? "";
  const fieldError = (check: ReturnType<typeof validateDate>) =>
    check.ok || (check.empty && !showEmptyErrors) ? null : check.error;
  const inclusive = inclusiveInput ?? params.get("inclusivo") === "1";
  const pf = pfInput ?? params.get("pf") === "1";
  const workweek: Workweek = workweekInput ?? (params.get("semana") === "seg-sab" ? "seg-sab" : "seg-sex");
  const uf: UF | null = ufInput === null ? ufFromParam(params.get("uf")) : ufInput || null;

  const startCheck = validateDate(start, "Informe a data inicial.");
  const endCheck = validateDate(end, "Informe a data final.");
  const result =
    startCheck.ok && endCheck.ok
      ? countBetween(startCheck.value, endCheck.value, {
          inclusive,
          workweek,
          pontosFacultativos: pf,
          extraHolidays: uf ? [stateHolidayProvider(uf)] : [],
        })
      : null;

  const restLabel = workweek === "seg-sab" ? "Domingos" : "Fins de semana";
  const businessText = result
    ? result.businessDays === null
      ? "indisponível"
      : formatDays(result.businessDays)
    : "";

  let summary: string | null = null;
  if (result && startCheck.ok && endCheck.ok) {
    summary =
      `De ${formatBR(startCheck.value)} a ${formatBR(endCheck.value)}: ${formatDays(result.totalDays)}` +
      (result.businessDays !== null ? ` (${formatInt(result.businessDays)} ${result.businessDays === 1 ? "dia útil" : "dias úteis"})` : "") +
      `, ${formatWeeks(result.totalDays)}` +
      (inclusive ? ", contando o dia inicial." : ", sem contar o dia inicial.") +
      (uf && result.businessDays !== null ? ` Inclui feriados estaduais de ${uf}.` : "");
    if (result.reversed) summary += " A data final é anterior à inicial.";
  }

  const highlight = (() => {
    if (!result) return null;
    if (variant === "uteis") {
      return result.businessDays === null
        ? { label: "Número de dias", value: formatDays(result.totalDays) }
        : { label: "Dias úteis", value: formatInt(result.businessDays) };
    }
    if (variant === "semanas") return { label: "Número de semanas", value: formatWeeks(result.totalDays) };
    return { label: "Número de dias", value: formatDays(result.totalDays) };
  })();

  const rows = result
    ? [
        ...(variant !== "padrao" ? [{ label: "Número de dias", value: formatDays(result.totalDays) }] : []),
        ...(variant !== "uteis" ? [{ label: "Dias úteis", value: businessText }] : []),
        { label: restLabel, value: formatDays(result.restDays) },
        {
          label: "Feriados em dias úteis",
          value: result.weekdayHolidays === null ? "indisponível" : formatInt(result.weekdayHolidays),
        },
        ...(variant !== "semanas" ? [{ label: "Número de semanas", value: formatWeeks(result.totalDays) }] : []),
        { label: "Período", value: formatPeriod(result.period) },
        { label: "Meses (aprox.)", value: formatDecimal(result.monthsApprox, 1) },
        { label: "Horas (aprox.)", value: formatInt(result.hours) },
        { label: "Data inicial", value: formatLong(startCheck.ok ? startCheck.value : result.from) },
        { label: "Data final", value: formatLong(endCheck.ok ? endCheck.value : result.to) },
      ]
    : [];

  const params_ = {
    modo: "entre",
    inicio: start || undefined,
    fim: end || undefined,
    inclusivo: inclusive ? "1" : undefined,
    semana: workweek === "seg-sab" ? "seg-sab" : undefined,
    pf: pf ? "1" : undefined,
    uf: uf ?? undefined,
  };

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard
        title="Datas de entrada"
        onClear={() => {
          setShowEmptyErrors(false);
          setStartInput("");
          setEndInput("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            label="Data inicial"
            value={start}
            onChange={setStartInput}
            onToday={() => setStartInput(toISO(today))}
            error={fieldError(startCheck)}
          />
          <DateField
            label="Data final"
            value={end}
            onChange={setEndInput}
            onToday={() => setEndInput(toISO(today))}
            error={fieldError(endCheck)}
          />
        </div>

        <div className="rounded-xl border border-line">
          <button
            type="button"
            aria-expanded={optionsOpen}
            onClick={() => setOptionsOpen(!optionsOpen)}
            className="flex min-h-12 w-full items-center justify-between gap-2 px-4 text-[15px] font-semibold text-brand-dark"
          >
            Opções de contagem
            <ChevronDown className={`h-5 w-5 transition-transform ${optionsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {optionsOpen && (
            <div className="space-y-4 border-t border-line p-4">
              <Switch
                label="Contar também o dia inicial (+1 dia)"
                description="Por padrão o dia inicial não entra e o final entra, como na maioria dos prazos. Ative para contar os dois dias, por exemplo a duração de um evento."
                checked={inclusive}
                onChange={setInclusive}
              />
              <Switch
                label="Considerar pontos facultativos"
                description="Trata Carnaval, Quarta-feira de Cinzas e Corpus Christi como dias não úteis."
                checked={pf}
                onChange={setPf}
              />
              <Segmented
                label="Semana de trabalho"
                value={workweek}
                onChange={setWorkweek}
                options={[
                  { value: "seg-sex", label: "Segunda a sexta" },
                  { value: "seg-sab", label: "Segunda a sábado" },
                ]}
              />
              <StateSelect value={uf} onChange={(v) => setUf(v ?? "")} />
            </div>
          )}
        </div>

        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={<ResultActions summary={summary} params={params_} />}
      >
        {!result || !highlight ? (
          <EmptyState
            message={
              startCheck.ok || (!startCheck.ok && startCheck.empty)
                ? endCheck.ok || (!endCheck.ok && endCheck.empty)
                  ? "Preencha as duas datas para ver o resultado."
                  : "Corrija a data final para ver o resultado."
                : "Corrija a data inicial para ver o resultado."
            }
          />
        ) : (
          <>
            {result.reversed && (
              <div className="mb-4">
                <Notice>
                  <p>A data final é anterior à data inicial. Mostramos o intervalo como um período que já passou.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setStartInput(end);
                      setEndInput(start);
                    }}
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-accent-strong"
                  >
                    <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    Inverter datas
                  </button>
                </Notice>
              </div>
            )}
            <Highlight
              label={highlight.label}
              value={highlight.value}
              sub={
                <>
                  {formatBR(result.from)} → {formatBR(result.to)} · {inclusive ? "contando o dia inicial" : "sem contar o dia inicial"}
                </>
              }
            />
            <Timeline
              start={{ label: "Início", date: formatBR(result.from), sub: weekdayName(result.from) }}
              end={{ label: "Fim", date: formatBR(result.to), sub: weekdayName(result.to) }}
              total={formatDays(result.totalDays)}
              parts={
                result.businessDays !== null && result.weekdayHolidays !== null
                  ? [
                      { label: "Dias úteis", value: result.businessDays, className: "bg-success" },
                      { label: workweek === "seg-sab" ? "Domingos" : "Sábados e domingos", value: result.restDays, className: "bg-line-strong" },
                      { label: "Feriados em dia útil", value: result.weekdayHolidays, className: "bg-amber" },
                    ]
                  : undefined
              }
            />
            {result.holidayMessage && (
              <div className="mt-4">
                <Notice tone="info">{result.holidayMessage}</Notice>
              </div>
            )}
            <Rows rows={rows} />

            {result.holidays.length > 0 && (
              <div className="mt-5">
                <h3 className="font-display text-base font-bold text-brand-dark">Feriados no período</h3>
                <ul className="mt-2 space-y-2">
                  {result.holidays.map(({ holiday, effect }) => (
                    <li
                      key={`${holiday.date}-${holiday.name}`}
                      className="flex flex-col gap-1 rounded-xl border border-line px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-[15px]">
                        <strong className="font-semibold">{formatBR(holiday.date)}</strong> · {holiday.name}
                      </span>
                      <span className={`self-start rounded-full px-2.5 py-1 text-xs font-semibold sm:self-auto ${EFFECT_STYLE[effect]}`}>
                        {effect === "fim-de-semana" && workweek === "seg-sab"
                          ? "cai no domingo — não altera a conta"
                          : EFFECT_LABEL[effect]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </ResultCard>
    </div>
  );
}

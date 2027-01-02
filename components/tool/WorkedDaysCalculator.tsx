"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { daysInMonth, formatBR, fromCivil, toCivil, toISO, type DayNumber } from "@/lib/dates";
import { plural } from "@/lib/format";
import { validateDate } from "@/lib/validation";
import { TAX_YEAR, formatBRL } from "@/lib/vacation";
import { DEFAULT_WEEKLY_HOURS, WEEKLY_HOURS, workedDays, type CountMethod, type WorkedSituation } from "@/lib/worked-days";
import {
  DateField,
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  Notice,
  Pills,
  PrivacyLine,
  ResultActions,
  ResultCard,
  Rows,
  Segmented,
  ShowResultButton,
  Switch,
  inputClass,
  labelClass,
} from "./ui";
import { MoneyField, checkMoney } from "./VacationCalculator";
import { useSearch, useToday } from "./useToday";

const DEFAULT_HOURS = String(DEFAULT_WEEKLY_HOURS);
const DEPENDENTS = ["0", "1", "2", "3", "4", "5"] as const;

const SITUATION_TEXT: Record<WorkedSituation, string> = {
  "mes-inteiro": "mês inteiro",
  admissao: "entrada no meio do mês",
  saida: "saída no meio do mês",
  periodo: "parte do mês",
};

function intField(text: string, max: number): { value: number; error: string | null } {
  const t = text.trim();
  if (!t) return { value: 0, error: null };
  if (!/^\d+$/.test(t)) return { value: 0, error: "Use um número inteiro, por exemplo 2." };
  const n = Number(t);
  if (n > max) return { value: 0, error: `O máximo, neste caso, é ${max}.` };
  return { value: n, error: null };
}

/** Calculadora de dias trabalhados: salário proporcional, saldo de salário, valor do dia e da hora e faltas. */
export function WorkedDaysCalculator({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const resultRef = useRef<HTMLDivElement>(null);
  const absencesId = useId();
  const weeksId = useId();

  const { year, month } = toCivil(today);
  const monthStart = toISO(fromCivil(year, month, 1));
  const monthEnd = toISO(fromCivil(year, month, daysInMonth(year, month)));

  const [salaryInput, setSalary] = useState<string | null>(null);
  const [startInput, setStart] = useState<string | null>(null);
  const [endInput, setEnd] = useState<string | null>(null);
  const [methodInput, setMethod] = useState<CountMethod | null>(null);
  const [absencesInput, setAbsences] = useState<string | null>(null);
  const [dsrInput, setDsr] = useState<boolean | null>(null);
  const [weeksInput, setWeeks] = useState<string | null>(null);
  const [hoursInput, setHours] = useState<string | null>(null);
  const [depInput, setDep] = useState<string | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);

  const salaryText = salaryInput ?? params.get("salario") ?? "";
  const start = startInput ?? params.get("inicio") ?? monthStart;
  const end = endInput ?? params.get("fim") ?? monthEnd;
  const method: CountMethod = methodInput ?? (params.get("contagem") === "real" ? "real" : "comercial");
  const absencesText = absencesInput ?? params.get("faltas") ?? "";
  const dsr = dsrInput ?? params.get("dsr") !== "0";
  const weeksText = weeksInput ?? params.get("semanas") ?? "";
  const urlHours = params.get("jornada") ?? DEFAULT_HOURS;
  const hours = hoursInput ?? ((WEEKLY_HOURS as readonly number[]).map(String).includes(urlHours) ? urlHours : DEFAULT_HOURS);
  const urlDep = params.get("dep") ?? "0";
  const dep = depInput ?? ((DEPENDENTS as readonly string[]).includes(urlDep) ? urlDep : "0");

  const salaryCheck = checkMoney(salaryText, true, showEmptyErrors);
  const startCheck = validateDate(start, "Informe o primeiro dia trabalhado.");
  const endCheck = validateDate(end, "Informe o último dia trabalhado.");
  const absences = intField(absencesText, 31);
  // Sem número informado, considera uma semana com falta para cada falta (até 5).
  const weeksField = intField(weeksText, 6);
  const weeks = weeksText.trim() ? weeksField.value : Math.min(absences.value, 5);

  const outcome =
    salaryCheck.ok && startCheck.ok && endCheck.ok && !absences.error && !weeksField.error
      ? workedDays({
          salary: salaryCheck.value,
          start: startCheck.value,
          end: endCheck.value,
          method,
          absences: absences.value,
          dsrWeeks: dsr ? weeks : 0,
          weeklyHours: Number(hours),
          dependents: Number(dep),
        })
      : null;
  const result = outcome && outcome.ok ? outcome.result : null;

  // Atalhos: ajustam as datas dentro do mês da data inicial (ou do mês atual).
  const base = startCheck.ok ? toCivil(startCheck.value) : endCheck.ok ? toCivil(endCheck.value) : { year, month, day: 1 };
  const baseFirst = toISO(fromCivil(base.year, base.month, 1));
  const baseLast = toISO(fromCivil(base.year, base.month, daysInMonth(base.year, base.month)));
  const quick: WorkedSituation | null = result ? result.situation : null;

  let summary: string | null = null;
  if (result && startCheck.ok && endCheck.ok) {
    summary =
      `De ${formatBR(startCheck.value)} a ${formatBR(endCheck.value)}: ${plural(result.payDays, "dia pago", "dias pagos")}` +
      ` (${method === "comercial" ? "mês de 30 dias" : "dias reais do mês"}). Salário proporcional bruto ${formatBRL(result.gross)}` +
      `, INSS ${formatBRL(result.inss)}, IR ${formatBRL(result.ir.tax)}, líquido estimado ${formatBRL(result.net)}.`;
  }

  const shareParams = {
    salario: salaryText || undefined,
    inicio: start || undefined,
    fim: end || undefined,
    contagem: method === "real" ? "real" : undefined,
    faltas: absencesText || undefined,
    dsr: absences.value > 0 && !dsr ? "0" : undefined,
    semanas: weeksText || undefined,
    jornada: hours !== DEFAULT_HOURS ? hours : undefined,
    dep: dep !== "0" ? dep : undefined,
  };

  let content: ReactNode;
  if (result && startCheck.ok && endCheck.ok) {
    const dayLabel = method === "comercial" ? "mês de 30 dias" : `${result.monthDays} dias do mês`;
    const note =
      method === "comercial" && result.situation === "mes-inteiro" && result.monthDays !== 30
        ? `O mês tem ${result.monthDays} dias, mas no mês de 30 dias o mensalista recebe o salário cheio: 30 dias pagos.`
        : method === "comercial" && result.situation === "admissao"
          ? `Entrada no dia ${toCivil(startCheck.value).day}: a folha costuma pagar 30 − ${toCivil(startCheck.value).day - 1} = ${result.payDays} dias. Em dias corridos, seriam ${result.calendarDays}.`
          : method === "real" && result.situation !== "mes-inteiro"
            ? `Dias reais: salário ÷ ${result.monthDays} × ${result.calendarDays} dias corridos.`
            : null;
    content = (
      <>
        <Highlight
          label="Salário proporcional (bruto)"
          value={formatBRL(result.gross)}
          sub={
            <>
              {plural(result.payDays, "dia pago", "dias pagos")} · {SITUATION_TEXT[result.situation]} · {dayLabel}
            </>
          }
        />
        {note && (
          <div className="mt-4">
            <Notice tone="info">{note}</Notice>
          </div>
        )}
        <Rows
          rows={[
            { label: "Período", value: `${formatBR(startCheck.value)} a ${formatBR(endCheck.value)}` },
            { label: "Dias corridos no período", value: plural(result.calendarDays, "dia", "dias") },
            { label: "Dias pagos", value: `${plural(result.payDays, "dia", "dias")} (${dayLabel})` },
            ...(result.businessDays !== null
              ? [{ label: "Dias úteis no período (seg. a sex.)", value: plural(result.businessDays, "dia útil", "dias úteis") }]
              : []),
            { label: "Valor do dia", value: formatBRL(result.dailyValue) },
            { label: `Valor da hora (divisor ${result.divisor})`, value: formatBRL(result.hourlyValue) },
            { label: "Salário pelos dias pagos", value: formatBRL(result.proportional) },
            ...(result.absences
              ? [{ label: `Faltas (${plural(result.absences, "dia", "dias")})`, value: `− ${formatBRL(result.absenceDiscount)}` }]
              : []),
            ...(result.dsrWeeks
              ? [{ label: `DSR perdido (${plural(result.dsrWeeks, "semana", "semanas")})`, value: `− ${formatBRL(result.dsrDiscount)}` }]
              : []),
            { label: "Total bruto", value: formatBRL(result.gross) },
            { label: `INSS (tabela ${TAX_YEAR})`, value: `− ${formatBRL(result.inss)}` },
            {
              label: "Imposto de renda",
              value: `− ${formatBRL(result.ir.tax)}${result.ir.reduction > 0 && result.ir.tax === 0 ? " (isento pela Lei 15.270/2025)" : ""}`,
            },
            { label: "Valor líquido estimado", value: formatBRL(result.net) },
          ]}
        />
        <p className="mt-3 text-sm text-muted">
          Estimativa sem outros descontos da folha (vale-transporte, plano de saúde, pensão) e sem adicionais. Horas extras, adicional
          noturno e comissões entram à parte.
        </p>
      </>
    );
  } else if (outcome && !outcome.ok) {
    content = (
      <div className="py-6">
        <Notice>{outcome.error}</Notice>
      </div>
    );
  } else {
    content = (
      <EmptyState
        message={
          !salaryCheck.ok && salaryCheck.error === null
            ? "Informe o salário bruto mensal para ver o valor proporcional."
            : "Corrija os campos destacados para ver o resultado."
        }
      />
    );
  }

  return (
    <div id="contador" className="relative rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
      <div className="grid items-start gap-4">
        <InputCard
          title="Salário e dias trabalhados"
          onClear={() => {
            setShowEmptyErrors(false);
            setSalary("");
            setAbsences("");
            setWeeks("");
          }}
        >
          <MoneyField
            label="Salário bruto mensal"
            value={salaryText}
            onChange={setSalary}
            error={salaryCheck.ok ? null : salaryCheck.error}
            placeholder="3.000,00"
            hint="O valor da carteira, antes dos descontos."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField
              label="Primeiro dia trabalhado"
              value={start}
              onChange={setStart}
              onToday={() => setStart(toISO(today))}
              error={startCheck.ok || startCheck.empty ? null : startCheck.error}
            />
            <DateField
              label="Último dia trabalhado"
              value={end}
              onChange={setEnd}
              onToday={() => setEnd(toISO(today))}
              error={endCheck.ok || endCheck.empty ? null : endCheck.error}
              hint="Os dois dias entram na conta."
            />
          </div>
          <Pills
            label="Atalhos"
            options={[
              { value: "mes-inteiro" as WorkedSituation, label: "Mês inteiro" },
              { value: "admissao" as WorkedSituation, label: "Entrei no meio do mês" },
              { value: "saida" as WorkedSituation, label: "Saí no meio do mês" },
            ]}
            value={quick}
            onSelect={(v) => {
              if (v === "mes-inteiro") {
                setStart(baseFirst);
                setEnd(baseLast);
              } else if (v === "admissao") {
                setEnd(baseLast);
                if (start === baseFirst) setStart(toISO(fromCivil(base.year, base.month, 10)));
              } else {
                setStart(baseFirst);
                if (end === baseLast) setEnd(toISO(fromCivil(base.year, base.month, 12)));
              }
            }}
          />
          <Segmented
            label="Contagem dos dias"
            value={method}
            onChange={setMethod}
            options={[
              { value: "comercial", label: "Mês de 30 dias (folha)" },
              { value: "real", label: "Dias reais do mês" },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={absencesId} className={labelClass}>
                Faltas injustificadas
              </label>
              <input
                id={absencesId}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={absencesText}
                onChange={(e) => setAbsences(e.target.value)}
                aria-invalid={absences.error ? true : undefined}
                aria-describedby={absences.error ? `${absencesId}-erro` : undefined}
                className={inputClass}
              />
              <FieldError id={`${absencesId}-erro`} message={absences.error} />
            </div>
            <div>
              <Segmented
                label="Jornada semanal"
                value={hours}
                onChange={setHours}
                options={WEEKLY_HOURS.map((h) => ({ value: String(h), label: `${h} h` }))}
              />
              <p className="mt-1.5 text-xs text-muted">44 h: até 15/12/2026. Desde 16/12/2026, o limite geral é de 42 h.</p>
            </div>
          </div>
          {absences.value > 0 && (
            <div className="space-y-4 rounded-xl border border-line p-4">
              <Switch
                label="Descontar também o DSR das semanas com falta"
                description="Quem falta sem justificativa perde o descanso semanal remunerado daquela semana (Lei 605/1949, art. 6º)."
                checked={dsr}
                onChange={setDsr}
              />
              {dsr && (
                <div>
                  <label htmlFor={weeksId} className={labelClass}>
                    Em quantas semanas houve falta?
                  </label>
                  <input
                    id={weeksId}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={String(Math.min(absences.value, 5))}
                    value={weeksText}
                    onChange={(e) => setWeeks(e.target.value)}
                    aria-invalid={weeksField.error ? true : undefined}
                    aria-describedby={weeksField.error ? `${weeksId}-erro` : `${weeksId}-d`}
                    className={inputClass}
                  />
                  {!weeksField.error && (
                    <p id={`${weeksId}-d`} className="mt-1.5 text-xs text-muted">
                      Duas faltas na mesma semana tiram só um DSR.
                    </p>
                  )}
                  <FieldError id={`${weeksId}-erro`} message={weeksField.error} />
                </div>
              )}
            </div>
          )}
          <Pills
            label="Dependentes no imposto de renda"
            options={DEPENDENTS.map((d) => ({ value: d, label: d }))}
            value={dep}
            onSelect={setDep}
          />
          <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
        </InputCard>

        <ResultCard ref={resultRef} srSummary={summary ?? ""} actions={<ResultActions summary={summary} params={shareParams} />}>
          {content}
        </ResultCard>
      </div>
      <PrivacyLine />
    </div>
  );
}

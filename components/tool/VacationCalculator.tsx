"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { formatBR, formatLong, toCivil, toISO, weekday, weekdayName, type DayNumber } from "@/lib/dates";
import { holidayMap, isHolidayYearSupported } from "@/lib/holidays";
import { formatInt, plural } from "@/lib/format";
import { validateDate } from "@/lib/validation";
import {
  ABSENCE_BANDS,
  MAX_SALARY,
  TAX_YEAR,
  entitledDays,
  formatBRL,
  parseMoney,
  vacationPay,
  type AbsenceBand,
} from "@/lib/vacation";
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
  Switch,
  inputClass,
  labelClass,
} from "./ui";
import { useSearch, useToday } from "./useToday";

const DEPENDENTS = ["0", "1", "2", "3", "4", "5"] as const;

export type Check<T> = { ok: true; value: T } | { ok: false; error: string | null };

export function checkMoney(text: string, required: boolean, showEmpty: boolean): Check<number> {
  if (!text.trim()) {
    if (!required) return { ok: true, value: 0 };
    return { ok: false, error: showEmpty ? "Informe o salário bruto mensal." : null };
  }
  const cents = parseMoney(text);
  if (cents === null) return { ok: false, error: "Digite um valor em reais, por exemplo 3.500,00." };
  if (cents > MAX_SALARY) return { ok: false, error: "O valor máximo aceito é R$ 1.000.000,00." };
  if (required && cents === 0) return { ok: false, error: "O salário precisa ser maior que zero." };
  return { ok: true, value: cents };
}

export function MoneyField({
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  hint?: ReactNode;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted" aria-hidden="true">
          R$
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-erro` : hint ? `${id}-d` : undefined}
          className={`${inputClass} pl-10`}
        />
      </div>
      {hint && !error && (
        <p id={`${id}-d`} className="mt-1.5 text-xs leading-snug text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-erro`} message={error} />
    </div>
  );
}

/** Feriado nacional ou domingo nos 2 dias seguintes ao início: as férias não podem começar aí (art. 134, § 3º, da CLT). */
function blockedStart(start: DayNumber): string | null {
  for (const day of [start + 1, start + 2]) {
    if (weekday(day) === 0) return `o domingo, ${formatBR(day)}`;
    if (isHolidayYearSupported(toCivil(day).year)) {
      const feriado = (holidayMap(day, day).get(day) ?? []).find((h) => h.kind === "feriado");
      if (feriado) return `o feriado de ${feriado.name}, em ${formatBR(day)}`;
    }
  }
  return null;
}

/** Calculadora de férias: valor bruto e líquido (1/3, abono, INSS e IRRF) e as datas do período. */
export function VacationCalculator({ buildDay }: { buildDay: DayNumber }) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const resultRef = useRef<HTMLDivElement>(null);
  const restId = useId();

  const [salaryInput, setSalary] = useState<string | null>(null);
  const [extrasInput, setExtras] = useState<string | null>(null);
  const [bandInput, setBand] = useState<AbsenceBand | null>(null);
  const [sellInput, setSell] = useState<boolean | null>(null);
  const [restInput, setRest] = useState<string | null>(null);
  const [depInput, setDep] = useState<string | null>(null);
  const [startInput, setStart] = useState<string | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);

  const salaryText = salaryInput ?? params.get("salario") ?? "";
  const extrasText = extrasInput ?? params.get("medias") ?? "";
  const urlBand = params.get("faltas");
  const band: AbsenceBand = bandInput ?? (ABSENCE_BANDS.some((b) => b.value === urlBand) ? (urlBand as AbsenceBand) : "0-5");
  const sell = sellInput ?? params.get("vender") === "1";
  const restText = restInput ?? params.get("dias") ?? "";
  const urlDep = params.get("dep") ?? "0";
  const dep = depInput ?? ((DEPENDENTS as readonly string[]).includes(urlDep) ? urlDep : "0");
  const start = startInput ?? params.get("inicio") ?? "";

  const entitled = entitledDays(band);
  const sold = sell ? Math.floor(entitled / 3) : 0;
  const maxRest = entitled - sold;

  const salaryCheck = checkMoney(salaryText, true, showEmptyErrors);
  const extrasCheck = checkMoney(extrasText, false, showEmptyErrors);

  let restError: string | null = null;
  let restDays = maxRest;
  if (restText.trim()) {
    const n = Number(restText.trim());
    if (!Number.isInteger(n)) restError = "Use um número inteiro de dias.";
    else if (n < 5) restError = "Cada período de férias precisa ter pelo menos 5 dias.";
    else if (n > maxRest) restError = `O máximo, nesse caso, é ${plural(maxRest, "dia", "dias")}.`;
    else restDays = n;
  }

  const startCheck = validateDate(start, "");
  const startDay = startCheck.ok ? startCheck.value : null;
  const startError = !startCheck.ok && !startCheck.empty ? startCheck.error : null;

  const result =
    salaryCheck.ok && extrasCheck.ok && !restError
      ? vacationPay({
          salary: salaryCheck.value,
          extras: extrasCheck.value,
          entitled,
          sellThird: sell,
          restDays,
          dependents: Number(dep),
        })
      : null;

  let summary: string | null = null;
  if (result) {
    summary =
      `Férias de ${plural(result.restDays, "dia", "dias")}` +
      (result.soldDays ? ` + ${plural(result.soldDays, "dia vendido", "dias vendidos")}` : "") +
      `: bruto ${formatBRL(result.gross)}, INSS ${formatBRL(result.inss)}, IR ${formatBRL(result.ir.tax)}, líquido ${formatBRL(result.net)}` +
      (startDay !== null ? `. Início em ${formatBR(startDay)}, volta em ${formatBR(startDay + result.restDays)}.` : ".");
  }

  const shareParams = {
    salario: salaryText || undefined,
    medias: extrasText || undefined,
    faltas: band !== "0-5" ? band : undefined,
    vender: sell ? "1" : undefined,
    dias: restText || undefined,
    dep: dep !== "0" ? dep : undefined,
    inicio: start || undefined,
  };

  let content: ReactNode = null;
  if (result) {
    const blocked = startDay !== null ? blockedStart(startDay) : null;
    const reductionNote =
      result.ir.reduction > 0
        ? result.ir.tax === 0
          ? " (zerado pela redução da Lei 15.270/2025)"
          : ` (já com a redução de ${formatBRL(result.ir.reduction)})`
        : "";
    content = (
      <>
        <Highlight
          label="Valor líquido das férias"
          value={formatBRL(result.net)}
          sub={
            <>
              {plural(result.restDays, "dia de descanso", "dias de descanso")}
              {result.soldDays > 0 && <> + {plural(result.soldDays, "dia vendido", "dias vendidos")}</>} · bruto{" "}
              {formatBRL(result.gross)}
            </>
          }
        />
        <Rows
          rows={[
            { label: `Férias (${plural(result.restDays, "dia", "dias")})`, value: formatBRL(result.vacation) },
            { label: "1/3 constitucional", value: formatBRL(result.third) },
            ...(result.soldDays > 0
              ? [
                  { label: `Abono pecuniário (${plural(result.soldDays, "dia", "dias")})`, value: formatBRL(result.allowance) },
                  { label: "1/3 sobre o abono", value: formatBRL(result.allowanceThird) },
                ]
              : []),
            { label: "Total bruto", value: <strong>{formatBRL(result.gross)}</strong> },
            { label: "Desconto do INSS", value: `− ${formatBRL(result.inss)}` },
            { label: "Imposto de renda (IRRF)", value: `− ${formatBRL(result.ir.tax)}${reductionNote}` },
            { label: "Valor líquido", value: <strong>{formatBRL(result.net)}</strong> },
            {
              label: "Base do imposto de renda",
              value: `${formatBRL(result.ir.base)} (dedução ${result.ir.deductionType === "simplificado" ? "simplificada" : "de INSS e dependentes"} de ${formatBRL(result.ir.deduction)})`,
            },
            { label: "Remuneração usada no cálculo", value: `${formatBRL(result.remuneration)} por mês` },
            ...(startDay !== null
              ? [
                  { label: "Aviso por escrito até", value: `${formatBR(startDay - 30)} (${weekdayName(startDay - 30)})` },
                  { label: "Pagamento até", value: `${formatBR(startDay - 2)} (${weekdayName(startDay - 2)})` },
                  { label: "Primeiro dia de férias", value: formatLong(startDay) },
                  { label: "Último dia de férias", value: formatLong(startDay + result.restDays - 1) },
                  { label: "Volta ao trabalho", value: formatLong(startDay + result.restDays) },
                ]
              : []),
          ]}
        />
        <div className="mt-4 space-y-3">
          {blocked && (
            <Notice>
              As férias não podem começar nos 2 dias antes de um feriado ou do descanso semanal (art. 134, § 3º, da CLT). Este início
              fica a 2 dias ou menos de {blocked}. Para quem descansa aos domingos, escolha outra data.
            </Notice>
          )}
          {result.restDays < result.maxRestDays && (
            <Notice tone="info">
              Férias divididas: até 3 períodos, um deles com pelo menos 14 dias e os outros com pelo menos 5 (art. 134, § 1º, da CLT).
              Sobram {plural(result.maxRestDays - result.restDays, "dia", "dias")} para os próximos períodos.
            </Notice>
          )}
          <Notice tone="info">
            Estimativa com as tabelas de {TAX_YEAR} do INSS e do imposto de renda. No holerite, a empresa pode calcular o INSS somando o
            salário do mês, e descontos como pensão alimentícia, plano de saúde ou adiantamentos não entram aqui.
          </Notice>
        </div>
      </>
    );
  }

  return (
    <div id="contador" className="grid scroll-mt-24 items-start gap-4 lg:grid-cols-2">
      <InputCard
        title="Dados das férias"
        onClear={() => {
          setShowEmptyErrors(false);
          setSalary("");
          setExtras("");
          setBand("0-5");
          setSell(false);
          setRest("");
          setDep("0");
          setStart("");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <MoneyField
            label="Salário bruto mensal"
            value={salaryText}
            onChange={setSalary}
            placeholder="3.500,00"
            error={salaryCheck.ok ? null : salaryCheck.error}
          />
          <MoneyField
            label="Média de extras (opcional)"
            value={extrasText}
            onChange={setExtras}
            placeholder="0,00"
            error={extrasCheck.ok ? null : extrasCheck.error}
            hint="Horas extras, adicional noturno, comissões: média mensal do período aquisitivo."
          />
        </div>
        <Segmented
          label="Faltas sem justificativa no período aquisitivo"
          value={band}
          onChange={(v) => setBand(v)}
          options={ABSENCE_BANDS.map((b) => ({ value: b.value, label: b.label }))}
        />
        <p className="-mt-2 text-xs text-muted">
          Direito a {plural(entitled, "dia", "dias")} de férias (art. 130 da CLT). Faltas justificadas, como as com atestado, não contam.
        </p>
        <Switch
          label={`Vender ${plural(Math.floor(entitled / 3), "dia", "dias")} (abono pecuniário)`}
          description="Converte 1/3 das férias em dinheiro, sem INSS e sem imposto de renda (art. 143 da CLT)."
          checked={sell}
          onChange={setSell}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={restId} className={labelClass}>
              Dias de descanso agora
            </label>
            <input
              id={restId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={String(maxRest)}
              value={restText}
              onChange={(e) => setRest(e.target.value)}
              aria-invalid={restError ? true : undefined}
              aria-describedby={restError ? `${restId}-erro` : `${restId}-d`}
              className={inputClass}
            />
            {!restError && (
              <p id={`${restId}-d`} className="mt-1.5 text-xs leading-snug text-muted">
                Em branco: todos os {formatInt(maxRest)} dias. Para dividir as férias, informe só este período.
              </p>
            )}
            <FieldError id={`${restId}-erro`} message={restError} />
          </div>
          <DateField
            label="Início das férias (opcional)"
            value={start}
            onChange={setStart}
            onToday={() => setStart(toISO(today))}
            error={startError}
            hint="Mostra o prazo de pagamento e a volta."
          />
        </div>
        <Pills
          label="Dependentes no imposto de renda"
          options={DEPENDENTS.map((d) => ({ value: d, label: d }))}
          value={dep}
          onSelect={setDep}
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard ref={resultRef} srSummary={summary ?? ""} actions={<ResultActions summary={summary} params={shareParams} />}>
        {content ?? (
          <EmptyState
            message={
              !salaryCheck.ok && salaryCheck.error && salaryText.trim()
                ? "Corrija o salário para ver o valor das férias."
                : restError || !extrasCheck.ok
                  ? "Corrija os campos marcados para ver o resultado."
                  : "Informe o salário bruto para ver o valor das férias."
            }
          />
        )}
      </ResultCard>
    </div>
  );
}

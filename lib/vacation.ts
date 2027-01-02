/**
 * Cálculo do valor das férias (CLT): férias + 1/3 constitucional, abono pecuniário e descontos de INSS e IRRF.
 * Todos os valores em centavos (inteiros) para evitar erros de arredondamento.
 *
 * Tabelas de 2026 — revise todo mês de janeiro:
 * - INSS: Portaria Interministerial MPS/MF nº 13, de 9 de janeiro de 2026.
 * - IRRF: tabela progressiva mensal vigente desde maio de 2025 + redução da Lei 15.270/2025 (art. 3º-A da Lei 9.250/1995).
 */
import { formatBR, fromCivil, toCivil, weekday, type DayNumber } from "./dates";
import { holidayMap, isHolidayYearSupported } from "./holidays";

export const TAX_YEAR = 2026;

/** Faixas do INSS do empregado: limite superior da faixa (centavos) e alíquota. */
export const INSS_BRACKETS: { upTo: number; rate: number }[] = [
  { upTo: 162100, rate: 0.075 },
  { upTo: 290284, rate: 0.09 },
  { upTo: 435427, rate: 0.12 },
  { upTo: 847555, rate: 0.14 },
];
export const INSS_CEILING = INSS_BRACKETS[INSS_BRACKETS.length - 1].upTo;

/** Tabela progressiva mensal do IRRF: limite superior da base (centavos), alíquota e parcela a deduzir (centavos). */
export const IRRF_BRACKETS: { upTo: number; rate: number; deduction: number }[] = [
  { upTo: 242880, rate: 0, deduction: 0 },
  { upTo: 282665, rate: 0.075, deduction: 18216 },
  { upTo: 375105, rate: 0.15, deduction: 39416 },
  { upTo: 466468, rate: 0.225, deduction: 67549 },
  { upTo: Infinity, rate: 0.275, deduction: 90873 },
];
export const IRRF_DEPENDENT = 18959;
export const IRRF_SIMPLIFIED = 60720;
/** Redução da Lei 15.270/2025: zera o imposto até R$ 5.000 e diminui linearmente até R$ 7.350. */
export const IR_REDUCTION_FULL_UPTO = 500000;
export const IR_REDUCTION_UPTO = 735000;
export const IR_REDUCTION_MAX = 31289;

/** Contribuição do empregado ao INSS, progressiva por faixa, limitada ao teto. */
export function inssContribution(base: number): number {
  let total = 0;
  let lower = 0;
  for (const { upTo, rate } of INSS_BRACKETS) {
    if (base <= lower) break;
    total += (Math.min(base, upTo) - lower) * rate;
    lower = upTo;
  }
  return Math.round(total);
}

export interface IrrfResult {
  /** Rendimento tributável (férias + 1/3). */
  taxable: number;
  /** Dedução usada: a maior entre a legal (INSS + dependentes) e o desconto simplificado. */
  deduction: number;
  deductionType: "legal" | "simplificado";
  base: number;
  rate: number;
  /** Imposto pela tabela progressiva, antes da redução. */
  tableTax: number;
  /** Redução da Lei 15.270/2025. */
  reduction: number;
  tax: number;
}

export function irrf(taxable: number, inss: number, dependents: number): IrrfResult {
  const legal = inss + dependents * IRRF_DEPENDENT;
  const deductionType = legal >= IRRF_SIMPLIFIED ? "legal" : "simplificado";
  const deduction = Math.max(legal, IRRF_SIMPLIFIED);
  const base = Math.max(0, taxable - deduction);
  const bracket = IRRF_BRACKETS.find((b) => base <= b.upTo)!;
  const tableTax = Math.max(0, Math.round(base * bracket.rate - bracket.deduction));

  let reduction = 0;
  if (taxable <= IR_REDUCTION_FULL_UPTO) reduction = Math.min(tableTax, IR_REDUCTION_MAX);
  else if (taxable <= IR_REDUCTION_UPTO) reduction = Math.min(tableTax, Math.max(0, Math.round(97862 - 0.133145 * taxable)));

  return { taxable, deduction, deductionType, base, rate: bracket.rate, tableTax, reduction, tax: tableTax - reduction };
}

/** Dias de férias conforme as faltas injustificadas no período aquisitivo (art. 130 da CLT). */
export const ABSENCE_BANDS = [
  { value: "0-5", label: "Até 5", days: 30 },
  { value: "6-14", label: "6 a 14", days: 24 },
  { value: "15-23", label: "15 a 23", days: 18 },
  { value: "24-32", label: "24 a 32", days: 12 },
] as const;
export type AbsenceBand = (typeof ABSENCE_BANDS)[number]["value"];

export function entitledDays(band: AbsenceBand): number {
  return ABSENCE_BANDS.find((b) => b.value === band)!.days;
}

export interface VacationInput {
  /** Salário bruto mensal, em centavos. */
  salary: number;
  /** Média mensal de horas extras, adicionais e comissões, em centavos. */
  extras?: number;
  /** Dias de direito (30, 24, 18 ou 12). */
  entitled: number;
  /** Vender 1/3 das férias (abono pecuniário, art. 143 da CLT). */
  sellThird?: boolean;
  /** Dias de descanso neste período (para férias divididas). Padrão: todos os dias que sobram. */
  restDays?: number;
  dependents?: number;
}

export interface VacationResult {
  remuneration: number;
  soldDays: number;
  maxRestDays: number;
  restDays: number;
  vacation: number;
  third: number;
  allowance: number;
  allowanceThird: number;
  gross: number;
  inss: number;
  ir: IrrfResult;
  net: number;
}

export function vacationPay(input: VacationInput): VacationResult {
  const remuneration = input.salary + (input.extras ?? 0);
  const soldDays = input.sellThird ? Math.floor(input.entitled / 3) : 0;
  const maxRestDays = input.entitled - soldDays;
  const restDays = Math.min(input.restDays ?? maxRestDays, maxRestDays);

  const vacation = Math.round((remuneration * restDays) / 30);
  const third = Math.round(vacation / 3);
  const allowance = Math.round((remuneration * soldDays) / 30);
  const allowanceThird = Math.round(allowance / 3);

  // Abono pecuniário e seu 1/3 não têm INSS (Lei 8.212/1991, art. 28, § 9º, "e", 6) nem imposto de renda.
  const inss = inssContribution(vacation + third);
  const ir = irrf(vacation + third, inss, input.dependents ?? 0);
  const gross = vacation + third + allowance + allowanceThird;

  return {
    remuneration,
    soldDays,
    maxRestDays,
    restDays,
    vacation,
    third,
    allowance,
    allowanceThird,
    gross,
    inss,
    ir,
    net: gross - inss - ir.tax,
  };
}

/** "R$ 1.234,56" — feito à mão para que o servidor e o navegador gerem o mesmo texto. */
export function formatBRL(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const reais = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}R$ ${reais},${String(abs % 100).padStart(2, "0")}`;
}

export const MAX_SALARY = 100000000; // R$ 1.000.000,00

/** Lê valores como "3500", "3.500", "3.500,00", "R$ 3500,5" ou "3500.50". Retorna centavos ou null. */
export function parseMoney(value: string | null | undefined): number | null {
  let text = (value ?? "").replace(/R\$|\s/gi, "");
  if (!text) return null;
  if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}

/** Desde 16/12/2026 são dois repousos semanais (EC 141/2026); na semana de segunda a sexta, sábado e domingo. */
const TWO_REST_DAYS_FROM = fromCivil(2026, 12, 16);

/**
 * Feriado nacional ou repouso semanal nos 2 dias seguintes ao início: as férias não podem começar aí
 * (CLT, art. 134, § 3º; Portaria MTE 2.041/2026, art. 4º, § 5º). O feriado vem primeiro porque vale para qualquer escala.
 */
export function blockedStart(start: DayNumber): { kind: "feriado" | "repouso"; text: string } | null {
  const next = [start + 1, start + 2];
  for (const day of next) {
    if (!isHolidayYearSupported(toCivil(day).year)) continue;
    const holiday = (holidayMap(day, day).get(day) ?? []).find((h) => h.kind === "feriado");
    if (holiday) return { kind: "feriado", text: `do feriado de ${holiday.name}, em ${formatBR(day)}` };
  }
  for (const day of next) {
    if (weekday(day) === 6 && day >= TWO_REST_DAYS_FROM) return { kind: "repouso", text: `do sábado, ${formatBR(day)}` };
    if (weekday(day) === 0) return { kind: "repouso", text: `do domingo, ${formatBR(day)}` };
  }
  return null;
}

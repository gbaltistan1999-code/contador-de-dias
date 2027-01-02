/**
 * Calculadora de dias trabalhados: salário proporcional aos dias do mês (admissão, saída, saldo de salário),
 * valor do dia e da hora e desconto de faltas injustificadas com o DSR.
 * Valores em centavos. INSS e IRRF vêm de lib/vacation.ts (mesmas tabelas da calculadora de férias).
 *
 * Regras usadas:
 * - Mensalista: valor do dia = salário ÷ 30 e valor da hora = salário ÷ (30 × jornada diária) — art. 64 da CLT.
 *   Na prática, o divisor da hora é a jornada semanal × 5 (42 h → 210, 40 h → 200, 36 h → 180, 30 h → 150).
 *   Desde 16/12/2026 o limite é de 42 h (EC 141/2026, art. 6º; Decreto 13.173/2026, art. 5º); 44 h → 220 vale até 15/12/2026.
 *   Em 16/12/2027 o limite passa a 40 h: trocar DEFAULT_WEEKLY_HOURS.
 * - "Mês de 30 dias" (padrão da folha): mês completo = 30 dias pagos, mesmo em fevereiro ou em meses de 31 dias.
 *   Admissão no meio do mês: 30 − (dia de entrada − 1), mínimo 1. Saída no meio do mês: dias até a saída, máximo 30.
 * - "Dias reais": salário ÷ dias do mês × dias corridos trabalhados (algumas empresas usam esta forma).
 * - Falta injustificada desconta o dia e, se houver falta na semana, o descanso semanal remunerado (Lei 605/1949, art. 6º).
 */
import { daysInMonth, toCivil, type DayNumber } from "./dates";
import { countBetween } from "./calculations";
import { inssContribution, irrf, type IrrfResult } from "./vacation";

export type CountMethod = "comercial" | "real";
export type WorkedSituation = "mes-inteiro" | "admissao" | "saida" | "periodo";

export const WEEKLY_HOURS = [44, 42, 40, 36, 30] as const;
export type WeeklyHours = (typeof WEEKLY_HOURS)[number];
/** Limite semanal em vigor de 16/12/2026 a 15/12/2027. */
export const DEFAULT_WEEKLY_HOURS: WeeklyHours = 42;

/** Divisor do salário-hora do mensalista: jornada semanal × 5 (42 h → 210). */
export function hourDivisor(weeklyHours: number): number {
  return weeklyHours * 5;
}

export interface WorkedDaysInput {
  /** Salário bruto mensal, em centavos. */
  salary: number;
  /** Primeiro e último dia trabalhados (mesmo mês). */
  start: DayNumber;
  end: DayNumber;
  method?: CountMethod;
  /** Faltas injustificadas no período. */
  absences?: number;
  /** Semanas com falta injustificada (cada uma tira um DSR). */
  dsrWeeks?: number;
  weeklyHours?: number;
  dependents?: number;
}

export interface WorkedDaysResult {
  situation: WorkedSituation;
  /** Dias corridos entre a data inicial e a final, contando as duas. */
  calendarDays: number;
  /** Dias que entram no cálculo do salário (conforme o método). */
  payDays: number;
  /** Dias do mês do período (28 a 31). */
  monthDays: number;
  /** Dias úteis no período: segunda a sexta, sem feriados nacionais. */
  businessDays: number | null;
  method: CountMethod;
  /** Valor de um dia, em centavos (pode ter fração). */
  dailyValue: number;
  hourlyValue: number;
  divisor: number;
  proportional: number;
  absences: number;
  absenceDiscount: number;
  dsrWeeks: number;
  dsrDiscount: number;
  gross: number;
  inss: number;
  ir: IrrfResult;
  net: number;
}

export type WorkedDaysOutcome = { ok: true; result: WorkedDaysResult } | { ok: false; error: string };

export function workedDays(input: WorkedDaysInput): WorkedDaysOutcome {
  const { salary, start, end } = input;
  const method = input.method ?? "comercial";
  const weeklyHours = input.weeklyHours ?? DEFAULT_WEEKLY_HOURS;
  if (end < start) return { ok: false, error: "A data final precisa ser igual ou posterior à data inicial." };
  const a = toCivil(start);
  const b = toCivil(end);
  if (a.year !== b.year || a.month !== b.month) {
    return { ok: false, error: "Use datas do mesmo mês: o salário proporcional é calculado mês a mês, como na folha de pagamento." };
  }

  const monthDays = daysInMonth(a.year, a.month);
  const calendarDays = end - start + 1;
  const startsOnFirst = a.day === 1;
  const endsOnLast = b.day === monthDays;
  const situation: WorkedSituation =
    startsOnFirst && endsOnLast ? "mes-inteiro" : endsOnLast ? "admissao" : startsOnFirst ? "saida" : "periodo";

  let payDays: number;
  if (method === "real") payDays = calendarDays;
  else if (situation === "mes-inteiro") payDays = 30;
  else if (situation === "admissao") payDays = Math.max(1, 30 - (a.day - 1));
  else payDays = Math.min(calendarDays, 30);

  const dailyValue = method === "real" ? salary / monthDays : salary / 30;
  const proportional = method === "comercial" && situation === "mes-inteiro" ? salary : Math.round(dailyValue * payDays);

  const absences = Math.min(Math.max(0, Math.floor(input.absences ?? 0)), payDays);
  const dsrWeeks = absences > 0 ? Math.max(0, Math.floor(input.dsrWeeks ?? 0)) : 0;
  if (dsrWeeks > absences) return { ok: false, error: "O número de semanas com falta não pode ser maior que o número de faltas." };
  const absenceDiscount = Math.round(dailyValue * absences);
  const dsrDiscount = Math.round(dailyValue * dsrWeeks);
  const gross = Math.max(0, proportional - absenceDiscount - dsrDiscount);

  const inss = inssContribution(gross);
  const ir = irrf(gross, inss, input.dependents ?? 0);
  const divisor = hourDivisor(weeklyHours);

  let businessDays: number | null = null;
  try {
    businessDays = countBetween(start, end, { inclusive: true }).businessDays;
  } catch {
    businessDays = null;
  }

  return {
    ok: true,
    result: {
      situation,
      calendarDays,
      payDays,
      monthDays,
      businessDays,
      method,
      dailyValue,
      hourlyValue: salary / divisor,
      divisor,
      proportional,
      absences,
      absenceDiscount,
      dsrWeeks,
      dsrDiscount,
      gross,
      inss,
      ir,
      net: gross - inss - ir.tax,
    },
  };
}

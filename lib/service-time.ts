import { diffYearsMonthsDays, type DayNumber, type YearsMonthsDays } from "./dates";

/**
 * Tempo de serviço: soma de períodos de trabalho (admissão → saída).
 *
 * Regras usadas:
 * - Cada período conta "de data a data": o dia de entrada e o dia de saída entram na conta
 *   (Decreto 3.048/1999, art. 188-G, para o tempo até 13/11/2019).
 * - Períodos que se sobrepõem (dois empregos ao mesmo tempo) contam uma vez só.
 * - Conversão do total em dias: ano de 365 dias (Lei 8.112/1990, art. 101) e mês de 30 dias.
 */

export interface ServicePeriod {
  start: DayNumber;
  /** Último dia trabalhado (inclusivo). */
  end: DayNumber;
}

export interface PeriodLength {
  start: DayNumber;
  end: DayNumber;
  /** Dias contando a entrada e a saída. */
  days: number;
  /** Anos, meses e dias pelo calendário (de data a data). */
  calendar: YearsMonthsDays;
}

export interface ServiceTimeResult {
  periods: PeriodLength[];
  /** Períodos depois de juntar as sobreposições, em ordem. */
  merged: PeriodLength[];
  /** Total sem repetir dias sobrepostos. */
  totalDays: number;
  /** Soma simples dos dias de cada período (com repetição). */
  rawDays: number;
  /** Dias que foram contados em mais de um período e saíram do total. */
  overlapDays: number;
  /** Total em dias convertido com ano de 365 dias e mês de 30 dias. */
  converted: YearsMonthsDays;
  /** Soma dos anos, meses e dias de cada período (sem sobreposição), com 30 dias = 1 mês e 12 meses = 1 ano. */
  summed: YearsMonthsDays;
  first: DayNumber;
  last: DayNumber;
}

export function periodLength(start: DayNumber, end: DayNumber): PeriodLength {
  return { start, end, days: end - start + 1, calendar: diffYearsMonthsDays(start, end + 1) };
}

/** Junta os períodos que se sobrepõem, para que nenhum dia seja contado duas vezes. */
export function mergePeriods(periods: ServicePeriod[]): ServicePeriod[] {
  const sorted = [...periods].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: ServicePeriod[] = [];
  for (const p of sorted) {
    const last = out[out.length - 1];
    if (last && p.start <= last.end) last.end = Math.max(last.end, p.end);
    else out.push({ ...p });
  }
  return out;
}

/** Converte dias em anos (365 dias), meses (30 dias) e dias. */
export function daysToYearsMonthsDays(totalDays: number): YearsMonthsDays {
  const years = Math.floor(totalDays / 365);
  const rest = totalDays - years * 365;
  const months = Math.floor(rest / 30);
  return { years, months, days: rest - months * 30 };
}

/** Soma anos, meses e dias, levando 30 dias para 1 mês e 12 meses para 1 ano. */
export function sumYearsMonthsDays(items: YearsMonthsDays[]): YearsMonthsDays {
  let years = 0;
  let months = 0;
  let days = 0;
  for (const i of items) {
    years += i.years;
    months += i.months;
    days += i.days;
  }
  months += Math.floor(days / 30);
  days %= 30;
  years += Math.floor(months / 12);
  months %= 12;
  return { years, months, days };
}

/** Tempo de serviço de uma lista de períodos válidos (start <= end). Retorna null se a lista estiver vazia. */
export function serviceTime(periods: ServicePeriod[]): ServiceTimeResult | null {
  if (periods.length === 0) return null;
  const lengths = periods.map((p) => periodLength(p.start, p.end));
  const merged = mergePeriods(periods).map((p) => periodLength(p.start, p.end));
  const rawDays = lengths.reduce((s, p) => s + p.days, 0);
  const totalDays = merged.reduce((s, p) => s + p.days, 0);
  return {
    periods: lengths,
    merged,
    totalDays,
    rawDays,
    overlapDays: rawDays - totalDays,
    converted: daysToYearsMonthsDays(totalDays),
    summed: sumYearsMonthsDays(merged.map((p) => p.calendar)),
    first: merged[0].start,
    last: merged[merged.length - 1].end,
  };
}

/** Dias que faltam para completar `years` anos (de 365 dias) de tempo de serviço; 0 se já completou. */
export function daysToGoal(totalDays: number, years: number): number {
  return Math.max(0, years * 365 - totalDays);
}

/** Dia em que o tempo acumulado, período a período, atinge `targetDays`; null se ainda não atingiu. */
export function goalReachedOn(merged: ServicePeriod[], targetDays: number): DayNumber | null {
  let acc = 0;
  for (const p of merged) {
    const len = p.end - p.start + 1;
    if (acc + len >= targetDays) return p.start + (targetDays - acc) - 1;
    acc += len;
  }
  return null;
}

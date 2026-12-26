/**
 * Número de semana do ano (página /es/en-que-semana-estamos/).
 * - ISO 8601: semana de segunda a domingo; a semana 1 é a que contém a primeira quinta-feira do ano
 *   (ou seja, a que contém o dia 4 de janeiro). Um ano ISO tem 52 ou 53 semanas.
 * - Semana começando no domingo: a semana 1 é a que contém o dia 1º de janeiro (sistema dos EUA e da
 *   função NUM.DE.SEMANA do Excel com o tipo padrão). Um ano tem 53 ou 54 semanas parciais.
 */
import { fromCivil, isoWeek, toCivil, weekday, type DayNumber } from "./dates";

export { isoWeek };

/** Segunda-feira da semana ISO `week` do ano ISO `year`. */
export function isoWeekStart(year: number, week: number): DayNumber {
  const jan4 = fromCivil(year, 1, 4);
  const monday1 = jan4 - ((weekday(jan4) || 7) - 1);
  return monday1 + (week - 1) * 7;
}

/** Quantas semanas ISO tem o ano (52 ou 53). A semana do dia 28 de dezembro é sempre a última. */
export function isoWeeksInYear(year: number): number {
  return isoWeek(fromCivil(year, 12, 28)).week;
}

/** Semana começando no domingo, com a semana 1 contendo o dia 1º de janeiro. */
export function sundayWeek(day: DayNumber): number {
  const { year } = toCivil(day);
  const jan1 = fromCivil(year, 1, 1);
  return Math.floor((day - jan1 + weekday(jan1)) / 7) + 1;
}

export interface IsoWeekInfo {
  week: number;
  /** Ano ISO ao qual a semana pertence (pode ser diferente do ano civil no fim/início do ano). */
  year: number;
  start: DayNumber;
  end: DayNumber;
  weeksInYear: number;
  /** Semanas completas que ainda faltam depois desta, no mesmo ano ISO. */
  weeksLeft: number;
}

export function isoWeekInfo(day: DayNumber): IsoWeekInfo {
  const { week, year } = isoWeek(day);
  const start = isoWeekStart(year, week);
  const weeksInYear = isoWeeksInYear(year);
  return { week, year, start, end: start + 6, weeksInYear, weeksLeft: weeksInYear - week };
}

/** Todas as semanas ISO de um ano. */
export function isoWeeksOfYear(year: number): { week: number; start: DayNumber; end: DayNumber }[] {
  const total = isoWeeksInYear(year);
  return Array.from({ length: total }, (_, i) => {
    const start = isoWeekStart(year, i + 1);
    return { week: i + 1, start, end: start + 6 };
  });
}

/** Próximos anos (a partir de `from`, inclusive) com 53 semanas ISO. */
export function next53WeekYears(from: number, count: number): number[] {
  const years: number[] = [];
  for (let y = from; years.length < count && y < from + 400; y++) if (isoWeeksInYear(y) === 53) years.push(y);
  return years;
}

import { addMonthsClamped, diffYearsMonthsDays, fromCivil, isLeapYear, isValidCivil, toCivil, type DayNumber, type YearsMonthsDays } from "./dates";

/**
 * Aniversário de quem nasceu em `birth` no ano `year`.
 * Quem nasceu em 29/02 completa o ano em 1º/03 nos anos comuns: é a regra do Código Civil
 * (art. 132, § 3º) para prazos em anos sem dia correspondente — "no imediato".
 */
export function birthdayInYear(birth: DayNumber, year: number): DayNumber {
  const { month, day } = toCivil(birth);
  return isValidCivil(year, month, day) ? fromCivil(year, month, day) : fromCivil(year, 3, 1);
}

export interface AgeResult {
  /** Anos completos. */
  years: number;
  /** Idade exata: anos completos + meses e dias desde o último aniversário. */
  exact: YearsMonthsDays;
  totalDays: number;
  totalWeeks: number;
  /** Meses completos de vida. */
  totalMonths: number;
  lastBirthday: DayNumber;
  nextBirthday: DayNumber;
  /** Idade que a pessoa completa no próximo aniversário. */
  nextAge: number;
  daysToNextBirthday: number;
  isBirthday: boolean;
  /** Quantos 29 de fevereiro existiram entre o nascimento (exclusivo) e a data de referência (inclusiva). */
  leapDays: number;
}

/** Idade em `on` de quem nasceu em `birth`. Retorna null se `on` for anterior ao nascimento. */
export function ageOn(birth: DayNumber, on: DayNumber): AgeResult | null {
  if (on < birth) return null;
  const by = toCivil(birth).year;
  const oy = toCivil(on).year;

  let years = oy - by;
  if (birthdayInYear(birth, oy) > on) years -= 1;

  const lastBirthday = years === 0 ? birth : birthdayInYear(birth, by + years);
  const nextBirthday = birthdayInYear(birth, by + years + 1);
  let rest = diffYearsMonthsDays(lastBirthday, on);
  // Nascido em 29/02, num 28/02 de ano comum: ainda não completou o ano (faz em 1º/03), então são 11 meses e alguns dias.
  if (rest.years > 0) rest = { years: 0, months: 11, days: on - addMonthsClamped(lastBirthday, 11) };
  const totalDays = on - birth;

  return {
    years,
    exact: { years, months: rest.months, days: rest.days },
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalMonths: years * 12 + rest.months,
    lastBirthday,
    nextBirthday,
    nextAge: years + 1,
    daysToNextBirthday: nextBirthday - on,
    isBirthday: years > 0 && on === lastBirthday,
    leapDays: countLeapDays(birth, on),
  };
}

/** 29 de fevereiro no intervalo (from, to]. */
export function countLeapDays(from: DayNumber, to: DayNumber): number {
  let count = 0;
  for (let y = toCivil(from).year; y <= toCivil(to).year; y++) {
    if (!isLeapYear(y)) continue;
    const d = fromCivil(y, 2, 29);
    if (d > from && d <= to) count++;
  }
  return count;
}

/** Marcos de dias vividos (1.000, 5.000, 10.000...). */
export const DAY_MILESTONES = [1_000, 5_000, 10_000, 15_000, 20_000, 25_000, 30_000];

/** Próximo marco ainda não atingido em `on`, ou null se todos já passaram. */
export function nextMilestone(birth: DayNumber, on: DayNumber): { days: number; date: DayNumber } | null {
  const lived = on - birth;
  const next = DAY_MILESTONES.find((m) => m > lived);
  return next === undefined ? null : { days: next, date: birth + next };
}

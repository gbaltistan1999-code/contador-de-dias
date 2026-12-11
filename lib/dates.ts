/**
 * Funções puras de datas.
 *
 * Todas as datas são representadas como "número do dia" (DayNumber): a
 * quantidade de dias desde 1970-01-01 (UTC). Como nunca usamos timestamps
 * nem horários para a matemática de datas, não existem bugs de fuso horário
 * ou de horário de verão.
 */

export type DayNumber = number;

export interface CivilDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

export const MIN_YEAR = 1000;
export const MAX_YEAR = 9999;

export const WEEKDAYS = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
] as const;

export const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"] as const;

export const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

/** Converte ano/mês/dia em número do dia (algoritmo "days from civil"). */
export function fromCivil(year: number, month: number, day: number): DayNumber {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = (month + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/** Converte número do dia em ano/mês/dia. */
export function toCivil(dayNumber: DayNumber): CivilDate {
  const z = dayNumber + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor(
    (doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + (month <= 2 ? 1 : 0);
  return { year, month, day };
}

export function isValidCivil(year: number, month: number, day: number): boolean {
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

export function isYearInRange(year: number): boolean {
  return year >= MIN_YEAR && year <= MAX_YEAR;
}

export function isDayInRange(dayNumber: DayNumber): boolean {
  return isYearInRange(toCivil(dayNumber).year);
}

/** Dia da semana: 0 = domingo … 6 = sábado. 1970-01-01 foi uma quinta-feira. */
export function weekday(dayNumber: DayNumber): number {
  return (((dayNumber + 4) % 7) + 7) % 7;
}

export function weekdayName(dayNumber: DayNumber): string {
  return WEEKDAYS[weekday(dayNumber)];
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const pad4 = (n: number) => String(n).padStart(4, "0");

/** "aaaa-mm-dd" (formato do <input type="date">). */
export function toISO(dayNumber: DayNumber): string {
  const { year, month, day } = toCivil(dayNumber);
  return `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
}

/** Lê "aaaa-mm-dd". Retorna null se o texto não for uma data real. */
export function parseISO(value: string): DayNumber | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCivil(year, month, day)) return null;
  return fromCivil(year, month, day);
}

/** "dd/mm/aaaa". */
export function formatBR(dayNumber: DayNumber): string {
  const { year, month, day } = toCivil(dayNumber);
  return `${pad2(day)}/${pad2(month)}/${pad4(year)}`;
}

/** "25 de fevereiro de 2027" (com "1º" para o primeiro dia). */
export function formatDayMonthYear(dayNumber: DayNumber): string {
  const { year, month, day } = toCivil(dayNumber);
  const dayLabel = day === 1 ? "1º" : String(day);
  return `${dayLabel} de ${MONTHS[month - 1]} de ${year}`;
}

/** "quinta-feira, 25 de fevereiro de 2027". */
export function formatLong(dayNumber: DayNumber): string {
  return `${weekdayName(dayNumber)}, ${formatDayMonthYear(dayNumber)}`;
}

/** "sáb 14/02/2026". */
export function formatShortWithWeekday(dayNumber: DayNumber): string {
  return `${WEEKDAYS_SHORT[weekday(dayNumber)]} ${formatBR(dayNumber)}`;
}

export function dayOfYear(dayNumber: DayNumber): number {
  const { year } = toCivil(dayNumber);
  return dayNumber - fromCivil(year, 1, 1) + 1;
}

/** Código de data juliana usado em lotes e validades: AADDD (ano com 2 dígitos + dia do ano com 3). */
export function julianCode(dayNumber: DayNumber): string {
  const { year } = toCivil(dayNumber);
  return `${String(year % 100).padStart(2, "0")}${String(dayOfYear(dayNumber)).padStart(3, "0")}`;
}

/** Semana ISO 8601 (semana começa na segunda; semana 1 contém a primeira quinta). */
export function isoWeek(dayNumber: DayNumber): { week: number; year: number } {
  const wd = weekday(dayNumber) || 7; // 1 = segunda … 7 = domingo
  const thursday = dayNumber + (4 - wd);
  const year = toCivil(thursday).year;
  const week = Math.floor((thursday - fromCivil(year, 1, 1)) / 7) + 1;
  return { week, year };
}

/** Soma meses inteiros, ajustando para o último dia do mês (31/01 + 1 mês = 28/02). */
export function addMonthsClamped(dayNumber: DayNumber, months: number): DayNumber {
  const { year, month, day } = toCivil(dayNumber);
  const total = year * 12 + (month - 1) + months;
  const newYear = Math.floor(total / 12);
  const newMonth = (total % 12) + 1;
  return fromCivil(newYear, newMonth, Math.min(day, daysInMonth(newYear, newMonth)));
}

export interface YearsMonthsDays {
  years: number;
  months: number;
  days: number;
}

/** Diferença em anos, meses e dias entre a e b (a <= b). */
export function diffYearsMonthsDays(a: DayNumber, b: DayNumber): YearsMonthsDays {
  if (b < a) return diffYearsMonthsDays(b, a);
  const ca = toCivil(a);
  const cb = toCivil(b);
  let months = (cb.year - ca.year) * 12 + (cb.month - ca.month);
  if (addMonthsClamped(a, months) > b) months -= 1;
  const days = b - addMonthsClamped(a, months);
  return { years: Math.floor(months / 12), months: months % 12, days };
}

/** Primeiro dia do calendário gregoriano (15/10/1582). Antes disso, Portugal e o Brasil usavam o calendário juliano. */
export const GREGORIAN_START: DayNumber = fromCivil(1582, 10, 15);

/** Artigo + nome do dia: "uma quinta-feira", "um sábado". */
export function weekdayWithArticle(dayNumber: DayNumber): string {
  const wd = weekday(dayNumber);
  return `${wd === 0 || wd === 6 ? "um" : "uma"} ${WEEKDAYS[wd]}`;
}

/** A mesma data (dia/mês) em vários anos; null quando a data não existe naquele ano (29/02 em ano comum). */
export function sameDateInYears(dayNumber: DayNumber, fromYear: number, count: number): { year: number; date: DayNumber | null }[] {
  const { month, day } = toCivil(dayNumber);
  return Array.from({ length: count }, (_, i) => {
    const year = fromYear + i;
    return { year, date: isValidCivil(year, month, day) ? fromCivil(year, month, day) : null };
  });
}

export function todayLocal(now: Date = new Date()): DayNumber {
  return fromCivil(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

import { fromCivil, toCivil, type DayNumber } from "./dates";

/**
 * Feriados nacionais do Brasil, calculados localmente (sem API).
 *
 * Para adicionar feriados estaduais ou municipais no futuro, crie uma função
 * com a mesma assinatura de `nationalHolidays` (retornando Holiday[]) e passe-a
 * em `HolidayOptions.extraHolidays`. Ela é mesclada automaticamente.
 */

export type HolidayKind = "feriado" | "ponto-facultativo";
export type HolidayScope = "nacional" | "estadual" | "municipal";

export interface Holiday {
  date: DayNumber;
  name: string;
  kind: HolidayKind;
  scope: HolidayScope;
  moveable: boolean;
  note?: string;
}

export type HolidayProvider = (year: number) => Holiday[];

export interface HolidayOptions {
  extraHolidays?: HolidayProvider[];
}

/** Faixa de anos em que os cálculos com feriados são feitos. */
export const HOLIDAY_MIN_YEAR = 1950;
export const HOLIDAY_MAX_YEAR = 2100;

export const HOLIDAY_RANGE_MESSAGE = `Os dias úteis consideram feriados apenas entre ${HOLIDAY_MIN_YEAR} e ${HOLIDAY_MAX_YEAR}. Fora dessa faixa, mostramos só os dias corridos.`;

export function isHolidayYearSupported(year: number): boolean {
  return year >= HOLIDAY_MIN_YEAR && year <= HOLIDAY_MAX_YEAR;
}

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function easterSunday(year: number): DayNumber {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return fromCivil(year, month, day);
}

interface FixedHoliday {
  month: number;
  day: number;
  name: string;
  since?: number;
  note?: string;
}

const FIXED_HOLIDAYS: FixedHoliday[] = [
  { month: 1, day: 1, name: "Confraternização Universal" },
  { month: 4, day: 21, name: "Tiradentes" },
  { month: 5, day: 1, name: "Dia do Trabalho" },
  { month: 9, day: 7, name: "Independência do Brasil" },
  { month: 10, day: 12, name: "Nossa Senhora Aparecida", since: 1980, note: "Lei nº 6.802/1980" },
  { month: 11, day: 2, name: "Finados" },
  { month: 11, day: 15, name: "Proclamação da República" },
  {
    month: 11,
    day: 20,
    name: "Dia Nacional de Zumbi e da Consciência Negra",
    since: 2024,
    note: "Lei nº 14.759/2023",
  },
  { month: 12, day: 25, name: "Natal" },
];

/** Feriados e pontos facultativos nacionais de um ano, em ordem de data. */
export function nationalHolidays(year: number): Holiday[] {
  const list: Holiday[] = FIXED_HOLIDAYS.filter((h) => !h.since || year >= h.since).map((h) => ({
    date: fromCivil(year, h.month, h.day),
    name: h.name,
    kind: "feriado",
    scope: "nacional",
    moveable: false,
    note: h.note,
  }));

  const easter = easterSunday(year);
  const moveable = (offset: number, name: string, kind: HolidayKind, note?: string): Holiday => ({
    date: easter + offset,
    name,
    kind,
    scope: "nacional",
    moveable: true,
    note,
  });

  list.push(
    moveable(-48, "Carnaval (segunda-feira)", "ponto-facultativo"),
    moveable(-47, "Carnaval (terça-feira)", "ponto-facultativo"),
    moveable(-46, "Quarta-feira de Cinzas", "ponto-facultativo", "ponto facultativo até as 14h"),
    moveable(-2, "Paixão de Cristo (Sexta-feira Santa)", "feriado"),
    moveable(60, "Corpus Christi", "ponto-facultativo"),
  );

  return list.sort((x, y) => x.date - y.date);
}

/** Todos os feriados de um ano (nacionais + eventuais provedores extras). */
export function holidaysForYear(year: number, options: HolidayOptions = {}): Holiday[] {
  const list = [...nationalHolidays(year)];
  for (const provider of options.extraHolidays ?? []) list.push(...provider(year));
  return list.sort((x, y) => x.date - y.date);
}

/** Mapa dia → feriados (pode haver mais de um no mesmo dia) para um intervalo. */
export function holidayMap(
  from: DayNumber,
  to: DayNumber,
  options: HolidayOptions = {},
): Map<DayNumber, Holiday[]> {
  const map = new Map<DayNumber, Holiday[]>();
  const startYear = toCivil(Math.min(from, to)).year;
  const endYear = toCivil(Math.max(from, to)).year;
  for (let year = startYear; year <= endYear; year++) {
    for (const holiday of holidaysForYear(year, options)) {
      if (holiday.date < Math.min(from, to) || holiday.date > Math.max(from, to)) continue;
      const existing = map.get(holiday.date);
      if (existing) existing.push(holiday);
      else map.set(holiday.date, [holiday]);
    }
  }
  return map;
}

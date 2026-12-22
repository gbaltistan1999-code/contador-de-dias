import {
  MAX_YEAR,
  MIN_YEAR,
  dayOfYear,
  diffYearsMonthsDays,
  isDayInRange,
  isoWeek,
  toCivil,
  weekday,
  type DayNumber,
  type YearsMonthsDays,
} from "./dates";
import {
  HOLIDAY_RANGE_MESSAGE,
  holidayMap,
  isHolidayYearSupported,
  type Holiday,
  type HolidayOptions,
} from "./holidays";

export type Workweek = "seg-sex" | "seg-sab";

export interface CountOptions extends HolidayOptions {
  /** Conta também o dia inicial: conjunto [início, fim] em vez de (início, fim]. */
  inclusive?: boolean;
  workweek?: Workweek;
  /** Trata pontos facultativos como dias não úteis. */
  pontosFacultativos?: boolean;
}

/** Domingo sempre é descanso; sábado só quando a semana de trabalho é de segunda a sexta. */
export function isRestDay(day: DayNumber, workweek: Workweek = "seg-sex"): boolean {
  const wd = weekday(day);
  return wd === 0 || (wd === 6 && workweek === "seg-sex");
}

function isNonWorkingHoliday(holidays: Holiday[] | undefined, pontosFacultativos: boolean): boolean {
  if (!holidays) return false;
  return holidays.some((h) => h.kind === "feriado" || (pontosFacultativos && h.kind === "ponto-facultativo"));
}

/** Quantidade de dias de descanso (fins de semana/domingos) no intervalo fechado [from, to]. Conta aritmética, sem laço. */
export function countRestDays(from: DayNumber, to: DayNumber, workweek: Workweek = "seg-sex"): number {
  if (to < from) return 0;
  const total = to - from + 1;
  const fullWeeks = Math.floor(total / 7);
  const perWeek = workweek === "seg-sex" ? 2 : 1;
  let count = fullWeeks * perWeek;
  for (let d = from + fullWeeks * 7; d <= to; d++) if (isRestDay(d, workweek)) count++;
  return count;
}

export type HolidayEffect = "reduz" | "fim-de-semana" | "ponto-contado" | "ponto-reduz";

export interface HolidayInPeriod {
  holiday: Holiday;
  effect: HolidayEffect;
}

export interface BetweenResult {
  /** true quando a data final é anterior à inicial (o intervalo é mostrado como passado). */
  reversed: boolean;
  from: DayNumber;
  to: DayNumber;
  /** Primeiro e último dia efetivamente contados. */
  firstCounted: DayNumber;
  lastCounted: DayNumber;
  totalDays: number;
  period: YearsMonthsDays;
  monthsApprox: number;
  hours: number;
  restDays: number;
  /** null quando o período sai da faixa de feriados suportada. */
  businessDays: number | null;
  weekdayHolidays: number | null;
  holidays: HolidayInPeriod[];
  holidayMessage: string | null;
}

export const AVERAGE_MONTH_DAYS = 30.4369;

export function countBetween(start: DayNumber, end: DayNumber, options: CountOptions = {}): BetweenResult {
  const inclusive = options.inclusive ?? false;
  const workweek = options.workweek ?? "seg-sex";
  const pf = options.pontosFacultativos ?? false;

  const reversed = end < start;
  const from = Math.min(start, end);
  const to = Math.max(start, end);

  // Regra padrão: (início, fim] — o dia inicial não entra e o final entra.
  const firstCounted = inclusive ? from : from + 1;
  const lastCounted = to;
  const totalDays = Math.max(0, lastCounted - firstCounted + 1);

  // Anos/meses/dias: no modo inclusivo, calcula sobre (início, fim + 1).
  const period = diffYearsMonthsDays(from, inclusive ? to + 1 : to);

  const restDays = countRestDays(firstCounted, lastCounted, workweek);

  let businessDays: number | null = null;
  let weekdayHolidays: number | null = null;
  let holidayMessage: string | null = null;
  const holidays: HolidayInPeriod[] = [];

  const supported =
    totalDays === 0 ||
    (isHolidayYearSupported(toCivil(firstCounted).year) && isHolidayYearSupported(toCivil(lastCounted).year));

  if (!supported) {
    holidayMessage = HOLIDAY_RANGE_MESSAGE;
  } else if (totalDays > 0) {
    const map = holidayMap(firstCounted, lastCounted, options);
    let blockedWeekdays = 0;
    for (const day of [...map.keys()].sort((a, b) => a - b)) {
      const list = map.get(day)!;
      const rest = isRestDay(day, workweek);
      if (!rest && isNonWorkingHoliday(list, pf)) blockedWeekdays++;
      // Ponto facultativo nacional no mesmo dia de um feriado estadual (ex.: Carnaval no RJ) já não é dia útil.
      const blockedByFeriado = list.some((h) => h.kind === "feriado");
      for (const holiday of list) {
        let effect: HolidayEffect;
        if (rest) effect = "fim-de-semana";
        else if (holiday.kind === "feriado") effect = "reduz";
        else effect = pf || blockedByFeriado ? "ponto-reduz" : "ponto-contado";
        holidays.push({ holiday, effect });
      }
    }
    weekdayHolidays = blockedWeekdays;
    businessDays = totalDays - restDays - blockedWeekdays;
  } else {
    businessDays = 0;
    weekdayHolidays = 0;
  }

  return {
    reversed,
    from,
    to,
    firstCounted,
    lastCounted,
    totalDays,
    period,
    monthsApprox: totalDays / AVERAGE_MONTH_DAYS,
    hours: totalDays * 24,
    restDays,
    businessDays,
    weekdayHolidays,
    holidays,
    holidayMessage,
  };
}

export interface BusinessDayCheck {
  isBusinessDay: boolean;
  reason: "fim-de-semana" | "feriado" | "ponto-facultativo" | null;
  holidays: Holiday[];
}

export function checkBusinessDay(day: DayNumber, options: CountOptions = {}): BusinessDayCheck {
  const workweek = options.workweek ?? "seg-sex";
  const pf = options.pontosFacultativos ?? false;
  const holidays = isHolidayYearSupported(toCivil(day).year) ? (holidayMap(day, day, options).get(day) ?? []) : [];
  if (isRestDay(day, workweek)) return { isBusinessDay: false, reason: "fim-de-semana", holidays };
  if (holidays.some((h) => h.kind === "feriado")) return { isBusinessDay: false, reason: "feriado", holidays };
  if (pf && holidays.some((h) => h.kind === "ponto-facultativo"))
    return { isBusinessDay: false, reason: "ponto-facultativo", holidays };
  return { isBusinessDay: true, reason: null, holidays };
}

export type AddOperation = "somar" | "subtrair";
export type AddType = "corridos" | "uteis";

export type AddResult =
  | {
      ok: true;
      start: DayNumber;
      result: DayNumber;
      calendarDays: number;
      dayOfYear: number;
      isoWeek: { week: number; year: number };
      /** Situação da data resultante (útil para avisar quando cai em fim de semana/feriado). */
      check: BusinessDayCheck;
      holidaysSupported: boolean;
    }
  | { ok: false; error: string };

const OUT_OF_RANGE = `O resultado ficaria fora do intervalo suportado (anos ${MIN_YEAR} a ${MAX_YEAR}).`;

export function addDays(
  start: DayNumber,
  amount: number,
  operation: AddOperation = "somar",
  type: AddType = "corridos",
  options: CountOptions = {},
): AddResult {
  const direction = operation === "subtrair" ? -1 : 1;
  let result = start;

  if (type === "corridos") {
    result = start + direction * amount;
    if (!isDayInRange(result)) return { ok: false, error: OUT_OF_RANGE };
  } else {
    // Dias úteis: a data inicial não conta; a contagem começa no próximo dia útil (ou anterior, ao subtrair).
    let counted = 0;
    while (counted < amount) {
      result += direction;
      const year = toCivil(result).year;
      if (!isHolidayYearSupported(year)) return { ok: false, error: HOLIDAY_RANGE_MESSAGE };
      if (checkBusinessDay(result, options).isBusinessDay) counted++;
    }
  }

  const year = toCivil(result).year;
  return {
    ok: true,
    start,
    result,
    calendarDays: Math.abs(result - start),
    dayOfYear: dayOfYear(result),
    isoWeek: isoWeek(result),
    check: checkBusinessDay(result, options),
    holidaysSupported: isHolidayYearSupported(year),
  };
}

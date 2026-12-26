/**
 * Textos, formatos e regras da versão em espanhol (/es/).
 * Reaproveita a matemática de datas de lib/dates e lib/calculations; os dias hábiles
 * descontam só os dias de descanso da semana (sem feriados de nenhum país).
 */
import { MAX_YEAR, MIN_YEAR, isDayInRange, parseISO, toCivil, weekday, type DayNumber } from "../dates";
import { countBetween, isRestDay, type Workweek } from "../calculations";
import { formatInt } from "../format";

export const WEEKDAYS_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;

export const MONTHS_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

export function weekdayEs(day: DayNumber): string {
  return WEEKDAYS_ES[weekday(day)];
}

/** "1 de junio de 2026". */
export function formatDayMonthYearEs(day: DayNumber): string {
  const { year, month, day: d } = toCivil(day);
  return `${d} de ${MONTHS_ES[month - 1]} de ${year}`;
}

/** "lunes, 1 de junio de 2026". */
export function formatLongEs(day: DayNumber): string {
  return `${weekdayEs(day)}, ${formatDayMonthYearEs(day)}`;
}

/** "del lunes 21 al domingo 27 de diciembre de 2026" (mesmo mês), com mês e ano só quando mudam. */
export function formatRangeEs(start: DayNumber, end: DayNumber): string {
  const a = toCivil(start);
  const b = toCivil(end);
  const from =
    a.year !== b.year
      ? formatDayMonthYearEs(start)
      : a.month !== b.month
        ? `${a.day} de ${MONTHS_ES[a.month - 1]}`
        : String(a.day);
  return `del ${weekdayEs(start)} ${from} al ${weekdayEs(end)} ${formatDayMonthYearEs(end)}`;
}

export function pluralEs(value: number, singular: string, pluralForm: string): string {
  return `${formatInt(value)} ${Math.abs(value) === 1 ? singular : pluralForm}`;
}

export function joinEs(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}`;
}

export function formatDaysEs(value: number): string {
  return pluralEs(value, "día", "días");
}

export function formatBusinessDaysEs(value: number): string {
  return pluralEs(value, "día hábil", "días hábiles");
}

/** "4 semanas y 2 días". */
export function formatWeeksEs(totalDays: number): string {
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  if (weeks === 0) return formatDaysEs(days);
  if (days === 0) return pluralEs(weeks, "semana", "semanas");
  return `${pluralEs(weeks, "semana", "semanas")} y ${formatDaysEs(days)}`;
}

/** "2 años, 3 meses y 4 días". */
export function formatPeriodEs(period: { years: number; months: number; days: number }): string {
  const parts: string[] = [];
  if (period.years) parts.push(pluralEs(period.years, "año", "años"));
  if (period.months) parts.push(pluralEs(period.months, "mes", "meses"));
  if (period.days) parts.push(formatDaysEs(period.days));
  return parts.length ? joinEs(parts) : "0 días";
}

/** Número com vírgula decimal: 1.234,5 (igual ao uso em espanhol). */
export function formatDecimalEs(value: number, decimals = 1): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const sign = value < 0 ? "-" : "";
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decPart && Number(decPart) !== 0 ? `${sign}${formattedInt},${decPart}` : `${sign}${formattedInt}`;
}

/* ---------- Validação ---------- */

export type EsValidation<T> = { ok: true; value: T } | { ok: false; error: string; empty?: boolean };

export const MAX_DAY_AMOUNT_ES = 36_500;
const RANGE_TEXT = `entre el 01/01/${MIN_YEAR} y el 31/12/${MAX_YEAR}`;

export function validateDateEs(value: string | null | undefined, emptyMessage: string): EsValidation<DayNumber> {
  const text = (value ?? "").trim();
  if (!text) return { ok: false, error: emptyMessage, empty: true };
  const match = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(text);
  if (match) {
    const year = Number(match[1]);
    if (year < MIN_YEAR || year > MAX_YEAR) return { ok: false, error: `Fecha fuera del rango admitido. Usa una fecha ${RANGE_TEXT}.` };
  }
  const day = parseISO(text);
  if (day === null) return { ok: false, error: `Fecha no válida. Indica una fecha real ${RANGE_TEXT}.` };
  return { ok: true, value: day };
}

export function parseDayAmountEs(value: string | null | undefined): EsValidation<number> {
  const text = (value ?? "").trim().replace(/\s/g, "");
  if (!text) return { ok: false, error: "Indica la cantidad de días.", empty: true };
  if (text.startsWith("-")) return { ok: false, error: "La cantidad no puede ser negativa. Usa «Restar» para ir hacia atrás." };
  let digits: string;
  if (/^\d+$/.test(text)) digits = text;
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) digits = text.replace(/\./g, "");
  else if (/^\d*[.,]\d+$/.test(text) || /^\d+[.,]\d*$/.test(text))
    return { ok: false, error: "Usa solo números enteros (sin decimales)." };
  else return { ok: false, error: "Escribe solo números enteros, por ejemplo 30 o 1.000." };
  const amount = Number(digits);
  if (!Number.isSafeInteger(amount) || amount > MAX_DAY_AMOUNT_ES) {
    return { ok: false, error: `El máximo es ${formatInt(MAX_DAY_AMOUNT_ES)} días (unos 100 años).` };
  }
  return { ok: true, value: amount };
}

export function parseTimeEs(value: string | null | undefined): EsValidation<{ hours: number; minutes: number } | null> {
  const text = (value ?? "").trim();
  if (!text) return { ok: true, value: null };
  const match = /^(\d{2}):(\d{2})$/.exec(text);
  const hours = match ? Number(match[1]) : NaN;
  const minutes = match ? Number(match[2]) : NaN;
  if (!match || hours > 23 || minutes > 59) return { ok: false, error: "Hora no válida. Usa el formato hh:mm." };
  return { ok: true, value: { hours, minutes } };
}

/* ---------- Cálculos (sem feriados) ---------- */

export function countBetweenEs(start: DayNumber, end: DayNumber, options: { inclusive?: boolean; workweek?: Workweek } = {}) {
  const workweek = options.workweek ?? "seg-sex";
  const base = countBetween(start, end, { inclusive: options.inclusive ?? false, workweek });
  return {
    reversed: base.reversed,
    from: base.from,
    to: base.to,
    totalDays: base.totalDays,
    restDays: base.restDays,
    businessDays: base.totalDays - base.restDays,
    period: base.period,
    monthsApprox: base.monthsApprox,
    hours: base.hours,
  };
}

export type EsAddResult = { ok: true; start: DayNumber; result: DayNumber; calendarDays: number } | { ok: false; error: string };

export const OUT_OF_RANGE_ES = `El resultado quedaría fuera del rango admitido (años ${MIN_YEAR} a ${MAX_YEAR}).`;

/** Soma ou subtrai dias corridos ou hábiles (a data inicial não conta). */
export function addDaysEs(
  start: DayNumber,
  amount: number,
  operation: "sumar" | "restar",
  type: "corridos" | "habiles",
  workweek: Workweek = "seg-sex",
): EsAddResult {
  const direction = operation === "restar" ? -1 : 1;
  let result = start;
  if (type === "corridos") {
    result = start + direction * amount;
  } else {
    let counted = 0;
    while (counted < amount) {
      result += direction;
      if (!isDayInRange(result)) return { ok: false, error: OUT_OF_RANGE_ES };
      if (!isRestDay(result, workweek)) counted++;
    }
  }
  if (!isDayInRange(result)) return { ok: false, error: OUT_OF_RANGE_ES };
  return { ok: true, start, result, calendarDays: Math.abs(result - start) };
}

/** Próximo dia hábil depois de `day` (para avisar quando o resultado cai no fim de semana). */
export function nextBusinessDayEs(day: DayNumber, workweek: Workweek = "seg-sex"): DayNumber {
  let d = day + 1;
  while (isRestDay(d, workweek)) d++;
  return d;
}

/* ---------- Eventos da contagem regressiva ---------- */

export type EsEventId = "navidad" | "ano-nuevo" | "san-valentin" | "halloween";

export const EVENTS_ES: { id: EsEventId; name: string; month: number; day: number; rule: string }[] = [
  { id: "navidad", name: "Navidad", month: 12, day: 25, rule: "25 de diciembre" },
  { id: "ano-nuevo", name: "Año Nuevo", month: 1, day: 1, rule: "1 de enero" },
  { id: "san-valentin", name: "San Valentín", month: 2, day: 14, rule: "14 de febrero" },
  { id: "halloween", name: "Halloween", month: 10, day: 31, rule: "31 de octubre" },
];

export function getEventEs(id: string): (typeof EVENTS_ES)[number] | undefined {
  return EVENTS_ES.find((e) => e.id === id);
}

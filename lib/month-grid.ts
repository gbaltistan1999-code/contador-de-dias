import { daysInMonth, fromCivil, weekday, type DayNumber } from "./dates";
import { nationalHolidays } from "./holidays";

export type CalendarCellKind = "util" | "fim-de-semana" | "feriado" | "ponto-facultativo";

export interface CalendarCell {
  day: number;
  date: DayNumber;
  kind: CalendarCellKind;
}

/** Semanas (domingo a sábado) de um mês; null = célula vazia. Usa os feriados reais do ano. */
export function monthGrid(year: number, month: number): (CalendarCell | null)[][] {
  const first = fromCivil(year, month, 1);
  const total = daysInMonth(year, month);
  const holidays = new Map(nationalHolidays(year).map((h) => [h.date, h.kind]));
  const cells: (CalendarCell | null)[] = Array.from({ length: weekday(first) }, () => null);
  for (let i = 0; i < total; i++) {
    const date = first + i;
    const wd = weekday(date);
    const holiday = holidays.get(date);
    const kind: CalendarCellKind =
      holiday === "feriado" ? "feriado" : holiday ? "ponto-facultativo" : wd === 0 || wd === 6 ? "fim-de-semana" : "util";
    cells.push({ day: i + 1, date, kind });
  }
  while (cells.length % 7) cells.push(null);
  const weeks: (CalendarCell | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Cores das células (mesmas do design system). */
export const CELL_COLORS: Record<CalendarCellKind, { bg: string; fg: string }> = {
  util: { bg: "#e6f4ec", fg: "#0b5e3d" },
  "fim-de-semana": { bg: "#edf2ef", fg: "#5f6b65" },
  feriado: { bg: "#f5b301", fg: "#082a20" },
  "ponto-facultativo": { bg: "#fff4d1", fg: "#6b4b00" },
};

/** Lê "aaaa-mm" do cabeçalho do artigo. */
export function parseYearMonth(value: string | undefined): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? { year, month } : null;
}

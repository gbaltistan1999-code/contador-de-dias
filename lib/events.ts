import { fromCivil, toCivil, weekday, type DayNumber } from "./dates";
import { easterSunday } from "./holidays";

/** Datas comemorativas calculadas para qualquer ano (nunca com ano fixo no código). */

export type EventId =
  | "natal"
  | "ano-novo"
  | "carnaval"
  | "pascoa"
  | "dia-das-maes"
  | "dia-dos-namorados"
  | "dia-dos-pais"
  | "dia-das-criancas"
  | "black-friday";

export interface EventDefinition {
  id: EventId;
  name: string;
  shortName: string;
  rule: string;
  dateFor: (year: number) => DayNumber;
}

/** n-ésima ocorrência de um dia da semana (0 = domingo) em um mês. */
export function nthWeekdayOfMonth(year: number, month: number, targetWeekday: number, n: number): DayNumber {
  const first = fromCivil(year, month, 1);
  const offset = (targetWeekday - weekday(first) + 7) % 7;
  return first + offset + (n - 1) * 7;
}

export const EVENTS: EventDefinition[] = [
  { id: "natal", name: "Natal", shortName: "Natal", rule: "25 de dezembro", dateFor: (y) => fromCivil(y, 12, 25) },
  { id: "ano-novo", name: "Ano Novo", shortName: "Ano Novo", rule: "1º de janeiro", dateFor: (y) => fromCivil(y, 1, 1) },
  {
    id: "carnaval",
    name: "Carnaval (terça-feira)",
    shortName: "Carnaval",
    rule: "terça-feira, 47 dias antes da Páscoa",
    dateFor: (y) => easterSunday(y) - 47,
  },
  { id: "pascoa", name: "Páscoa", shortName: "Páscoa", rule: "domingo de Páscoa", dateFor: (y) => easterSunday(y) },
  {
    id: "dia-das-maes",
    name: "Dia das Mães",
    shortName: "Dia das Mães",
    rule: "2º domingo de maio",
    dateFor: (y) => nthWeekdayOfMonth(y, 5, 0, 2),
  },
  {
    id: "dia-dos-namorados",
    name: "Dia dos Namorados",
    shortName: "Namorados",
    rule: "12 de junho",
    dateFor: (y) => fromCivil(y, 6, 12),
  },
  {
    id: "dia-dos-pais",
    name: "Dia dos Pais",
    shortName: "Dia dos Pais",
    rule: "2º domingo de agosto",
    dateFor: (y) => nthWeekdayOfMonth(y, 8, 0, 2),
  },
  {
    id: "dia-das-criancas",
    name: "Dia das Crianças",
    shortName: "Crianças",
    rule: "12 de outubro",
    dateFor: (y) => fromCivil(y, 10, 12),
  },
  {
    id: "black-friday",
    name: "Black Friday",
    shortName: "Black Friday",
    rule: "sexta-feira após a 4ª quinta-feira de novembro",
    dateFor: (y) => nthWeekdayOfMonth(y, 11, 4, 4) + 1,
  },
];

export function getEvent(id: string): EventDefinition | undefined {
  return EVENTS.find((e) => e.id === id);
}

/** Próxima ocorrência: a data deste ano se ainda não passou (hoje conta), senão a do ano seguinte. */
export function nextOccurrence(event: EventDefinition, today: DayNumber): DayNumber {
  const year = toCivil(today).year;
  const thisYear = event.dateFor(year);
  return thisYear >= today ? thisYear : event.dateFor(year + 1);
}

export function upcomingEvents(today: DayNumber): { event: EventDefinition; date: DayNumber; daysLeft: number }[] {
  return EVENTS.map((event) => {
    const date = nextOccurrence(event, today);
    return { event, date, daysLeft: date - today };
  }).sort((a, b) => a.date - b.date);
}

/** Instante (ms UTC) de uma data/hora no horário de Brasília (UTC−3, sem horário de verão desde 2019). */
export function brasiliaInstant(day: DayNumber, hours = 0, minutes = 0): number {
  return day * 86_400_000 + (hours + 3) * 3_600_000 + minutes * 60_000;
}

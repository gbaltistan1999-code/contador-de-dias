import { fromCivil, isDayInRange, toCivil, weekday, type DayNumber } from "./dates";
import { easterSunday, isHolidayYearSupported, nationalHolidays } from "./holidays";

/**
 * Contagem de prazos (calculadora de prazos).
 *
 * - "uteis": prazos processuais em dias úteis (CPC, arts. 219 e 224; CLT, art. 775; Lei 9.099, art. 12-A).
 *   O dia do começo não conta; conta-se a partir do primeiro dia útil seguinte e só os dias úteis.
 * - "penal": prazos processuais penais em dias corridos (CPP, art. 798). A contagem começa no primeiro
 *   dia útil seguinte à intimação (Súmula 310 do STF) e, se o último dia não for útil, o prazo vence no
 *   dia útil seguinte (CPP, art. 798, § 3º).
 * - "corridos": prazos fora do processo (contratos, CDC, processo administrativo federal): o dia do começo
 *   não conta, todos os dias seguintes contam e, se o último dia cair em dia sem expediente, o vencimento
 *   passa ao dia útil seguinte (Código Civil, art. 132, § 1º).
 *
 * Suspensão de fim de ano (20/12 a 20/01): CPC, art. 220; CLT, art. 775-A; CPP, art. 798-A. Uma intimação
 * feita nesse período é considerada feita no primeiro dia útil seguinte (21/01), e o prazo começa no dia
 * útil depois dele.
 */

export type DeadlineType = "uteis" | "penal" | "corridos";

export interface DeadlineOptions {
  type: DeadlineType;
  days: number;
  /** Prazo em dobro (Fazenda Pública, Ministério Público, Defensoria, litisconsortes em autos físicos). */
  doubled?: boolean;
  /** Suspender a contagem de 20/12 a 20/01. Só vale para prazos processuais. */
  recesso?: boolean;
  /** A data informada é a da disponibilização no Diário de Justiça eletrônico (DJe/DJEN). */
  dje?: boolean;
  /** Feriados forenses da Justiça Federal (Lei 5.010/1966, art. 62). */
  federal?: boolean;
  /** Prazos "corridos": prorrogar o vencimento que cair em dia sem expediente. Padrão: true. */
  prorrogar?: boolean;
}

/** "prorrogado": dia útil para o qual o vencimento foi empurrado (não conta como dia do prazo). */
export type DayStatus = "conta" | "fim-de-semana" | "feriado" | "feriado-forense" | "suspensao" | "prorrogado";

export interface DeadlineDay {
  day: DayNumber;
  status: DayStatus;
  /** Número do dia na contagem (1, 2, 3…) quando o dia conta. */
  n: number | null;
  /** Nome do feriado, quando houver. */
  label?: string;
}

export interface DeadlineResult {
  /** Data informada (intimação, ciência ou disponibilização). */
  input: DayNumber;
  /** Publicação no DJe (primeiro dia útil após a disponibilização), quando `dje` está ativo. */
  publication: DayNumber | null;
  /** Dia que vale como o "dia do começo" (não conta). */
  startDay: DayNumber;
  /** Primeiro dia contado. */
  firstCounted: DayNumber;
  /** Último dia da contagem, antes de uma eventual prorrogação. */
  lastCounted: DayNumber;
  /** Vencimento do prazo. */
  due: DayNumber;
  /** true quando o vencimento foi empurrado para o próximo dia útil. */
  extended: boolean;
  /** Quantidade de dias do prazo (já dobrada, se for o caso). */
  total: number;
  /** Dias corridos entre o dia do começo e o vencimento. */
  calendarDays: number;
  /** Linha do tempo do primeiro dia após o começo até o vencimento. */
  timeline: DeadlineDay[];
}

export const MAX_DEADLINE_DAYS = 365;

/** Período de suspensão dos prazos processuais: 20/12 a 20/01, inclusive. */
export function inSuspension(day: DayNumber): boolean {
  const { month, day: d } = toCivil(day);
  return (month === 12 && d >= 20) || (month === 1 && d <= 20);
}

/** Feriados forenses da Justiça Federal além dos nacionais (Lei 5.010/1966, art. 62). */
export function federalCourtHolidays(year: number): { date: DayNumber; name: string }[] {
  const easter = easterSunday(year);
  const list = [
    { date: easter - 48, name: "Carnaval (segunda-feira)" },
    { date: easter - 47, name: "Carnaval (terça-feira)" },
    { date: easter - 4, name: "Quarta-feira Santa" },
    { date: easter - 3, name: "Quinta-feira Santa" },
  ];
  const fixed: [number, number, string][] = [
    [8, 11, "Dia da criação dos cursos jurídicos"],
    [11, 1, "Dia de Todos os Santos"],
    [12, 8, "Dia da Justiça"],
  ];
  for (const [m, d, name] of fixed) list.push({ date: fromCivil(year, m, d), name });
  // Recesso da Justiça Federal: 20/12 a 06/01.
  for (let d = 20; d <= 31; d++) list.push({ date: fromCivil(year, 12, d), name: "Recesso forense" });
  for (let d = 1; d <= 6; d++) list.push({ date: fromCivil(year, 1, d), name: "Recesso forense" });
  return list;
}

interface DayInfo {
  status: Exclude<DayStatus, "conta"> | "util";
  label?: string;
}

function makeClassifier(options: DeadlineOptions) {
  const cache = new Map<number, { national: Map<number, string>; federal: Map<number, string> }>();
  const yearData = (year: number) => {
    let data = cache.get(year);
    if (!data) {
      const national = new Map<number, string>();
      if (isHolidayYearSupported(year)) {
        for (const h of nationalHolidays(year)) if (h.kind === "feriado") national.set(h.date, h.name);
      }
      const federal = new Map<number, string>();
      for (const h of federalCourtHolidays(year)) if (!federal.has(h.date)) federal.set(h.date, h.name);
      data = { national, federal };
      cache.set(year, data);
    }
    return data;
  };

  const judicial = options.type !== "corridos";

  /** Situação de um dia para fins de expediente forense (ou bancário/comercial, nos prazos corridos). */
  return (day: DayNumber): DayInfo => {
    const { year } = toCivil(day);
    const { national, federal } = yearData(year);
    if (judicial && options.recesso && inSuspension(day)) return { status: "suspensao" };
    const wd = weekday(day);
    if (wd === 0 || wd === 6) return { status: "fim-de-semana" };
    const nat = national.get(day);
    if (nat) return { status: "feriado", label: nat };
    if (judicial && options.federal) {
      const fed = federal.get(day);
      if (fed) return { status: "feriado-forense", label: fed };
    }
    return { status: "util" };
  };
}

export function computeDeadline(input: DayNumber, options: DeadlineOptions): DeadlineResult | null {
  const total = options.days * (options.doubled ? 2 : 1);
  if (!Number.isInteger(options.days) || options.days < 1 || total > MAX_DEADLINE_DAYS * 2) return null;

  const classify = makeClassifier(options);
  const isUseful = (d: DayNumber) => classify(d).status === "util";
  const nextUseful = (d: DayNumber) => {
    let x = d + 1;
    while (!isUseful(x)) x++;
    return x;
  };

  const judicial = options.type !== "corridos";

  // 1. Publicação no DJe: primeiro dia útil após a disponibilização (Lei 11.419/2006, art. 4º, § 3º).
  const publication = judicial && options.dje ? nextUseful(input) : null;

  // 2. Dia do começo. Nos prazos processuais, a intimação em dia sem expediente (ou durante a suspensão)
  //    vale como feita no primeiro dia útil seguinte.
  let startDay = publication ?? input;
  if (judicial && !isUseful(startDay)) startDay = nextUseful(startDay);

  const timeline: DeadlineDay[] = [];
  const push = (day: DayNumber, counted: number | null) => {
    const info = classify(day);
    const status: DayStatus = counted !== null ? "conta" : info.status === "util" ? "prorrogado" : info.status;
    timeline.push({ day, status, n: counted, label: info.label });
  };

  let firstCounted = 0;
  let lastCounted = 0;
  let count = 0;

  if (options.type === "uteis") {
    let d = startDay;
    while (count < total) {
      d++;
      if (isUseful(d)) {
        count++;
        if (count === 1) firstCounted = d;
        push(d, count);
      } else push(d, null);
    }
    lastCounted = d;
  } else {
    // Penal: começa no primeiro dia útil após o começo. Corridos: no dia seguinte, qualquer que seja.
    let d = options.type === "penal" ? nextUseful(startDay) : startDay + 1;
    for (let x = startDay + 1; x < d; x++) push(x, null);
    while (true) {
      const suspended = options.type === "penal" && options.recesso && inSuspension(d);
      if (suspended) push(d, null);
      else {
        count++;
        if (count === 1) firstCounted = d;
        push(d, count);
        if (count === total) break;
      }
      d++;
    }
    lastCounted = d;
  }

  let due = lastCounted;
  const shouldExtend = options.type === "uteis" ? false : options.type === "penal" ? true : options.prorrogar !== false;
  if (shouldExtend && !isUseful(due)) {
    due = nextUseful(due);
    for (let x = lastCounted + 1; x <= due; x++) push(x, null);
  }

  if (!isDayInRange(due)) return null;

  return {
    input,
    publication,
    startDay,
    firstCounted,
    lastCounted,
    due,
    extended: due !== lastCounted,
    total,
    calendarDays: due - startDay,
    timeline,
  };
}

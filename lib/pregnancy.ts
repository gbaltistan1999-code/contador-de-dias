import type { DayNumber } from "./dates";

/**
 * Cálculos de gestação. A idade gestacional é contada a partir do 1º dia da
 * última menstruação (DUM), e a data provável do parto (DPP) é DUM + 280 dias
 * (40 semanas), a regra usada no pré-natal.
 */

export const TERM_DAYS = 280;
export const DEFAULT_CYCLE = 28;
export const MIN_CYCLE = 20;
export const MAX_CYCLE = 45;
/** Acima disso o resultado provavelmente vem de uma data digitada errada. */
export const MAX_GESTATION_DAYS = 44 * 7;

export type PregnancyMethod = "dum" | "ultrassom" | "concepcao";

/** DUM "corrigida": o dia que serve de início para a idade gestacional. */
export function lmpFromDum(dum: DayNumber, cycleLength = DEFAULT_CYCLE): DayNumber {
  return dum + (cycleLength - DEFAULT_CYCLE);
}

/** A ovulação (e a concepção) ocorre, em média, 14 dias depois da DUM num ciclo de 28 dias. */
export function lmpFromConception(conception: DayNumber): DayNumber {
  return conception - 14;
}

/** Ultrassom: a data do exame menos a idade gestacional medida nele. */
export function lmpFromUltrasound(examDate: DayNumber, weeks: number, days: number): DayNumber {
  return examDate - (weeks * 7 + days);
}

export function dueDate(lmp: DayNumber): DayNumber {
  return lmp + TERM_DAYS;
}

export type Trimester = 1 | 2 | 3;

/** 1º trimestre até 13 semanas e 6 dias; 2º de 14 a 27 semanas e 6 dias; 3º a partir de 28 semanas. */
export function trimesterOf(gaDays: number): Trimester {
  if (gaDays < 14 * 7) return 1;
  if (gaDays < 28 * 7) return 2;
  return 3;
}

/**
 * Mês de gestação pela semana em curso (tabela usada no Brasil):
 * 1º mês: semanas 1–4; 2º: 5–8; 3º: 9–13; 4º: 14–17; 5º: 18–22; 6º: 23–27; 7º: 28–31; 8º: 32–35; 9º: 36–40.
 */
export const MONTH_LAST_WEEK = [4, 8, 13, 17, 22, 27, 31, 35, 40] as const;

export function monthOf(gaDays: number): number {
  const currentWeek = Math.floor(gaDays / 7) + 1;
  const index = MONTH_LAST_WEEK.findIndex((last) => currentWeek <= last);
  return index === -1 ? 9 : index + 1;
}

/** Classificação do momento do parto, em semanas completas. */
export function termLabel(gaDays: number): string {
  const weeks = Math.floor(gaDays / 7);
  if (weeks < 37) return "pré-termo (antes de 37 semanas)";
  if (weeks < 39) return "termo precoce (37 a 38 semanas)";
  if (weeks < 41) return "termo completo (39 a 40 semanas)";
  if (weeks < 42) return "termo tardio (41 semanas)";
  return "pós-termo (42 semanas ou mais)";
}

export interface PregnancyMilestone {
  label: string;
  /** Idade gestacional (em dias) do início e, se houver, do fim da janela. */
  from: number;
  to?: number;
}

/** Marcos usuais do pré-natal, em idade gestacional. As janelas são as mais comuns; o médico pode indicar outras. */
export const MILESTONES: PregnancyMilestone[] = [
  { label: "Ultrassom morfológico do 1º trimestre (translucência nucal)", from: 11 * 7, to: 13 * 7 + 6 },
  { label: "Início do 2º trimestre", from: 14 * 7 },
  { label: "Vacina dTpa (a partir de 20 semanas)", from: 20 * 7 },
  { label: "Ultrassom morfológico do 2º trimestre", from: 20 * 7, to: 24 * 7 + 6 },
  { label: "Teste de tolerância à glicose", from: 24 * 7, to: 28 * 7 + 6 },
  { label: "Início do 3º trimestre", from: 28 * 7 },
  { label: "Licença-maternidade pode começar (28 dias antes da DPP)", from: TERM_DAYS - 28 },
  { label: "Gestação a termo (37 semanas)", from: 37 * 7 },
  { label: "Data provável do parto (40 semanas)", from: TERM_DAYS },
  { label: "42 semanas (pós-termo)", from: 42 * 7 },
];

export interface PregnancyResult {
  lmp: DayNumber;
  due: DayNumber;
  conception: DayNumber;
  /** Idade gestacional em dias na data de referência. */
  gaDays: number;
  weeks: number;
  days: number;
  trimester: Trimester;
  month: number;
  /** Dias até a DPP (negativo se já passou). */
  daysToDue: number;
}

/** null quando a data de referência é anterior ao início da gestação. */
export function pregnancyOn(lmp: DayNumber, on: DayNumber): PregnancyResult | null {
  const gaDays = on - lmp;
  if (gaDays < 0) return null;
  const due = dueDate(lmp);
  return {
    lmp,
    due,
    conception: lmp + 14,
    gaDays,
    weeks: Math.floor(gaDays / 7),
    days: gaDays % 7,
    trimester: trimesterOf(gaDays),
    month: monthOf(gaDays),
    daysToDue: due - on,
  };
}

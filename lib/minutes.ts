/**
 * Calculadora de minutos: conversão minutos ⇄ horas, minutos entre dois horários e minutos somados a um horário.
 * Tudo em minutos inteiros.
 */

import type { HoursResult } from "./hours";
import { formatInt } from "./format";

export const MINUTES_PER_DAY = 1440;
export const MAX_MINUTES = 10_000_000; // cerca de 19 anos

/** Lê uma quantidade de minutos: "90", "1.500", "1500". */
export function parseMinutes(value: string | null | undefined): HoursResult<number> {
  const text = (value ?? "").trim().replace(/\s/g, "").replace(/min(utos?)?$/i, "");
  if (!text) return { ok: false, error: "Informe os minutos.", empty: true };
  let digits: string;
  if (/^\d+$/.test(text)) digits = text;
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) digits = text.replace(/\./g, "");
  else if (/^\d+[.,]\d+$/.test(text)) return { ok: false, error: "Use minutos inteiros, sem casas decimais." };
  else return { ok: false, error: "Digite só números, por exemplo 90 ou 1.500." };
  const n = Number(digits);
  if (n > MAX_MINUTES) return { ok: false, error: "O máximo é 10.000.000 de minutos." };
  return { ok: true, value: n };
}

/**
 * Lê horas para converter em minutos: "2:30", "2h30", "2h", "2" ou decimal "2,5" (2 horas e meia).
 * Devolve minutos (arredondados) e se a entrada foi decimal.
 */
export function parseHoursToMinutes(value: string | null | undefined): HoursResult<{ minutes: number; decimal: boolean }> {
  const text = (value ?? "").trim().toLowerCase().replace(/\s/g, "");
  if (!text) return { ok: false, error: "Informe as horas.", empty: true };
  const hm = /^(\d{1,6})(?:[:h](\d{1,2})?)?(?:min)?$/.exec(text);
  if (hm) {
    const minutes = hm[2] === undefined ? 0 : Number(hm[2]);
    if (minutes > 59) return { ok: false, error: "Os minutos vão de 00 a 59. Para 90 minutos, escreva 1:30." };
    const total = Number(hm[1]) * 60 + minutes;
    if (total > MAX_MINUTES) return { ok: false, error: "Valor grande demais." };
    return { ok: true, value: { minutes: total, decimal: false } };
  }
  const dec = /^(\d{1,6})[.,](\d{1,4})$/.exec(text);
  if (dec) {
    const total = Math.round(Number(`${dec[1]}.${dec[2]}`) * 60);
    if (total > MAX_MINUTES) return { ok: false, error: "Valor grande demais." };
    return { ok: true, value: { minutes: total, decimal: true } };
  }
  return { ok: false, error: "Use horas e minutos (2:30 ou 2h30) ou horas decimais (2,5)." };
}

export interface MinutesBreakdown {
  minutes: number;
  hours: number;
  /** Minutos que sobram depois das horas cheias. */
  restMinutes: number;
  days: number;
  /** Horas que sobram depois dos dias cheios. */
  restHours: number;
  seconds: number;
}

export function breakdown(minutes: number): MinutesBreakdown {
  return {
    minutes,
    hours: Math.floor(minutes / 60),
    restMinutes: minutes % 60,
    days: Math.floor(minutes / MINUTES_PER_DAY),
    restHours: Math.floor((minutes % MINUTES_PER_DAY) / 60),
    seconds: minutes * 60,
  };
}

/** Minutos entre dois horários do dia; se o final for menor que o inicial, passa da meia-noite. */
export function minutesBetween(start: number, end: number): { minutes: number; overnight: boolean } {
  if (end >= start) return { minutes: end - start, overnight: false };
  return { minutes: end + MINUTES_PER_DAY - start, overnight: true };
}

/** Soma (ou subtrai) minutos a um horário. dayOffset: +1 = dia seguinte, −1 = dia anterior. */
export function addMinutesToClock(clock: number, amount: number, op: "somar" | "subtrair" = "somar"): { time: number; dayOffset: number } {
  const raw = clock + (op === "somar" ? amount : -amount);
  const dayOffset = Math.floor(raw / MINUTES_PER_DAY);
  return { time: raw - dayOffset * MINUTES_PER_DAY, dayOffset };
}

/** 1500 → "1 dia, 1 hora" (só para durações de 1 dia ou mais). */
export function formatDaysHoursMinutes(minutes: number): string {
  const b = breakdown(minutes);
  const m = b.restMinutes;
  const parts = [
    b.days ? `${formatInt(b.days)} ${b.days === 1 ? "dia" : "dias"}` : "",
    b.restHours ? `${b.restHours} ${b.restHours === 1 ? "hora" : "horas"}` : "",
    m ? `${m} ${m === 1 ? "minuto" : "minutos"}` : "",
  ].filter(Boolean);
  if (parts.length === 0) return "0 minutos";
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
}

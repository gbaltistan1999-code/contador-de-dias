/**
 * Cálculos com horas, sempre em minutos inteiros (sem ponto flutuante nas somas).
 * Formatação feita à mão para que servidor e navegador gerem o mesmo texto.
 */

export type HoursResult<T> = { ok: true; value: T } | { ok: false; error: string; empty?: boolean };

export const MAX_DURATION_MINUTES = 9999 * 60 + 59;

/**
 * Lê uma duração: "8:30", "08:30", "8h30", "8h", "8", "125:15".
 * Minutos precisam estar entre 0 e 59.
 */
export function parseDuration(value: string | null | undefined): HoursResult<number> {
  const text = (value ?? "").trim().toLowerCase().replace(/\s/g, "").replace(/min$/, "");
  if (!text) return { ok: false, error: "Informe as horas.", empty: true };
  const match = /^(\d{1,4})(?:[:h](\d{1,2})?)?$/.exec(text);
  if (!match) return { ok: false, error: "Use o formato horas:minutos, como 8:30 ou 125:15." };
  const hours = Number(match[1]);
  const minutes = match[2] === undefined ? 0 : Number(match[2]);
  if (match[2] !== undefined && match[2].length === 1 && text.includes(":")) {
    return { ok: false, error: "Escreva os minutos com dois dígitos, como 8:05." };
  }
  if (minutes > 59) return { ok: false, error: "Os minutos vão de 00 a 59." };
  return { ok: true, value: hours * 60 + minutes };
}

/** Lê um horário de <input type="time"> ("HH:MM"). */
export function parseClock(value: string | null | undefined): HoursResult<number> {
  const text = (value ?? "").trim();
  if (!text) return { ok: false, error: "Informe o horário.", empty: true };
  const match = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(text);
  if (!match) return { ok: false, error: "Horário inválido." };
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return { ok: false, error: "Horário inválido." };
  return { ok: true, value: h * 60 + m };
}

/** Lê horas decimais: "7,75", "7.5", "8". */
export function parseDecimalHours(value: string | null | undefined): HoursResult<number> {
  const text = (value ?? "").trim().replace(/\s/g, "").replace(",", ".");
  if (!text) return { ok: false, error: "Informe as horas em decimal.", empty: true };
  if (!/^\d{1,4}(\.\d{1,4})?$/.test(text)) return { ok: false, error: "Use um número como 7,75 ou 8,5." };
  return { ok: true, value: Math.round(Number(text) * 60) };
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** 495 → "08:15"; 7515 → "125:15"; -75 → "-01:15". */
export function formatHM(minutes: number): string {
  const sign = minutes < 0 ? "-" : "";
  const abs = Math.abs(minutes);
  return `${sign}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`;
}

/** 495 → "8 horas e 15 minutos". */
export function formatHMLong(minutes: number): string {
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const hText = `${h} ${h === 1 ? "hora" : "horas"}`;
  const mText = `${m} ${m === 1 ? "minuto" : "minutos"}`;
  const body = h && m ? `${hText} e ${mText}` : h ? hText : mText;
  return minutes < 0 ? `menos ${body}` : body;
}

/** 465 → "7,75" (horas centesimais, 2 casas). */
export function formatDecimalHours(minutes: number): string {
  const value = Math.round((minutes / 60) * 100) / 100;
  const [i, d] = Math.abs(value).toFixed(2).split(".");
  return `${value < 0 ? "-" : ""}${i},${d}`;
}

export interface WorkedResult {
  /** Tempo entre entrada e saída (com virada de meia-noite, se a saída for menor). */
  span: number;
  breakMinutes: number;
  worked: number;
  overnight: boolean;
}

/**
 * Horas trabalhadas: (saída − entrada) − intervalo.
 * Se a saída for menor ou igual à entrada, considera que o expediente passou da meia-noite.
 */
export function workedTime(start: number, end: number, breakStart?: number, breakEnd?: number): HoursResult<WorkedResult> {
  const overnight = end <= start;
  const span = overnight ? end + 1440 - start : end - start;

  let breakMinutes = 0;
  if (breakStart !== undefined && breakEnd !== undefined) {
    // Normaliza o intervalo para a mesma linha do tempo do expediente.
    const norm = (t: number) => (t < start ? t + 1440 : t);
    const bs = norm(breakStart);
    const be = norm(breakEnd);
    if (be <= bs) return { ok: false, error: "O fim do intervalo precisa ser depois do início." };
    if (bs < start || be > start + span) return { ok: false, error: "O intervalo precisa ficar entre a entrada e a saída." };
    breakMinutes = be - bs;
  }

  return { ok: true, value: { span, breakMinutes, worked: span - breakMinutes, overnight } };
}

/**
 * Lê uma duração digitada em três caixas (horas, minutos, segundos) e devolve segundos.
 * Caixas vazias contam como zero; minutos e segundos acima de 59 são aceitos e normalizados (90 min = 1h30).
 */
export function parseTimeParts(h: string, m: string, s: string): HoursResult<number> {
  const parts = [h, m, s].map((p) => (p ?? "").trim());
  if (parts.every((p) => !p)) return { ok: false, error: "Informe as horas.", empty: true };
  if (parts.some((p) => p && !/^\d{1,5}$/.test(p))) return { ok: false, error: "Use apenas números inteiros nas caixas." };
  const [hh, mm, ss] = parts.map((p) => (p ? Number(p) : 0));
  return { ok: true, value: hh * 3600 + mm * 60 + ss };
}

/** 58515 → "16:15:15"; -75 → "-00:01:15". */
export function formatHMS(seconds: number): string {
  const sign = seconds < 0 ? "-" : "";
  const abs = Math.abs(seconds);
  return `${sign}${pad2(Math.floor(abs / 3600))}:${pad2(Math.floor((abs % 3600) / 60))}:${pad2(abs % 60)}`;
}

/** 58515 → "16 horas, 15 minutos e 15 segundos". */
export function formatHMSLong(seconds: number): string {
  const abs = Math.abs(seconds);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const parts = [
    h ? `${h} ${h === 1 ? "hora" : "horas"}` : "",
    m ? `${m} ${m === 1 ? "minuto" : "minutos"}` : "",
    s ? `${s} ${s === 1 ? "segundo" : "segundos"}` : "",
  ].filter(Boolean);
  const body = parts.length === 0 ? "0 segundos" : parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
  return seconds < 0 ? `menos ${body}` : body;
}

/** Soma uma lista de durações com sinal (+/−). */
export function sumDurations(items: { minutes: number; sign: 1 | -1 }[]): number {
  return items.reduce((total, item) => total + item.sign * item.minutes, 0);
}

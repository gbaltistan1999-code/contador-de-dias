import { MAX_YEAR, MIN_YEAR, parseISO, type DayNumber } from "./dates";
import { formatInt } from "./format";

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string; empty?: boolean };

export const MAX_DAY_AMOUNT = 36_500;

const RANGE_TEXT = `entre 01/01/${MIN_YEAR} e 31/12/${MAX_YEAR}`;

/** Valida o valor de um <input type="date"> ("aaaa-mm-dd"). */
export function validateDate(value: string | null | undefined, emptyMessage: string): ValidationResult<DayNumber> {
  const text = (value ?? "").trim();
  if (!text) return { ok: false, error: emptyMessage, empty: true };
  const match = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(text);
  if (match) {
    const year = Number(match[1]);
    if (year < MIN_YEAR || year > MAX_YEAR) {
      return { ok: false, error: `Data fora do intervalo aceito. Use uma data ${RANGE_TEXT}.` };
    }
  }
  const day = parseISO(text);
  if (day === null) return { ok: false, error: `Data inválida. Informe uma data real ${RANGE_TEXT}.` };
  return { ok: true, value: day };
}

/** Valida a quantidade de dias: inteiros, aceita "1.000" como separador de milhar, máximo 36.500. */
export function parseDayAmount(value: string | null | undefined): ValidationResult<number> {
  const text = (value ?? "").trim().replace(/\s/g, "");
  if (!text) return { ok: false, error: "Informe a quantidade de dias.", empty: true };
  if (text.startsWith("-")) return { ok: false, error: "A quantidade não pode ser negativa. Use “Subtrair” para voltar no tempo." };

  let digits: string;
  if (/^\d+$/.test(text)) digits = text;
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) digits = text.replace(/\./g, "");
  else if (/^\d*[.,]\d+$/.test(text) || /^\d+[.,]\d*$/.test(text))
    return { ok: false, error: "Use apenas números inteiros (sem casas decimais)." };
  else return { ok: false, error: "Digite apenas números inteiros, por exemplo 30 ou 1.000." };

  const amount = Number(digits);
  if (!Number.isSafeInteger(amount) || amount > MAX_DAY_AMOUNT) {
    return { ok: false, error: `O máximo é ${formatInt(MAX_DAY_AMOUNT)} dias (cerca de 100 anos).` };
  }
  return { ok: true, value: amount };
}

/** Valida "hh:mm" (opcional). */
export function parseTime(value: string | null | undefined): ValidationResult<{ hours: number; minutes: number } | null> {
  const text = (value ?? "").trim();
  if (!text) return { ok: true, value: null };
  const match = /^(\d{2}):(\d{2})$/.exec(text);
  if (!match) return { ok: false, error: "Horário inválido. Use o formato hh:mm." };
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return { ok: false, error: "Horário inválido. Use o formato hh:mm." };
  return { ok: true, value: { hours, minutes } };
}

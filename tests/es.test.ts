import { describe, expect, it } from "vitest";
import { fromCivil } from "@/lib/dates";
import {
  addDaysEs,
  countBetweenEs,
  formatLongEs,
  formatPeriodEs,
  formatWeeksEs,
  parseDayAmountEs,
  validateDateEs,
} from "@/lib/i18n/es";

describe("versión en español: contador de días", () => {
  it("1 al 31 de marzo de 2026: 30 días, 31 incluyendo el día inicial", () => {
    expect(countBetweenEs(fromCivil(2026, 3, 1), fromCivil(2026, 3, 31)).totalDays).toBe(30);
    expect(countBetweenEs(fromCivil(2026, 3, 1), fromCivil(2026, 3, 31), { inclusive: true }).totalDays).toBe(31);
  });

  it("1 al 12 de junio de 2026 con el día inicial: 12 corridos y 10 hábiles (lunes a viernes)", () => {
    const r = countBetweenEs(fromCivil(2026, 6, 1), fromCivil(2026, 6, 12), { inclusive: true });
    expect(r.totalDays).toBe(12);
    expect(r.businessDays).toBe(10);
    const sab = countBetweenEs(fromCivil(2026, 6, 1), fromCivil(2026, 6, 12), { inclusive: true, workweek: "seg-sab" });
    expect(sab.businessDays).toBe(11);
  });

  it("10 de marzo de 2026 + 30 días = 9 de abril de 2026", () => {
    const r = addDaysEs(fromCivil(2026, 3, 10), 30, "sumar", "corridos");
    expect(r.ok && r.result).toBe(fromCivil(2026, 4, 9));
    const back = addDaysEs(fromCivil(2026, 4, 9), 30, "restar", "corridos");
    expect(back.ok && back.result).toBe(fromCivil(2026, 3, 10));
  });

  it("28 de febrero al 1 de marzo de 2028 (bisiesto) = 2 días", () => {
    expect(countBetweenEs(fromCivil(2028, 2, 28), fromCivil(2028, 3, 1)).totalDays).toBe(2);
  });

  it("los días hábiles no descuentan feriados (ni brasileños ni de otro país)", () => {
    // 25/12/2026 es viernes: cuenta como día hábil en la versión en español.
    const r = countBetweenEs(fromCivil(2026, 12, 21), fromCivil(2026, 12, 25), { inclusive: true });
    expect(r.businessDays).toBe(5);
    // 24/12/2026 (jueves) + 1 hábil = 25/12/2026.
    const add = addDaysEs(fromCivil(2026, 12, 24), 1, "sumar", "habiles");
    expect(add.ok && add.result).toBe(fromCivil(2026, 12, 25));
    // Viernes 12/06/2026 + 1 hábil = lunes 15/06/2026.
    const weekend = addDaysEs(fromCivil(2026, 6, 12), 1, "sumar", "habiles");
    expect(weekend.ok && weekend.result).toBe(fromCivil(2026, 6, 15));
  });

  it("formatos y validación en español", () => {
    expect(formatLongEs(fromCivil(2026, 6, 1))).toBe("lunes, 1 de junio de 2026");
    expect(formatWeeksEs(30)).toBe("4 semanas y 2 días");
    expect(formatPeriodEs({ years: 1, months: 2, days: 1 })).toBe("1 año, 2 meses y 1 día");
    expect(validateDateEs("", "Indica la fecha inicial.")).toEqual({ ok: false, error: "Indica la fecha inicial.", empty: true });
    expect(validateDateEs("2026-02-30", "x").ok).toBe(false);
    expect(parseDayAmountEs("1.000")).toEqual({ ok: true, value: 1000 });
    expect(parseDayAmountEs("-5").ok).toBe(false);
  });
});

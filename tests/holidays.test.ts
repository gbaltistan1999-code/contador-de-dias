import { describe, expect, it } from "vitest";
import { fromCivil, parseISO, toISO } from "../lib/dates";
import { easterSunday, nationalHolidays } from "../lib/holidays";
import { addDays, countBetween } from "../lib/calculations";

const d = (iso: string) => parseISO(iso)!;
const iso = (n: number) => toISO(n);

describe("Páscoa (Meeus/Jones/Butcher)", () => {
  it.each([
    [2000, "2000-04-23"],
    [2008, "2008-03-23"],
    [2019, "2019-04-21"],
    [2024, "2024-03-31"],
    [2025, "2025-04-20"],
    [2026, "2026-04-05"],
    [2027, "2027-03-28"],
    [2038, "2038-04-25"],
  ])("%i", (year, expected) => {
    expect(iso(easterSunday(year))).toBe(expected);
  });
});

describe("feriados nacionais", () => {
  it("2026: exatamente 10 feriados e 4 pontos facultativos", () => {
    const list = nationalHolidays(2026);
    const feriados = list.filter((h) => h.kind === "feriado").map((h) => iso(h.date));
    const pontos = list.filter((h) => h.kind === "ponto-facultativo").map((h) => iso(h.date));
    expect(feriados).toEqual([
      "2026-01-01",
      "2026-04-03",
      "2026-04-21",
      "2026-05-01",
      "2026-09-07",
      "2026-10-12",
      "2026-11-02",
      "2026-11-15",
      "2026-11-20",
      "2026-12-25",
    ]);
    expect(pontos).toEqual(["2026-02-16", "2026-02-17", "2026-02-18", "2026-06-04"]);
  });

  it("Consciência Negra só a partir de 2024", () => {
    const has = (year: number) => nationalHolidays(year).some((h) => h.name.includes("Consciência Negra"));
    expect(has(2023)).toBe(false);
    expect(has(2024)).toBe(true);
  });

  it("Nossa Senhora Aparecida só a partir de 1980", () => {
    const has = (year: number) => nationalHolidays(year).some((h) => h.name === "Nossa Senhora Aparecida");
    expect(has(1979)).toBe(false);
    expect(has(1980)).toBe(true);
  });
});

describe("dias úteis", () => {
  const year2026 = (opts = {}) => countBetween(d("2026-01-01"), d("2026-12-31"), { inclusive: true, ...opts });

  it("2026 inteiro: 365 dias, 252 úteis, 104 de descanso, 9 feriados em dias úteis", () => {
    const r = year2026();
    expect(r.totalDays).toBe(365);
    expect(r.businessDays).toBe(252);
    expect(r.restDays).toBe(104);
    expect(r.weekdayHolidays).toBe(9);
    expect(r.businessDays! + r.restDays + r.weekdayHolidays!).toBe(r.totalDays);
  });

  it("2026 com pontos facultativos: 248 úteis", () => {
    expect(year2026({ pontosFacultativos: true }).businessDays).toBe(248);
  });

  it("outubro de 2026 (inclusivo) = 31 corridos e 21 úteis", () => {
    const r = countBetween(d("2026-10-01"), d("2026-10-31"), { inclusive: true });
    expect(r.totalDays).toBe(31);
    expect(r.businessDays).toBe(21);
  });

  it("semana de segunda a sábado", () => {
    const r = year2026({ workweek: "seg-sab" });
    expect(r.restDays).toBe(52);
    // 15/11/2026 é domingo; os outros 9 feriados caem de segunda a sábado
    expect(r.weekdayHolidays).toBe(9);
    expect(r.businessDays).toBe(365 - 52 - 9);
  });

  it("feriado no fim de semana não reduz os dias úteis", () => {
    // 15/11/2026 é domingo
    const r = countBetween(d("2026-11-14"), d("2026-11-16"));
    expect(r.totalDays).toBe(2);
    expect(r.businessDays).toBe(1);
    expect(r.weekdayHolidays).toBe(0);
    expect(r.holidays[0].effect).toBe("fim-de-semana");
  });

  it("consistência entre 1950 e 2100", () => {
    for (let year = 1950; year <= 2100; year++) {
      const r = countBetween(fromCivil(year, 1, 1), fromCivil(year, 12, 31), { inclusive: true });
      expect(r.businessDays).not.toBeNull();
      expect(r.businessDays! + r.restDays + r.weekdayHolidays!).toBe(r.totalDays);
    }
  });

  it("fora da faixa: dias úteis = null com mensagem, dias corridos continuam", () => {
    const r = countBetween(d("1949-12-01"), d("1950-01-10"));
    expect(r.businessDays).toBeNull();
    expect(r.holidayMessage).toBeTruthy();
    expect(r.totalDays).toBe(40);
    expect(countBetween(d("2100-12-01"), d("2101-01-10")).businessDays).toBeNull();
  });
});

describe("somar dias", () => {
  it("dias úteis", () => {
    const add = (start: string, n: number, op: "somar" | "subtrair" = "somar") => {
      const r = addDays(d(start), n, op, "uteis");
      if (!r.ok) throw new Error(r.error);
      return iso(r.result);
    };
    expect(add("2026-04-02", 1)).toBe("2026-04-06");
    expect(add("2026-04-06", 1, "subtrair")).toBe("2026-04-02");
    expect(add("2026-11-16", 15)).toBe("2026-12-08");
    expect(add("2026-11-16", 0)).toBe("2026-11-16");
  });

  it("dias corridos", () => {
    const r = addDays(d("2026-11-27"), 90);
    expect(r.ok && iso(r.result)).toBe("2027-02-25");
    const sub = addDays(d("2026-03-10"), 45, "subtrair");
    expect(sub.ok && iso(sub.result)).toBe("2026-01-24");
    const r2 = addDays(d("2026-11-16"), 15);
    expect(r2.ok && iso(r2.result)).toBe("2026-12-01");
  });

  it("tabela a partir de 15/01/2026", () => {
    const rows = [30, 60, 90].map((n) => {
      const c = addDays(d("2026-01-15"), n);
      const u = addDays(d("2026-01-15"), n, "somar", "uteis");
      return [c.ok && iso(c.result), u.ok && iso(u.result)];
    });
    expect(rows).toEqual([
      ["2026-02-14", "2026-02-26"],
      ["2026-03-16", "2026-04-10"],
      ["2026-04-15", "2026-05-26"],
    ]);
  });

  it("guia: 10 dias a partir de 06/11/2026", () => {
    const c = addDays(d("2026-11-06"), 10);
    const u = addDays(d("2026-11-06"), 10, "somar", "uteis");
    expect(c.ok && iso(c.result)).toBe("2026-11-16");
    expect(u.ok && iso(u.result)).toBe("2026-11-23");
  });

  it("gestação: 280 dias após 02/03/2026", () => {
    const r = addDays(d("2026-03-02"), 280);
    expect(r.ok && iso(r.result)).toBe("2026-12-07");
  });

  it("erro fora da faixa", () => {
    expect(addDays(d("9999-12-30"), 10).ok).toBe(false);
    expect(addDays(d("2100-12-30"), 10, "somar", "uteis").ok).toBe(false);
  });
});

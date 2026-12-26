import { describe, expect, it } from "vitest";
import { fromCivil, toISO } from "../lib/dates";
import { isoWeekInfo, isoWeekStart, isoWeeksInYear, isoWeeksOfYear, next53WeekYears, sundayWeek } from "../lib/weeks";

describe("número de semana", () => {
  it("semana ISO de datas conhecidas", () => {
    const sat = isoWeekInfo(fromCivil(2026, 12, 26));
    expect(sat.week).toBe(52);
    expect(sat.year).toBe(2026);
    expect(toISO(sat.start)).toBe("2026-12-21");
    expect(toISO(sat.end)).toBe("2026-12-27");
    expect(sat.weeksLeft).toBe(1);

    const w53 = isoWeekInfo(fromCivil(2027, 1, 2));
    expect(w53.week).toBe(53);
    expect(w53.year).toBe(2026);
    expect(toISO(w53.start)).toBe("2026-12-28");
    expect(toISO(w53.end)).toBe("2027-01-03");

    expect(isoWeekInfo(fromCivil(2027, 1, 4)).week).toBe(1);
    // 31/12/2024 (terça) já é a semana 1 de 2025.
    expect(isoWeekInfo(fromCivil(2024, 12, 31))).toMatchObject({ week: 1, year: 2025 });
  });

  it("anos com 52 ou 53 semanas", () => {
    expect(isoWeeksInYear(2026)).toBe(53);
    expect(isoWeeksInYear(2027)).toBe(52);
    expect(isoWeeksInYear(2020)).toBe(53);
    expect(isoWeeksInYear(2025)).toBe(52);
    expect(next53WeekYears(2026, 4)).toEqual([2026, 2032, 2037, 2043]);
  });

  it("início das semanas e tabela do ano", () => {
    expect(toISO(isoWeekStart(2027, 1))).toBe("2027-01-04");
    expect(toISO(isoWeekStart(2025, 1))).toBe("2024-12-30");
    const weeks = isoWeeksOfYear(2027);
    expect(weeks).toHaveLength(52);
    expect(toISO(weeks[51].start)).toBe("2027-12-27");
    expect(toISO(weeks[51].end)).toBe("2028-01-02");
  });

  it("semana começando no domingo (1º de janeiro na semana 1)", () => {
    expect(sundayWeek(fromCivil(2027, 1, 1))).toBe(1);
    expect(sundayWeek(fromCivil(2027, 1, 2))).toBe(1);
    expect(sundayWeek(fromCivil(2027, 1, 3))).toBe(2);
    expect(sundayWeek(fromCivil(2026, 12, 26))).toBe(52);
    expect(sundayWeek(fromCivil(2026, 12, 27))).toBe(53);
    expect(sundayWeek(fromCivil(2027, 12, 31))).toBe(53);
  });
});

describe("intervalo da semana em espanhol", () => {
  it("mesmo mês, meses diferentes e anos diferentes", async () => {
    const { formatRangeEs } = await import("../lib/i18n/es");
    expect(formatRangeEs(fromCivil(2026, 12, 21), fromCivil(2026, 12, 27))).toBe("del lunes 21 al domingo 27 de diciembre de 2026");
    expect(formatRangeEs(fromCivil(2027, 3, 29), fromCivil(2027, 4, 4))).toBe("del lunes 29 de marzo al domingo 4 de abril de 2027");
    expect(formatRangeEs(fromCivil(2026, 12, 28), fromCivil(2027, 1, 3))).toBe(
      "del lunes 28 de diciembre de 2026 al domingo 3 de enero de 2027",
    );
  });
});

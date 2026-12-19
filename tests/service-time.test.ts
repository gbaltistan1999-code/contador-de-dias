import { describe, expect, it } from "vitest";
import { parseISO } from "../lib/dates";
import { daysToGoal, goalReachedOn, daysToYearsMonthsDays, mergePeriods, periodLength, serviceTime, sumYearsMonthsDays } from "../lib/service-time";

const d = (iso: string) => parseISO(iso)!;

describe("periodLength", () => {
  it("conta o dia de entrada e o de saída", () => {
    expect(periodLength(d("2026-03-01"), d("2026-03-01")).days).toBe(1);
    expect(periodLength(d("2026-03-01"), d("2026-03-31")).days).toBe(31);
  });

  it("um ano fechado de data a data", () => {
    const p = periodLength(d("2025-03-01"), d("2026-02-28"));
    expect(p.calendar).toEqual({ years: 1, months: 0, days: 0 });
    expect(p.days).toBe(365);
  });

  it("anos, meses e dias pelo calendário", () => {
    expect(periodLength(d("2005-02-03"), d("2009-08-15")).calendar).toEqual({ years: 4, months: 6, days: 13 });
  });
});

describe("mergePeriods", () => {
  it("junta períodos sobrepostos e mantém os separados", () => {
    const merged = mergePeriods([
      { start: d("2020-06-01"), end: d("2021-05-31") },
      { start: d("2018-01-01"), end: d("2020-12-31") },
      { start: d("2022-01-10"), end: d("2022-02-10") },
    ]);
    expect(merged).toEqual([
      { start: d("2018-01-01"), end: d("2021-05-31") },
      { start: d("2022-01-10"), end: d("2022-02-10") },
    ]);
  });
});

describe("conversões", () => {
  it("dias em anos de 365 e meses de 30", () => {
    expect(daysToYearsMonthsDays(365)).toEqual({ years: 1, months: 0, days: 0 });
    expect(daysToYearsMonthsDays(800)).toEqual({ years: 2, months: 2, days: 10 });
  });

  it("soma com transporte de dias e meses", () => {
    expect(
      sumYearsMonthsDays([
        { years: 1, months: 11, days: 20 },
        { years: 0, months: 2, days: 15 },
      ]),
    ).toEqual({ years: 2, months: 2, days: 5 });
  });
});

describe("serviceTime", () => {
  it("não conta duas vezes os dias sobrepostos", () => {
    const r = serviceTime([
      { start: d("2020-01-01"), end: d("2020-12-31") },
      { start: d("2020-07-01"), end: d("2021-06-30") },
    ])!;
    expect(r.rawDays).toBe(366 + 365);
    expect(r.totalDays).toBe(366 + 181);
    expect(r.overlapDays).toBe(184);
    expect(r.merged).toHaveLength(1);
  });

  it("lista vazia", () => {
    expect(serviceTime([])).toBeNull();
  });

  it("dias que faltam para a meta", () => {
    expect(daysToGoal(3650, 10)).toBe(0);
    expect(daysToGoal(3000, 10)).toBe(650);
  });

  it("dia em que a meta foi atingida", () => {
    const merged = [
      { start: d("2020-01-01"), end: d("2020-01-10") },
      { start: d("2020-02-01"), end: d("2020-02-28") },
    ];
    expect(goalReachedOn(merged, 10)).toBe(d("2020-01-10"));
    expect(goalReachedOn(merged, 15)).toBe(d("2020-02-05"));
    expect(goalReachedOn(merged, 100)).toBeNull();
  });
});

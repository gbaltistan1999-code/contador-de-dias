import { describe, expect, it } from "vitest";
import { parseISO, toISO } from "../lib/dates";
import { ageOn, birthdayInYear, countLeapDays, nextMilestone } from "../lib/age";

const d = (iso: string) => parseISO(iso)!;

describe("ageOn", () => {
  it("anos completos antes e depois do aniversário", () => {
    expect(ageOn(d("1990-08-15"), d("2026-08-14"))!.years).toBe(35);
    expect(ageOn(d("1990-08-15"), d("2026-08-15"))!.years).toBe(36);
  });

  it("idade exata em anos, meses e dias", () => {
    const r = ageOn(d("1990-08-15"), d("2026-12-05"))!;
    expect(r.exact).toEqual({ years: 36, months: 3, days: 20 });
    expect(r.totalMonths).toBe(435);
    expect(toISO(r.nextBirthday)).toBe("2027-08-15");
    expect(r.nextAge).toBe(37);
    expect(r.isBirthday).toBe(false);
  });

  it("total de dias e semanas", () => {
    const r = ageOn(d("2000-01-01"), d("2000-12-31"))!;
    expect(r.totalDays).toBe(365);
    expect(r.totalWeeks).toBe(52);
  });

  it("dia do aniversário", () => {
    const r = ageOn(d("2000-12-05"), d("2026-12-05"))!;
    expect(r.isBirthday).toBe(true);
    expect(r.years).toBe(26);
    expect(r.exact).toEqual({ years: 26, months: 0, days: 0 });
    expect(r.daysToNextBirthday).toBe(365);
  });

  it("dia do nascimento: 0 dias, não é aniversário", () => {
    const r = ageOn(d("2026-12-05"), d("2026-12-05"))!;
    expect(r.years).toBe(0);
    expect(r.totalDays).toBe(0);
    expect(r.isBirthday).toBe(false);
  });

  it("data de referência antes do nascimento", () => {
    expect(ageOn(d("2000-01-02"), d("2000-01-01"))).toBeNull();
  });

  it("nascido em 29/02 completa o ano em 1º/03 nos anos comuns", () => {
    const birth = d("2000-02-29");
    expect(toISO(birthdayInYear(birth, 2027))).toBe("2027-03-01");
    expect(toISO(birthdayInYear(birth, 2028))).toBe("2028-02-29");
    const before = ageOn(birth, d("2001-02-28"))!;
    expect(before.years).toBe(0);
    expect(before.exact).toEqual({ years: 0, months: 11, days: 30 });
    expect(ageOn(birth, d("2001-03-01"))!.years).toBe(1);
    expect(ageOn(birth, d("2018-02-28"))!.years).toBe(17);
    expect(ageOn(birth, d("2018-03-01"))!.years).toBe(18);
  });

  it("conta os 29 de fevereiro vividos", () => {
    expect(countLeapDays(d("2000-02-29"), d("2026-12-05"))).toBe(6); // 2004, 2008, 2012, 2016, 2020, 2024
    expect(countLeapDays(d("1999-12-31"), d("2000-02-29"))).toBe(1);
  });

  it("próximo marco de dias vividos", () => {
    const m = nextMilestone(d("2000-01-01"), d("2026-12-05"))!;
    expect(m.days).toBe(10_000);
    expect(toISO(m.date)).toBe("2027-05-19");
  });
});

import { describe, expect, it } from "vitest";
import { formatBR, fromCivil } from "../lib/dates";
import { dueDate, lmpFromConception, lmpFromDum, lmpFromUltrasound, monthOf, pregnancyOn, termLabel, trimesterOf } from "../lib/pregnancy";

describe("data provável do parto", () => {
  it("é a DUM + 280 dias", () => {
    expect(formatBR(dueDate(fromCivil(2026, 11, 1)))).toBe("08/08/2027");
  });

  it("ajusta pela duração do ciclo", () => {
    const dum = fromCivil(2026, 11, 1);
    expect(formatBR(dueDate(lmpFromDum(dum, 32)))).toBe("12/08/2027");
    expect(formatBR(dueDate(lmpFromDum(dum, 28)))).toBe("08/08/2027");
  });

  it("pela concepção: concepção + 266 dias", () => {
    expect(dueDate(lmpFromConception(fromCivil(2026, 11, 15)))).toBe(fromCivil(2026, 11, 15) + 266);
  });

  it("pelo ultrassom: data do exame menos a idade medida", () => {
    const lmp = lmpFromUltrasound(fromCivil(2026, 12, 10), 8, 3);
    expect(formatBR(lmp)).toBe("12/10/2026");
    expect(formatBR(dueDate(lmp))).toBe("19/07/2027");
  });
});

describe("idade gestacional", () => {
  it("conta semanas e dias desde a DUM", () => {
    const r = pregnancyOn(fromCivil(2026, 11, 1), fromCivil(2026, 12, 12))!;
    expect([r.weeks, r.days, r.trimester, r.month, r.daysToDue]).toEqual([5, 6, 1, 2, 239]);
  });

  it("é nula antes do início da gestação", () => {
    expect(pregnancyOn(fromCivil(2026, 12, 12), fromCivil(2026, 12, 11))).toBeNull();
  });

  it("trimestres: 14 e 28 semanas", () => {
    expect(trimesterOf(13 * 7 + 6)).toBe(1);
    expect(trimesterOf(14 * 7)).toBe(2);
    expect(trimesterOf(27 * 7 + 6)).toBe(2);
    expect(trimesterOf(28 * 7)).toBe(3);
  });

  it("meses pela semana em curso", () => {
    expect(monthOf(0)).toBe(1); // 1ª semana
    expect(monthOf(3 * 7 + 6)).toBe(1); // 4ª semana
    expect(monthOf(4 * 7)).toBe(2); // 5ª semana
    expect(monthOf(12 * 7 + 6)).toBe(3); // 13ª semana
    expect(monthOf(35 * 7)).toBe(9); // 36ª semana
    expect(monthOf(41 * 7)).toBe(9);
  });

  it("classifica o termo", () => {
    expect(termLabel(36 * 7 + 6)).toMatch(/^pré-termo/);
    expect(termLabel(37 * 7)).toMatch(/^termo precoce/);
    expect(termLabel(40 * 7)).toMatch(/^termo completo/);
    expect(termLabel(41 * 7)).toMatch(/^termo tardio/);
    expect(termLabel(42 * 7)).toMatch(/^pós-termo/);
  });
});

import { describe, expect, it } from "vitest";
import { fromCivil } from "../lib/dates";
import { DEFAULT_WEEKLY_HOURS, WEEKLY_HOURS, hourDivisor, workedDays } from "../lib/worked-days";

const run = (input: Parameters<typeof workedDays>[0]) => {
  const out = workedDays(input);
  if (!out.ok) throw new Error(out.error);
  return out.result;
};

describe("dias trabalhados", () => {
  it("mês inteiro paga o salário cheio, em qualquer mês", () => {
    expect(run({ salary: 300000, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31) }).gross).toBe(300000);
    const fev = run({ salary: 300000, start: fromCivil(2027, 2, 1), end: fromCivil(2027, 2, 28) });
    expect(fev.payDays).toBe(30);
    expect(fev.gross).toBe(300000);
    expect(run({ salary: 300000, start: fromCivil(2027, 2, 1), end: fromCivil(2027, 2, 28), method: "real" }).gross).toBe(300000);
  });

  it("admissão no meio do mês: mês de 30 dias e dias reais", () => {
    const com = run({ salary: 300000, start: fromCivil(2027, 3, 10), end: fromCivil(2027, 3, 31) });
    expect(com.situation).toBe("admissao");
    expect(com.calendarDays).toBe(22);
    expect(com.payDays).toBe(21);
    expect(com.gross).toBe(210000);
    expect(run({ salary: 300000, start: fromCivil(2027, 3, 10), end: fromCivil(2027, 3, 31), method: "real" }).gross).toBe(212903);
    const fev = run({ salary: 300000, start: fromCivil(2027, 2, 15), end: fromCivil(2027, 2, 28) });
    expect(fev.payDays).toBe(16);
    expect(fev.gross).toBe(160000);
    expect(run({ salary: 300000, start: fromCivil(2027, 2, 15), end: fromCivil(2027, 2, 28), method: "real" }).gross).toBe(150000);
    expect(run({ salary: 300000, start: fromCivil(2027, 3, 31), end: fromCivil(2027, 3, 31) }).payDays).toBe(1);
  });

  it("saída no meio do mês (saldo de salário)", () => {
    const r = run({ salary: 300000, start: fromCivil(2026, 8, 1), end: fromCivil(2026, 8, 12) });
    expect(r.situation).toBe("saida");
    expect(r.payDays).toBe(12);
    expect(r.gross).toBe(120000);
  });

  it("falta injustificada desconta o dia e o DSR", () => {
    const r = run({ salary: 300000, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31), absences: 1, dsrWeeks: 1 });
    expect(r.absenceDiscount).toBe(10000);
    expect(r.dsrDiscount).toBe(10000);
    expect(r.gross).toBe(280000);
    expect(workedDays({ salary: 300000, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31), absences: 1, dsrWeeks: 2 }).ok).toBe(false);
  });

  it("valor da hora, INSS, IR e líquido", () => {
    const r = run({ salary: 300000, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31) });
    expect(hourDivisor(44)).toBe(220);
    expect(hourDivisor(42)).toBe(210);
    expect(hourDivisor(40)).toBe(200);
    expect(r.inss).toBe(24860);
    expect(r.ir.tax).toBe(0);
    expect(r.net).toBe(275140);
    expect(r.businessDays).toBe(22); // março de 2027: 23 dias de seg. a sex., menos a Sexta-feira Santa
  });

  it("a jornada padrão é de 42 horas (divisor 210); 44 horas continua disponível (220)", () => {
    const month = { salary: 300000, start: fromCivil(2027, 3, 1), end: fromCivil(2027, 3, 31) };
    expect(DEFAULT_WEEKLY_HOURS).toBe(42);
    expect(WEEKLY_HOURS).toEqual([44, 42, 40, 36, 30]);
    const padrao = run(month);
    expect(padrao.divisor).toBe(210);
    expect(Math.round(padrao.hourlyValue)).toBe(1429);
    const antiga = run({ ...month, weeklyHours: 44 });
    expect(antiga.divisor).toBe(220);
    expect(Math.round(antiga.hourlyValue)).toBe(1364);
  });

  it("recusa datas de meses diferentes ou invertidas", () => {
    expect(workedDays({ salary: 300000, start: fromCivil(2027, 3, 20), end: fromCivil(2027, 4, 5) }).ok).toBe(false);
    expect(workedDays({ salary: 300000, start: fromCivil(2027, 3, 20), end: fromCivil(2027, 3, 5) }).ok).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { blockedStart, formatBRL, inssContribution, irrf, parseMoney, vacationPay } from "../lib/vacation";
import { fromCivil } from "../lib/dates";

describe("INSS 2026", () => {
  it("progressivo por faixa", () => {
    expect(inssContribution(162100)).toBe(12158); // 1.621,00 × 7,5% = 121,575
    expect(inssContribution(300000)).toBe(24860); // 121,575 + 115,3656 + 11,6592 = 248,5998
    expect(inssContribution(847555)).toBe(98809); // teto
    expect(inssContribution(2000000)).toBe(98809);
    expect(inssContribution(0)).toBe(0);
  });
});

describe("IRRF 2026 com a redução da Lei 15.270/2025", () => {
  it("exemplo da Receita: R$ 6.000 com desconto simplificado", () => {
    const r = irrf(600000, 0, 0);
    expect(r.deductionType).toBe("simplificado");
    expect(r.base).toBe(539280);
    expect(r.tableTax).toBe(57429);
    expect(r.reduction).toBe(17975);
    expect(r.tax).toBe(39454);
  });
  it("até R$ 5.000 o imposto é zero", () => {
    const r = irrf(500000, inssContribution(500000), 0);
    expect(r.tableTax).toBeGreaterThan(0);
    expect(r.tax).toBe(0);
  });
  it("acima de R$ 7.350 não há redução", () => {
    expect(irrf(800000, inssContribution(800000), 0).reduction).toBe(0);
  });
  it("dependentes entram na dedução legal", () => {
    const sem = irrf(800000, inssContribution(800000), 0);
    const com = irrf(800000, inssContribution(800000), 2);
    expect(sem.deduction - com.deduction).toBe(-2 * 18959);
    expect(com.tax).toBeLessThan(sem.tax);
  });
});

describe("valor das férias", () => {
  it("30 dias com salário de R$ 3.000", () => {
    const r = vacationPay({ salary: 300000, entitled: 30 });
    expect(r.vacation).toBe(300000);
    expect(r.third).toBe(100000);
    expect(r.gross).toBe(400000);
    expect(r.inss).toBe(inssContribution(400000));
    expect(r.ir.tax).toBe(0);
    expect(r.net).toBe(400000 - r.inss);
  });
  it("vender 10 dias: abono e 1/3 sem descontos", () => {
    const r = vacationPay({ salary: 300000, entitled: 30, sellThird: true });
    expect(r.soldDays).toBe(10);
    expect(r.restDays).toBe(20);
    expect(r.vacation).toBe(200000);
    expect(r.allowance).toBe(100000);
    expect(r.allowanceThird).toBe(33333);
    expect(r.inss).toBe(inssContribution(266667));
  });
  it("24 dias por faltas vendem 8", () => {
    const r = vacationPay({ salary: 300000, entitled: 24, sellThird: true });
    expect(r.soldDays).toBe(8);
    expect(r.restDays).toBe(16);
  });
  it("férias divididas e médias de variáveis", () => {
    const r = vacationPay({ salary: 300000, extras: 60000, entitled: 30, restDays: 15 });
    expect(r.vacation).toBe(180000);
  });
});

describe("dinheiro", () => {
  it.each([
    ["3500", 350000],
    ["3.500", 350000],
    ["3.500,00", 350000],
    ["R$ 3.500,5", 350050],
    ["3500.50", 350050],
    ["1.234.567,89", 123456789],
  ])("%s", (text, cents) => expect(parseMoney(text)).toBe(cents));
  it("rejeita texto inválido", () => {
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("")).toBeNull();
    expect(parseMoney("3,5,0")).toBeNull();
  });
  it("formata", () => {
    expect(formatBRL(123456789)).toBe("R$ 1.234.567,89");
    expect(formatBRL(5)).toBe("R$ 0,05");
  });
});

describe("início das férias nos 2 dias antes do descanso ou de feriado", () => {
  it("quinta e sexta são bloqueadas para quem descansa no sábado e no domingo", () => {
    expect(blockedStart(fromCivil(2027, 3, 10))).toBeNull(); // quarta
    expect(blockedStart(fromCivil(2027, 3, 11))).toEqual({ kind: "repouso", text: "do sábado, 13/03/2027" });
    expect(blockedStart(fromCivil(2027, 3, 12))?.text).toBe("do sábado, 13/03/2027");
    expect(blockedStart(fromCivil(2027, 3, 13))?.text).toBe("do domingo, 14/03/2027");
    expect(blockedStart(fromCivil(2027, 3, 15))).toBeNull(); // segunda
  });

  it("feriado tem prioridade e bloqueia em qualquer dia da semana", () => {
    expect(blockedStart(fromCivil(2027, 9, 6))?.kind).toBe("feriado"); // segunda, véspera de 7 de setembro
    expect(blockedStart(fromCivil(2027, 12, 23))?.kind).toBe("feriado"); // Natal no sábado
  });

  it("antes de 16/12/2026, o sábado não era repouso semanal", () => {
    expect(blockedStart(fromCivil(2026, 12, 3))).toBeNull(); // quinta
    expect(blockedStart(fromCivil(2026, 12, 4))?.text).toBe("do domingo, 06/12/2026");
  });
});

import { describe, expect, it } from "vitest";
import { formatBR, fromCivil } from "../lib/dates";
import { computeDeadline, inSuspension, type DeadlineOptions } from "../lib/deadlines";

const due = (y: number, m: number, d: number, options: DeadlineOptions) => {
  const r = computeDeadline(fromCivil(y, m, d), options);
  if (!r) throw new Error("prazo inválido no teste");
  return r;
};
const uteis = (days: number, extra: Partial<DeadlineOptions> = {}): DeadlineOptions => ({ type: "uteis", days, recesso: true, ...extra });

describe("prazos em dias úteis (CPC)", () => {
  it("exclui o dia do começo e conta só dias úteis", () => {
    // Intimação na segunda, 01/03/2027: 15 dias úteis vencem em 22/03.
    expect(formatBR(due(2027, 3, 1, uteis(15)).due)).toBe("22/03/2027");
  });

  it("pula a Sexta-feira Santa", () => {
    // 22/03/2027 + 5 dias úteis: 23, 24, 25, (26 é feriado), 29, 30.
    expect(formatBR(due(2027, 3, 22, uteis(5)).due)).toBe("30/03/2027");
  });

  it("artigo do recesso, exemplo 1: 15 dias úteis com intimação em 10/12/2026", () => {
    expect(formatBR(due(2026, 12, 10, uteis(15)).due)).toBe("02/02/2027");
  });

  it("artigo do recesso, exemplo 2: 5 dias úteis com intimação em 14/12/2026", () => {
    expect(formatBR(due(2026, 12, 14, uteis(5)).due)).toBe("21/01/2027");
  });

  it("artigo do recesso, exemplo 3: intimação durante a suspensão vale como feita em 21/01", () => {
    const r = due(2027, 1, 7, uteis(5));
    expect(formatBR(r.startDay)).toBe("21/01/2027");
    expect(formatBR(r.due)).toBe("28/01/2027");
  });

  it("sem a suspensão, os dias de fim de ano contam normalmente", () => {
    // 14/12/2026 + 5 dias úteis sem suspensão: 15, 16, 17, 18, 21.
    expect(formatBR(due(2026, 12, 14, uteis(5, { recesso: false })).due)).toBe("21/12/2026");
  });

  it("intimação no sábado vale como feita na segunda", () => {
    // Sábado, 06/03/2027 → segunda, 08/03; 5 dias úteis: 9, 10, 11, 12, 15.
    const r = due(2027, 3, 6, uteis(5));
    expect(formatBR(r.startDay)).toBe("08/03/2027");
    expect(formatBR(r.due)).toBe("15/03/2027");
  });

  it("DJe: publicação no dia útil seguinte à disponibilização", () => {
    // Disponibilização na quinta, 04/03/2027 → publicação na sexta, 05/03 → contagem de 08/03.
    const r = due(2027, 3, 4, uteis(5, { dje: true }));
    expect(formatBR(r.publication!)).toBe("05/03/2027");
    expect(formatBR(r.firstCounted)).toBe("08/03/2027");
    expect(formatBR(r.due)).toBe("12/03/2027");
  });

  it("prazo em dobro", () => {
    const r = due(2027, 3, 1, uteis(15, { doubled: true }));
    expect(r.total).toBe(30);
    // 30 dias úteis a partir de 02/03/2027, com a Sexta-feira Santa (26/03) e Tiradentes (21/04) no caminho.
    expect(formatBR(r.due)).toBe("13/04/2027");
  });

  it("feriados forenses da Justiça Federal: Carnaval e Semana Santa", () => {
    // Intimação na sexta, 05/02/2027. Sem os forenses: 8, 9, 10, 11, 12 → 12/02.
    expect(formatBR(due(2027, 2, 5, uteis(5)).due)).toBe("12/02/2027");
    // Com os forenses, 8 e 9 (Carnaval) não contam: 10, 11, 12, 15, 16 → 16/02.
    expect(formatBR(due(2027, 2, 5, uteis(5, { federal: true })).due)).toBe("16/02/2027");
  });
});

describe("prazos penais (CPP, dias corridos)", () => {
  it("começa no primeiro dia útil e prorroga o vencimento em fim de semana", () => {
    // Intimação na sexta, 05/03/2027 → começa na segunda, 08/03 (Súmula 310). 5 dias: 8 a 12 → 12/03 (sexta).
    expect(formatBR(due(2027, 3, 5, { type: "penal", days: 5, recesso: true }).due)).toBe("12/03/2027");
    // Intimação na segunda, 01/03/2027: 2, 3, 4, 5, 6 → 06/03 é sábado → vence na segunda, 08/03.
    const r = due(2027, 3, 1, { type: "penal", days: 5, recesso: true });
    expect(formatBR(r.lastCounted)).toBe("06/03/2027");
    expect(formatBR(r.due)).toBe("08/03/2027");
    expect(r.extended).toBe(true);
  });

  it("fica suspenso de 20/12 a 20/01 (art. 798-A)", () => {
    // Intimação na quinta, 17/12/2026: 18 e 19 contam; suspende; 21, 22, 23/01 → 23/01 é sábado → 25/01.
    const r = due(2026, 12, 17, { type: "penal", days: 5, recesso: true });
    expect(formatBR(r.lastCounted)).toBe("23/01/2027");
    expect(formatBR(r.due)).toBe("25/01/2027");
  });
});

describe("prazos corridos fora do processo", () => {
  it("conta todos os dias e prorroga para o dia útil seguinte", () => {
    // 7 dias a partir de 01/03/2027: 08/03 (segunda).
    expect(formatBR(due(2027, 3, 1, { type: "corridos", days: 7 }).due)).toBe("08/03/2027");
    // 10 dias a partir de 01/03/2027: 11/03.
    expect(formatBR(due(2027, 3, 1, { type: "corridos", days: 10 }).due)).toBe("11/03/2027");
    // 5 dias a partir de 01/03/2027: 06/03 (sábado) → 08/03.
    expect(formatBR(due(2027, 3, 1, { type: "corridos", days: 5 }).due)).toBe("08/03/2027");
  });

  it("não sofre a suspensão de fim de ano, mesmo com a opção ligada", () => {
    expect(formatBR(due(2026, 12, 15, { type: "corridos", days: 10, recesso: true }).due)).toBe("28/12/2026");
  });

  it("sem prorrogação, vence no próprio dia", () => {
    expect(formatBR(due(2027, 3, 1, { type: "corridos", days: 5, prorrogar: false }).due)).toBe("06/03/2027");
  });
});

describe("suspensão", () => {
  it("vai de 20/12 a 20/01, inclusive", () => {
    expect(inSuspension(fromCivil(2026, 12, 19))).toBe(false);
    expect(inSuspension(fromCivil(2026, 12, 20))).toBe(true);
    expect(inSuspension(fromCivil(2027, 1, 20))).toBe(true);
    expect(inSuspension(fromCivil(2027, 1, 21))).toBe(false);
  });
});

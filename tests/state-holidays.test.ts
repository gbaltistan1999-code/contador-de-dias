import { describe, expect, it } from "vitest";
import { parseISO, toISO } from "../lib/dates";
import { addDays, checkBusinessDay, countBetween } from "../lib/calculations";
import { STATES, isUF, stateHolidayProvider, stateHolidays } from "../lib/state-holidays";

const d = (iso: string) => parseISO(iso)!;
const dates = (uf: Parameters<typeof stateHolidays>[0], year: number) => stateHolidays(uf, year).map((h) => toISO(h.date));

describe("feriados estaduais", () => {
  it("lista as 27 unidades da federação", () => {
    expect(STATES).toHaveLength(27);
    expect(isUF("sp")).toBe(true);
    expect(isUF("XX")).toBe(false);
    expect(isUF(null)).toBe(false);
  });

  it("São Paulo: 9 de julho", () => {
    expect(dates("SP", 2027)).toEqual(["2027-07-09"]);
    const [h] = stateHolidays("SP", 2027);
    expect(h.scope).toBe("estadual");
    expect(h.kind).toBe("feriado");
    expect(h.name).toContain("(SP)");
  });

  it("Espírito Santo: segunda-feira 8 dias após a Páscoa, desde 2020", () => {
    expect(dates("ES", 2026)).toEqual(["2026-04-13"]);
    expect(dates("ES", 2027)).toEqual(["2027-04-05"]);
    expect(dates("ES", 2019)).toEqual([]);
  });

  it("Santa Catarina: data magna vai para o domingo seguinte", () => {
    expect(dates("SC", 2026)).toEqual(["2026-08-16"]); // 11/08/2026 é terça
    expect(dates("SC", 2030)).toEqual(["2030-08-11"]); // 11/08/2030 é domingo
  });

  it("Rio de Janeiro: Carnaval e São Jorge", () => {
    expect(dates("RJ", 2027)).toEqual(["2027-02-09", "2027-04-23"]);
  });

  it("estados sem feriado estadual incluído", () => {
    for (const uf of ["GO", "MT", "MG", "PR"] as const) expect(dates(uf, 2027)).toEqual([]);
  });

  it("respeita o ano de criação da lei", () => {
    expect(dates("PE", 2017)).toEqual([]);
    expect(dates("PE", 2018)).toEqual(["2018-03-06"]);
  });
});

describe("dias úteis com feriado estadual", () => {
  const sp = { extraHolidays: [stateHolidayProvider("SP")] };

  it("julho de 2027 em SP tem um dia útil a menos", () => {
    const nacional = countBetween(d("2027-06-30"), d("2027-07-31"));
    const comSP = countBetween(d("2027-06-30"), d("2027-07-31"), sp);
    expect(nacional.businessDays! - comSP.businessDays!).toBe(1);
    expect(comSP.holidays.map((h) => h.effect)).toEqual(["reduz"]);
  });

  it("Carnaval no RJ não é dia útil mesmo sem pontos facultativos", () => {
    const rj = { extraHolidays: [stateHolidayProvider("RJ")] };
    const r = countBetween(d("2027-02-08"), d("2027-02-09"), rj);
    expect(r.businessDays).toBe(0);
    expect(r.holidays.every((h) => h.effect !== "ponto-contado")).toBe(true);
    expect(checkBusinessDay(d("2027-02-09"), rj).reason).toBe("feriado");
  });

  it("somar dias úteis pula o feriado estadual", () => {
    const r = addDays(d("2027-07-08"), 1, "somar", "uteis", sp);
    expect(r.ok && toISO(r.result)).toBe("2027-07-12");
  });
});

import { describe, expect, it } from "vitest";
import {
  dayOfYear,
  diffYearsMonthsDays,
  formatBR,
  formatLong,
  fromCivil,
  isLeapYear,
  isoWeek,
  julianCode,
  parseISO,
  toCivil,
  toISO,
  weekday,
  weekdayName,
  weekdayWithArticle,
  sameDateInYears,
  GREGORIAN_START,
} from "../lib/dates";
import { formatPeriod, formatWeeks } from "../lib/format";
import { countBetween } from "../lib/calculations";
import { nextOccurrence, getEvent } from "../lib/events";
import { parseDayAmount, validateDate } from "../lib/validation";

const d = (iso: string) => {
  const value = parseISO(iso);
  if (value === null) throw new Error(`data inválida no teste: ${iso}`);
  return value;
};

describe("conversão de datas", () => {
  it("faz ida e volta, inclusive nos anos 1000 e 9999", () => {
    for (const iso of ["1000-01-01", "1000-12-31", "1970-01-01", "2000-02-29", "2026-11-27", "9999-12-31"]) {
      expect(toISO(d(iso))).toBe(iso);
    }
    for (let n = fromCivil(1000, 1, 1); n <= fromCivil(1000, 12, 31); n += 17) {
      const c = toCivil(n);
      expect(fromCivil(c.year, c.month, c.day)).toBe(n);
    }
    for (let n = fromCivil(9998, 1, 1); n <= fromCivil(9999, 12, 31); n += 13) {
      const c = toCivil(n);
      expect(fromCivil(c.year, c.month, c.day)).toBe(n);
    }
  });

  it("rejeita datas inexistentes", () => {
    expect(parseISO("2026-02-29")).toBeNull();
    expect(parseISO("2026-13-01")).toBeNull();
    expect(parseISO("2026-04-31")).toBeNull();
    expect(parseISO("abc")).toBeNull();
  });

  it("calcula o dia da semana", () => {
    expect(weekday(d("1970-01-01"))).toBe(4);
    expect(weekdayName(d("1970-01-01"))).toBe("quinta-feira");
    expect(weekdayName(d("2026-11-27"))).toBe("sexta-feira");
    expect(weekdayName(d("1000-01-01"))).toBeTypeOf("string");
  });

  it("anos bissextos", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(2028)).toBe(true);
  });

  it("formata em pt-BR", () => {
    expect(formatBR(d("2027-02-25"))).toBe("25/02/2027");
    expect(formatLong(d("2027-02-25"))).toBe("quinta-feira, 25 de fevereiro de 2027");
    expect(formatLong(d("2026-12-01"))).toBe("terça-feira, 1º de dezembro de 2026");
  });
});

describe("dia da semana de datas históricas e futuras", () => {
  it("bate com datas conhecidas", () => {
    expect(weekdayName(d("1822-09-07"))).toBe("sábado"); // Independência
    expect(weekdayName(d("1888-05-13"))).toBe("domingo"); // Lei Áurea
    expect(weekdayName(d("1889-11-15"))).toBe("sexta-feira"); // Proclamação da República
    expect(weekdayName(d("2027-12-25"))).toBe("sábado");
  });

  it("usa artigo correto", () => {
    expect(weekdayWithArticle(d("1998-05-14"))).toBe("uma quinta-feira");
    expect(weekdayWithArticle(d("2027-12-25"))).toBe("um sábado");
    expect(weekdayWithArticle(d("1888-05-13"))).toBe("um domingo");
  });

  it("mesma data em outros anos, inclusive 29/02", () => {
    const list = sameDateInYears(d("2028-02-29"), 2028, 5);
    expect(list.map((x) => (x.date === null ? null : toISO(x.date)))).toEqual(["2028-02-29", null, null, null, "2032-02-29"]);
    expect(sameDateInYears(d("1998-05-14"), 2027, 1)[0].date).toBe(d("2027-05-14"));
  });

  it("marca o início do calendário gregoriano", () => {
    expect(toISO(GREGORIAN_START)).toBe("1582-10-15");
    expect(weekdayName(GREGORIAN_START)).toBe("sexta-feira");
  });
});

describe("contagem entre datas", () => {
  it("31/01/2026 → 01/03/2026 = 29 dias (30 inclusivo)", () => {
    expect(countBetween(d("2026-01-31"), d("2026-03-01")).totalDays).toBe(29);
    expect(countBetween(d("2026-01-31"), d("2026-03-01"), { inclusive: true }).totalDays).toBe(30);
    expect(countBetween(d("2028-01-31"), d("2028-03-01")).totalDays).toBe(30);
  });

  it("fevereiro de 2028 tem 29 dias", () => {
    expect(countBetween(d("2028-02-01"), d("2028-02-29"), { inclusive: true }).totalDays).toBe(29);
    expect(countBetween(d("2028-01-31"), d("2028-02-29")).totalDays).toBe(29);
  });

  it("mesma data = 0 dias (1 inclusivo)", () => {
    const same = countBetween(d("2026-05-10"), d("2026-05-10"));
    expect(same.totalDays).toBe(0);
    expect(same.businessDays).toBe(0);
    expect(countBetween(d("2026-05-10"), d("2026-05-10"), { inclusive: true }).totalDays).toBe(1);
  });

  it("31/12 → 01/01 = 1 dia", () => {
    expect(countBetween(d("2026-12-31"), d("2027-01-01")).totalDays).toBe(1);
  });

  it("marca datas invertidas sem números negativos", () => {
    const r = countBetween(d("2026-03-01"), d("2026-01-31"));
    expect(r.reversed).toBe(true);
    expect(r.totalDays).toBe(29);
    expect(countBetween(d("2026-01-31"), d("2026-03-01")).reversed).toBe(false);
  });

  it("decompõe em anos, meses e dias", () => {
    expect(diffYearsMonthsDays(d("1998-05-14"), d("2026-01-20"))).toEqual({ years: 27, months: 8, days: 6 });
    expect(countBetween(d("1998-05-14"), d("2026-01-20")).totalDays).toBe(10113);
    expect(formatWeeks(10113)).toBe("1.444 semanas e 5 dias");
    expect(weekdayName(d("1998-05-14"))).toBe("quinta-feira");
    // outubro inteiro, contando o dia inicial = exatamente 1 mês
    const oct = countBetween(d("2026-10-01"), d("2026-10-31"), { inclusive: true });
    expect(oct.period).toEqual({ years: 0, months: 1, days: 0 });
    expect(formatPeriod({ years: 2, months: 3, days: 4 })).toBe("2 anos, 3 meses e 4 dias");
    // 31/01 + 1 mês = 28/02
    expect(diffYearsMonthsDays(d("2026-01-31"), d("2026-02-28"))).toEqual({ years: 0, months: 1, days: 0 });
  });

  it("semanas: 02/03/2026 → 14/05/2026 = 10 semanas e 3 dias", () => {
    const r = countBetween(d("2026-03-02"), d("2026-05-14"));
    expect(r.totalDays).toBe(73);
    expect(formatWeeks(r.totalDays)).toBe("10 semanas e 3 dias");
  });
});

describe("semana ISO e dia do ano", () => {
  it("31/12/2026 e 01/01/2027 = semana 53 de 2026", () => {
    expect(isoWeek(d("2026-12-31"))).toEqual({ week: 53, year: 2026 });
    expect(isoWeek(d("2027-01-01"))).toEqual({ week: 53, year: 2026 });
    expect(isoWeek(d("2026-01-01"))).toEqual({ week: 1, year: 2026 });
  });

  it("27/11/2026 é o 331º dia do ano", () => {
    expect(dayOfYear(d("2026-11-27"))).toBe(331);
    expect(dayOfYear(d("2026-01-01"))).toBe(1);
    expect(dayOfYear(d("2028-12-31"))).toBe(366);
  });
});

describe("eventos", () => {
  const on = (id: string, today: string) => toISO(nextOccurrence(getEvent(id)!, d(today)));
  it("calcula datas móveis", () => {
    expect(on("dia-das-maes", "2026-01-01")).toBe("2026-05-10");
    expect(on("dia-dos-pais", "2026-01-01")).toBe("2026-08-09");
    expect(on("carnaval", "2027-01-01")).toBe("2027-02-09");
    expect(on("black-friday", "2026-01-01")).toBe("2026-11-27");
    expect(on("black-friday", "2026-11-28")).toBe("2027-11-26");
  });
  it("usa a data de hoje quando o evento é hoje e o próximo ano quando já passou", () => {
    expect(on("natal", "2026-12-25")).toBe("2026-12-25");
    expect(on("natal", "2026-12-26")).toBe("2027-12-25");
    expect(on("ano-novo", "2026-11-28")).toBe("2027-01-01");
  });
});

describe("validação", () => {
  it("quantidade de dias", () => {
    expect(parseDayAmount("1.000")).toEqual({ ok: true, value: 1000 });
    expect(parseDayAmount("90")).toEqual({ ok: true, value: 90 });
    expect(parseDayAmount("36.500")).toEqual({ ok: true, value: 36500 });
    for (const bad of ["-5", "2.5", "2,5", "abc", "40000", "", "1.00"]) {
      expect(parseDayAmount(bad).ok).toBe(false);
    }
  });
  it("datas", () => {
    expect(validateDate("", "Informe a data inicial.")).toMatchObject({ ok: false, error: "Informe a data inicial." });
    expect(validateDate("0999-12-31", "x").ok).toBe(false);
    expect(validateDate("10000-01-01", "x").ok).toBe(false);
    expect(validateDate("2026-02-30", "x").ok).toBe(false);
    expect(validateDate("2026-02-28", "x")).toEqual({ ok: true, value: d("2026-02-28") });
  });
});

describe("data juliana (AADDD)", () => {
  it("usa o ano com 2 dígitos e o dia do ano com 3", () => {
    expect(julianCode(d("2027-02-01"))).toBe("27032");
    expect(julianCode(d("2026-12-12"))).toBe("26346");
    expect(julianCode(d("2028-12-31"))).toBe("28366");
    expect(julianCode(d("2000-01-01"))).toBe("00001");
  });
});

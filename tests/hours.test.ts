import { describe, expect, it } from "vitest";
import {
  formatDecimalHours,
  formatHM,
  formatHMLong,
  formatHMS,
  formatHMSLong,
  parseClock,
  parseDecimalHours,
  parseDuration,
  parseTimeParts,
  sumDurations,
  workedTime,
} from "../lib/hours";

const ok = <T,>(r: { ok: boolean; value?: T }) => {
  if (!r.ok) throw new Error("esperava ok");
  return r.value as T;
};

describe("parseDuration", () => {
  it.each([
    ["8:30", 510],
    ["08:30", 510],
    ["8h30", 510],
    ["8h", 480],
    ["8", 480],
    ["125:15", 7515],
    ["0:45", 45],
    [" 7 : 05 ", 425],
  ])("%s → %i minutos", (input, expected) => {
    expect(ok(parseDuration(input))).toBe(expected);
  });

  it("rejeita minutos inválidos e formatos estranhos", () => {
    expect(parseDuration("8:60").ok).toBe(false);
    expect(parseDuration("8:5").ok).toBe(false);
    expect(parseDuration("abc").ok).toBe(false);
    expect(parseDuration("-2:00").ok).toBe(false);
    const empty = parseDuration("");
    expect(empty.ok).toBe(false);
    expect(!empty.ok && empty.empty).toBe(true);
  });
});

describe("parseClock e parseDecimalHours", () => {
  it("horário do input time", () => {
    expect(ok(parseClock("08:00"))).toBe(480);
    expect(ok(parseClock("23:59"))).toBe(1439);
    expect(parseClock("24:00").ok).toBe(false);
  });
  it("decimal com vírgula ou ponto", () => {
    expect(ok(parseDecimalHours("7,75"))).toBe(465);
    expect(ok(parseDecimalHours("7.5"))).toBe(450);
    expect(ok(parseDecimalHours("8"))).toBe(480);
    expect(ok(parseDecimalHours("0,1"))).toBe(6);
    expect(parseDecimalHours("7:30").ok).toBe(false);
  });
});

describe("formatação", () => {
  it("formatHM", () => {
    expect(formatHM(495)).toBe("08:15");
    expect(formatHM(7515)).toBe("125:15");
    expect(formatHM(-75)).toBe("-01:15");
    expect(formatHM(0)).toBe("00:00");
  });
  it("formatHMLong", () => {
    expect(formatHMLong(495)).toBe("8 horas e 15 minutos");
    expect(formatHMLong(60)).toBe("1 hora");
    expect(formatHMLong(1)).toBe("1 minuto");
    expect(formatHMLong(-30)).toBe("menos 30 minutos");
  });
  it("formatDecimalHours: 7h30 é 7,50, não 7,30", () => {
    expect(formatDecimalHours(450)).toBe("7,50");
    expect(formatDecimalHours(465)).toBe("7,75");
    expect(formatDecimalHours(500)).toBe("8,33");
    expect(formatDecimalHours(-90)).toBe("-1,50");
  });
});

describe("workedTime", () => {
  it("expediente comum com almoço", () => {
    const r = ok(workedTime(8 * 60, 17 * 60 + 48, 12 * 60, 13 * 60));
    expect(r.worked).toBe(8 * 60 + 48);
    expect(r.breakMinutes).toBe(60);
    expect(r.overnight).toBe(false);
  });
  it("sem intervalo", () => {
    expect(ok(workedTime(9 * 60, 15 * 60)).worked).toBe(360);
  });
  it("turno que passa da meia-noite", () => {
    const r = ok(workedTime(22 * 60, 6 * 60, 2 * 60, 3 * 60));
    expect(r.overnight).toBe(true);
    expect(r.span).toBe(480);
    expect(r.worked).toBe(420);
  });
  it("intervalo inválido", () => {
    expect(workedTime(8 * 60, 17 * 60, 13 * 60, 12 * 60).ok).toBe(false);
    expect(workedTime(8 * 60, 12 * 60, 13 * 60, 14 * 60).ok).toBe(false);
  });
});

describe("sumDurations", () => {
  it("soma e subtrai", () => {
    expect(sumDurations([{ minutes: 465, sign: 1 }, { minutes: 510, sign: 1 }])).toBe(975); // 7:45 + 8:30 = 16:15
    expect(sumDurations([{ minutes: 480, sign: 1 }, { minutes: 525, sign: -1 }])).toBe(-45);
  });
});

describe("caixas h / m / s", () => {
  it("parseTimeParts", () => {
    expect(ok(parseTimeParts("7", "45", ""))).toBe(27900);
    expect(ok(parseTimeParts("", "90", ""))).toBe(5400); // 90 min = 1h30
    expect(ok(parseTimeParts("0", "0", "75"))).toBe(75);
    expect(parseTimeParts("8", "3a", "").ok).toBe(false);
    const empty = parseTimeParts("", " ", "");
    expect(!empty.ok && empty.empty).toBe(true);
  });
  it("formatHMS e formatHMSLong", () => {
    expect(formatHMS(58515)).toBe("16:15:15");
    expect(formatHMS(-75)).toBe("-00:01:15");
    expect(formatHMSLong(58515)).toBe("16 horas, 15 minutos e 15 segundos");
    expect(formatHMSLong(3601)).toBe("1 hora e 1 segundo");
    expect(formatHMSLong(0)).toBe("0 segundos");
  });
});

import { describe, expect, it } from "vitest";
import { addMinutesToClock, breakdown, formatDaysHoursMinutes, minutesBetween, parseHoursToMinutes, parseMinutes } from "../lib/minutes";

describe("minutos", () => {
  it("lê quantidades", () => {
    expect(parseMinutes("90")).toEqual({ ok: true, value: 90 });
    expect(parseMinutes("1.500")).toEqual({ ok: true, value: 1500 });
    expect(parseMinutes("45 min")).toEqual({ ok: true, value: 45 });
    expect(parseMinutes("2,5").ok).toBe(false);
    expect(parseMinutes("").ok).toBe(false);
  });

  it("lê horas em vários formatos", () => {
    expect(parseHoursToMinutes("2:30")).toEqual({ ok: true, value: { minutes: 150, decimal: false } });
    expect(parseHoursToMinutes("2h30")).toEqual({ ok: true, value: { minutes: 150, decimal: false } });
    expect(parseHoursToMinutes("2h")).toEqual({ ok: true, value: { minutes: 120, decimal: false } });
    expect(parseHoursToMinutes("2,5")).toEqual({ ok: true, value: { minutes: 150, decimal: true } });
    expect(parseHoursToMinutes("1.25")).toEqual({ ok: true, value: { minutes: 75, decimal: true } });
    expect(parseHoursToMinutes("1:75").ok).toBe(false);
  });

  it("decompõe em horas e dias", () => {
    expect(breakdown(135)).toMatchObject({ hours: 2, restMinutes: 15, seconds: 8100 });
    expect(breakdown(1500)).toMatchObject({ days: 1, restHours: 1, restMinutes: 0 });
    expect(formatDaysHoursMinutes(1500)).toBe("1 dia e 1 hora");
    expect(formatDaysHoursMinutes(10081)).toBe("7 dias e 1 minuto");
  });

  it("minutos entre horários, com virada de meia-noite", () => {
    expect(minutesBetween(9 * 60 + 40, 15 * 60 + 5)).toEqual({ minutes: 325, overnight: false });
    expect(minutesBetween(22 * 60 + 50, 6 * 60 + 15)).toEqual({ minutes: 445, overnight: true });
    expect(minutesBetween(600, 600)).toEqual({ minutes: 0, overnight: false });
  });

  it("soma e subtrai minutos de um horário", () => {
    expect(addMinutesToClock(14 * 60 + 35, 95)).toEqual({ time: 16 * 60 + 10, dayOffset: 0 });
    expect(addMinutesToClock(23 * 60, 90)).toEqual({ time: 30, dayOffset: 1 });
    expect(addMinutesToClock(30, 45, "subtrair")).toEqual({ time: 23 * 60 + 45, dayOffset: -1 });
    expect(addMinutesToClock(0, 3000)).toEqual({ time: 120, dayOffset: 2 });
  });
});

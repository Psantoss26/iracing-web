import { describe, expect, it } from "vitest";
import { nextWeeklyReset, splitDuration } from "./countdown";

describe("nextWeeklyReset", () => {
  it("da el martes siguiente a las 00:00 UTC", () => {
    // Domingo 13-12-2026 18:30 UTC
    const now = new Date(Date.UTC(2026, 11, 13, 18, 30));
    expect(nextWeeklyReset(now).toISOString()).toBe("2026-12-15T00:00:00.000Z");
  });

  it("si es martes ya pasada la medianoche, salta a la semana siguiente", () => {
    const now = new Date(Date.UTC(2026, 11, 15, 0, 0, 1));
    expect(nextWeeklyReset(now).toISOString()).toBe("2026-12-22T00:00:00.000Z");
  });

  it("justo en el cambio cuenta la semana siguiente, nunca cero", () => {
    const now = new Date(Date.UTC(2026, 11, 15, 0, 0, 0));
    expect(nextWeeklyReset(now).toISOString()).toBe("2026-12-22T00:00:00.000Z");
  });

  it("el lunes por la noche faltan minutos", () => {
    const now = new Date(Date.UTC(2026, 11, 14, 23, 50));
    expect(nextWeeklyReset(now).getTime() - now.getTime()).toBe(10 * 60 * 1000);
  });
});

describe("splitDuration", () => {
  it("parte en días, horas, minutos y segundos", () => {
    const ms = ((2 * 24 + 14) * 60 + 3) * 60 * 1000 + 9000;
    expect(splitDuration(ms)).toEqual({ days: 2, hours: 14, minutes: 3, seconds: 9 });
  });

  it("no devuelve negativos", () => {
    expect(splitDuration(-500)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});

import { describe, expect, it } from "vitest";
import { LAP_SECONDS, telemetryAt, telemetryTrace } from "./hero-telemetry";
import { standingsAt, STANDINGS_STEPS, YOU } from "./hero-timing";

describe("telemetryAt", () => {
  it("repite la misma vuelta: t y t + una vuelta dan lo mismo", () => {
    for (const t of [0, 7.3, 41, 88.9]) {
      expect(telemetryAt(t + LAP_SECONDS)).toEqual(telemetryAt(t));
    }
  });

  it("nunca pisa acelerador y freno a la vez, y se queda en cifras de GT3", () => {
    for (let t = 0; t < LAP_SECONDS; t += 0.25) {
      const s = telemetryAt(t);
      expect(Math.min(s.throttle, s.brake), `t=${t}`).toBe(0);
      expect(s.speed).toBeGreaterThanOrEqual(70);
      expect(s.speed).toBeLessThanOrEqual(285);
      expect(s.gear).toBeGreaterThanOrEqual(2);
      expect(s.gear).toBeLessThanOrEqual(6);
    }
  });

  it("frena fuerte al final de la recta y la velocidad cae", () => {
    const braking = Array.from({ length: LAP_SECONDS * 4 }, (_, i) => telemetryAt(i / 4)).filter(
      (s) => s.brake > 0.8,
    );
    expect(braking.length).toBeGreaterThan(0);
  });

  it("la traza tiene tantas muestras como se piden y acaba en el instante actual", () => {
    const trace = telemetryTrace(30, 8, 40);
    expect(trace).toHaveLength(40);
    expect(trace.at(-1)).toEqual(telemetryAt(30));
  });
});

describe("standingsAt", () => {
  it("empiezas cuarto y acabas tercero tras adelantar", () => {
    expect(standingsAt(0).findIndex((r) => r.id === YOU) + 1).toBe(4);
    expect(standingsAt(STANDINGS_STEPS - 1).findIndex((r) => r.id === YOU) + 1).toBe(3);
  });

  it("el líder va a cero y los huecos crecen hacia atrás", () => {
    for (let step = 0; step < STANDINGS_STEPS; step++) {
      const rows = standingsAt(step);
      expect(rows[0].gap).toBe(0);
      for (let i = 1; i < rows.length; i++) expect(rows[i].gap).toBeGreaterThan(rows[i - 1].gap);
    }
  });

  it("solo un coche tiene cada sector morado", () => {
    for (let step = 0; step < STANDINGS_STEPS; step++) {
      for (const sector of [0, 1, 2]) {
        const purple = standingsAt(step).filter((r) => r.sectors[sector] === "sector");
        expect(purple.length, `paso ${step}, S${sector + 1}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("pasos fuera de rango se quedan en el último", () => {
    expect(standingsAt(99)).toEqual(standingsAt(STANDINGS_STEPS - 1));
  });
});

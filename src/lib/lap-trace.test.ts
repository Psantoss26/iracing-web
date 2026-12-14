import { describe, expect, it } from "vitest";
import { compareLaps, type LapProfile, speedAt } from "./lap-trace";

const reference: LapProfile = {
  length: 4000,
  vmax: 70,
  corners: [
    { at: 1000, vmin: 25, brake: 14, accel: 5 },
    { at: 3000, vmin: 35, brake: 14, accel: 5 },
  ],
};

describe("speedAt", () => {
  it("va a la velocidad mínima en el vértice y a la máxima lejos de las curvas", () => {
    expect(speedAt(reference, 1000)).toBeCloseTo(25);
    expect(speedAt(reference, 2000)).toBeCloseTo(70);
  });

  it("frena antes de la curva con la deceleración del perfil", () => {
    // v² = vmin² + 2·a·d → a 100 m de la curva: √(625 + 2800)
    expect(speedAt(reference, 900)).toBeCloseTo(Math.sqrt(625 + 2 * 14 * 100));
  });

  it("tiene en cuenta las curvas de la vuelta anterior y la siguiente", () => {
    // A 50 m del final la curva más cercana es la primera de la vuelta siguiente (a 1050 m): a fondo.
    expect(speedAt(reference, 3950)).toBeCloseTo(Math.min(70, Math.sqrt(35 ** 2 + 2 * 5 * 950)));
  });
});

describe("compareLaps", () => {
  it("no hay diferencia si las dos vueltas son iguales", () => {
    const result = compareLaps(reference, reference, 200);
    expect(result.total).toBeCloseTo(0);
    expect(result.losses.every((l) => Math.abs(l) < 1e-9)).toBe(true);
  });

  it("atribuye a cada curva el tiempo que se pierde en ella y suman el total", () => {
    const you: LapProfile = {
      ...reference,
      corners: [reference.corners[0], { ...reference.corners[1], vmin: 32 }],
    };
    const { total, losses, delta } = compareLaps(reference, you, 800);
    expect(total).toBeGreaterThan(0);
    expect(losses[0]).toBeCloseTo(0, 6);
    expect(losses[1]).toBeCloseTo(total, 6);
    expect(delta.at(-1)).toBeCloseTo(total, 6);
  });
});

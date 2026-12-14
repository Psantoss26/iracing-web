import { describe, expect, it } from "vitest";
import { compareLaps, type LapProfile, lapChannels, speedAt } from "./lap-trace";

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

describe("compareLaps: tiempos de vuelta", () => {
  it("da el tiempo de cada vuelta y su diferencia es el total del delta", () => {
    const you: LapProfile = { ...reference, corners: [{ ...reference.corners[0], vmin: 22 }, reference.corners[1]] };
    const { lapTime, total } = compareLaps(reference, you, 800);
    expect(lapTime.reference).toBeGreaterThan(reference.length / reference.vmax);
    expect(lapTime.you - lapTime.reference).toBeCloseTo(total, 9);
  });
});

describe("lapChannels", () => {
  const at = (ch: ReturnType<typeof lapChannels>, d: number) => ch.distance.indexOf(d);

  it("da un valor de cada canal en cada punto de distancia de la comparación", () => {
    const ch = lapChannels(reference, 200);
    const { distance } = compareLaps(reference, reference, 200);
    expect(ch.distance).toEqual(distance);
    expect(ch.throttle).toHaveLength(distance.length);
    expect(ch.brake).toHaveLength(distance.length);
    expect(ch.steering).toHaveLength(distance.length);
  });

  it("en recta va a fondo, sin freno y con el volante recto", () => {
    const ch = lapChannels(reference, 200);
    const i = at(ch, 2000);
    expect(ch.throttle[i]).toBe(100);
    expect(ch.brake[i]).toBe(0);
    expect(Math.abs(ch.steering[i])).toBeLessThan(1);
  });

  it("en la frenada suelta el gas y pisa más fuerte cuanto más decelera", () => {
    const soft: LapProfile = { ...reference, corners: [{ ...reference.corners[0], brake: 7 }, reference.corners[1]] };
    const hard = lapChannels(reference, 200);
    const gentle = lapChannels(soft, 200);
    const i = at(hard, 980);
    expect(hard.throttle[i]).toBe(0);
    expect(hard.brake[i]).toBeGreaterThan(0);
    expect(gentle.brake[i]).toBeCloseTo(hard.brake[i] / 2);
  });

  it("a la salida acelera con el gas que marca la curva", () => {
    const partial: LapProfile = { ...reference, corners: [{ ...reference.corners[0], throttle: 60 }, reference.corners[1]] };
    expect(lapChannels(reference, 200).throttle[at(lapChannels(reference, 200), 1100)]).toBe(100);
    const ch = lapChannels(partial, 200);
    expect(ch.throttle[at(ch, 1100)]).toBe(60);
    expect(ch.brake[at(ch, 1100)]).toBe(0);
  });

  it("gira hacia el lado de la curva, más en la lenta, y al máximo en el vértice", () => {
    const left: LapProfile = { ...reference, corners: [reference.corners[0], { ...reference.corners[1], turn: -1 }] };
    const ch = lapChannels(left, 200);
    expect(ch.steering[at(ch, 1000)]).toBeGreaterThan(0);
    expect(ch.steering[at(ch, 3000)]).toBeLessThan(0);
    expect(ch.steering[at(ch, 1000)]).toBeGreaterThan(Math.abs(ch.steering[at(ch, 3000)]));
    expect(ch.steering[at(ch, 1000)]).toBeGreaterThan(ch.steering[at(ch, 1100)]);
  });
});

import { describe, expect, it } from "vitest";
import { referenceLap } from "@/data/coaching-lap";
import { buildInputLap, inputsAt } from "./input-lap";

const lap = buildInputLap(referenceLap, 600);

describe("buildInputLap", () => {
  it("dura lo que tarda la vuelta y empieza en la meta", () => {
    expect(lap.duration).toBeGreaterThan(80);
    expect(lap.duration).toBeLessThan(120);
    expect(inputsAt(lap, 0).distance).toBe(0);
  });

  it("nunca pisa el freno y el gas a la vez y todo queda en su rango", () => {
    for (let t = 0; t < lap.duration; t += 0.25) {
      const s = inputsAt(lap, t);
      expect(Math.min(s.throttle, s.brake)).toBe(0);
      for (const v of [s.throttle, s.brake]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
      expect(Math.abs(s.steer)).toBeLessThanOrEqual(1);
      expect(s.gear).toBeGreaterThanOrEqual(2);
      expect(s.gear).toBeLessThanOrEqual(6);
    }
  });

  it("frena antes del vértice de una curva lenta y acelera después", () => {
    const apex = referenceLap.corners[4].at;
    const before = lap.samples.find((s) => s.distance >= apex - 60)!;
    const after = lap.samples.find((s) => s.distance >= apex + 60)!;
    expect(before.brake).toBeGreaterThan(0.5);
    expect(after.throttle).toBeGreaterThan(0.5);
  });

  it("vuelve a empezar al acabar la vuelta", () => {
    expect(inputsAt(lap, lap.duration + 1)).toEqual(inputsAt(lap, 1));
  });
});

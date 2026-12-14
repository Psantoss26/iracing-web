import { describe, expect, it } from "vitest";
import { applyRule, GT3_BASELINE, GT3_RANGE, settingFor } from "./gt3-setup";
import { rules } from "./setup-advisor";

describe("Setup del GT3", () => {
  it("cada regla del configurador mueve un ajuste del coche", () => {
    for (const { id } of rules) {
      const setting = settingFor(id);
      expect(applyRule(id)[setting], id).not.toBe(GT3_BASELINE[setting]);
    }
  });

  it("solo cambia el ajuste de la regla", () => {
    const after = applyRule("brake-bias-rear");
    expect(after.brakeBias).toBe(53.2);
    expect({ ...after, brakeBias: GT3_BASELINE.brakeBias }).toEqual(GT3_BASELINE);
  });

  it("no se sale del rango del ajuste", () => {
    const atMax = { ...GT3_BASELINE, wing: GT3_RANGE.wing[1] };
    expect(applyRule("rear-wing-more", atMax).wing).toBe(GT3_RANGE.wing[1]);
  });
});

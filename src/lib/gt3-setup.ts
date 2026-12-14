/**
 * Setup base orientativo de un GT3 y cómo lo mueve cada regla del configurador.
 * Sirve para dibujar el cambio sobre el coche, no para copiarlo a iRacing.
 */

import type { RuleId } from "./setup-advisor";

export const GT3_SETTINGS = ["wing", "frontRide", "rearRide", "frontArb", "rearArb", "brakeBias", "diff", "tc"] as const;
export type Gt3Setting = (typeof GT3_SETTINGS)[number];
export type Gt3Setup = Record<Gt3Setting, number>;

export const GT3_BASELINE: Gt3Setup = {
  wing: 7,
  frontRide: 54,
  rearRide: 76,
  frontArb: 4,
  rearArb: 3,
  brakeBias: 54,
  diff: 6,
  tc: 4,
};

/** Rango de cada ajuste, para dibujar barras y escalar el dibujo. */
export const GT3_RANGE: Record<Gt3Setting, [min: number, max: number]> = {
  wing: [1, 12],
  frontRide: [48, 62],
  rearRide: [68, 86],
  frontArb: [1, 7],
  rearArb: [1, 7],
  brakeBias: [50, 58],
  diff: [1, 12],
  tc: [1, 11],
};

const EFFECTS: Record<string, { setting: Gt3Setting; delta: number }> = {
  "brake-bias-rear": { setting: "brakeBias", delta: -0.8 },
  "brake-bias-forward": { setting: "brakeBias", delta: 0.8 },
  "front-arb-soft": { setting: "frontArb", delta: -1 },
  "front-arb-stiff": { setting: "frontArb", delta: 1 },
  "rear-arb-stiff": { setting: "rearArb", delta: 1 },
  "rear-arb-soft": { setting: "rearArb", delta: -1 },
  "diff-coast-less": { setting: "diff", delta: -1 },
  "diff-coast-more": { setting: "diff", delta: 1 },
  "diff-power-less": { setting: "diff", delta: -1 },
  "diff-preload-less": { setting: "diff", delta: -1 },
  "front-ride-lower": { setting: "frontRide", delta: -2 },
  "rear-wing-less": { setting: "wing", delta: -1 },
  "rear-wing-more": { setting: "wing", delta: 1 },
  "tc-more": { setting: "tc", delta: 1 },
};

/** Qué ajuste del coche toca una regla. */
export function settingFor(id: RuleId): Gt3Setting {
  const effect = EFFECTS[id];
  if (!effect) throw new Error(`Regla sin efecto sobre el coche: ${id}`);
  return effect.setting;
}

/** El setup base con el cambio de una regla aplicado. */
export function applyRule(id: RuleId, base: Gt3Setup = GT3_BASELINE): Gt3Setup {
  const { setting, delta } = EFFECTS[id] ?? { setting: settingFor(id), delta: 0 };
  const [min, max] = GT3_RANGE[setting];
  const value = Math.round((base[setting] + delta) * 10) / 10;
  return { ...base, [setting]: Math.min(max, Math.max(min, value)) };
}

/** 0 en el mínimo del rango y 1 en el máximo. */
export function normalized(setting: Gt3Setting, value: number): number {
  const [min, max] = GT3_RANGE[setting];
  return (value - min) / (max - min);
}

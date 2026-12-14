/**
 * Reglas orientativas para corregir el balance de un coche de circuito según dónde y cómo
 * se queja. Son puntos de partida generales, no valores de un coche concreto.
 */

export const PHASES = ["entry", "mid", "exit"] as const;
export const SYMPTOMS = ["understeer", "oversteer"] as const;
export const SPEEDS = ["slow", "fast"] as const;

export type Phase = (typeof PHASES)[number];
export type Symptom = (typeof SYMPTOMS)[number];
export type Speed = (typeof SPEEDS)[number];
export type Axle = "front" | "rear";

export type Query = {
  phase: Phase;
  symptom: Symptom;
  speed: Speed;
  /** 0 = el piloto quiere un coche estable; 1 = quiere un coche ágil que gire. */
  style: number;
};

type Rule = {
  id: string;
  phases: Phase[];
  symptoms: Symptom[];
  speeds: Speed[];
  axle: Axle;
  /** Lo eficaz que suele ser el cambio para este síntoma. */
  priority: number;
  /**
   * Cuánto hace girar el coche a costa de la estabilidad de la trasera (−1 a 1).
   * Un perfil ágil adelanta los cambios con rotación positiva; uno estable, los de negativa.
   */
  rotation: number;
};

const ALL_SPEEDS: Speed[] = ["slow", "fast"];

export const rules: Rule[] = [
  // Subviraje
  { id: "brake-bias-rear", phases: ["entry"], symptoms: ["understeer"], speeds: ALL_SPEEDS, axle: "front", priority: 3, rotation: 0.5 },
  { id: "front-arb-soft", phases: ["entry", "mid", "exit"], symptoms: ["understeer"], speeds: ALL_SPEEDS, axle: "front", priority: 2, rotation: 0 },
  { id: "rear-arb-stiff", phases: ["mid", "exit"], symptoms: ["understeer"], speeds: ALL_SPEEDS, axle: "rear", priority: 2, rotation: 1 },
  { id: "diff-coast-less", phases: ["entry"], symptoms: ["understeer"], speeds: ["slow"], axle: "rear", priority: 1.5, rotation: 1 },
  { id: "diff-power-less", phases: ["exit"], symptoms: ["understeer"], speeds: ["slow"], axle: "rear", priority: 2.5, rotation: 0.5 },
  { id: "front-ride-lower", phases: ["mid"], symptoms: ["understeer"], speeds: ["fast"], axle: "front", priority: 2.5, rotation: 0 },
  { id: "rear-wing-less", phases: ["mid", "exit"], symptoms: ["understeer"], speeds: ["fast"], axle: "rear", priority: 1.5, rotation: 1 },
  // Sobreviraje
  { id: "brake-bias-forward", phases: ["entry"], symptoms: ["oversteer"], speeds: ALL_SPEEDS, axle: "front", priority: 3, rotation: -0.5 },
  { id: "diff-coast-more", phases: ["entry"], symptoms: ["oversteer"], speeds: ALL_SPEEDS, axle: "rear", priority: 2.5, rotation: -0.5 },
  { id: "front-arb-stiff", phases: ["entry", "mid"], symptoms: ["oversteer"], speeds: ALL_SPEEDS, axle: "front", priority: 2, rotation: -1 },
  { id: "rear-arb-soft", phases: ["mid", "exit"], symptoms: ["oversteer"], speeds: ALL_SPEEDS, axle: "rear", priority: 2.5, rotation: 0 },
  { id: "rear-wing-more", phases: ["mid", "exit"], symptoms: ["oversteer"], speeds: ["fast"], axle: "rear", priority: 2.5, rotation: 0 },
  { id: "tc-more", phases: ["exit"], symptoms: ["oversteer"], speeds: ["slow"], axle: "rear", priority: 2, rotation: -0.5 },
  { id: "diff-preload-less", phases: ["exit"], symptoms: ["oversteer"], speeds: ["slow"], axle: "rear", priority: 1.5, rotation: 0 },
];

export type RuleId = (typeof rules)[number]["id"];
export type Advice = { id: RuleId; axle: Axle };

/** Los cambios que conviene probar, de uno en uno y en este orden. */
export function advise({ phase, symptom, speed, style }: Query, limit = 3): Advice[] {
  const lean = (Math.min(1, Math.max(0, style)) - 0.5) * 2; // −1 estable … 1 ágil
  return rules
    .filter((r) => r.phases.includes(phase) && r.symptoms.includes(symptom) && r.speeds.includes(speed))
    .map((r, order) => ({ r, order, score: r.priority + lean * r.rotation }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map(({ r }) => ({ id: r.id, axle: r.axle }));
}

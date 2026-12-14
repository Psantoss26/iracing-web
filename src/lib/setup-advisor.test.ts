import { describe, expect, it } from "vitest";
import { advise, PHASES, rules, SPEEDS, SYMPTOMS, type Query } from "./setup-advisor";

const base: Query = { phase: "mid", symptom: "understeer", speed: "slow", style: 0.5 };

describe("advise", () => {
  it("da como mucho tres cambios y todos sirven para el caso pedido", () => {
    for (const phase of PHASES)
      for (const symptom of SYMPTOMS)
        for (const speed of SPEEDS) {
          const advice = advise({ phase, symptom, speed, style: 0.5 });
          expect(advice.length, `${phase}/${symptom}/${speed}`).toBeGreaterThan(0);
          expect(advice.length).toBeLessThanOrEqual(3);
          for (const a of advice) {
            const rule = rules.find((r) => r.id === a.id)!;
            expect(rule.phases).toContain(phase);
            expect(rule.symptoms).toContain(symptom);
            expect(rule.speeds).toContain(speed);
          }
        }
  });

  it("no propone cambios de aerodinámica en curvas lentas", () => {
    for (const phase of PHASES)
      for (const symptom of SYMPTOMS) {
        const ids = advise({ phase, symptom, speed: "slow", style: 0.5 }).map((a) => a.id);
        expect(ids.some((id) => id.includes("wing") || id.includes("ride"))).toBe(false);
      }
  });

  it("empieza por el reparto de frenada cuando el coche se va de atrás al frenar", () => {
    const [first] = advise({ ...base, phase: "entry", symptom: "oversteer" });
    expect(first.id).toBe("brake-bias-forward");
    expect(first.axle).toBe("front");
  });

  it("con perfil estable prefiere dar agarre delante; con perfil ágil, soltar la trasera", () => {
    expect(advise({ ...base, style: 0 })[0].id).toBe("front-arb-soft");
    expect(advise({ ...base, style: 1 })[0].id).toBe("rear-arb-stiff");
  });

  it("acota el estilo fuera de rango en vez de inventar un orden", () => {
    expect(advise({ ...base, style: -3 })).toEqual(advise({ ...base, style: 0 }));
    expect(advise({ ...base, style: 9 })).toEqual(advise({ ...base, style: 1 }));
  });
});

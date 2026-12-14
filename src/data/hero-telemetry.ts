/**
 * Vuelta de muestra para la tira de telemetría del hero: una recta larga, dos frenadas fuertes
 * y una curva rápida, comprimidas en 24 s para que el bucle se vea entero.
 * Son datos inventados pero con cifras de GT3: nunca acelerador y freno a la vez.
 */

export type TelemetrySample = {
  /** km/h */
  speed: number;
  /** 0 a 1 */
  throttle: number;
  /** 0 a 1 */
  brake: number;
  gear: number;
};

type Phase = {
  until: number;
  from: number;
  to: number;
  /** Pedal pisado al empezar y al acabar la fase (frenada en degradado = trail braking). */
  throttle?: [number, number];
  brake?: [number, number];
};

const PHASES: Phase[] = [
  { until: 6, from: 95, to: 268, throttle: [1, 1] },
  { until: 8, from: 268, to: 88, brake: [1, 0.35] },
  { until: 10, from: 88, to: 96, throttle: [0.3, 0.55] },
  { until: 14, from: 96, to: 210, throttle: [1, 1] },
  { until: 15.2, from: 210, to: 135, brake: [0.9, 0.3] },
  { until: 17, from: 135, to: 142, throttle: [0.45, 0.6] },
  { until: 21, from: 142, to: 232, throttle: [1, 1] },
  { until: 22.4, from: 232, to: 112, brake: [1, 0.35] },
  { until: 24, from: 112, to: 95, throttle: [0.2, 0.35] },
];

export const LAP_SECONDS = PHASES.at(-1)!.until;

const GEAR_TOPS = [115, 150, 185, 225];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function telemetryAt(t: number): TelemetrySample {
  // Redondeo a milésimas antes del módulo: t y t + vuelta caen en el mismo instante.
  const at = ((Math.round(t * 1000) / 1000) % LAP_SECONDS + LAP_SECONDS) % LAP_SECONDS;
  let start = 0;
  const phase = PHASES.find((p) => at < p.until) ?? PHASES.at(-1)!;
  for (const p of PHASES) {
    if (p === phase) break;
    start = p.until;
  }
  const k = (at - start) / (phase.until - start);
  // Acelerando la velocidad sube cada vez más despacio; frenando cae deprisa al principio.
  const eased = phase.throttle?.[0] === 1 ? 1 - (1 - k) ** 2 : phase.brake ? 1 - (1 - k) ** 1.6 : k;
  const speed = Math.round(lerp(phase.from, phase.to, eased));
  return {
    speed,
    throttle: phase.throttle ? round2(lerp(phase.throttle[0], phase.throttle[1], k)) : 0,
    brake: phase.brake ? round2(lerp(phase.brake[0], phase.brake[1], k)) : 0,
    gear: 2 + GEAR_TOPS.filter((top) => speed >= top).length,
  };
}

/** `samples` muestras repartidas en los últimos `windowSeconds`; la última es el instante `t`. */
export function telemetryTrace(t: number, windowSeconds: number, samples: number): TelemetrySample[] {
  return Array.from({ length: samples }, (_, i) => telemetryAt(t - windowSeconds * (1 - i / (samples - 1))));
}

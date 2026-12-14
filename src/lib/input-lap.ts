import { type LapProfile, speedAt } from "./lap-trace";

/** Entradas del piloto en un instante de la vuelta: lo que pinta el overlay de entradas. */
export type InputSample = {
  time: number;
  distance: number;
  /** km/h */
  speed: number;
  throttle: number;
  brake: number;
  /** −1 izquierda … 1 derecha */
  steer: number;
  gear: number;
};

export type InputLap = { duration: number; samples: InputSample[] };

const MAX_DECEL = 15;
const GEARS = [90, 125, 165, 210];

/** Convierte un perfil de vuelta en una vuelta de entradas muestreada en el tiempo. */
export function buildInputLap(profile: LapProfile, count: number): InputLap {
  const step = profile.length / count;
  const samples: InputSample[] = [];
  let time = 0;

  for (let i = 0; i <= count; i++) {
    const d = i * step;
    const v = speedAt(profile, d);
    const vNext = speedAt(profile, d + step);
    if (i > 0) time += step / ((v + speedAt(profile, d - step)) / 2);

    const decel = (v ** 2 - vNext ** 2) / (2 * step);
    const braking = decel > 0.5;
    const atApex = !braking && vNext - v < 0.05 && v < profile.vmax - 0.5;

    let steer = 0;
    profile.corners.forEach((c, k) => {
      const width = 40 + c.vmin * 2.2;
      for (const at of [c.at - profile.length, c.at, c.at + profile.length]) {
        const lock = Math.min(1, 26 / c.vmin);
        steer += (k % 2 ? -1 : 1) * lock * Math.exp(-(((d - at) / width) ** 2));
      }
    });

    const kmh = v * 3.6;
    samples.push({
      time,
      distance: d,
      speed: kmh,
      throttle: braking ? 0 : atApex ? 0.35 : 1,
      brake: braking ? Math.min(1, decel / MAX_DECEL) : 0,
      steer: Math.max(-1, Math.min(1, steer)),
      gear: 2 + GEARS.filter((limit) => kmh >= limit).length,
    });
  }

  return { duration: time, samples };
}

export function inputsAt({ duration, samples }: InputLap, t: number): InputSample {
  const time = ((t % duration) + duration) % duration;
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (samples[mid].time <= time) lo = mid;
    else hi = mid - 1;
  }
  return samples[lo];
}

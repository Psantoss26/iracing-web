import type { LapProfile } from "@/lib/lap-trace";
import { compareLaps, lapChannels } from "@/lib/lap-trace";

const kmh = (v: number) => v / 3.6;

/** Vuelta de referencia en un circuito ficticio de 4,2 km con nueve curvas. */
export const referenceLap: LapProfile = {
  length: 4200,
  vmax: kmh(262),
  corners: [
    { at: 420, vmin: kmh(92), brake: 15, accel: 6 },
    { at: 760, vmin: kmh(148), brake: 14, accel: 5.5, turn: -1 },
    { at: 1180, vmin: kmh(186), brake: 13, accel: 4.5 },
    { at: 1620, vmin: kmh(118), brake: 15, accel: 5.5, turn: -1 },
    { at: 2050, vmin: kmh(74), brake: 15, accel: 6.5 },
    { at: 2480, vmin: kmh(165), brake: 13, accel: 5, turn: -1 },
    { at: 2980, vmin: kmh(104), brake: 15, accel: 6 },
    { at: 3330, vmin: kmh(138), brake: 14, accel: 5.5, turn: -1 },
    { at: 3760, vmin: kmh(84), brake: 15, accel: 6 },
  ],
};

/** Las tres curvas donde la vuelta de ejemplo pierde tiempo y qué hace distinto. */
export const findingCorners = [0, 4, 8] as const;

export const yourLap: LapProfile = {
  ...referenceLap,
  corners: referenceLap.corners.map((c, i) => {
    if (i === 0) return { ...c, brake: 10.5 }; // frena antes y más suave
    if (i === 4) return { ...c, vmin: kmh(68) }; // pasa más lento por el vértice
    if (i === 8) return { ...c, accel: 4.2, throttle: 70 }; // vuelve tarde y a medias al gas
    return c;
  }),
};

/** Comparación muestreada cada 10 m: la usan las trazas y los hallazgos. */
export const coachingComparison = compareLaps(referenceLap, yourLap, 420);

/** Pedales y volante de las dos vueltas, en la misma malla que la comparación. */
export const coachingChannels = {
  reference: lapChannels(referenceLap, 420),
  you: lapChannels(yourLap, 420),
};

export const coachingLosses = findingCorners.map((corner) => ({
  corner,
  at: referenceLap.corners[corner].at,
  loss: coachingComparison.losses[corner],
}));

export type Tone = "sector" | "pb" | "slow";

export type SampleLap = {
  lap: number;
  sectors: [Sector, Sector, Sector];
  /** Diferencia con tu mejor vuelta, en segundos. */
  delta: number;
};

type Sector = { time: number; tone: Tone };

/** Vueltas de ejemplo que da el coche del hero, en bucle. */
export const sampleLaps: SampleLap[] = [
  {
    lap: 6,
    sectors: [
      { time: 28.914, tone: "slow" },
      { time: 34.207, tone: "pb" },
      { time: 25.611, tone: "pb" },
    ],
    delta: 0.214,
  },
  {
    lap: 7,
    sectors: [
      { time: 28.502, tone: "pb" },
      { time: 34.019, tone: "sector" },
      { time: 25.633, tone: "slow" },
    ],
    delta: -0.087,
  },
  {
    lap: 8,
    sectors: [
      { time: 28.377, tone: "sector" },
      { time: 33.988, tone: "sector" },
      { time: 25.54, tone: "sector" },
    ],
    delta: -0.311,
  },
];

/** Circuito ficticio (viewBox 640 × 420). Empieza en la línea de meta y va en sentido horario. */
export const trackPath =
  "M 120 340 L 430 340 C 505 340 548 312 552 258 L 560 172 C 565 118 528 86 478 92 L 402 102 C 364 108 348 134 324 156 C 298 180 262 186 236 166 L 172 114 C 140 88 94 94 80 128 C 68 158 84 184 112 198 L 152 220 C 180 236 180 266 152 282 L 104 304 C 76 318 82 340 120 340 Z";

/** Dónde acaba cada sector, como fracción de la vuelta. */
export const sectorBounds = [0, 0.36, 0.7, 1] as const;

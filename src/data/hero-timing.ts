/**
 * Clasificación de muestra para la torre del hero: tú sales cuarto, marcas el sector 2 y el 3
 * más rápidos de la sesión y acabas tercero. Pilotos y tiempos inventados.
 */

export type Tone = "sector" | "pb" | "slow";
export type SectorMark = Tone | null;

export type StandingRow = {
  id: string;
  /** Nombre del piloto; el tuyo se toma del diccionario con `YOU_NAME_KEY`. */
  name: string | null;
  number: string;
  /** Segundos de hueco con el líder. */
  gap: number;
  sectors: [SectorMark, SectorMark, SectorMark];
};

export const YOU = "you";
export const YOU_NAME_KEY = "you" as const;

type Frame = { order: string[]; gaps: Record<string, number>; sectors: Record<string, StandingRow["sectors"]> };

const DRIVERS: Record<string, { name: string | null; number: string }> = {
  kel: { name: "M. Keller", number: "7" },
  ros: { name: "D. Rossetti", number: "22" },
  ver: { name: "L. Verhoef", number: "91" },
  [YOU]: { name: null, number: "57" },
  oka: { name: "H. Okada", number: "18" },
  bra: { name: "T. Brandt", number: "3" },
};

const FRAMES: Frame[] = [
  {
    order: ["kel", "ros", "ver", YOU, "oka", "bra"],
    gaps: { kel: 0, ros: 0.143, ver: 0.204, [YOU]: 0.612, oka: 0.877, bra: 1.305 },
    sectors: {
      kel: ["sector", "pb", "pb"],
      ros: ["pb", "sector", "slow"],
      ver: ["slow", "pb", "sector"],
      [YOU]: [null, null, null],
      oka: ["pb", "slow", "pb"],
      bra: ["slow", "slow", "pb"],
    },
  },
  {
    order: ["kel", "ros", "ver", YOU, "oka", "bra"],
    gaps: { kel: 0, ros: 0.143, ver: 0.204, [YOU]: 0.458, oka: 0.877, bra: 1.305 },
    sectors: {
      kel: ["sector", "pb", "pb"],
      ros: ["pb", "sector", "slow"],
      ver: ["slow", "pb", "sector"],
      [YOU]: ["pb", null, null],
      oka: ["pb", "slow", "pb"],
      bra: ["slow", "slow", "pb"],
    },
  },
  {
    order: ["kel", "ros", "ver", YOU, "oka", "bra"],
    gaps: { kel: 0, ros: 0.143, ver: 0.204, [YOU]: 0.297, oka: 0.877, bra: 1.305 },
    sectors: {
      kel: ["sector", "pb", "pb"],
      ros: ["pb", "pb", "slow"],
      ver: ["slow", "pb", "sector"],
      [YOU]: ["pb", "sector", null],
      oka: ["pb", "slow", "pb"],
      bra: ["slow", "slow", "pb"],
    },
  },
  {
    order: ["kel", "ros", YOU, "ver", "oka", "bra"],
    gaps: { kel: 0, ros: 0.143, [YOU]: 0.181, ver: 0.204, oka: 0.877, bra: 1.305 },
    sectors: {
      kel: ["sector", "pb", "pb"],
      ros: ["pb", "pb", "slow"],
      ver: ["slow", "pb", "pb"],
      [YOU]: ["pb", "sector", "sector"],
      oka: ["pb", "slow", "pb"],
      bra: ["slow", "slow", "pb"],
    },
  },
];

export const STANDINGS_STEPS = FRAMES.length;

export function standingsAt(step: number): StandingRow[] {
  const frame = FRAMES[Math.min(Math.max(step, 0), FRAMES.length - 1)];
  return frame.order.map((id) => ({ id, ...DRIVERS[id], gap: frame.gaps[id], sectors: frame.sectors[id] }));
}

/**
 * Vuelta simplificada: cada curva tiene una velocidad mínima y el coche frena hasta ella y
 * acelera después con aceleraciones constantes. Sirve para dibujar trazas de velocidad
 * creíbles y para repartir el tiempo perdido por curva. Unidades: metros y m/s.
 */

export type Corner = {
  /** Distancia del vértice desde la línea de meta. */
  at: number;
  vmin: number;
  /** Deceleración al frenar (m/s²). */
  brake: number;
  /** Aceleración a la salida (m/s²). */
  accel: number;
};

export type LapProfile = { length: number; vmax: number; corners: Corner[] };

export function speedAt({ length, vmax, corners }: LapProfile, d: number): number {
  let v = vmax;
  for (const c of corners) {
    // La misma curva en la vuelta anterior, en esta y en la siguiente.
    for (const at of [c.at - length, c.at, c.at + length]) {
      const gap = at - d;
      const a = gap >= 0 ? c.brake : c.accel;
      v = Math.min(v, Math.sqrt(c.vmin ** 2 + 2 * a * Math.abs(gap)));
    }
  }
  return v;
}

export type LapComparison = {
  distance: number[];
  reference: number[];
  you: number[];
  /** Tiempo que llevas perdido (positivo) o ganado respecto a la referencia en cada punto. */
  delta: number[];
  /** Tiempo perdido en cada curva, en el orden de `reference.corners`. */
  losses: number[];
  total: number;
};

export function compareLaps(reference: LapProfile, you: LapProfile, samples: number): LapComparison {
  const { length } = reference;
  const step = length / samples;
  const distance: number[] = [];
  const refSpeed: number[] = [];
  const youSpeed: number[] = [];
  const delta: number[] = [];
  let tRef = 0;
  let tYou = 0;

  for (let i = 0; i <= samples; i++) {
    const d = i * step;
    const vr = speedAt(reference, d);
    const vy = speedAt(you, d);
    if (i > 0) {
      tRef += step / ((vr + refSpeed[i - 1]) / 2);
      tYou += step / ((vy + youSpeed[i - 1]) / 2);
    }
    distance.push(d);
    refSpeed.push(vr);
    youSpeed.push(vy);
    delta.push(tYou - tRef);
  }

  const total = delta[samples];
  const deltaAt = (d: number) => delta[Math.round(d / step)];
  const corners = reference.corners;
  const losses = corners.map((c, i) => {
    // Cada curva se queda el tramo entre los puntos medios con sus vecinas.
    const prev = i === 0 ? corners.at(-1)!.at - length : corners[i - 1].at;
    const next = i === corners.length - 1 ? corners[0].at + length : corners[i + 1].at;
    const from = (prev + c.at) / 2;
    const to = (c.at + next) / 2;
    const lossBetween = (a: number, b: number) => deltaAt(b) - deltaAt(a);
    if (from < 0) return lossBetween(from + length, length) + lossBetween(0, to);
    if (to > length) return lossBetween(from, length) + lossBetween(0, to - length);
    return lossBetween(from, to);
  });

  return { distance, reference: refSpeed, you: youSpeed, delta, losses, total };
}

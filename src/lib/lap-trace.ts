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
  /** Acelerador a la salida (%), por si no se puede ir a fondo. 100 si no se indica. */
  throttle?: number;
  /** Hacia dónde gira: 1 a la derecha (por defecto), -1 a la izquierda. */
  turn?: 1 | -1;
};

export type LapProfile = { length: number; vmax: number; corners: Corner[] };

/** La curva que limita la velocidad en `d`, si alguna lo hace, y si se está frenando para ella. */
function limitAt({ length, vmax, corners }: LapProfile, d: number) {
  let v = vmax;
  let corner: Corner | null = null;
  let braking = false;
  for (const c of corners) {
    // La misma curva en la vuelta anterior, en esta y en la siguiente.
    for (const at of [c.at - length, c.at, c.at + length]) {
      const gap = at - d;
      const a = gap >= 0 ? c.brake : c.accel;
      const limit = Math.sqrt(c.vmin ** 2 + 2 * a * Math.abs(gap));
      if (limit < v) {
        v = limit;
        corner = c;
        braking = gap >= 0;
      }
    }
  }
  return { v, corner, braking };
}

export function speedAt(profile: LapProfile, d: number): number {
  return limitAt(profile, d).v;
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
  /** Tiempo de cada vuelta completa, en segundos. */
  lapTime: { reference: number; you: number };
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

  return {
    distance,
    reference: refSpeed,
    you: youSpeed,
    delta,
    losses,
    total,
    lapTime: { reference: tRef, you: tYou },
  };
}

/** Deceleración que corresponde a pisar el freno a fondo (m/s²). */
const FULL_BRAKE = 15;
/** Ancho (m) del giro de volante alrededor del vértice. */
const STEER_WIDTH = 70;

export type LapChannels = {
  distance: number[];
  /** Acelerador, 0–100 %. */
  throttle: number[];
  /** Freno, 0–100 %. */
  brake: number[];
  /** Ángulo de volante en grados: positivo a la derecha. */
  steering: number[];
};

/** Pedales y volante de una vuelta, en la misma malla de distancia que `compareLaps`. */
export function lapChannels(profile: LapProfile, samples: number): LapChannels {
  const { length, corners } = profile;
  const step = length / samples;
  const ch: LapChannels = { distance: [], throttle: [], brake: [], steering: [] };

  for (let i = 0; i <= samples; i++) {
    const d = i * step;
    const { corner, braking } = limitAt(profile, d);
    ch.distance.push(d);
    ch.brake.push(corner && braking ? (100 * corner.brake) / FULL_BRAKE : 0);
    ch.throttle.push(!corner ? 100 : braking ? 0 : (corner.throttle ?? 100));

    let steer = 0;
    for (const c of corners) {
      const amplitude = (6500 / (c.vmin * 3.6)) * (c.turn ?? 1);
      for (const at of [c.at - length, c.at, c.at + length]) {
        steer += amplitude * Math.exp(-(((d - at) / STEER_WIDTH) ** 2) / 2);
      }
    }
    ch.steering.push(steer);
  }
  return ch;
}

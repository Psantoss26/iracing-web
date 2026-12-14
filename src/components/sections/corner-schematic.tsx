import type { Phase, Speed, Symptom } from "@/lib/setup-advisor";

/*
 * Una curva a derechas vista desde arriba: recta de frenada, arco y recta de salida.
 * La curva lenta es una horquilla cerrada; la rápida, un arco largo y abierto.
 * El coche se coloca en la fase elegida y una línea roja enseña lo que hace:
 * con subviraje se abre hacia fuera; con sobreviraje la trasera desliza y cierra la línea.
 */

const SHAPES: Record<Speed, { r: number; sweep: number }> = {
  slow: { r: 46, sweep: 160 },
  fast: { r: 130, sweep: 75 },
};
const ENTRY = 120;
const EXIT = 110;
const WIDTH = 30;
const AT: Record<Phase, number> = { entry: 0.12, mid: 0.5, exit: 0.86 };
const DEG = Math.PI / 180;

type Pt = [number, number];
const fmt = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function geometry(speed: Speed) {
  const { r, sweep } = SHAPES[speed];
  const A = sweep * DEG;
  // La recta de entrada sube por x = 0 hasta (0, 0); el centro del arco queda a la derecha.
  const c: Pt = [r, 0];
  const on = (phi: number, radius = r, center = c): Pt => [center[0] - radius * Math.cos(phi), center[1] - radius * Math.sin(phi)];
  const end = on(A);
  const exitEnd: Pt = [end[0] + Math.sin(A) * EXIT, end[1] - Math.cos(A) * EXIT];
  const d = `M0 ${ENTRY} L0 0 A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${fmt(end)} L${fmt(exitEnd)}`;

  const xs = [0, end[0], exitEnd[0], r - r * Math.cos(Math.min(A, Math.PI))];
  const ys = [ENTRY, 0, end[1], exitEnd[1], -r * (A > Math.PI / 2 ? 1 : Math.sin(A))];
  const pad = WIDTH + 34;
  const box = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad / 2];
  return { r, A, c, on, d, box };
}

type Props = { phase: Phase; symptom: Symptom; speed: Speed; label: string };

export function CornerSchematic({ phase, symptom, speed, label }: Props) {
  const g = geometry(speed);
  const phi = g.A * AT[phase];
  const car = g.on(phi);
  const heading = phi / DEG; // 0° mirando hacia arriba, gira en el sentido de las agujas

  // Lo que hace el coche: un arco tangente a la trazada, más abierto o más cerrado.
  const k = symptom === "understeer" ? 1.9 : 0.55;
  const toCenter: Pt = [(g.c[0] - car[0]) / g.r, (g.c[1] - car[1]) / g.r];
  const c2: Pt = [car[0] + toCenter[0] * g.r * k, car[1] + toCenter[1] * g.r * k];
  const span = (symptom === "understeer" ? 38 : 34) * DEG;
  const slide = g.on(phi + span / k, g.r * k, c2);
  const deviate = `M${fmt(car)} A${g.r * k} ${g.r * k} 0 0 1 ${fmt(slide)}`;
  const yaw = symptom === "oversteer" ? 28 : -6;

  // Pianos: en el interior del vértice y en el exterior a la salida.
  const kerbIn = (a0: number, a1: number) => `M${fmt(g.on(a0, g.r - WIDTH / 2 - 3))} A${g.r - WIDTH / 2 - 3} ${g.r - WIDTH / 2 - 3} 0 0 1 ${fmt(g.on(a1, g.r - WIDTH / 2 - 3))}`;
  const kerbOut = (a0: number, a1: number) => `M${fmt(g.on(a0, g.r + WIDTH / 2 + 3))} A${g.r + WIDTH / 2 + 3} ${g.r + WIDTH / 2 + 3} 0 0 1 ${fmt(g.on(a1, g.r + WIDTH / 2 + 3))}`;

  // Tramo de la fase sobre la trazada, en fracción de longitud.
  const total = ENTRY + g.r * g.A + EXIT;
  const seg = {
    entry: [0, ENTRY + g.r * g.A * 0.3],
    mid: [ENTRY + g.r * g.A * 0.3, ENTRY + g.r * g.A * 0.7],
    exit: [ENTRY + g.r * g.A * 0.7, total],
  }[phase].map((v) => v / total);

  const [x0, y0, x1, y1] = g.box;
  return (
    <svg role="img" aria-label={label} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} className="block h-auto w-full max-h-72">
      {/* Escapatoria de grava y asfalto */}
      <path d={g.d} fill="none" stroke="#2a2620" strokeWidth={WIDTH + 44} strokeLinejoin="round" opacity="0.55" />
      <path d={g.d} fill="none" stroke="#3a3d45" strokeWidth={WIDTH + 4} strokeLinejoin="round" />
      <path d={g.d} fill="none" stroke="#24262c" strokeWidth={WIDTH} strokeLinejoin="round" />
      <path d={kerbIn(g.A * 0.3, g.A * 0.72)} fill="none" stroke="var(--color-brake)" strokeWidth="6" />
      <path d={kerbIn(g.A * 0.3, g.A * 0.72)} fill="none" stroke="var(--color-chalk)" strokeWidth="6" strokeDasharray="6 6" />
      <path d={kerbOut(g.A * 0.82, g.A)} fill="none" stroke="var(--color-brake)" strokeWidth="6" />
      <path d={kerbOut(g.A * 0.82, g.A)} fill="none" stroke="var(--color-chalk)" strokeWidth="6" strokeDasharray="6 6" />
      {/* Marcas de frenada: 100, 50 */}
      {[90, 50].map((y) => (
        <line key={y} x1={-WIDTH / 2 - 12} x2={-WIDTH / 2 - 4} y1={y} y2={y} stroke="var(--color-chalk)" strokeWidth="3" opacity="0.7" />
      ))}

      {/* Trazada ideal y el tramo de la fase */}
      <path d={g.d} fill="none" stroke="var(--color-fog)" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.7" />
      <path
        key={`${speed}-${phase}`}
        d={g.d}
        pathLength={1}
        fill="none"
        stroke="var(--color-sector)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${seg[1] - seg[0]} 2`}
        strokeDashoffset={-seg[0]}
        className="motion-safe:animate-[fade-in_0.4s_ease-out]"
      />

      {/* Lo que hace el coche */}
      <path
        key={`${speed}-${phase}-${symptom}`}
        d={deviate}
        pathLength={1}
        fill="none"
        stroke="var(--color-brake)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 1"
        className="motion-safe:animate-[draw-line_0.9s_ease-out_both]"
      />
      <circle cx={slide[0]} cy={slide[1]} r="4" fill="var(--color-brake)" />

      {/* El coche, visto desde arriba */}
      <g transform={`translate(${fmt(car)}) rotate(${heading + yaw})`} className="motion-safe:transition-transform motion-safe:duration-500">
        <rect x="-7" y="-14" width="14" height="28" rx="4" fill="var(--color-chalk)" />
        <rect x="-5" y="-6" width="10" height="9" rx="2" fill="var(--color-asphalt)" />
        <rect x="-8" y="10" width="16" height="3" rx="1" fill="var(--color-sector)" />
        {symptom === "oversteer" && <path d="M-12 18 C-18 10 -18 2 -14 -4" fill="none" stroke="var(--color-brake)" strokeWidth="2" strokeLinecap="round" />}
      </g>

    </svg>
  );
}

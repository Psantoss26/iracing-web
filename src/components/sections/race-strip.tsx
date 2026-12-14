"use client";

import { useId, useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatLapTime } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { TopCar } from "./top-car";

type Props = {
  t: Dictionary["setups"]["strip"];
  track: string;
  sectors: readonly number[];
  locale: string;
};

// Geometría de la franja (unidades del viewBox)
const W = 1000;
const TRACK_TOP = 34;
const TRACK_BOTTOM = 106;
const START_X = 40;
const FINISH_X = 880;
const CAR_END = 940;
const CAR_START = -60;

/** Colores de cada sector como en un cronometraje: morado = mejor absoluto, verde = mejor personal. */
const SECTOR_TONE = ["var(--color-sector-ink)", "var(--color-pb-ink)", "var(--color-sector-ink)"];

/**
 * Franja de pista vista desde arriba: el GT la recorre con el scroll, enciende los sectores al
 * pasar y cruza la meta. Con reduced-motion se queda en su fotograma final, ya en la meta.
 */
export function RaceStrip({ t, track, sectors, locale }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const lapRef = useRef<HTMLElement>(null);
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const total = sectors.reduce((a, b) => a + b, 0);
  const lap = formatLapTime(total, locale);

  // Fronteras de sector en x, repartidas según su tiempo entre la salida y la meta.
  const bounds = sectors.reduce<number[]>((acc, s) => [...acc, acc[acc.length - 1] + (s / total) * (FINISH_X - START_X)], [START_X]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const span = CAR_END - CAR_START;
        const at = (x: number) => (x - CAR_START) / span;
        const clock = { s: 0 };
        const lapText = lapRef.current;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top 85%",
            end: "bottom 30%",
            scrub: 0.6,
          },
        });
        tl.from("[data-car]", { x: CAR_START, duration: 1 }, 0)
          .fromTo("[data-streaks]", { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.05)
          .to("[data-streaks]", { opacity: 0, duration: 0.1 }, 0.9)
          .fromTo(
            clock,
            { s: 0 },
            {
              s: total,
              duration: at(FINISH_X) - at(START_X),
              onUpdate: () => {
                if (lapText) lapText.textContent = formatLapTime(clock.s, locale);
              },
            },
            at(START_X),
          );
        sectors.forEach((_, i) => {
          tl.from(`[data-sector="${i}"]`, { opacity: 0.15, duration: 0.04 }, at(bounds[i + 1]));
        });
        tl.from("[data-flag]", { scale: 0.6, opacity: 0, transformOrigin: "center", duration: 0.06 }, at(FINISH_X));
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mt-12">
      <svg
        viewBox={`0 0 ${W} 140`}
        role="img"
        aria-label={t.label.replace("{track}", track).replace("{lap}", lap)}
        className="w-full overflow-visible"
      >
        <defs>
          <pattern id={id("kerb")} width="24" height="8" patternUnits="userSpaceOnUse">
            <rect width="12" height="8" fill="var(--color-brake)" />
            <rect x="12" width="12" height="8" fill="#f2f3f5" />
          </pattern>
          <pattern id={id("check")} width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="#f2f3f5" />
            <rect width="4" height="4" fill="#15161a" />
            <rect x="4" y="4" width="4" height="4" fill="#15161a" />
          </pattern>
          <linearGradient id={id("fade")} x1="0" x2="1">
            <stop offset="0" stopColor="var(--color-paper)" stopOpacity="1" />
            <stop offset="0.06" stopColor="var(--color-paper)" stopOpacity="0" />
            <stop offset="0.94" stopColor="var(--color-paper)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--color-paper)" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Asfalto, pianos y líneas blancas del borde */}
        <rect x="0" y={TRACK_TOP} width={W} height={TRACK_BOTTOM - TRACK_TOP} fill="#22242a" />
        <rect x="0" y={TRACK_TOP - 8} width={W} height="8" fill={`url(#${id("kerb")})`} />
        <rect x="0" y={TRACK_BOTTOM} width={W} height="8" fill={`url(#${id("kerb")})`} />
        <path d={`M0 ${TRACK_TOP + 3}H${W}M0 ${TRACK_BOTTOM - 3}H${W}`} stroke="#f2f3f5" strokeWidth="2" opacity="0.8" />
        {/* Goma en la trazada */}
        <rect x="0" y="62" width={W} height="16" fill="#0d0e11" opacity="0.45" />

        {/* Fronteras de sector */}
        {bounds.slice(1, -1).map((x) => (
          <path key={x} d={`M${x} ${TRACK_TOP}V${TRACK_BOTTOM}`} stroke="var(--color-sector)" strokeWidth="2" strokeDasharray="6 5" />
        ))}

        {/* Línea de meta a cuadros y pórtico */}
        <rect x={FINISH_X - 8} y={TRACK_TOP} width="16" height={TRACK_BOTTOM - TRACK_TOP} fill={`url(#${id("check")})`} />
        <g data-flag>
          <rect x={FINISH_X - 3} y="4" width="6" height="14" fill="#15161a" />
          <rect x={FINISH_X + 3} y="4" width="22" height="14" fill={`url(#${id("check")})`} stroke="#15161a" strokeWidth="1" />
        </g>

        {/* El coche y sus estelas de velocidad */}
        <g data-car transform={`translate(${CAR_END} 70)`}>
          <g data-streaks opacity="0" stroke="#f2f3f5" strokeLinecap="round">
            <path d="M-70 -12H-150M-64 0H-190M-70 12H-140" strokeWidth="2" opacity="0.5" />
          </g>
          <TopCar livery="var(--color-sector)" />
        </g>

        <rect x="0" y="0" width={W} height="140" fill={`url(#${id("fade")})`} pointerEvents="none" />
      </svg>

      {/* Cronometraje: los sectores se encienden cuando el coche los cierra */}
      <dl
        className="nums mt-3 grid gap-px overflow-hidden rounded-control bg-paper-deep text-small"
        style={{
          gridTemplateColumns: `repeat(${sectors.length + 1}, minmax(0, 1fr))`,
        }}
      >
        {sectors.map((s, i) => (
          <div key={i} data-sector={i} className="bg-paper px-3 py-2">
            <dt className="text-graphite">{t.sector.replace("{n}", String(i + 1))}</dt>
            <dd className="font-semibold" style={{ color: SECTOR_TONE[i % SECTOR_TONE.length] }}>
              {formatLapTime(s, locale).replace(/^0:/, "")}
            </dd>
          </div>
        ))}
        <div className="bg-ink px-3 py-2 text-paper">
          <dt className="text-paper/70">{t.lap}</dt>
          <dd ref={lapRef} className="font-semibold">
            {lap}
          </dd>
        </div>
      </dl>
    </div>
  );
}

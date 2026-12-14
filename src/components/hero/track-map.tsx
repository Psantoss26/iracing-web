"use client";

import { useRef, useState } from "react";
import { sampleLaps, sectorBounds, trackPath, type Tone } from "@/data/hero-laps";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatSeconds } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

const LAP_SECONDS = 9;

export const toneStroke: Record<Tone, string> = {
  sector: "var(--color-sector)",
  pb: "var(--color-pb)",
  slow: "var(--color-slow)",
};

const toneText: Record<Tone, string> = {
  sector: "text-sector",
  pb: "text-pb",
  slow: "text-slow",
};

type Props = { t: Dictionary["hero"]["track"]; locale: string };

/** Mapa de un circuito ficticio: el trazado se dibuja, el coche da vueltas y los sectores se colorean al pasar. */
export function TrackMap({ t, locale }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const base = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);
  // Sin JS o con reduced-motion se ve una vuelta completa y quieta.
  const [lapIndex, setLapIndex] = useState(1);
  const [revealed, setRevealed] = useState(3);
  const revealedRef = useRef(3);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        setLapIndex(0);
        setRevealed(0);
        revealedRef.current = 0;

        const reveal = (count: number) => {
          if (revealedRef.current === count) return;
          revealedRef.current = count;
          setRevealed(count);
        };

        // Tras cruzar meta, la vuelta completa se queda quieta: onUpdate no la toca.
        let lapClosed = false;
        let nextLap: gsap.core.Tween | undefined;

        const tl = gsap.timeline({ delay: 0.7 });
        tl.from(base.current, { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" })
          .from(car.current, { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(3)" }, "-=0.2")
          .to(car.current, {
            motionPath: {
              path: base.current!,
              align: base.current!,
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
            },
            duration: LAP_SECONDS,
            ease: "none",
            repeat: -1,
            onUpdate() {
              if (lapClosed) return;
              const p = this.progress();
              reveal(p >= sectorBounds[2] ? 2 : p >= sectorBounds[1] ? 1 : 0);
            },
            onRepeat() {
              lapClosed = true;
              reveal(3);
              // La vuelta completa se queda un instante y empieza la siguiente.
              nextLap = gsap.delayedCall(0.6, () => {
                lapClosed = false;
                setLapIndex((i) => (i + 1) % sampleLaps.length);
                reveal(0);
              });
            },
          });

        return () => {
          nextLap?.kill();
          // Vuelve a la vuelta completa y quieta (reduced-motion o desmontaje).
          revealedRef.current = 3;
          setRevealed(3);
          setLapIndex(1);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const lap = sampleLaps[lapIndex];

  return (
    <div ref={root} className="cut-corner border border-line bg-carbon/80 backdrop-blur-sm">
      <figure className="m-0">
        <svg viewBox="40 60 560 320" role="img" aria-label={t.label} className="block h-auto w-full">
          <path d={trackPath} fill="none" stroke="var(--color-line)" strokeWidth="14" strokeLinejoin="round" />
          <path
            ref={base}
            d={trackPath}
            fill="none"
            stroke="var(--color-fog)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {lap.sectors.map((sector, i) => {
            const from = sectorBounds[i];
            const to = sectorBounds[i + 1];
            return (
              <path
                key={i}
                d={trackPath}
                pathLength={1}
                fill="none"
                stroke={toneStroke[sector.tone]}
                strokeWidth="5"
                strokeLinecap="butt"
                strokeDasharray={`${to - from} 1`}
                strokeDashoffset={-from}
                style={{ opacity: revealed > i ? 1 : 0, transition: "opacity 300ms ease" }}
              />
            );
          })}
          {/* Línea de meta */}
          <path d="M 120 326 L 120 354" stroke="var(--color-chalk)" strokeWidth="3" />
          <g ref={car} transform="translate(120 340)">
            <rect x="-9" y="-5" width="18" height="10" rx="2" fill="var(--color-chalk)" />
            <rect x="3" y="-4" width="4" height="8" rx="1" fill="var(--color-sector)" />
          </g>
        </svg>

        <figcaption className="grid grid-cols-[auto_1fr_1fr_1fr_auto] items-end gap-x-4 border-t border-line px-5 py-4 text-small">
          <Readout label={t.lap} value={String(lap.lap)} />
          {lap.sectors.map((sector, i) => (
            <Readout
              key={i}
              label={t.sectors[i]}
              value={revealed > i ? formatSeconds(sector.time, locale) : "––,–––"}
              className={revealed > i ? toneText[sector.tone] : "text-fog"}
            />
          ))}
          <Readout
            label={t.delta}
            value={revealed === 3 ? formatSeconds(lap.delta, locale, { signed: true }) : "––,–––"}
            className={revealed === 3 ? (lap.delta < 0 ? "text-pb" : "text-slow") : "text-fog"}
          />
        </figcaption>
      </figure>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-5 py-3 text-small text-fog">
        {t.legend.map((item) => (
          <li key={item.tone} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-1 w-4"
              style={{ background: toneStroke[item.tone as Tone] }}
            />
            {item.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Readout({ label, value, className = "text-chalk" }: { label: string; value: string; className?: string }) {
  return (
    <div className="min-w-0">
      <div className="text-fog">{label}</div>
      <div className={`nums type-wide text-body font-semibold ${className}`}>{value}</div>
    </div>
  );
}

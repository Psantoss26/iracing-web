"use client";

import { useEffect, useRef, useState } from "react";
import { telemetryAt, telemetryTrace, type TelemetrySample } from "@/data/hero-telemetry";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { useMotionOk } from "@/lib/use-motion-ok";

type Props = { t: Dictionary["hero"]["telemetry"] };

const TICK_MS = 1000 / 12;
const WINDOW_S = 8;
const SAMPLES = 64;
/** Instante fijo sin movimiento: final de la recta, justo antes de la frenada. */
const STILL_T = 5.6;
const W = 600;
const H = 96;
const SPEED_MAX = 290;

function line(trace: TelemetrySample[], value: (s: TelemetrySample) => number, top: number, height: number) {
  return trace
    .map((s, i) => `${i === 0 ? "M" : "L"}${((i / (trace.length - 1)) * W).toFixed(1)},${(top + height * (1 - value(s))).toFixed(1)}`)
    .join(" ");
}

/** Tira de telemetría: velocidad, marcha y pedales en vivo, con la traza de los últimos segundos. */
export function TelemetryStrip({ t }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionOk();
  const [time, setTime] = useState(STILL_T);

  useEffect(() => {
    if (!motion) return;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    if (root.current) io.observe(root.current);
    let last = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      // Fuera de pantalla no avanza; al volver sigue donde iba y no da un salto.
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      if (visible && !document.hidden) setTime((prev) => prev + dt);
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [motion]);

  const now = telemetryAt(time);
  const trace = telemetryTrace(time, WINDOW_S, SAMPLES);

  return (
    <div ref={root} className="cut-corner grid border border-line bg-asphalt/80 backdrop-blur-md sm:grid-cols-[auto_1fr]">
      <div className="flex items-end gap-6 border-b border-line px-5 py-3 sm:border-r sm:border-b-0">
        <div>
          <div className="text-small text-fog">{t.title}</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span data-testid="speed" className="nums type-wide w-[3ch] text-right text-[2.25rem] leading-none font-semibold text-chalk">
              {now.speed}
            </span>
            <span className="text-small text-fog">{t.speed}</span>
          </div>
        </div>
        <div className="text-center">
          <div className="text-small text-fog">{t.gear}</div>
          <div className="nums type-wide mt-1 text-[2.25rem] leading-none font-semibold text-slow">{now.gear}</div>
        </div>
        <div className="flex h-12 gap-1.5" aria-hidden="true">
          <Pedal value={now.brake} className="bg-brake" />
          <Pedal value={now.throttle} className="bg-pb" />
        </div>
      </div>
      <div className="relative px-3 py-2">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={t.trace} className="block h-20 w-full">
          <path d={line(trace, (s) => s.speed / SPEED_MAX, 4, 52)} fill="none" stroke="var(--color-chalk)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={line(trace, (s) => s.throttle, 64, 28)} fill="none" stroke="var(--color-pb)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d={line(trace, (s) => s.brake, 64, 28)} fill="none" stroke="var(--color-brake)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className="absolute top-2 right-4 flex gap-4 text-[0.75rem] text-fog" aria-hidden="true">
          <li className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-pb" />{t.throttle}</li>
          <li className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-brake" />{t.brake}</li>
        </ul>
      </div>
    </div>
  );
}

function Pedal({ value, className }: { value: number; className: string }) {
  return (
    <span className="relative block h-full w-2 overflow-hidden rounded-full bg-line">
      <span className={`absolute inset-x-0 bottom-0 ${className}`} style={{ height: `${value * 100}%` }} />
    </span>
  );
}

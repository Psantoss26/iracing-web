"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { advise, PHASES, SPEEDS, SYMPTOMS, type Axle, type Phase, type Speed, type Symptom } from "@/lib/setup-advisor";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["configurator"] };

export function Configurator({ t }: Props) {
  const root = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("entry");
  const [symptom, setSymptom] = useState<Symptom>("understeer");
  const [speed, setSpeed] = useState<Speed>("slow");
  const [style, setStyle] = useState(50);

  const advice = useMemo(() => advise({ phase, symptom, speed, style: style / 100 }), [phase, symptom, speed, style]);
  const key = advice.map((a) => a.id).join("|");

  // Cuando cambia la receta, los cambios nuevos entran en orden, como una lista de tareas para el box.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-advice]",
          { opacity: 0, x: 24 },
          { opacity: 1, x: 0, duration: 0.45, ease: "power3.out", stagger: 0.07 },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [key] },
  );

  return (
    <section id="configurador" ref={root} aria-labelledby="configurator-title" className="surface-asphalt py-28 lg:py-36">
      <div className="shell">
        <SectionHeading id="configurator-title" title={t.title} lead={t.lead} />

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <form className="space-y-8 lg:col-span-5" onSubmit={(e) => e.preventDefault()}>
            <Segmented legend={t.phase.legend} name="phase" options={PHASES} labels={t.phase.options} value={phase} onChange={setPhase} />
            <Segmented legend={t.symptom.legend} name="symptom" options={SYMPTOMS} labels={t.symptom.options} value={symptom} onChange={setSymptom} />
            <Segmented legend={t.speed.legend} name="speed" options={SPEEDS} labels={t.speed.options} value={speed} onChange={setSpeed} />

            <div>
              <label htmlFor="style" className="font-semibold">
                {t.style.label}
              </label>
              <input
                id="style"
                type="range"
                min={0}
                max={100}
                step={5}
                value={style}
                aria-valuetext={style < 40 ? t.style.stable : style > 60 ? t.style.agile : `${t.style.stable} / ${t.style.agile}`}
                onChange={(e) => setStyle(Number(e.target.value))}
                className="mt-4 h-11 w-full cursor-pointer accent-sector"
              />
              <div className="flex justify-between text-small text-fog">
                <span>{t.style.stable}</span>
                <span>{t.style.agile}</span>
              </div>
            </div>
          </form>

          <div className="grid gap-8 sm:grid-cols-[minmax(0,10rem)_1fr] lg:col-span-7 lg:gap-10">
            <CarDiagram axles={advice.map((a) => a.axle)} symptom={symptom} t={t} />

            <div>
              <h3 id="advice-title" className="type-wide text-h3 font-bold">
                {t.resultTitle}
              </h3>
              <ol aria-labelledby="advice-title" aria-live="polite" className="mt-6 space-y-3">
                {advice.map((a, i) => {
                  const r = t.rules[a.id];
                  return (
                    <li key={a.id} data-advice className="cut-corner grid grid-cols-[2.25rem_1fr] gap-4 bg-carbon p-5">
                      <span aria-hidden className="nums type-livery text-[1.6rem] leading-none text-sector">
                        {i + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <h4 className="font-semibold text-chalk">{r.change}</h4>
                          <span className="nums text-small font-semibold text-sector">{r.amount}</span>
                        </div>
                        <p className="mt-1.5 text-small text-fog">{r.why}</p>
                        <p className="mt-2 text-small text-fog/80">{t.axles[a.axle]}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-6 prose-measure text-small text-fog">{t.resultNote}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type SegmentedProps<T extends string> = {
  legend: string;
  name: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
};

function Segmented<T extends string>({ legend, name, options, labels, value, onChange }: SegmentedProps<T>) {
  const id = useId();
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-1 rounded-control bg-carbon p-1 ring-1 ring-line">
        {options.map((o) => (
          <label
            key={o}
            className="relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-control px-3 text-center text-small font-semibold text-fog transition-colors hover:text-chalk has-checked:bg-sector has-checked:text-asphalt has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sector"
          >
            <input
              type="radio"
              name={`${id}-${name}`}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
              className="sr-only"
            />
            {labels[o]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Coche visto desde arriba: el eje que tocan los cambios se ilumina y la flecha enseña el síntoma. */
function CarDiagram({ axles, symptom, t }: { axles: Axle[]; symptom: Symptom; t: Props["t"] }) {
  const weight = (axle: Axle) => {
    const i = axles.indexOf(axle);
    return i === -1 ? 0 : i === 0 ? 1 : 0.55;
  };
  const axle = (which: Axle, y: number) => {
    const w = weight(which);
    return (
      <g style={{ opacity: 0.35 + w * 0.65, transition: "opacity 300ms ease" }}>
        <rect x="8" y={y - 22} width="104" height="44" rx="6" fill="var(--color-sector)" opacity={w * 0.18} />
        {[14, 88].map((x) => (
          <rect key={x} x={x} y={y - 16} width="18" height="32" rx="3" fill={w ? "var(--color-sector)" : "var(--color-line)"} />
        ))}
        <line x1="32" x2="88" y1={y} y2={y} stroke={w ? "var(--color-sector)" : "var(--color-line)"} strokeWidth="3" />
      </g>
    );
  };

  return (
    <figure className="mx-auto w-36 sm:w-full">
      <svg viewBox="0 0 120 260" role="img" aria-label={`${t.diagramLabel}: ${t.symptom.names[symptom]}`} className="w-full">
        {/* Trayectoria deseada y la que hace el coche */}
        <path d="M60 250 C 60 160, 60 90, 100 20" fill="none" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="4 5" />
        <path
          d={symptom === "understeer" ? "M60 250 C 60 160, 64 80, 72 10" : "M60 250 C 60 170, 48 90, 118 40"}
          fill="none"
          stroke="var(--color-slow)"
          strokeWidth="2"
          style={{ transition: "d 400ms ease" }}
        />
        {axle("front", 70)}
        {axle("rear", 190)}
        <path d="M44 48 L76 48 L82 120 L84 210 L36 210 L38 120 Z" fill="var(--color-carbon)" stroke="var(--color-fog)" strokeWidth="1.5" />
        <rect x="26" y="36" width="68" height="8" rx="2" fill="var(--color-fog)" />
        <rect x="30" y="216" width="60" height="10" rx="2" fill="var(--color-fog)" />
        <ellipse cx="60" cy="128" rx="10" ry="16" fill="var(--color-asphalt)" stroke="var(--color-line)" />
      </svg>
      <figcaption className="mt-3 text-center text-small text-fog">{t.symptom.names[symptom]}</figcaption>
    </figure>
  );
}

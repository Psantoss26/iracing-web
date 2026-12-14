"use client";

import Image from "next/image";
import { useId, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { applyRule, GT3_BASELINE, GT3_SETTINGS, settingFor, type Gt3Setting } from "@/lib/gt3-setup";
import { advise, PHASES, SPEEDS, SYMPTOMS, type Phase, type Speed, type Symptom } from "@/lib/setup-advisor";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["configurator"] };

/**
 * Dónde está cada ajuste en la foto (en % del encuadre) y dónde va su etiqueta.
 * La foto es un perfil del 911 GT3 R mirando a la derecha: el ala y la trasera a la izquierda.
 */
const SPOTS: Record<Gt3Setting, { x: number; y: number; row: "top" | "bottom"; lx: number }> = {
  wing: { x: 25, y: 37, row: "top", lx: 10 },
  rearArb: { x: 30, y: 52, row: "top", lx: 30 },
  tc: { x: 52, y: 41, row: "top", lx: 52 },
  frontArb: { x: 67, y: 51, row: "top", lx: 74 },
  diff: { x: 32, y: 64, row: "bottom", lx: 18 },
  rearRide: { x: 43, y: 73, row: "bottom", lx: 40 },
  brakeBias: { x: 63, y: 64, row: "bottom", lx: 62 },
  frontRide: { x: 78, y: 70, row: "bottom", lx: 86 },
};
/** Altura (en %) del borde de las etiquetas, arriba y abajo del coche. */
const ROW_Y = { top: 17, bottom: 83 };

export function Configurator({ t }: Props) {
  const root = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("entry");
  const [symptom, setSymptom] = useState<Symptom>("understeer");
  const [speed, setSpeed] = useState<Speed>("slow");
  const [style, setStyle] = useState(50);

  const advice = useMemo(() => advise({ phase, symptom, speed, style: style / 100 }), [phase, symptom, speed, style]);
  const key = advice.map((a) => a.id).join("|");

  // El coche enseña un cambio cada vez: el primero de la lista, o el que elija el piloto.
  const [picked, setPicked] = useState({ key: "", index: 0 });
  const shownIndex = picked.key === key ? picked.index : 0;
  const steps = advice.map((a) => settingFor(a.id));
  const active: Gt3Setting = steps[shownIndex];
  const setup = applyRule(advice[shownIndex].id);
  const value = (s: Gt3Setting, v: number) => `${v.toLocaleString("es-ES")}${t.car.units[s]}`;
  const fill = (text: string) =>
    text
      .replace("{n}", String(shownIndex + 1))
      .replace("{total}", String(advice.length))
      .replace("{setting}", t.car.settings[active])
      .replace("{from}", value(active, GT3_BASELINE[active]))
      .replace("{to}", value(active, setup[active]));

  // Al entrar en pantalla el coche llega desde la izquierda y las guías se dibujan hacia sus etiquetas.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-stage]",
            start: "top 75%",
            once: true,
          },
        });
        tl.from("[data-photo]", {
          xPercent: -6,
          scale: 1.08,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
        })
          .from(
            "[data-spot]",
            {
              scale: 0,
              opacity: 0,
              duration: 0.4,
              ease: "back.out(2)",
              stagger: 0.05,
            },
            "-=0.5",
          )
          .from("[data-lead]", { drawSVG: 0, duration: 0.5, ease: "power2.out", stagger: 0.05 }, "<0.1")
          .from(
            "[data-chip]",
            {
              opacity: 0,
              y: 8,
              duration: 0.4,
              ease: "power2.out",
              stagger: 0.05,
            },
            "<0.2",
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Cada cambio que se enseña: su guía se vuelve a trazar y la etiqueta salta; las tarjetas entran en orden.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(`[data-lead="${active}"]`, { drawSVG: 0 }, { drawSVG: "100%", duration: 0.5, ease: "power2.out" });
        gsap.fromTo(`[data-chip="${active}"]`, { scale: 0.9 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
        gsap.fromTo(
          "[data-advice]",
          { opacity: 0, x: 24 },
          {
            opacity: 1,
            x: 0,
            duration: 0.45,
            ease: "power3.out",
            stagger: 0.07,
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [key, active] },
  );

  const pick = (s: Gt3Setting) => {
    const i = steps.indexOf(s);
    if (i >= 0) setPicked({ key, index: i });
  };

  return (
    <section id="configurador" ref={root} aria-labelledby="configurator-title" className="surface-asphalt py-28 lg:py-36">
      <div className="shell">
        <SectionHeading eyebrow={t.eyebrow} id="configurator-title" title={t.title} lead={t.lead} />

        <div className="cut-corner mt-16 overflow-hidden bg-carbon/70 ring-1 ring-line">
          <form className="grid gap-6 border-b border-line p-5 sm:grid-cols-2 sm:p-7 xl:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
            <Segmented legend={t.phase.legend} name="phase" options={PHASES} labels={t.phase.options} value={phase} onChange={setPhase} />
            <Segmented
              legend={t.symptom.legend}
              name="symptom"
              options={SYMPTOMS}
              labels={t.symptom.options}
              value={symptom}
              onChange={setSymptom}
            />
            <Segmented legend={t.speed.legend} name="speed" options={SPEEDS} labels={t.speed.options} value={speed} onChange={setSpeed} />
            <div>
              <label htmlFor="style" className="text-small font-semibold uppercase tracking-[0.12em] text-fog">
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
                className="mt-1 h-11 w-full cursor-pointer accent-sector"
              />
              <div className="-mt-1 flex justify-between text-small text-fog">
                <span>{t.style.stable}</span>
                <span>{t.style.agile}</span>
              </div>
            </div>
          </form>

          <figure>
            <div className="flex items-center justify-between gap-4 px-5 py-3 text-small sm:px-7">
              <span className="type-wide font-bold">{t.car.name}</span>
              <span className="nums font-semibold text-sector">{fill(t.car.change)}</span>
            </div>

            {/* La foto con cada ajuste señalado en su sitio */}
            <div data-stage className="relative aspect-[12/5] overflow-hidden bg-asphalt">
              <div data-photo className="absolute inset-0">
                <Image
                  src="/cars/porsche-911-gt3-r-perfil.webp"
                  alt={fill(t.car.label)}
                  fill
                  sizes="(min-width: 1536px) 1536px, 100vw"
                  className="object-cover"
                />
              </div>
              {/* Oscurece fondo y pista para que mande el coche y se lean las etiquetas */}
              <div
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-asphalt)_0%,transparent_30%,transparent_76%,var(--color-asphalt)_100%),radial-gradient(ellipse_70%_60%_at_50%_55%,transparent_40%,color-mix(in_oklab,var(--color-asphalt)_70%,transparent)_100%)]"
              />

              <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 hidden size-full lg:block">
                {GT3_SETTINGS.map((s) => {
                  const p = SPOTS[s];
                  const isActive = s === active;
                  return (
                    <path
                      key={s}
                      data-lead={s}
                      d={`M${p.x} ${p.y} L${p.lx} ${ROW_Y[p.row]}`}
                      vectorEffect="non-scaling-stroke"
                      className={`transition-[stroke] ${isActive ? "stroke-sector" : "stroke-chalk/45"}`}
                      strokeWidth={isActive ? 2 : 1}
                      fill="none"
                    />
                  );
                })}
              </svg>

              {/* Puntos sobre las piezas: numerados en pantallas pequeñas, donde las etiquetas van en la lista */}
              {GT3_SETTINGS.map((s, i) => {
                const p = SPOTS[s];
                const isActive = s === active;
                return (
                  <span
                    key={s}
                    aria-hidden
                    data-spot
                    className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    {isActive && <span className="absolute size-7 rounded-full bg-sector/50 motion-safe:animate-ping" />}
                    <span
                      className={`nums relative grid size-5 place-items-center rounded-full text-[0.65rem] font-bold ring-2 lg:size-3 lg:text-[0] ${isActive ? "bg-sector text-asphalt ring-asphalt" : "bg-chalk text-asphalt ring-asphalt/70"}`}
                    >
                      {i + 1}
                    </span>
                  </span>
                );
              })}

              {/* Etiquetas con nombre y valor: el cambio activo dice de dónde viene y adónde va */}
              <ul className="hidden lg:block">
                {GT3_SETTINGS.map((s) => {
                  const p = SPOTS[s];
                  const step = steps.indexOf(s);
                  const isActive = s === active;
                  const body = (
                    <>
                      <span
                        className={`flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] ${isActive ? "text-asphalt/75" : "text-fog"}`}
                      >
                        {step >= 0 && (
                          <span
                            className={`nums grid size-4 place-items-center rounded-full text-[0.6rem] font-bold ${isActive ? "bg-asphalt text-sector" : "text-sector ring-1 ring-sector"}`}
                          >
                            {step + 1}
                          </span>
                        )}
                        {t.car.settings[s]}
                      </span>
                      <span className="nums mt-0.5 block text-[0.95rem] font-bold">
                        {isActive ? (
                          <>
                            <span className="font-semibold opacity-60 line-through">{value(s, GT3_BASELINE[s])}</span>
                            <span aria-hidden> → </span>
                            {value(s, setup[s])}
                          </>
                        ) : (
                          value(s, GT3_BASELINE[s])
                        )}
                      </span>
                    </>
                  );
                  const tone = isActive ? "bg-sector text-asphalt ring-sector" : "bg-asphalt/80 text-chalk ring-white/12 backdrop-blur-sm";
                  return (
                    <li
                      key={s}
                      className="absolute"
                      style={{
                        left: `${p.lx}%`,
                        top: `${ROW_Y[p.row]}%`,
                        transform: `translate(-50%, ${p.row === "top" ? "-100%" : "0"})`,
                      }}
                    >
                      <div data-chip={s}>
                        {step >= 0 ? (
                          <button
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => pick(s)}
                            className={`cut-corner block min-w-38 px-3 py-2 text-left ring-1 transition-colors hover:ring-sector focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sector ${tone}`}
                          >
                            {body}
                          </button>
                        ) : (
                          <div className={`cut-corner min-w-38 px-3 py-2 ring-1 ${tone}`}>{body}</div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* En pantallas pequeñas, la leyenda de los puntos */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line p-5 sm:grid-cols-4 lg:hidden">
              {GT3_SETTINGS.map((s, i) => {
                const isActive = s === active;
                return (
                  <div key={s} className={`rounded-control p-2 ${isActive ? "bg-sector/12 ring-1 ring-sector/60" : ""}`}>
                    <dt className="flex items-center gap-1.5 text-[0.75rem] text-fog">
                      <span
                        aria-hidden
                        className={`nums grid size-4 place-items-center rounded-full text-[0.6rem] font-bold ${isActive ? "bg-sector text-asphalt" : "bg-chalk text-asphalt"}`}
                      >
                        {i + 1}
                      </span>
                      {t.car.settings[s]}
                    </dt>
                    <dd className={`nums mt-0.5 text-small font-semibold ${isActive ? "text-sector" : "text-chalk"}`}>
                      {isActive ? `${value(s, GT3_BASELINE[s])} → ${value(s, setup[s])}` : value(s, GT3_BASELINE[s])}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line px-5 py-3 text-[0.75rem] text-fog sm:px-7">
              <span>{t.car.note}</span>
              <a
                href={t.car.creditHref}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:text-chalk hover:underline"
              >
                {t.car.credit}
              </a>
            </figcaption>
          </figure>
          <p aria-live="polite" className="sr-only">
            {fill(t.car.live)}
          </p>
        </div>

        <h3 id="advice-title" className="type-wide mt-14 text-h3 font-bold">
          {t.resultTitle}
        </h3>
        <ol aria-labelledby="advice-title" className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {advice.map((a, i) => {
            const r = t.rules[a.id];
            const isShown = i === shownIndex;
            return (
              <li
                key={a.id}
                data-advice
                className={`cut-corner relative flex flex-col p-5 transition-colors ${isShown ? "bg-sector/12 ring-1 ring-sector/60" : "bg-carbon"}`}
              >
                <div className="flex items-start gap-4">
                  <span aria-hidden className="nums type-livery text-[2rem] leading-none text-sector">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-chalk">{r.change}</h4>
                    <span className="nums mt-1 block text-small font-semibold text-sector">{r.amount}</span>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-small text-fog">{r.why}</p>
                <button
                  type="button"
                  aria-pressed={isShown}
                  onClick={() => setPicked({ key, index: i })}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 self-start text-small font-semibold text-sector underline-offset-4 hover:underline aria-pressed:text-chalk"
                >
                  <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <circle cx="8" cy="8" r="6" />
                    <circle cx="8" cy="8" r="2" fill="currentColor" />
                  </svg>
                  {t.car.show}
                  <span className="sr-only">: {t.car.settings[settingFor(a.id)]}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 prose-measure text-small text-fog">{t.resultNote}</p>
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
      <legend className="text-small font-semibold uppercase tracking-[0.12em] text-fog">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-1 rounded-control bg-carbon p-1 ring-1 ring-line">
        {options.map((o) => (
          <label
            key={o}
            className="relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-control px-3 text-center text-small font-semibold text-fog transition-colors hover:text-chalk has-checked:bg-sector has-checked:text-asphalt has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sector"
          >
            <input type="radio" name={`${id}-${name}`} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
            {labels[o]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

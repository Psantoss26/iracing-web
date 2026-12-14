"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { applyRule, GT3_BASELINE, GT3_SETTINGS, settingFor, type Gt3Setting } from "@/lib/gt3-setup";
import { advise, PHASES, SPEEDS, SYMPTOMS, type Phase, type Speed, type Symptom } from "@/lib/setup-advisor";
import { Gt3Car } from "./gt3-car";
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

  // El coche enseña un cambio cada vez: el primero de la lista, o el que elija el piloto.
  const [picked, setPicked] = useState({ key: "", index: 0 });
  const shownIndex = picked.key === key ? picked.index : 0;
  const steps = advice.map((a) => settingFor(a.id));
  const shownSetting: Gt3Setting = steps[shownIndex];
  const shown = { setting: shownSetting, setup: applyRule(advice[shownIndex].id) };
  const value = (s: Gt3Setting, v: number) => `${v.toLocaleString("es-ES")}${t.car.units[s]}`;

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
        <SectionHeading eyebrow={t.eyebrow} id="configurator-title" title={t.title} lead={t.lead} />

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

          <div className="lg:col-span-7">
            <figure className="cut-corner bg-carbon/60 p-4 ring-1 ring-line sm:p-6">
              <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="type-wide font-bold">{t.car.name}</span>
                <span className="text-small text-fog">{t.car.sheet}</span>
              </figcaption>
              <div className="mt-4">
                <Gt3Car
                  setup={shown.setup}
                  active={shown.setting}
                  label={t.car.label
                    .replace("{setting}", t.car.settings[shown.setting])
                    .replace("{from}", value(shown.setting, GT3_BASELINE[shown.setting]))
                    .replace("{to}", value(shown.setting, shown.setup[shown.setting]))}
                />
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-control bg-line ring-1 ring-line sm:grid-cols-4">
                {GT3_SETTINGS.map((s) => {
                  const step = steps.indexOf(s);
                  const isShown = s === shown.setting;
                  return (
                    <div key={s} className={`relative bg-asphalt px-3 py-2.5 ${isShown ? "bg-sector/15" : ""}`}>
                      <dt className="flex items-center gap-1.5 text-[0.75rem] text-fog">
                        {step >= 0 && (
                          <span
                            aria-hidden
                            className={`nums grid size-4 place-items-center rounded-full text-[0.65rem] font-bold ${isShown ? "bg-sector text-asphalt" : "ring-1 ring-sector text-sector"}`}
                          >
                            {step + 1}
                          </span>
                        )}
                        {t.car.settings[s]}
                      </dt>
                      <dd className={`nums mt-0.5 font-semibold ${isShown ? "text-sector" : "text-chalk"}`}>
                        {isShown ? (
                          <>
                            <span className="text-fog line-through decoration-fog/60">{value(s, GT3_BASELINE[s])}</span>
                            <span aria-hidden> → </span>
                            {value(s, shown.setup[s])}
                          </>
                        ) : (
                          value(s, GT3_BASELINE[s])
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-3 text-small text-fog/80">{t.car.note}</p>
            </figure>

            <h3 id="advice-title" className="type-wide mt-10 text-h3 font-bold">
              {t.resultTitle}
            </h3>
            <ol aria-labelledby="advice-title" aria-live="polite" className="mt-6 space-y-3">
              {advice.map((a, i) => {
                const r = t.rules[a.id];
                const isShown = i === shownIndex;
                return (
                  <li
                    key={a.id}
                    data-advice
                    className={`cut-corner grid grid-cols-[2.25rem_1fr] gap-4 p-5 transition-colors ${isShown ? "bg-sector/12 ring-1 ring-sector/60" : "bg-carbon"}`}
                  >
                    <span aria-hidden className="nums type-livery text-[1.6rem] leading-none text-sector">
                      {i + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h4 className="font-semibold text-chalk">{r.change}</h4>
                        <span className="nums text-small font-semibold text-sector">{r.amount}</span>
                      </div>
                      <p className="mt-1.5 text-small text-fog">{r.why}</p>
                      <button
                        type="button"
                        aria-pressed={isShown}
                        onClick={() => setPicked({ key, index: i })}
                        className="mt-3 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-sector underline-offset-4 hover:underline aria-pressed:text-chalk"
                      >
                        <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M1 10.5 3 7h4l2-2.5h3.5L15 8v2.5Z" />
                          <circle cx="4.5" cy="11" r="1.6" fill="currentColor" />
                          <circle cx="11.5" cy="11" r="1.6" fill="currentColor" />
                        </svg>
                        {t.car.show}
                        <span className="sr-only">: {t.car.settings[settingFor(a.id)]}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 prose-measure text-small text-fog">{t.resultNote}</p>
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

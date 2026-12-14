"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { applyRule, GT3_BASELINE, GT3_SETTINGS, normalized, settingFor, type Gt3Setting } from "@/lib/gt3-setup";
import { advise, PHASES, SPEEDS, SYMPTOMS, type Phase, type Speed, type Symptom } from "@/lib/setup-advisor";
import { CornerSchematic } from "./corner-schematic";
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

  const cornerLabel = t.corner.label
    .replace("{speed}", t.speed.options[speed].toLowerCase())
    .replace("{symptom}", t.symptom.names[symptom].toLowerCase())
    .replace("{phase}", t.phase.options[phase].toLowerCase());

  return (
    <section id="configurador" ref={root} aria-labelledby="configurator-title" className="surface-asphalt py-28 lg:py-36">
      <div className="shell">
        <SectionHeading eyebrow={t.eyebrow} id="configurator-title" title={t.title} lead={t.lead} />

        {/* Pantalla del box: sesión arriba, mandos y curva a la izquierda, el coche en el plano a la derecha */}
        <div className="cut-corner mt-16 bg-carbon/70 ring-1 ring-line">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-5 py-3 text-small">
            <span className="flex items-center gap-2 font-semibold uppercase tracking-[0.14em] text-fog">
              <span aria-hidden className="relative flex size-2">
                <span className="absolute inline-flex size-full rounded-full bg-pb opacity-70 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-pb" />
              </span>
              {t.car.session}
            </span>
            <span className="type-wide font-bold">{t.car.name}</span>
            <span className="nums font-semibold text-sector">
              {t.car.change.replace("{n}", String(shownIndex + 1)).replace("{total}", String(advice.length))}
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            <div className="space-y-8 border-line p-5 sm:p-7 lg:col-span-4 lg:border-r">
              <form className="space-y-7" onSubmit={(e) => e.preventDefault()}>
                <Segmented legend={t.phase.legend} name="phase" options={PHASES} labels={t.phase.options} value={phase} onChange={setPhase} />
                <Segmented legend={t.symptom.legend} name="symptom" options={SYMPTOMS} labels={t.symptom.options} value={symptom} onChange={setSymptom} />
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
                    className="mt-3 h-11 w-full cursor-pointer accent-sector"
                  />
                  <div className="flex justify-between text-small text-fog">
                    <span>{t.style.stable}</span>
                    <span>{t.style.agile}</span>
                  </div>
                </div>
              </form>

              <div className="border-t border-line pt-6">
                <h3 className="text-small font-semibold uppercase tracking-[0.12em] text-fog">{t.corner.title}</h3>
                <div className="mt-3 rounded-control bg-asphalt/70 p-3 ring-1 ring-line">
                  <CornerSchematic phase={phase} symptom={symptom} speed={speed} label={cornerLabel} />
                </div>
                <div aria-hidden className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.75rem] text-fog">
                  <span className="flex items-center gap-2">
                    <span className="w-5 border-t-2 border-dashed border-fog" />
                    {t.corner.ideal}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-brake" />
                    {t.corner.actual}
                  </span>
                </div>
              </div>
            </div>

            <figure className="p-5 sm:p-7 lg:col-span-8">
              <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-small">
                <span className="font-semibold uppercase tracking-[0.12em] text-fog">{t.car.sheet}</span>
                <span className="hidden gap-6 text-fog sm:flex" aria-hidden>
                  <span>{t.car.views.side}</span>
                  <span>{t.car.views.front}</span>
                </span>
              </figcaption>

              {/* Plano: rejilla de 24 px como papel milimetrado */}
              <div
                className="mt-4 rounded-control px-3 py-6 ring-1 ring-line sm:px-5"
                style={{
                  backgroundColor: "color-mix(in oklab, var(--color-asphalt) 80%, transparent)",
                  backgroundImage:
                    "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                  backgroundPosition: "-1px -1px",
                }}
              >
                <Gt3Car
                  setup={shown.setup}
                  active={shown.setting}
                  label={t.car.label
                    .replace("{setting}", t.car.settings[shown.setting])
                    .replace("{from}", value(shown.setting, GT3_BASELINE[shown.setting]))
                    .replace("{to}", value(shown.setting, shown.setup[shown.setting]))}
                />
              </div>

              {/* Ajustes como barras de telemetría: la marca es el setup base y la barra, el valor */}
              <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {GT3_SETTINGS.map((s) => {
                  const step = steps.indexOf(s);
                  const isShown = s === shown.setting;
                  const now = isShown ? shown.setup[s] : GT3_BASELINE[s];
                  return (
                    <div key={s}>
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="flex items-center gap-1.5 text-[0.8rem] text-fog">
                          {step >= 0 && (
                            <span
                              aria-hidden
                              className={`nums grid size-4 place-items-center rounded-full text-[0.65rem] font-bold ${isShown ? "bg-sector text-asphalt" : "text-sector ring-1 ring-sector"}`}
                            >
                              {step + 1}
                            </span>
                          )}
                          {t.car.settings[s]}
                        </dt>
                        <dd className={`nums text-small font-semibold ${isShown ? "text-sector" : "text-chalk"}`}>
                          {isShown ? (
                            <>
                              <span className="text-fog line-through decoration-fog/60">{value(s, GT3_BASELINE[s])}</span>
                              <span aria-hidden> → </span>
                              {value(s, now)}
                            </>
                          ) : (
                            value(s, now)
                          )}
                        </dd>
                      </div>
                      <div aria-hidden className="relative mt-2 h-1.5 rounded-full bg-line">
                        <div
                          className={`absolute inset-y-0 left-0 origin-left rounded-full motion-safe:transition-[width] motion-safe:duration-700 ${isShown ? "bg-sector" : "bg-fog/45"}`}
                          style={{ width: `${Math.max(3, normalized(s, now) * 100)}%` }}
                        />
                        <div
                          title={t.car.base}
                          className="absolute -inset-y-1 w-0.5 bg-chalk"
                          style={{ left: `calc(${normalized(s, GT3_BASELINE[s]) * 100}% - 1px)` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-5 text-small text-fog/80">{t.car.note}</p>
            </figure>
          </div>
        </div>

        <h3 id="advice-title" className="type-wide mt-14 text-h3 font-bold">
          {t.resultTitle}
        </h3>
        <ol aria-labelledby="advice-title" aria-live="polite" className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
                    <path d="M1 10.5 3 7h4l2-2.5h3.5L15 8v2.5Z" />
                    <circle cx="4.5" cy="11" r="1.6" fill="currentColor" />
                    <circle cx="11.5" cy="11" r="1.6" fill="currentColor" />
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

"use client";

import { useRef } from "react";
import { yourLap } from "@/data/coaching-lap";
import { fuel, relativeCars } from "@/data/overlay";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatSeconds } from "@/lib/format";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildInputLap, inputsAt, type InputSample } from "@/lib/input-lap";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["overlays"]; locale: string };

const inputLap = buildInputLap(yourLap, 600);
/** Instante de la vuelta que se enseña quieto con reduced-motion: frenando en la curva 1. */
const STILL_AT = inputLap.samples.find((s) => s.brake > 0.6)?.time ?? 0;
/** El delta sube y baja a lo largo de la vuelta: ±0,35 s. */
const deltaAt = (time: number) => 0.35 * Math.sin((time / inputLap.duration) * Math.PI * 2 * 3) - 0.08;

export function Overlays({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);
  const num = (v: number, digits = 1) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const [throttle] = q("[data-throttle]");
      const [brake] = q("[data-brake]");
      const [wheel] = q("[data-wheel]");
      const [gear] = q("[data-gear]");
      const [speed] = q("[data-speed]");
      const [deltaBar] = q("[data-delta-bar]");
      const [deltaText] = q("[data-delta-text]");
      const gaps = q("[data-gap]");

      const paint = (s: InputSample) => {
        gsap.set(throttle, { scaleY: s.throttle });
        gsap.set(brake, { scaleY: s.brake });
        gsap.set(wheel, { rotation: s.steer * 120 });
        gear.textContent = String(s.gear);
        speed.textContent = String(Math.round(s.speed));
        const d = deltaAt(s.time);
        gsap.set(deltaBar, {
          scaleX: Math.min(1, Math.abs(d) / 0.5),
          backgroundColor: d < 0 ? "var(--color-pb)" : "var(--color-brake)",
          transformOrigin: d < 0 ? "right center" : "left center",
          xPercent: d < 0 ? -100 : 0,
        });
        deltaText.textContent = formatSeconds(d, locale, { signed: true });
        gaps.forEach((el, i) => {
          const car = relativeCars[Number(el.dataset.gap)];
          if (car.you) return;
          const drift = 0.04 * Math.sin(s.time * 0.9 + i * 1.7);
          el.textContent = formatSeconds(car.gap + drift, locale, { signed: true });
        });
      };

      paint(inputsAt(inputLap, STILL_AT));

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // La telemetría solo corre mientras la sección está en pantalla.
        let clock = STILL_AT;
        const tick = (_: number, dt: number) => {
          clock += dt / 1000;
          paint(inputsAt(inputLap, clock));
        };
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
        });

        gsap.from("[data-widget]", {
          opacity: 0,
          y: 48,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: "[data-widgets]", start: "top 80%", once: true },
        });
        return () => {
          gsap.ticker.remove(tick);
          st.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const lapsInTank = fuel.tank / fuel.perLap;
  const toFinish = fuel.lapsLeft * fuel.perLap - fuel.tank;

  return (
    <section id="overlays" ref={root} aria-labelledby="overlays-title" className="surface-asphalt py-28 lg:py-36">
      <div className="shell">
        <SectionHeading id="overlays-title" title={t.title} lead={t.lead} />

        {/* Una carrera de fondo: los widgets flotan sobre una rejilla de pista. */}
        <div
          data-widgets
          className="relative mt-16 grid gap-5 rounded-panel bg-[radial-gradient(circle_at_70%_20%,#262833,transparent_60%)] p-4 ring-1 ring-line sm:p-8 md:grid-cols-2 xl:grid-cols-12"
        >
          <Widget title={t.relative.title} className="xl:col-span-5 xl:row-span-2">
            <ol className="nums divide-y divide-line/60">
              {relativeCars.map((car, i) => (
                <li
                  key={car.number}
                  aria-current={car.you ? "true" : undefined}
                  className="grid grid-cols-[2.5rem_1fr_auto_4.5rem] items-center gap-3 py-2 text-small aria-current:bg-sector/15 aria-current:font-semibold"
                >
                  <span className="rounded-control bg-carbon px-1.5 py-0.5 text-center text-chalk ring-1 ring-line">
                    {car.number}
                  </span>
                  <span className="truncate">{car.you ? t.relative.you : car.name}</span>
                  <span className="text-fog">
                    {car.license} {new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(car.rating / 1000)}k
                  </span>
                  <span data-gap={i} className={`text-right ${car.gap < 0 ? "text-fog" : "text-chalk"}`}>
                    {formatSeconds(car.you ? 0 : car.gap, locale, { signed: true })}
                  </span>
                </li>
              ))}
            </ol>
          </Widget>

          <Widget title={t.delta.title} className="xl:col-span-7">
            <div className="flex items-center gap-5">
              <div className="relative h-3 flex-1 rounded-full bg-carbon ring-1 ring-line">
                <span aria-hidden className="absolute inset-y-[-4px] left-1/2 w-px bg-fog" />
                <span className="absolute inset-y-0 left-1/2 w-1/2 overflow-visible">
                  <span data-delta-bar className="block h-full w-full rounded-full bg-brake" style={{ transform: "scaleX(0)" }} />
                </span>
              </div>
              <span data-delta-text className="nums type-livery w-28 text-right text-[2rem] leading-none">
                0,000
              </span>
            </div>
          </Widget>

          <Widget title={t.fuel.title} className="xl:col-span-3">
            <dl className="nums grid grid-cols-2 gap-x-4 gap-y-3 text-small">
              <Stat label={t.fuel.remaining} value={`${num(fuel.tank)} L`} />
              <Stat label={t.fuel.perLap} value={`${num(fuel.perLap, 2)} L`} />
              <Stat label={t.fuel.laps} value={num(lapsInTank)} />
              <Stat label={t.fuel.toFinish} value={`+${num(toFinish)} L`} tone="text-slow" />
            </dl>
          </Widget>

          <Widget title={t.inputs.title} className="xl:col-span-4">
            <div className="flex items-end gap-5">
              <Pedal label={t.inputs.throttle} attr="data-throttle" color="bg-pb" />
              <Pedal label={t.inputs.brake} attr="data-brake" color="bg-brake" />
              <div className="ml-auto flex flex-col items-center gap-1">
                <svg data-wheel viewBox="0 0 64 64" className="size-16" role="img" aria-label={t.inputs.steer}>
                  <circle cx="32" cy="32" r="27" fill="none" stroke="var(--color-chalk)" strokeWidth="5" />
                  <path d="M7 34 H25 M39 34 H57 M32 39 V59" stroke="var(--color-chalk)" strokeWidth="5" />
                  <rect x="29" y="3" width="6" height="8" fill="var(--color-sector)" />
                </svg>
                <span className="text-small text-fog">{t.inputs.steer}</span>
              </div>
              <div className="text-right">
                <p data-gear className="nums type-livery text-[2.6rem] leading-none">
                  3
                </p>
                <p className="text-small text-fog">
                  <span data-speed className="nums">
                    0
                  </span>{" "}
                  km/h
                </p>
                <p className="sr-only">{t.inputs.gear}</p>
              </div>
            </div>
          </Widget>
        </div>
        <p className="mt-6 text-small text-fog">{t.note}</p>
      </div>
    </section>
  );
}

function Widget({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <figure
      data-widget
      className={`rounded-panel bg-asphalt/85 p-5 ring-1 ring-line backdrop-blur-sm ${className}`}
    >
      <figcaption className="mb-4 text-small font-semibold text-fog">{title}</figcaption>
      {children}
    </figure>
  );
}

function Stat({ label, value, tone = "text-chalk" }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <dt className="text-fog">{label}</dt>
      <dd className={`type-wide text-[1.35rem] font-bold ${tone}`}>{value}</dd>
    </div>
  );
}

function Pedal({ label, attr, color }: { label: string; attr: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-5 overflow-hidden rounded-control bg-carbon ring-1 ring-line">
        <span {...{ [attr]: "" }} className={`absolute inset-0 origin-bottom ${color}`} style={{ transform: "scaleY(0)" }} />
      </div>
      <span className="text-small text-fog">{label}</span>
    </div>
  );
}

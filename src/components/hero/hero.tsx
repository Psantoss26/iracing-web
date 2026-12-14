"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Countdown } from "./countdown";
import { TelemetryStrip } from "./telemetry-strip";
import { TimingTower } from "./timing-tower";

type Props = { t: Dictionary["hero"]; locale: string };

export function Hero({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // La foto se acerca muy despacio, como una cámara de retransmisión que sigue la frenada.
        gsap.fromTo("[data-hero-photo]", { scale: 1.1 }, { scale: 1, duration: 14, ease: "power1.out" });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        // Semáforo de salida: se encienden las cinco columnas una a una y se apagan a la vez.
        tl.set("[data-light]", { backgroundColor: "#2a1513", boxShadow: "none" })
          .to("[data-light]", {
            backgroundColor: "var(--color-brake)",
            boxShadow: "0 0 22px 4px rgb(255 77 61 / 0.7)",
            duration: 0.05,
            stagger: { each: 0.18, grid: [2, 5], axis: "x" },
          })
          .to("[data-light]", { backgroundColor: "#2a1513", boxShadow: "none", duration: 0.12 }, "+=0.5")
          // Con las luces apagadas, el titular arranca estrecho y se estira, como un coche que coge velocidad.
          .fromTo(
            "[data-hero-title]",
            { "--wdth": 62, opacity: 0, x: -40 },
            { "--wdth": 125, opacity: 1, x: 0, duration: 1.2, ease: "expo.out" },
          )
          .from("[data-hero-in]", { opacity: 0, y: 18, duration: 0.7, stagger: 0.08 }, "-=0.8")
          .from("[data-hero-panel]", { opacity: 0, x: 30, duration: 0.9, stagger: 0.15 }, "<");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="inicio"
      ref={root}
      aria-labelledby="hero-title"
      className="surface-asphalt flex min-h-svh flex-col overflow-hidden pt-24 pb-6"
    >
      <div className="absolute inset-0 -z-10">
        <div data-hero-photo className="absolute inset-0 origin-[70%_70%] lg:left-[30%]">
          <Image
            src="/cars/ferrari-488-gte-le-mans-noche.webp"
            alt={t.photo.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_70%] lg:object-[30%_70%]"
          />
        </div>
        {/* Oscurece la izquierda para el texto y abajo para la telemetría; el coche queda al aire. */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-asphalt)_0%,rgb(21_22_26/0.85)_30%,rgb(21_22_26/0.15)_62%,rgb(21_22_26/0.4)_100%)] lg:bg-[linear-gradient(90deg,var(--color-asphalt)_30%,rgb(21_22_26/0.6)_42%,rgb(21_22_26/0.05)_60%,rgb(21_22_26/0.35)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(21_22_26/0.7)_0%,transparent_22%,transparent_62%,var(--color-asphalt)_100%)]" />
      </div>

      <div className="shell grid w-full flex-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 xl:col-span-5">
          <StartLights />
          <h1 id="hero-title" data-hero-title className="type-livery max-w-[11ch] text-display text-chalk">
            {t.title}
          </h1>
          <p data-hero-in className="prose-measure mt-6 text-lead text-fog">
            {t.lead}
          </p>
          <div data-hero-in className="mt-6 flex flex-wrap gap-3">
            <a href="#setups" className="btn btn-primary">
              {t.primary}
            </a>
            <a href="#coaching" className="btn btn-ghost">
              {t.secondary}
            </a>
          </div>
        </div>

        <div data-hero-panel className="lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9 lg:pt-4">
          <TimingTower t={t.timing} locale={locale} />
        </div>
      </div>

      <div className="shell mt-6 grid w-full gap-4 lg:grid-cols-12 lg:items-end">
        <div data-hero-panel className="lg:col-span-8">
          <TelemetryStrip t={t.telemetry} />
        </div>
        <div data-hero-in className="lg:col-span-4 lg:text-right">
          <Countdown label={t.countdownLabel} units={t.units} />
          <a
            href={t.photo.creditHref}
            target="_blank"
            rel="noopener noreferrer license"
            className="mt-4 inline-block text-[0.75rem] text-fog/80 underline-offset-2 hover:text-chalk hover:underline"
          >
            {t.photo.credit}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Pórtico de salida: cinco columnas de dos luces. Decorativo. */
function StartLights() {
  return (
    <div aria-hidden="true" className="mb-6 inline-flex gap-2 rounded-panel bg-black/70 p-2.5 ring-1 ring-line">
      {Array.from({ length: 5 }, (_, col) => (
        <div key={col} className="flex flex-col gap-1.5 rounded-control bg-carbon p-1.5">
          {[0, 1].map((row) => (
            <span key={row} data-light className="block size-4 rounded-full bg-[#2a1513] sm:size-5" />
          ))}
        </div>
      ))}
    </div>
  );
}

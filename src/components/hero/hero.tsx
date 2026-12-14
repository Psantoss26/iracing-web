"use client";

import { useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Countdown } from "./countdown";
import { HeroShader } from "./hero-shader";
import { TrackMap } from "./track-map";

type Props = { t: Dictionary["hero"]; locale: string };

export function Hero({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        // Semáforo de salida: se encienden las cinco luces y se apagan a la vez (900 ms, igual que el fondo).
        tl.set("[data-light]", { backgroundColor: "#2a1513", boxShadow: "none" })
          .to("[data-light]", {
            backgroundColor: "var(--color-brake)",
            boxShadow: "0 0 18px 2px rgb(255 77 61 / 0.75)",
            duration: 0.05,
            stagger: { each: 0.16, grid: [2, 5], axis: "x" },
          })
          .to("[data-light]", { backgroundColor: "#2a1513", boxShadow: "none", duration: 0.12 }, 0.9)
          // Con las luces apagadas, el titular arranca estrecho y se estira, como un coche que coge velocidad.
          .fromTo(
            "[data-hero-title]",
          { "--wdth": 62, opacity: 0, x: -40 },
          { "--wdth": 125, opacity: 1, x: 0, duration: 1.2, ease: "expo.out" },
            0.9,
          )
          .from("[data-hero-in]", { opacity: 0, y: 18, duration: 0.7, stagger: 0.08 }, "-=0.7")
          .from("[data-hero-panel]", { opacity: 0, x: 30, duration: 0.9 }, "<");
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
      className="surface-asphalt flex min-h-svh flex-col justify-end overflow-hidden pt-28 pb-14"
    >
      <HeroShader />
      <div className="shell w-full">
        <StartLights />
        <h1
          id="hero-title"
          data-hero-title
          className="type-livery max-w-[11ch] text-display text-chalk"
        >
          {t.title}
        </h1>

        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p data-hero-in className="prose-measure text-lead text-fog">
              {t.lead}
            </p>
            <div data-hero-in className="mt-8 flex flex-wrap gap-3">
              <a href="#setups" className="btn btn-primary">
                {t.primary}
              </a>
              <a href="#coaching" className="btn btn-ghost">
                {t.secondary}
              </a>
            </div>
            <div data-hero-in className="mt-10">
              <Countdown label={t.countdownLabel} units={t.units} />
            </div>
          </div>

          <div data-hero-panel className="lg:col-span-6 lg:col-start-7">
            <TrackMap t={t.track} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pórtico de salida: cinco columnas de dos luces. Decorativo. */
function StartLights() {
  return (
    <div aria-hidden="true" className="mb-8 inline-flex gap-2 rounded-panel bg-black/60 p-2.5 ring-1 ring-line">
      {Array.from({ length: 5 }, (_, col) => (
        <div key={col} className="flex flex-col gap-1.5 rounded-control bg-carbon px-1.5 py-1.5">
          {[0, 1].map((row) => (
            <span key={row} data-light className="block size-3.5 rounded-full bg-[#2a1513] sm:size-4" />
          ))}
        </div>
      ))}
    </div>
  );
}

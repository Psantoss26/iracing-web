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
        // El titular arranca estrecho y se estira hasta el ancho de rotulación, como un coche que coge velocidad.
        tl.fromTo(
          "[data-hero-title]",
          { "--wdth": 62, opacity: 0, x: -40 },
          { "--wdth": 125, opacity: 1, x: 0, duration: 1.2, ease: "expo.out" },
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
              <a href="#guia" className="btn btn-ghost">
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

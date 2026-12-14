"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Countdown } from "./countdown";

type Props = { t: Dictionary["hero"] };

const PHOTO = "/cars/porsche-911-gt3-r-nordschleife.webp";

export function Hero({ t }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // El fondo se enciende despacio y se asienta, como la pista al levantarse la niebla.
        gsap.from("[data-hero-photo]", { opacity: 0, scale: 1.06, duration: 1.8, ease: "expo.out", delay: 0.1 });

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
          .from("[data-hero-in]", { opacity: 0, y: 18, duration: 0.7, stagger: 0.08 }, "-=0.8");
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
      className="surface-asphalt relative flex min-h-svh items-center overflow-hidden pt-[80vw] pb-16 sm:pt-[70vw] lg:pt-20 lg:pb-8"
    >
      {/* Fondo: plano abierto del Nordschleife con el GT3 a la derecha. Se funde con el asfalto por la
          izquierda y por abajo; el texto va sobre la zona lisa y nada pisa el coche. */}
      <figure className="absolute inset-x-0 top-0 m-0 aspect-[4/3] lg:inset-y-0 lg:left-auto lg:aspect-auto lg:w-[56%] xl:w-[64%]">
        <div data-hero-photo className="hero-photo-mask absolute inset-0">
          <Image
            src={PHOTO}
            alt={t.photo.alt}
            fill
            priority
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover object-[70%_55%]"
          />
        </div>
        <figcaption className="absolute right-[var(--spacing-gutter)] bottom-3 lg:bottom-6">
          <a
            href={t.photo.creditHref}
            target="_blank"
            rel="noopener noreferrer license"
            className="text-[0.75rem] text-fog/80 underline-offset-2 hover:text-chalk hover:underline"
          >
            {t.photo.credit}
          </a>
        </figcaption>
      </figure>

      <div className="shell relative grid w-full lg:grid-cols-12">
        <div className="lg:col-span-6 xl:col-span-5">
          <StartLights />
          <h1 id="hero-title" data-hero-title className="type-livery max-w-[11ch] text-display text-chalk lg:text-[min(var(--text-display),10.5svh)] lg:leading-[0.92]">
            {t.title}
          </h1>
          <p data-hero-in className="prose-measure mt-6 max-w-[40ch] lg:mt-5 text-lead text-fog">
            {t.lead}
          </p>
          <div data-hero-in className="mt-8 flex flex-wrap gap-3 lg:mt-6">
            <a href="#setups" className="btn btn-primary">
              {t.primary}
            </a>
            <a href="#coaching" className="btn btn-ghost">
              {t.secondary}
            </a>
          </div>
          <div data-hero-in className="mt-8 lg:mt-6">
            <Countdown label={t.countdownLabel} units={t.units} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pórtico de salida: cinco columnas de dos luces. Decorativo. */
function StartLights() {
  return (
    <div aria-hidden="true" className="mb-6 inline-flex gap-2 lg:mb-4 rounded-panel bg-black/70 p-2.5 ring-1 ring-line">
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

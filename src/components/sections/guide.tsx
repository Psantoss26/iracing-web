"use client";

import { useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["guide"] };

/** En escritorio la sección se fija y los pasos pasan en horizontal, como una recta. */
const RAIL = `(min-width: 64rem) and ${MOTION_OK}`;

export function Guide({ t }: Props) {
  const root = useRef<HTMLElement>(null);
  const total = t.steps.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
      const bar = root.current!.querySelector<HTMLElement>("[data-progress]")!;
      const counter = root.current!.querySelector<HTMLElement>("[data-counter]")!;

      mm.add(RAIL, () => {
        track.dataset.rail = "on";
        const distance = () => track.scrollWidth - track.parentElement!.clientWidth;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-pin]",
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const n = Math.min(total, Math.floor(self.progress * total) + 1);
              counter.textContent = t.progressLabel.replace("{n}", String(n)).replace("{total}", String(total));
            },
          },
        });
        tl.to(track, { x: () => -distance(), ease: "none" }, 0).fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        return () => delete track.dataset.rail;
      });

      // En móvil cada paso entra al llegar a él.
      mm.add(`(max-width: 63.99rem) and ${MOTION_OK}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
          gsap.from(step, {
            opacity: 0,
            x: -32,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: { trigger: step, start: "top 85%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="guia" ref={root} aria-labelledby="guide-title" className="surface-paper">
      <div data-pin className="flex min-h-svh flex-col justify-center overflow-hidden py-28 lg:py-20">
        <div className="shell w-full">
          <SectionHeading id="guide-title" title={t.title} lead={t.lead} tone="paper">
            <div aria-hidden className="mt-8 hidden items-center gap-4 lg:flex">
              <span data-counter className="nums text-small font-semibold whitespace-nowrap text-graphite">
                {t.progressLabel.replace("{n}", "1").replace("{total}", String(total))}
              </span>
              <span className="h-0.5 flex-1 bg-paper-deep">
                <span data-progress className="block h-full origin-left bg-sector-ink" />
              </span>
            </div>
          </SectionHeading>

          <div className="mt-16">
            <ol
              data-track
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5 data-[rail=on]:flex data-[rail=on]:w-max data-[rail=on]:gap-6"
            >
              {t.steps.map((step, i) => (
                <li
                  key={step.title}
                  data-step
                  className="relative flex flex-col rounded-panel bg-white/70 p-7 ring-1 ring-[#c9ccd2] in-data-[rail=on]:w-[min(30rem,40vw)]"
                >
                  <span aria-hidden className="type-livery nums text-[4.5rem] leading-none text-sector-ink">
                    {i + 1}
                  </span>
                  <h3 className="type-wide mt-6 text-[1.35rem] leading-tight font-bold">{step.title}</h3>
                  <p className="mt-3 text-graphite">{step.text}</p>
                  <p className="mt-auto border-t border-[#c9ccd2] pt-4 text-small font-semibold">{step.tip}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

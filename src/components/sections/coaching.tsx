"use client";

import { useRef } from "react";
import { coachingComparison as cmp, coachingLosses, referenceLap, yourLap } from "@/data/coaching-lap";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatSeconds } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { CoachCard } from "./coach-card";
import { CoachingPricing } from "./coaching-pricing";
import { GhostDuel } from "./ghost-duel";
import { LapTelemetry } from "./lap-telemetry";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["coaching"]; locale: string };

const kmh = (v: number) => Math.round(v * 3.6);

export function Coaching({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Los carriles de telemetría se dibujan de izquierda a derecha con el scroll, como la vuelta.
        gsap.fromTo(
          "[data-lane]",
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            ease: "none",
            scrollTrigger: { trigger: "[data-telemetry]", start: "top 75%", end: "bottom 65%", scrub: 0.8 },
          },
        );
        gsap.from("[data-finding]", {
          opacity: 0,
          x: 40,
          stagger: 0.12,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-findings]", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const total = formatSeconds(cmp.total, locale);

  return (
    <section id="coaching" ref={root} aria-labelledby="coaching-title" className="surface-asphalt border-t border-line py-28 lg:py-36">
      <div className="shell">
        <SectionHeading eyebrow={t.eyebrow} id="coaching-title" title={t.title} lead={t.lead} />

        <div className="mt-16 grid gap-6 lg:grid-cols-12">
          <CoachCard t={t.coach} className="lg:col-span-4" />

          <div data-telemetry className="flex flex-col lg:col-span-8">
            <LapTelemetry t={t} locale={locale} className="flex-1" />
            <p className="mt-3 text-small text-fog">{t.sample}</p>
            <details className="mt-2 text-small">
              <summary className="cursor-pointer text-fog hover:text-chalk">{t.tableToggle}</summary>
              <table className="nums mt-3 w-full text-left">
                <thead className="text-fog">
                  <tr>
                    <th className="py-1.5 font-semibold">{t.table.corner}</th>
                    <th className="py-1.5 font-semibold">{t.table.you}</th>
                    <th className="py-1.5 font-semibold">{t.table.reference}</th>
                    <th className="py-1.5 text-right font-semibold">{t.table.loss}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {referenceLap.corners.map((c, i) => (
                    <tr key={c.at}>
                      <td className="py-1.5">{t.corner.replace("{n}", String(i + 1))}</td>
                      <td className="py-1.5">
                        {kmh(yourLap.corners[i].vmin)} {t.speedAxis}
                      </td>
                      <td className="py-1.5">
                        {kmh(c.vmin)} {t.speedAxis}
                      </td>
                      <td className="py-1.5 text-right">{formatSeconds(cmp.losses[i], locale, { signed: true })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>

          <div data-findings className="flex flex-col lg:col-span-7">
            <p className="type-wide text-h3 font-bold">{t.total.replace("{s}", total)}</p>
            <ol aria-labelledby="coaching-title" className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {coachingLosses.map((f, i) => (
                <li key={f.corner} data-finding className="cut-corner grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 bg-carbon p-5">
                  <h3 className="font-semibold">{t.corner.replace("{n}", String(f.corner + 1))}</h3>
                  <p className="nums type-livery row-span-2 self-center text-[1.6rem] leading-none text-brake">
                    {formatSeconds(f.loss, locale, { signed: true })}
                  </p>
                  <p className="text-small text-fog">{t.findings[i]}</p>
                </li>
              ))}
            </ol>
          </div>

          <GhostDuel
            t={t.duel}
            corner={coachingLosses[0].corner}
            loss={coachingLosses[0].loss}
            locale={locale}
            className="lg:col-span-5"
          />
        </div>

        <CoachingPricing t={t.pricing} locale={locale} />
      </div>
    </section>
  );
}

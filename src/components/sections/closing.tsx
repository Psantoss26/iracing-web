"use client";

import { useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { LogoMark, Wordmark } from "../logo";

type Props = { t: Dictionary["closing"]; footer: Dictionary["footer"]; nav: Dictionary["nav"] };

export function Closing({ t, footer, nav }: Props) {
  const root = useRef<HTMLElement>(null);

  // El titular se estira con el scroll, como el del hero al cargar.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-closing-title]",
          { "--wdth": 62, x: -60 },
          {
            "--wdth": 125,
            x: 0,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 25%", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <>
      <section ref={root} aria-labelledby="closing-title" className="surface-asphalt overflow-hidden py-32 lg:py-44">
        <LogoMark className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-[34rem] w-[34rem] text-carbon" />
        <div className="shell">
          <h2 id="closing-title" data-closing-title className="type-livery max-w-[12ch] text-display">
            {t.title}
          </h2>
          <p className="prose-measure mt-8 text-lead text-fog">{t.lead}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#configurador" className="btn btn-primary">
              {t.primary}
            </a>
            <a href="#setups" className="btn btn-ghost">
              {t.secondary}
            </a>
          </div>
        </div>
      </section>

      <footer className="surface-asphalt border-t border-line py-14">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Wordmark />
            <p className="mt-3 text-fog">{footer.tagline}</p>
          </div>
          <nav aria-label={footer.navLabel} className="lg:col-span-3">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
              {nav.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-fog transition-colors hover:text-chalk">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-3 text-small text-fog lg:col-span-5">
            <p>{footer.disclaimer}</p>
            <p>{footer.sample}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-small text-fog lg:col-span-12">
            <p>{footer.copyright}</p>
            <a href="#inicio" className="transition-colors hover:text-chalk">
              {footer.backToTop}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

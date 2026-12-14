"use client";

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Los titulares de sección ([data-heading]) se ensanchan hasta el ancho de rotulación al entrar en vista. */
export function HeadingReveal() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.utils.toArray<HTMLElement>("[data-heading]").forEach((el) => {
        gsap.fromTo(
          el,
          { "--wdth": 92, opacity: 0, x: -24 },
          {
            "--wdth": 125,
            opacity: 1,
            x: 0,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
      });
      // Las secciones fijadas (guía) cambian la altura de la página: recalcular tras montar.
      ScrollTrigger.refresh();
    });
    return () => mm.revert();
  });
  return null;
}

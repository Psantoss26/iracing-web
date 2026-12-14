"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { setScrollVelocity } from "@/lib/scroll-velocity";

/** Scroll suave sincronizado con GSAP. Con reduced-motion se queda el scroll nativo. */
export function SmoothScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({ anchors: { offset: -72 } });
      lenis.on("scroll", (instance: Lenis) => {
        ScrollTrigger.update();
        setScrollVelocity(instance.velocity);
      });
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33); // valores por defecto de GSAP
        lenis.destroy();
        setScrollVelocity(0);
      };
    });
    return () => mm.revert();
  }, []);

  return null;
}

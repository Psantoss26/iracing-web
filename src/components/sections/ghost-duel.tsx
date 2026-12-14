"use client";

import { useId, useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatSeconds } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { TopCar } from "./top-car";

type Props = {
  t: Dictionary["coaching"]["duel"];
  corner: number;
  loss: number;
  locale: string;
  className?: string;
};

// Horquilla a derechas: recta de frenada, curva y salida hacia la izquierda.
const LINE = "M20 64L236 64C340 64 372 132 352 190C336 236 290 250 232 250";
const REF_END = 52; // la referencia sale de la curva antes…
const YOU_END = 132; // …y tú te quedas detrás, en la misma trazada
const refPath = `${LINE}L${REF_END} 250`;
const youPath = `${LINE}L${YOU_END} 250`;

/**
 * Duelo con el coche fantasma: tu coche y el de referencia recorren la misma curva con el scroll
 * y el hueco crece donde pierdes. Con reduced-motion se queda en el final, con el hueco ya abierto.
 */
export function GhostDuel({ t, corner, loss, locale, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const gapRef = useRef<HTMLSpanElement>(null);
  const maskId = `${useId()}-trail`;
  const gap = formatSeconds(loss, locale, { signed: true });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const proxy = { s: 0 };
        const gapText = gapRef.current;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top 80%",
            end: "bottom 35%",
            scrub: 0.6,
          },
        });
        tl.to(
          "[data-ghost]",
          {
            motionPath: { path: refPath, autoRotate: true },
            duration: 1,
            immediateRender: true,
          },
          0,
        )
          // Tú frenas antes y pasas más lento por el vértice: el hueco se abre en la curva.
          .to(
            "[data-you]",
            {
              motionPath: { path: youPath, autoRotate: true },
              duration: 1,
              ease: "power1.in",
              immediateRender: true,
            },
            0,
          )
          .fromTo(
            proxy,
            { s: 0 },
            {
              s: loss,
              duration: 0.7,
              ease: "power2.in",
              onUpdate: () => {
                if (gapText)
                  gapText.textContent = formatSeconds(proxy.s, locale, {
                    signed: true,
                  });
              },
            },
            0.3,
          )
          .from("[data-trail]", { drawSVG: "0%", duration: 1 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`cut-corner flex flex-col justify-between bg-carbon p-5 ${className}`}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-small text-fog">{t.title.replace("{n}", String(corner + 1))}</p>
        <p className="nums text-small text-fog">
          {t.gap}{" "}
          <span ref={gapRef} className="type-livery text-[1.4rem] text-brake">
            {gap}
          </span>
        </p>
      </div>

      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label={t.label.replace("{n}", String(corner + 1)).replace("{s}", gap)}
        className="mt-3 w-full"
      >
        {/* Escapatoria de grava por fuera de la curva */}
        <path d="M250 30C392 34 420 150 392 220" stroke="#2a2620" strokeWidth="40" fill="none" strokeLinecap="round" opacity="0.8" />
        {/* Asfalto con sus líneas blancas */}
        <path d={refPath} stroke="#f2f3f5" strokeWidth="46" fill="none" opacity="0.85" />
        <path d={refPath} stroke="#26282f" strokeWidth="42" fill="none" />
        {/* Piano en el vértice, por dentro */}
        <path d="M296 96C318 118 326 150 320 180" stroke="#f2f3f5" strokeWidth="7" fill="none" />
        <path d="M296 96C318 118 326 150 320 180" stroke="var(--color-brake)" strokeWidth="7" strokeDasharray="7 7" fill="none" />
        {/* Carteles de frenada */}
        {[
          [150, "150"],
          [190, "100"],
          [224, "50"],
        ].map(([x, label]) => (
          <g key={label} transform={`translate(${x} 28)`}>
            <rect x="-11" y="-8" width="22" height="13" rx="1.5" fill="#f2f3f5" />
            <text y="2.5" textAnchor="middle" className="fill-ink text-[8px] font-bold">
              {label}
            </text>
          </g>
        ))}
        {/* Trazada ideal: discontinua, se descubre con una máscara para no pisar sus trazos */}
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <path data-trail d={refPath} stroke="#fff" strokeWidth="6" fill="none" />
        </mask>
        <path
          d={refPath}
          mask={`url(#${maskId})`}
          stroke="var(--color-sector)"
          strokeWidth="1.5"
          strokeDasharray="5 5"
          fill="none"
          opacity="0.55"
        />

        <g data-ghost transform={`translate(${REF_END} 250) rotate(180)`}>
          <g transform="scale(0.38)">
            <TopCar livery="var(--color-sector)" ghost />
          </g>
        </g>
        <g data-you transform={`translate(${YOU_END} 250) rotate(180)`}>
          <g transform="scale(0.38)">
            <TopCar livery="var(--color-pb-chart)" />
          </g>
        </g>
      </svg>

      <div className="mt-2 flex gap-5 text-small text-fog">
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full bg-pb-chart" />
          {t.you}
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full border border-dashed border-sector" />
          {t.ghost}
        </span>
      </div>
    </div>
  );
}

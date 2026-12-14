"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { STANDINGS_STEPS, standingsAt, YOU, YOU_NAME_KEY, type SectorMark } from "@/data/hero-timing";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { Flip } from "@/lib/gsap";
import { formatSeconds } from "@/lib/format";
import { useMotionOk } from "@/lib/use-motion-ok";

type Props = { t: Dictionary["hero"]["timing"]; locale: string };

const STEP_MS = 2600;
const LAST = STANDINGS_STEPS - 1;

const markClass: Record<NonNullable<SectorMark>, string> = {
  sector: "bg-sector",
  pb: "bg-pb",
  slow: "bg-slow",
};

/**
 * Torre de cronometraje al estilo de una retransmisión. Sin movimiento enseña la clasificación final;
 * con movimiento la reproduce una vez: marcas sectores y adelantas al tercero.
 */
export function TimingTower({ t, locale }: Props) {
  const motion = useMotionOk();
  const [played, setPlayed] = useState(0);
  const body = useRef<HTMLTableSectionElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  useEffect(() => {
    if (!motion) return;
    let current = 0;
    const id = window.setInterval(() => {
      current += 1;
      if (body.current) flipState.current = Flip.getState(body.current.querySelectorAll("[data-row]"));
      setPlayed(current);
      if (current >= LAST) window.clearInterval(id);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [motion]);

  const step = motion ? played : LAST;

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    const tween = Flip.from(state, { duration: 0.7, ease: "power3.inOut", targets: body.current?.querySelectorAll("[data-row]") });
    return () => {
      tween.kill();
    };
  }, [step]);

  const rows = standingsAt(step);


  return (
    <div className="cut-corner border border-line bg-asphalt/80 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5">
        <span className="type-wide text-small font-semibold text-chalk">{t.title}</span>
        <span className="flex items-center gap-2 text-small text-fog">
          <span aria-hidden="true" className="live-dot size-2 rounded-full bg-brake" />
          {t.live}
        </span>
      </div>
      <table aria-label={t.label} className="w-full border-collapse text-small">
        <thead className="sr-only">
          <tr>
            <th scope="col">{t.position}</th>
            <th scope="col">{t.driver}</th>
            <th scope="col">{t.sectors.join(" ")}</th>
            <th scope="col">{t.gap}</th>
          </tr>
        </thead>
        <tbody ref={body}>
          {rows.map((row, i) => {
            const you = row.id === YOU;
            return (
              <tr
                key={row.id}
                data-row
                data-flip-id={row.id}
                className={`border-b border-line/60 last:border-b-0 ${you ? "bg-sector/15" : ""}`}
              >
                <td className={`nums w-12 py-2 pl-4 font-semibold ${you ? "text-sector" : "text-fog"}`}>P{i + 1}</td>
                <td className="py-2">
                  <span className="flex items-center gap-2.5">
                    <span className="nums inline-block w-7 rounded-[3px] bg-chalk/10 py-0.5 text-center text-[0.75rem] font-semibold text-chalk">
                      {row.number}
                    </span>
                    <span className={you ? "font-semibold text-chalk" : "text-chalk/85"}>
                      {row.name ?? t[YOU_NAME_KEY]}
                    </span>
                  </span>
                </td>
                <td className="py-2">
                  <span className="flex gap-1">
                    {row.sectors.map((mark, s) => (
                      <span
                        key={s}
                        aria-label={`${t.sectors[s]} · ${t.tones[mark ?? "pending"]}`}
                        className={`block h-1.5 w-4 rounded-full transition-colors duration-500 ${mark ? markClass[mark] : "bg-line"}`}
                      />
                    ))}
                  </span>
                </td>
                <td className="nums py-2 pr-4 text-right text-chalk/85">
                  {row.gap === 0 ? t.leader : `+${formatSeconds(row.gap, locale)}`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { coachingComparison as cmp, coachingLosses, referenceLap, yourLap } from "@/data/coaching-lap";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatSeconds } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { GhostDuel } from "./ghost-duel";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["coaching"]; locale: string };

// Geometría del gráfico (unidades del viewBox)
const W = 1000;
const X0 = 48;
const X1 = 890;
const SPEED_TOP = 24;
const SPEED_BOTTOM = 300;
const DELTA_TOP = 336;
const DELTA_BOTTOM = 404;
const V_MIN = 60;
const V_MAX = 270;

const kmh = (v: number) => v * 3.6;
const x = (d: number) => X0 + (d / referenceLap.length) * (X1 - X0);
const ySpeed = (v: number) => SPEED_BOTTOM - ((kmh(v) - V_MIN) / (V_MAX - V_MIN)) * (SPEED_BOTTOM - SPEED_TOP);
const deltaMax = Math.max(...cmp.delta) * 1.1;
const yDelta = (s: number) => DELTA_BOTTOM - (s / deltaMax) * (DELTA_BOTTOM - DELTA_TOP);

const line = (values: number[], y: (v: number) => number) =>
  values.map((v, i) => `${i ? "L" : "M"}${x(cmp.distance[i]).toFixed(1)} ${y(v).toFixed(1)}`).join("");

const refPath = line(cmp.reference, ySpeed);
const youPath = line(cmp.you, ySpeed);
const deltaPath = line(cmp.delta, yDelta);
const deltaArea = `${deltaPath}L${X1} ${DELTA_BOTTOM}L${X0} ${DELTA_BOTTOM}Z`;
const SPEED_TICKS = [100, 150, 200, 250];

export function Coaching({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const kmhText = (v: number) => `${Math.round(kmh(v))} ${t.speedAxis}`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Las dos trazas se dibujan con el scroll, como si la vuelta pasara en directo.
        const tl = gsap.timeline({
          scrollTrigger: { trigger: "[data-chart]", start: "top 75%", end: "bottom 60%", scrub: 0.8 },
        });
        tl.from("[data-trace]", { drawSVG: "0%", ease: "none", duration: 1 }, 0)
          .from("[data-delta]", { drawSVG: "0%", ease: "none", duration: 1 }, 0)
          .from("[data-delta-area]", { opacity: 0, duration: 0.3 }, 0.7)
          .from("[data-trace-label]", { opacity: 0, duration: 0.1 }, 0.9);
        coachingLosses.forEach((_, i) => {
          tl.from(`[data-marker="${i}"]`, { opacity: 0, scale: 0.4, transformOrigin: "center", duration: 0.08 }, coachingLosses[i].at / referenceLap.length);
        });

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

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((vx - X0) / (X1 - X0)) * (cmp.distance.length - 1));
    setHover(i < 0 || i >= cmp.distance.length ? null : i);
  };

  const total = formatSeconds(cmp.total, locale);
  const hx = hover === null ? 0 : x(cmp.distance[hover]);

  return (
    <section id="coaching" ref={root} aria-labelledby="coaching-title" className="surface-asphalt border-t border-line py-28 lg:py-36">
      <div className="shell">
        <SectionHeading eyebrow={t.eyebrow} id="coaching-title" title={t.title} lead={t.lead} />

        <div className="mt-16 grid gap-12 xl:grid-cols-12">
          <figure data-chart className="xl:col-span-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-small text-fog">
              <LegendKey color="var(--color-pb-chart)" label={t.legend.you} />
              <LegendKey color="var(--color-sector)" label={t.legend.reference} />
            </div>

            <div className="relative mt-4">
              <svg
                viewBox={`0 0 ${W} 420`}
                role="img"
                aria-label={t.chartLabel}
                className="w-full touch-pan-y overflow-visible"
                onPointerMove={onMove}
                onPointerLeave={() => setHover(null)}
              >
                {SPEED_TICKS.map((v) => (
                  <g key={v}>
                    <line x1={X0} x2={X1} y1={ySpeed(v / 3.6)} y2={ySpeed(v / 3.6)} stroke="var(--color-line)" strokeWidth="1" />
                    <text x={X0 - 8} y={ySpeed(v / 3.6) + 4} textAnchor="end" className="fill-fog text-[13px]">
                      {v}
                    </text>
                  </g>
                ))}
                <text x={X0 - 8} y={SPEED_TOP - 8} textAnchor="end" className="fill-fog text-[13px]">
                  {t.speedAxis}
                </text>

                {coachingLosses.map((f, i) => (
                  <g key={f.corner} data-marker={i}>
                    <line x1={x(f.at)} x2={x(f.at)} y1={SPEED_TOP} y2={DELTA_BOTTOM} stroke="var(--color-fog)" strokeDasharray="3 5" opacity="0.5" />
                    <circle cx={x(f.at)} cy={SPEED_TOP} r="13" fill="var(--color-asphalt)" stroke="var(--color-fog)" />
                    <text x={x(f.at)} y={SPEED_TOP + 4.5} textAnchor="middle" className="nums fill-chalk text-[13px] font-semibold">
                      {f.corner + 1}
                    </text>
                  </g>
                ))}

                <path data-trace d={refPath} fill="none" stroke="var(--color-sector)" strokeWidth="2" strokeLinejoin="round" />
                <path data-trace d={youPath} fill="none" stroke="var(--color-pb-chart)" strokeWidth="2" strokeLinejoin="round" />
                <TraceLabel y={ySpeed(cmp.reference.at(-1)!)} color="var(--color-sector)" label={t.legend.reference} />
                <TraceLabel y={ySpeed(cmp.you.at(-1)!)} color="var(--color-pb-chart)" label={t.legend.you} />

                <line x1={X0} x2={X1} y1={DELTA_BOTTOM} y2={DELTA_BOTTOM} stroke="var(--color-line)" />
                <path data-delta-area d={deltaArea} fill="var(--color-brake)" opacity="0.14" />
                <path data-delta d={deltaPath} fill="none" stroke="var(--color-brake)" strokeWidth="2" />
                <text x={X1 + 8} y={yDelta(cmp.total) + 4} className="nums fill-chalk text-[13px] font-semibold">
                  +{total}
                </text>
                <text x={X0} y={DELTA_BOTTOM + 14} dominantBaseline="hanging" className="fill-fog text-[13px]">
                  {t.deltaAxis}
                </text>

                {hover !== null && (
                  <g pointerEvents="none">
                    <line x1={hx} x2={hx} y1={SPEED_TOP} y2={DELTA_BOTTOM} stroke="var(--color-chalk)" strokeWidth="1" />
                    <circle cx={hx} cy={ySpeed(cmp.reference[hover])} r="5" fill="var(--color-sector)" stroke="var(--color-asphalt)" strokeWidth="2" />
                    <circle cx={hx} cy={ySpeed(cmp.you[hover])} r="5" fill="var(--color-pb-chart)" stroke="var(--color-asphalt)" strokeWidth="2" />
                  </g>
                )}
              </svg>

              {hover !== null && (
                <div
                  className="pointer-events-none absolute top-8 z-10 min-w-44 rounded-panel bg-carbon/95 p-3 text-small shadow-lg ring-1 ring-line"
                  style={{
                    left: `${(hx / W) * 100}%`,
                    transform: hx > W * 0.6 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
                  }}
                >
                  <p className="nums text-fog">{new Intl.NumberFormat(locale).format(Math.round(cmp.distance[hover]))} m</p>
                  <TooltipRow color="var(--color-pb-chart)" label={t.legend.you} value={kmhText(cmp.you[hover])} />
                  <TooltipRow color="var(--color-sector)" label={t.legend.reference} value={kmhText(cmp.reference[hover])} />
                  <TooltipRow color="var(--color-brake)" label={t.deltaAxis} value={`${formatSeconds(cmp.delta[hover], locale, { signed: true })} s`} />
                </div>
              )}
            </div>
            <figcaption className="mt-4 text-small text-fog">{t.sample}</figcaption>

            <details className="mt-4 text-small">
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
                      <td className="py-1.5">{kmhText(yourLap.corners[i].vmin)}</td>
                      <td className="py-1.5">{kmhText(c.vmin)}</td>
                      <td className="py-1.5 text-right">{formatSeconds(cmp.losses[i], locale, { signed: true })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </figure>

          <div data-findings className="xl:col-span-4">
            <GhostDuel t={t.duel} corner={coachingLosses[0].corner} loss={coachingLosses[0].loss} locale={locale} />
            <p className="type-wide mt-10 text-h3 font-bold">{t.total.replace("{s}", total)}</p>
            <ol aria-labelledby="coaching-title" className="mt-8 space-y-4">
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
        </div>
      </div>
    </section>
  );
}

function LegendKey({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="h-0.5 w-6 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function TraceLabel({ y, color, label }: { y: number; color: string; label: string }) {
  return (
    <g data-trace-label>
      <circle cx={X1} cy={y} r="4" fill={color} />
      <text x={X1 + 10} y={y + 4.5} className="fill-chalk text-[14px] font-semibold">
        {label}
      </text>
    </g>
  );
}

function TooltipRow({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <p className="mt-1.5 flex items-center gap-2">
      <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
      <span className="text-fog">{label}</span>
      <span className="nums ml-auto pl-3 font-semibold text-chalk">{value}</span>
    </p>
  );
}

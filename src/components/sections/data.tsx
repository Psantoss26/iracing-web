"use client";

import { useRef } from "react";
import { calendar, calendarWeek, profile, ranking } from "@/data/driver-data";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatLapTime, formatSeconds } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["data"]; locale: string };

// Geometría del sparkline del iRating.
const W = 480;
const H = 150;
const PAD_X = 10;
const PAD_Y = 16;

function sparkline(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = (i: number) => PAD_X + (i / (values.length - 1)) * (W - PAD_X * 2);
  const y = (v: number) => H - PAD_Y - ((v - min) / (max - min)) * (H - PAD_Y * 2);
  const points = values.map((v, i) => ({ x: x(i), y: y(v), v }));
  const d = points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return { points, d };
}

export function DataPreview({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);
  const int = new Intl.NumberFormat(locale);
  const sr = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const minutes = new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "short" });

  const stats = [
    { key: "irating", label: t.profile.stats.irating, value: profile.irating, format: (n: number) => int.format(Math.round(n)) },
    {
      key: "sr",
      label: t.profile.stats.sr,
      value: profile.sr,
      format: (n: number) => `${profile.license} ${sr.format(n)}`,
    },
    { key: "starts", label: t.profile.stats.starts, value: profile.starts, format: (n: number) => int.format(Math.round(n)) },
    { key: "top5", label: t.profile.stats.top5, value: profile.top5, format: (n: number) => int.format(Math.round(n)) },
  ];

  const spark = sparkline(profile.trend);
  const last = spark.points[spark.points.length - 1];
  const leader = ranking[0].time;

  // Los contadores suben hasta su cifra, la línea del iRating se dibuja y el ranking entra fila a fila.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const counters = gsap.utils.toArray<HTMLElement>("[data-count]");
        counters.forEach((el) => {
          const stat = stats.find((s) => s.key === el.dataset.count)!;
          const state = { n: 0 };
          gsap.to(state, {
            n: stat.value,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: { trigger: "[data-profile]", start: "top 80%", once: true },
            onUpdate: () => {
              el.textContent = stat.format(state.n);
            },
          });
        });
        gsap.from("[data-spark-line]", {
          drawSVG: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-profile]", start: "top 80%", once: true },
        });
        gsap.from("[data-spark-dot]", {
          opacity: 0,
          scale: 0,
          transformOrigin: "50% 50%",
          duration: 0.4,
          stagger: 0.06,
          delay: 0.4,
          scrollTrigger: { trigger: "[data-profile]", start: "top 80%", once: true },
        });
        gsap.from("[data-rank-row]", {
          opacity: 0,
          x: -40,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: "[data-ranking]", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="datos" ref={root} aria-labelledby="data-title" className="surface-paper py-28 lg:py-36">
      <div className="shell">
        <SectionHeading id="data-title" title={t.title} lead={t.lead} tone="paper">
          <p className="mt-6 inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-paper-deep px-3 py-1.5 text-small font-semibold text-graphite">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
              <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 4.5v4M8 10.6v.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            {t.badge}
          </p>
        </SectionHeading>

        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calendario de la semana */}
          <div className="rounded-[var(--radius-panel)] bg-chalk p-6 lg:col-span-7 lg:p-8">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="type-wide text-h3 font-bold">{t.calendar.title}</h3>
              <p className="nums text-small text-graphite">{t.calendar.week.replace("{n}", String(calendarWeek))}</p>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[26rem] text-left">
                <thead>
                  <tr className="border-b border-paper-deep text-small text-graphite">
                    <th scope="col" className="py-2 pr-4 font-semibold">{t.calendar.columns.series}</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">{t.calendar.columns.track}</th>
                    <th scope="col" className="py-2 text-right font-semibold">{t.calendar.columns.next}</th>
                  </tr>
                </thead>
                <tbody>
                  {calendar.map((row) => (
                    <tr key={row.series} className="border-b border-paper-deep last:border-0">
                      <th scope="row" className="py-3.5 pr-4 font-semibold">{row.series}</th>
                      <td className="py-3.5 pr-4 text-graphite">{row.track}</td>
                      <td className="nums py-3.5 text-right font-semibold">{minutes.format(row.nextMinutes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Perfil del piloto */}
          <div data-profile className="rounded-[var(--radius-panel)] bg-ink p-6 text-chalk lg:col-span-5 lg:p-8">
            <h3 className="type-wide text-h3 font-bold">{t.profile.title}</h3>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
              {stats.map((s) => (
                <div key={s.key}>
                  <dt className="text-small text-fog">{s.label}</dt>
                  <dd className="nums type-wide mt-1 text-[1.9rem] leading-none font-bold">
                    <span className="sr-only">{s.format(s.value)}</span>
                    <span aria-hidden="true" data-count={s.key}>
                      {s.format(s.value)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <figure className="mt-8">
              <figcaption className="text-small text-fog">{t.profile.trend}</figcaption>
              <svg viewBox={`0 0 ${W} ${H + 8}`} role="img" aria-label={t.profile.trend} className="mt-3 w-full overflow-visible">
                <line x1={PAD_X} x2={W - PAD_X} y1={H - 2} y2={H - 2} stroke="var(--color-line)" strokeWidth="1" />
                <path
                  data-spark-line
                  d={spark.d}
                  fill="none"
                  stroke="var(--color-pb)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {spark.points.map((p, i) => (
                  <g key={i} data-spark-dot>
                    <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
                    <circle cx={p.x} cy={p.y} r="4" fill="var(--color-pb)" stroke="var(--color-ink)" strokeWidth="2" />
                    <title>{int.format(p.v)}</title>
                  </g>
                ))}
                <text x={last.x} y={last.y - 14} textAnchor="end" className="nums fill-chalk text-[15px] font-semibold">
                  {int.format(last.v)}
                </text>
              </svg>
            </figure>
          </div>

          {/* Ranking por circuito */}
          <div data-ranking className="rounded-[var(--radius-panel)] bg-chalk p-6 lg:col-span-12 lg:p-8">
            <h3 className="type-wide text-h3 font-bold">{t.ranking.title}</h3>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[30rem] text-left">
                <caption className="mb-4 text-left text-small text-graphite">{t.ranking.caption}</caption>
                <thead>
                  <tr className="border-b border-paper-deep text-small text-graphite">
                    <th scope="col" className="w-16 py-2 pr-4 font-semibold">{t.ranking.columns.pos}</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">{t.ranking.columns.driver}</th>
                    <th scope="col" className="py-2 pr-4 text-right font-semibold">{t.ranking.columns.time}</th>
                    <th scope="col" className="py-2 text-right font-semibold">{t.ranking.columns.gap}</th>
                  </tr>
                </thead>
                <tbody>
                  {ranking.map((row, i) => (
                    <tr key={row.driver} data-rank-row className="border-b border-paper-deep last:border-0">
                      <td className="nums py-3.5 pr-4">
                        <span
                          className={`inline-grid h-8 w-8 place-items-center font-bold ${
                            i === 0 ? "cut-corner bg-sector-ink text-paper" : "text-graphite"
                          }`}
                        >
                          {i + 1}
                        </span>
                      </td>
                      <th scope="row" className="py-3.5 pr-4 font-semibold">{row.driver}</th>
                      <td className="nums py-3.5 pr-4 text-right font-semibold">{formatLapTime(row.time, locale)}</td>
                      <td className="nums py-3.5 text-right text-graphite">
                        {i === 0 ? "—" : formatSeconds(row.time - leader, locale, { signed: true })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

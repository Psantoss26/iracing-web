"use client";

import { useState } from "react";
import { coachingChannels as ch, coachingComparison as cmp, coachingLosses, referenceLap } from "@/data/coaching-lap";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatLapTime, formatSeconds } from "@/lib/format";

type Props = { t: Dictionary["coaching"]; locale: string; className?: string };

const W = 1000;
const kmh = (v: number) => v * 3.6;
const deltaMax = Math.max(...cmp.delta) * 1.15;

type Lane = {
  key: keyof Dictionary["coaching"]["channels"];
  /** Alto del carril en px. */
  height: number;
  min: number;
  max: number;
  you: number[];
  reference?: number[];
  format: (v: number) => string;
};

/**
 * Comparador al estilo de Garage 61: un carril por canal, todos sobre la misma distancia y con
 * un cursor común. Arriba van los tiempos de las dos vueltas y los números de curva.
 */
export function LapTelemetry({ t, locale, className = "" }: Props) {
  const [cursor, setCursor] = useState<number | null>(null);
  const last = cmp.distance.length - 1;
  const num = (v: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(v);

  const lanes: Lane[] = [
    {
      key: "speed",
      height: 132,
      min: 60,
      max: 270,
      you: cmp.you.map(kmh),
      reference: cmp.reference.map(kmh),
      format: (v) => `${num(v)} ${t.units.speed}`,
    },
    { key: "throttle", height: 52, min: 0, max: 100, you: ch.you.throttle, reference: ch.reference.throttle, format: (v) => `${num(v)} ${t.units.pedal}` },
    { key: "brake", height: 52, min: 0, max: 100, you: ch.you.brake, reference: ch.reference.brake, format: (v) => `${num(v)} ${t.units.pedal}` },
    {
      key: "steering",
      height: 64,
      min: -90,
      max: 90,
      you: ch.you.steering,
      reference: ch.reference.steering,
      format: (v) => `${num(v)}${t.units.steering}`,
    },
    {
      key: "delta",
      height: 64,
      min: 0,
      max: deltaMax,
      you: cmp.delta,
      format: (v) => `${formatSeconds(v, locale, { signed: true })} ${t.units.delta}`,
    },
  ];

  const at = cursor ?? last;
  const pct = (i: number) => `${(cmp.distance[i] / referenceLap.length) * 100}%`;

  const fromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - box.left) / box.width;
    setCursor(f < 0 || f > 1 ? null : Math.round(f * last));
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 4;
    if (e.key === "ArrowRight") setCursor(Math.min(last, (cursor ?? -step) + step));
    else if (e.key === "ArrowLeft") setCursor(Math.max(0, (cursor ?? last + step) - step));
    else if (e.key === "Escape") setCursor(null);
    else return;
    e.preventDefault();
  };

  return (
    <div role="group" aria-label={t.chartLabel} className={`cut-corner flex flex-col bg-[#15171b] ring-1 ring-line ${className}`}>
      {/* Cabecera: las dos vueltas, como en la lista de vueltas de Garage 61 */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line px-4 py-3 sm:px-5">
        <LapChip color="var(--color-pb-chart)" label={t.legend.you} time={formatLapTime(cmp.lapTime.you, locale)} />
        <LapChip color="var(--color-sector)" label={t.legend.reference} time={formatLapTime(cmp.lapTime.reference, locale)} />
        <p className="nums ml-auto text-small font-semibold text-brake">
          {formatSeconds(cmp.total, locale, { signed: true })} {t.units.delta}
        </p>
      </div>

      <div className="flex flex-1 flex-col px-4 pt-2 pb-4 sm:px-5">
        <div className="grid grid-cols-[5.5rem_1fr] gap-x-3 sm:grid-cols-[7.5rem_1fr]">
          <p className="nums self-end pb-1 text-[0.7rem] text-fog">
            {num(Math.round(cmp.distance[at]))} m
          </p>
          {/* Números de curva sobre la distancia */}
          <div aria-hidden className="relative h-7">
            {referenceLap.corners.map((c, i) => {
              const finding = coachingLosses.some((f) => f.corner === i);
              return (
                <span
                  key={c.at}
                  className={`nums absolute top-1 grid size-5 -translate-x-1/2 place-items-center rounded-full text-[0.65rem] font-semibold ${
                    finding ? "bg-brake text-asphalt" : "text-fog ring-1 ring-line"
                  }`}
                  style={{ left: `${(c.at / referenceLap.length) * 100}%` }}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
        </div>

        <div className="relative flex flex-1 flex-col">
          {lanes.map((lane) => (
            <div key={lane.key} className="grid grid-cols-[5.5rem_1fr] gap-x-3 border-t border-line/70 sm:grid-cols-[7.5rem_1fr]">
              <div className="py-1.5">
                <p className="text-[0.7rem] font-semibold tracking-wide text-fog uppercase">{t.channels[lane.key]}</p>
                <p className="nums text-[0.75rem] font-semibold text-pb-chart">{lane.format(lane.you[at])}</p>
                {lane.reference && <p className="nums text-[0.75rem] text-sector">{lane.format(lane.reference[at])}</p>}
              </div>
              <LaneChart lane={lane} label={t.channels[lane.key]} />
            </div>
          ))}

          {/* Capa del cursor: tapa los gráficos y deja la columna de lecturas libre */}
          <div
            tabIndex={0}
            aria-label={t.chartLabel}
            className="absolute inset-y-0 right-0 left-[calc(5.5rem+0.75rem)] cursor-crosshair touch-pan-y outline-offset-4 sm:left-[calc(7.5rem+0.75rem)]"
            onPointerMove={fromPointer}
            onPointerDown={fromPointer}
            onPointerLeave={() => setCursor(null)}
            onKeyDown={onKey}
            onBlur={() => setCursor(null)}
          >
            {cursor !== null && (
              <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-chalk/80" style={{ left: pct(cursor) }} />
            )}
          </div>
        </div>
      </div>

      <p className="border-t border-line px-4 py-3 text-small text-fog sm:px-5">{t.tool}</p>
    </div>
  );
}

function LaneChart({ lane, label }: { lane: Lane; label: string }) {
  const y = (v: number) => lane.height - 4 - ((v - lane.min) / (lane.max - lane.min)) * (lane.height - 8);
  const path = (values: number[]) =>
    values.map((v, i) => `${i ? "L" : "M"}${((i / (values.length - 1)) * W).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const you = path(lane.you);
  const zero = y(lane.min < 0 ? 0 : lane.min);

  return (
    <svg
      data-lane
      viewBox={`0 0 ${W} ${lane.height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className="block w-full"
      style={{ height: lane.height }}
    >
      {lane.min < 0 && <line x1={0} x2={W} y1={zero} y2={zero} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />}
      {lane.key === "delta" && <path d={`${you}L${W} ${zero}L0 ${zero}Z`} fill="var(--color-brake)" opacity="0.16" />}
      {lane.reference && (
        <path d={path(lane.reference)} fill="none" stroke="var(--color-sector)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      )}
      <path
        d={you}
        fill="none"
        stroke={lane.key === "delta" ? "var(--color-brake)" : "var(--color-pb-chart)"}
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function LapChip({ color, label, time }: { color: string; label: string; time: string }) {
  return (
    <p className="flex items-center gap-2.5">
      <span aria-hidden className="h-3 w-1 rounded-full" style={{ background: color }} />
      <span className="text-small text-fog">{label}</span>
      <span className="nums font-semibold">{time}</span>
    </p>
  );
}

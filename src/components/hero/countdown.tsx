"use client";

import { useSyncExternalStore } from "react";
import { nextWeeklyReset, splitDuration } from "@/lib/countdown";

type Props = {
  label: string;
  units: { days: string; hours: string; minutes: string; seconds: string };
};

function subscribeToClock(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

const readClock = () => Math.floor(Date.now() / 1000);

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ label, units }: Props) {
  // La hora se lee solo en el navegador: en el servidor no hay «ahora» que valga.
  const seconds = useSyncExternalStore(subscribeToClock, readClock, () => null);
  const now = seconds === null ? null : new Date(seconds * 1000);

  const target = now ? nextWeeklyReset(now) : null;
  const left = now && target ? splitDuration(target.getTime() - now.getTime()) : null;

  const parts: [number | null, string][] = [
    [left?.days ?? null, units.days],
    [left?.hours ?? null, units.hours],
    [left?.minutes ?? null, units.minutes],
    [left?.seconds ?? null, units.seconds],
  ];

  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-small text-fog">
      <span>{label}</span>
      <time
        dateTime={target?.toISOString()}
        className="nums type-wide text-body font-semibold text-chalk"
        suppressHydrationWarning
      >
        {parts.map(([value, unit], i) => (
          <span key={unit} className={i === 0 ? "" : "ml-2"}>
            {value === null ? "––" : i === 0 ? value : pad(value)}
            <span className="ml-0.5 font-normal text-fog">{unit}</span>
          </span>
        ))}
      </time>
    </p>
  );
}

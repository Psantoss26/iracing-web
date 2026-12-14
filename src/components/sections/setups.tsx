"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { publicSetups, SETUP_CLASSES, type PublicSetup, type SetupClass, type Weather } from "@/data/setups";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { Flip, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { RaceStrip } from "./race-strip";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["setups"]; locale: string };
type Filter = SetupClass | "all";

/** Parciales de la primera hoja (Spa): suman su tiempo de vuelta. */
export const STRIP_SECTORS = [41.212, 58.406, 38.266] as const;

const kindTone: Record<PublicSetup["kind"], string> = {
  race: "bg-ink text-paper",
  qualy: "bg-sector-ink text-paper",
  wet: "bg-paper-deep text-ink",
};

export function Setups({ t, locale }: Props) {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const flipState = useRef<Flip.FlipState | null>(null);

  const visible = publicSetups.filter((s) => filter === "all" || s.class === filter);

  // Las hojas se reparten sobre la mesa la primera vez que entran en vista.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-sheet]", {
          opacity: 0,
          y: 80,
          rotation: () => gsap.utils.random(-7, 7),
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: { trigger: "[data-sheets]", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Al filtrar, las hojas que quedan se recolocan desde donde estaban.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !root.current) return;
    flipState.current = null;
    Flip.from(state, {
      targets: root.current.querySelectorAll("[data-sheet]"),
      duration: 0.7,
      ease: "expo.inOut",
      stagger: 0.03,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.2 }),
    });
  }, [filter]);

  const choose = (next: Filter) => {
    if (next === filter) return;
    if (root.current && window.matchMedia(MOTION_OK).matches) {
      flipState.current = Flip.getState(root.current.querySelectorAll("[data-sheet]"));
    }
    setFilter(next);
  };

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: t.all },
    ...SETUP_CLASSES.map((c) => ({ value: c, label: t.classes[c] })),
  ];

  return (
    <section id="setups" ref={root} aria-labelledby="setups-title" className="surface-paper py-28 lg:py-36">
      <div className="shell">
        <SectionHeading eyebrow={t.eyebrow} id="setups-title" title={t.title} lead={t.lead} tone="paper" />
        <RaceStrip t={t.strip} track={publicSetups[0].track} sectors={STRIP_SECTORS} locale={locale} />

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label={t.filterLabel} className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => choose(f.value)}
                className="min-h-11 rounded-control px-4 text-small font-semibold shadow-[inset_0_0_0_1px_#b8bcc4] transition-colors hover:shadow-[inset_0_0_0_1px_var(--color-graphite)] aria-pressed:bg-ink aria-pressed:text-paper aria-pressed:shadow-none"
              >
                {f.label}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="nums text-small text-graphite">
            {t.count.replace("{n}", String(visible.length))}
          </p>
        </div>

        <ul data-sheets className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {publicSetups.map((s) => (
            <li key={s.id} data-sheet data-flip-id={s.id} hidden={!visible.includes(s)}>
              <SetupSheet setup={s} t={t} locale={locale} />
            </li>
          ))}
        </ul>

        <p className="mt-8 text-small text-graphite">{t.sample}</p>
      </div>
    </section>
  );
}

function SetupSheet({ setup: s, t, locale }: { setup: PublicSetup; t: Dictionary["setups"]; locale: string }) {
  const carId = `sheet-${s.id}-car`;
  const trackId = `sheet-${s.id}-track`;
  const c = s.conditions;
  const conditions = [
    { key: "trackTemp", icon: <TrackTempIcon />, value: `${c.trackTemp} °C` },
    { key: "airTemp", icon: <AirTempIcon />, value: `${c.airTemp} °C` },
    { key: "weather", icon: <WeatherIcon weather={c.weather} />, value: `${t.weather[c.weather]} · ${t.time[c.time]}` },
    { key: "rubber", icon: <RubberIcon />, value: t.rubber[c.rubber] },
  ] as const;

  return (
    <article
      aria-labelledby={`${carId} ${trackId}`}
      className="group flex h-full flex-col overflow-hidden rounded-panel bg-white/80 ring-1 ring-[#c9ccd2] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgb(21_22_26/0.45)] hover:ring-graphite"
    >
      {/* Estudio: foco desde arriba, suelo con reflejo y el render de iRacing sin fondo encima. */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#3a3d46_0%,#1b1c21_55%,#121317_100%)]">
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[38%] bg-linear-to-b from-white/[0.06] to-transparent [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-[38%] h-px bg-linear-to-r from-transparent via-white/15 to-transparent"
        />
        <div
          aria-hidden
          className="absolute bottom-[9%] left-1/2 h-[14%] w-[78%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-xl"
        />
        <Image
          src={s.render}
          alt=""
          width={480}
          height={240}
          sizes="(min-width: 1280px) 26rem, (min-width: 640px) 45vw, 92vw"
          className="absolute inset-x-[3%] bottom-[6%] h-auto w-[94%] transition-transform duration-500 ease-out group-hover:-translate-x-1.5 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <span className="cut-corner bg-paper/10 px-2.5 py-1 text-small font-semibold text-paper ring-1 ring-white/15 backdrop-blur-sm">
            {t.classes[s.class]}
          </span>
          <span className={`rounded-control px-2 py-1 text-small font-semibold ${kindTone[s.kind]}`}>{t.kinds[s.kind]}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 id={carId} className="type-livery mb-3 text-[1.35rem] leading-tight">
          {s.car}
        </h3>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <p id={trackId} className="type-wide text-[1.15rem] leading-tight font-bold">
              {s.track}
            </p>
            <p className="mt-0.5 text-small text-graphite">{s.layout}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-small text-graphite">{t.lapTime}</p>
            <p className="nums type-livery text-[1.75rem] leading-none text-sector-ink">{s.lapTime}</p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-control bg-[#c9ccd2]">
          {conditions.map((item) => (
            <div key={item.key} className="flex items-center gap-2.5 bg-paper px-3 py-2.5">
              <span aria-hidden className="text-graphite">
                {item.icon}
              </span>
              <div className="min-w-0">
                <dt className="text-small text-graphite">{t.conditions[item.key]}</dt>
                <dd className="nums font-semibold text-balance">{item.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-1 pt-5">
          <p className="text-small text-graphite">
            {t.by} {s.author} · <span className="nums">{new Intl.NumberFormat(locale).format(s.downloads)}</span> {t.downloads}
          </p>
          <p className="shrink-0 text-[0.75rem] text-graphite">{t.render}</p>
        </div>
      </div>
    </article>
  );
}

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function TrackTempIcon() {
  return (
    <svg {...iconProps}>
      <path d="M10 4a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0Z" />
      <path d="M12 9v7" />
      <path d="M3 21h18" strokeDasharray="2 2" />
    </svg>
  );
}

function AirTempIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 8h10a3 3 0 1 0-3-3" />
      <path d="M3 12h15a3 3 0 1 1-3 3" />
      <path d="M3 16h7" />
    </svg>
  );
}

function WeatherIcon({ weather }: { weather: Weather }) {
  if (weather === "sun")
    return (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  return (
    <svg {...iconProps}>
      <path d="M7 17a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 9a3.5 3.5 0 0 1 0 8Z" />
      {weather === "rain" && <path d="M8 20l-1 2M12 20l-1 2M16 20l-1 2" />}
    </svg>
  );
}

function RubberIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </svg>
  );
}

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { publicSetups, SETUP_CLASSES, type PublicSetup, type SetupClass } from "@/data/setups";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { Flip, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { SectionHeading } from "./section-heading";

type Props = { t: Dictionary["setups"]; locale: string };
type Filter = SetupClass | "all";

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
        <SectionHeading id="setups-title" title={t.title} lead={t.lead} tone="paper" />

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

        <ul data-sheets className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
  const titleId = `sheet-${s.id}`;
  const rows = Object.entries(s.values) as [keyof PublicSetup["values"], string][];

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col rounded-panel bg-white/70 p-6 ring-1 ring-[#c9ccd2] transition-[box-shadow] hover:ring-graphite"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 id={titleId} className="type-wide text-[1.3rem] leading-tight font-bold">
            {s.track}
          </h3>
          <p className="mt-1 text-small text-graphite">{s.car}</p>
        </div>
        <span className={`shrink-0 rounded-control px-2 py-1 text-small font-semibold ${kindTone[s.kind]}`}>
          {t.kinds[s.kind]}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-control bg-[#c9ccd2]">
        {rows.map(([key, value]) => (
          <div key={key} className="bg-paper px-3 py-2.5">
            <dt className="text-small text-graphite">{t.values[key]}</dt>
            <dd className="nums text-[1.15rem] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <p className="text-small text-graphite">{t.balance.label}</p>
        <div
          role="meter"
          aria-label={t.balance.label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(s.balance * 100)}
          aria-valuetext={s.balance < 0.5 ? t.balance.stable : t.balance.agile}
          className="relative mt-2 h-1.5 rounded-full bg-paper-deep"
        >
          <span
            className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sector-ink ring-2 ring-paper"
            style={{ left: `${s.balance * 100}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-small text-graphite">
          <span>{t.balance.stable}</span>
          <span>{t.balance.agile}</span>
        </div>
      </div>

      <div className="mt-auto flex items-end justify-between gap-4 border-t border-[#c9ccd2] pt-5">
        <div>
          <p className="text-small text-graphite">{t.lapTime}</p>
          <p className="nums type-wide text-[1.4rem] font-bold">{s.lapTime}</p>
        </div>
        <p className="text-right text-small text-graphite">
          {t.by} {s.author}
          <br />
          <span className="nums">{new Intl.NumberFormat(locale).format(s.downloads)}</span> {t.downloads}
        </p>
      </div>
    </article>
  );
}

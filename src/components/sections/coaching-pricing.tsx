"use client";

import { useId, useState } from "react";
import { BOOKING_EMAIL, coachingPlans, MAX_HOURS, rateTiers } from "@/data/coaching-plans";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { quote } from "@/lib/coaching-price";

type Props = { t: Dictionary["coaching"]["pricing"]; locale: string };

/** Planes por horas y una calculadora para elegir cuántas. */
export function CoachingPricing({ t, locale }: Props) {
  const titleId = useId();
  const [hours, setHours] = useState(3);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format;
  const bookHref = (n: number) => `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(t.mailSubject.replace("{n}", String(n)))}`;
  const q = quote(rateTiers, hours, MAX_HOURS);

  return (
    <section aria-labelledby={titleId} className="mt-20 lg:mt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h3 id={titleId} className="type-wide text-h2 font-bold">
          {t.title}
        </h3>
        <p className="max-w-md text-fog">{t.lead}</p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <ul aria-label={t.plansLabel} className="grid gap-6 md:grid-cols-3 lg:col-span-8">
          {coachingPlans.map((plan, i) => {
            const p = quote(rateTiers, plan.hours);
            const text = t.plans[i];
            return (
              <li
                key={plan.hours}
                className={`cut-corner flex flex-col p-6 ring-1 ${plan.featured ? "bg-carbon ring-sector" : "bg-carbon/60 ring-line"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="nums text-small font-semibold text-fog">{t.hours.replace("{n}", String(plan.hours))}</p>
                  {plan.featured && (
                    <p className="rounded-full bg-sector px-2.5 py-0.5 text-[0.7rem] font-semibold text-asphalt">{t.featured}</p>
                  )}
                </div>
                <h4 className="type-wide mt-1 text-[1.25rem] font-bold">{text.name}</h4>
                <p className="mt-2 text-small text-fog">{text.blurb}</p>
                <p className="nums type-livery mt-6 text-[2.5rem] leading-none">{money(p.total)}</p>
                <p className="nums mt-2 text-small text-chalk/80">
                  {t.perHour.replace("{p}", money(p.rate))}
                  {p.saving > 0 && <span className="ml-2 text-pb-chart">· {t.saving.replace("{p}", money(p.saving))}</span>}
                </p>
                <ul className="mt-6 space-y-2 border-t border-line pt-5 text-small">
                  {text.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-sector" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <a href={bookHref(plan.hours)} className={`btn ${plan.featured ? "btn-primary" : "btn-ghost"}`}>
                    {t.book}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="cut-corner flex flex-col bg-carbon/60 p-6 ring-1 ring-line lg:col-span-4">
          <h4 className="type-wide text-[1.25rem] font-bold">{t.calculator.title}</h4>
          <label className="mt-6 block">
            <span className="flex items-baseline justify-between text-small text-fog">
              {t.calculator.label}
              <span className="nums text-h3 font-bold text-chalk">{t.hours.replace("{n}", String(q.hours))}</span>
            </span>
            <input
              type="range"
              min={1}
              max={MAX_HOURS}
              step={1}
              value={hours}
              aria-label={t.calculator.label}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-3 w-full accent-sector"
            />
          </label>
          <output role="status" className="mt-6 block border-t border-line pt-5">
            <span className="flex items-baseline justify-between">
              <span className="text-small text-fog">{t.calculator.total}</span>
              <span className="nums type-livery text-[2.25rem] leading-none">{money(q.total)}</span>
            </span>
            <span className="mt-2 flex items-baseline justify-between text-small">
              <span className="text-fog">{t.calculator.rate}</span>
              <span className="nums">
                {money(q.rate)}
                {q.saving > 0 && <span className="ml-2 text-pb-chart">· {t.saving.replace("{p}", money(q.saving))}</span>}
              </span>
            </span>
            <span className="mt-4 block text-small text-chalk/80">
              {q.next
                ? t.calculator.next.replace("{n}", String(q.next.hoursLeft)).replace("{p}", money(q.next.rate))
                : t.calculator.best}
            </span>
          </output>
          <div className="mt-auto pt-8">
            <a href={bookHref(q.hours)} className="btn btn-primary">
              {t.calculator.book.replace("{n}", String(q.hours))}
            </a>
          </div>
        </div>
      </div>
      <p className="mt-4 text-small text-fog">{t.note}</p>
    </section>
  );
}

import Image from "next/image";
import { useId } from "react";
import type { Dictionary } from "@/i18n/dictionaries/es";

type Props = { t: Dictionary["coaching"]["coach"]; className?: string };

/** Quién da el coaching y cómo es una sesión: foto arriba, los cuatro pasos debajo. */
export function CoachCard({ t, className = "" }: Props) {
  const id = useId();
  return (
    <figure aria-labelledby={id} className={`cut-corner flex flex-col overflow-hidden bg-carbon ring-1 ring-line ${className}`}>
      <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-64 lg:flex-1">
        <Image
          src="/crew/coach-simulador.webp"
          alt={t.alt}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover"
          style={{ objectPosition: t.focus }}
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-carbon)_2%,transparent_55%)]" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <p className="text-small font-semibold text-sector">{t.role}</p>
          <h3 id={id} className="type-wide mt-1 text-h3 font-bold">
            {t.name}
          </h3>
        </div>
      </div>

      <figcaption className="p-5 pt-3 sm:p-6 sm:pt-3">
        <p className="text-small text-chalk/80">{t.intro}</p>
        <ol className="mt-5 space-y-3.5">
          {t.steps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[1.75rem_1fr] gap-x-3">
              <span className="nums grid size-7 place-items-center rounded-full text-[0.75rem] font-semibold text-chalk ring-1 ring-line">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold">{step.title}</p>
                <p className="text-small text-fog">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <a
          href={t.creditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block text-[0.7rem] text-fog underline-offset-4 hover:text-chalk hover:underline"
        >
          {t.credit}
        </a>
      </figcaption>
    </figure>
  );
}

type Props = { id: string; eyebrow: string; title: string; lead: string; tone?: "asphalt" | "paper"; children?: React.ReactNode };

/** Título y entradilla de sección: rótulo numerado y titular de rotulación a la izquierda, entradilla a la derecha. */
export function SectionHeading({ id, eyebrow, title, lead, tone = "asphalt", children }: Props) {
  return (
    <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <p className={`type-wide mb-4 flex items-center gap-3 text-small font-bold tracking-[0.18em] uppercase ${tone === "paper" ? "text-sector-ink" : "text-sector"}`}>
          <span aria-hidden className="h-0.5 w-8 bg-current" />
          {eyebrow}
        </p>
        <h2 id={id} data-heading className="type-livery max-w-[16ch] text-h2">
          {title}
        </h2>
      </div>
      <div className="lg:col-span-5">
        <p className={`prose-measure text-lead ${tone === "paper" ? "text-graphite" : "text-fog"}`}>{lead}</p>
        {children}
      </div>
    </header>
  );
}

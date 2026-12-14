type Props = { id: string; title: string; lead: string; tone?: "asphalt" | "paper"; children?: React.ReactNode };

/** Título y entradilla de sección: titular de rotulación a la izquierda, entradilla debajo. */
export function SectionHeading({ id, title, lead, tone = "asphalt", children }: Props) {
  return (
    <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
      <h2 id={id} data-heading className="type-livery max-w-[16ch] text-h2 lg:col-span-7">
        {title}
      </h2>
      <div className="lg:col-span-5">
        <p className={`prose-measure text-lead ${tone === "paper" ? "text-graphite" : "text-fog"}`}>{lead}</p>
        {children}
      </div>
    </header>
  );
}

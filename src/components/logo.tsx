/** Marca: un paralelogramo con una muesca de una décima. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M4 24 L11 8 H28 L21 24 Z" fill="currentColor" />
      <path d="M15.6 24 L18.4 17.6 H22.8 L20 24 Z" fill="var(--color-asphalt)" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-7 w-7 text-sector" />
      <span className="type-livery text-[1.35rem] leading-none">Tenthwise</span>
    </span>
  );
}

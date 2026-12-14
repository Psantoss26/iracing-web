/** Precio por hora que se aplica a partir de `from` horas. */
export type RateTier = { from: number; rate: number };

export type Quote = {
  hours: number;
  rate: number;
  total: number;
  /** Lo que te ahorras frente a pagar todas las horas a la tarifa base. */
  saving: number;
  /** Cuántas horas faltan para el siguiente tramo y su precio; null en el último. */
  next: { hoursLeft: number; rate: number } | null;
};

/** Presupuesto de `hours` horas: todas al precio del tramo más alto que alcanzan. `tiers` va de menos a más horas. */
export function quote(tiers: RateTier[], hours: number, maxHours = 20): Quote {
  const h = Math.min(maxHours, Math.max(1, Math.round(hours)));
  const index = tiers.findLastIndex((t) => h >= t.from);
  const { rate } = tiers[index];
  const following = tiers[index + 1];
  return {
    hours: h,
    rate,
    total: h * rate,
    saving: h * (tiers[0].rate - rate),
    next: following ? { hoursLeft: following.from - h, rate: following.rate } : null,
  };
}

import type { RateTier } from "@/lib/coaching-price";

/** Precio por hora según las horas que reservas. Cifras de ejemplo. */
export const rateTiers: RateTier[] = [
  { from: 1, rate: 35 },
  { from: 5, rate: 30 },
  { from: 10, rate: 26 },
];

/** Los planes que se enseñan como tarjetas, en el orden de `coaching.pricing.plans`. */
export const coachingPlans = [
  { hours: 1, featured: false },
  { hours: 5, featured: true },
  { hours: 10, featured: false },
] as const;

/** Tope de la calculadora de horas. */
export const MAX_HOURS = 20;

/** Dirección de contacto de ejemplo para reservar. */
export const BOOKING_EMAIL = "coaching@tenthwise.example";

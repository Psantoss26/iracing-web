/** Coches cerca de ti en el relativo de ejemplo. `gap` en segundos: negativo = por delante. */
export type RelativeCar = {
  number: string;
  name: string;
  license: "A" | "B" | "C";
  rating: number;
  gap: number;
  you?: boolean;
};

export const relativeCars: RelativeCar[] = [
  { number: "17", name: "E. Lindqvist", license: "A", rating: 3420, gap: -4.812 },
  { number: "8", name: "R. Takahashi", license: "A", rating: 3105, gap: -2.367 },
  { number: "44", name: "C. Moreau", license: "B", rating: 2890, gap: -0.874 },
  { number: "21", name: "Tú", license: "B", rating: 2754, gap: 0, you: true },
  { number: "5", name: "J. Okonkwo", license: "B", rating: 2710, gap: 1.206 },
  { number: "63", name: "M. Ferraz", license: "C", rating: 2388, gap: 2.951 },
  { number: "12", name: "S. Novak", license: "B", rating: 2601, gap: 5.43 },
];

export const fuel = { tank: 42.6, perLap: 2.84, lapsLeft: 17 };

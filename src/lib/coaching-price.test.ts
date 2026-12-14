import { describe, expect, it } from "vitest";
import { quote, type RateTier } from "./coaching-price";

// A partir de cuántas horas se aplica cada precio por hora.
const tiers: RateTier[] = [
  { from: 1, rate: 35 },
  { from: 5, rate: 30 },
  { from: 10, rate: 26 },
];

describe("quote", () => {
  it("una hora suelta va a la tarifa base y no ahorra nada", () => {
    expect(quote(tiers, 1)).toMatchObject({ hours: 1, rate: 35, total: 35, saving: 0 });
  });

  it("al llegar a un tramo todas las horas bajan a su precio", () => {
    expect(quote(tiers, 5)).toMatchObject({ hours: 5, rate: 30, total: 150, saving: 25 });
    expect(quote(tiers, 12)).toMatchObject({ hours: 12, rate: 26, total: 312, saving: 108 });
  });

  it("dice cuántas horas faltan para el siguiente tramo, y nada en el último", () => {
    expect(quote(tiers, 3).next).toEqual({ hoursLeft: 2, rate: 30 });
    expect(quote(tiers, 10).next).toBeNull();
  });

  it("redondea a horas enteras entre 1 y el máximo", () => {
    expect(quote(tiers, 0).hours).toBe(1);
    expect(quote(tiers, 2.6).hours).toBe(3);
    expect(quote(tiers, 99, 20).hours).toBe(20);
  });
});

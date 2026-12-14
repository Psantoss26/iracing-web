import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { es } from "@/i18n/dictionaries/es";
import { Countdown } from "./countdown";
import { Hero } from "./hero";

describe("Countdown", () => {
  afterEach(() => vi.useRealTimers());

  it("cuenta hasta el martes a las 00:00 UTC", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2026, 11, 12, 9, 56, 51))); // sábado
    render(<Countdown label={es.hero.countdownLabel} units={es.hero.units} />);
    const time = document.querySelector("time")!;
    expect(time).toHaveAttribute("dateTime", "2026-12-15T00:00:00.000Z");
    expect(time).toHaveTextContent("2d14h03m09s");
  });
});

describe("Hero", () => {
  it("lleva la foto real con su texto alternativo y el crédito con la licencia", () => {
    render(<Hero t={es.hero} />);
    expect(screen.getByRole("heading", { level: 1, name: es.hero.title })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: es.hero.photo.alt })).toBeInTheDocument();
    const credit = screen.getByRole("link", { name: es.hero.photo.credit });
    expect(credit).toHaveAttribute("href", es.hero.photo.creditHref);
  });
});

import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { YOU_NAME_KEY } from "@/data/hero-timing";
import { es } from "@/i18n/dictionaries/es";
import { setReducedMotion } from "@/test/media";
import { Countdown } from "./countdown";
import { Hero } from "./hero";
import { TelemetryStrip } from "./telemetry-strip";
import { TimingTower } from "./timing-tower";

const youName = es.hero.timing[YOU_NAME_KEY];

function youRow() {
  return screen.getByRole("row", { name: new RegExp(youName) });
}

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
    render(<Hero t={es.hero} locale="es" />);
    expect(screen.getByRole("heading", { level: 1, name: es.hero.title })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: es.hero.photo.alt })).toBeInTheDocument();
    const credit = screen.getByRole("link", { name: es.hero.photo.credit });
    expect(credit).toHaveAttribute("href", es.hero.photo.creditHref);
  });
});

describe("TimingTower", () => {
  afterEach(() => vi.useRealTimers());

  it("con reduced-motion enseña la clasificación final quieta: tú tercero con el S3 morado", () => {
    render(<TimingTower t={es.hero.timing} locale="es" />);
    expect(screen.getByRole("table", { name: es.hero.timing.label })).toBeInTheDocument();
    const row = youRow();
    expect(within(row).getByText("P3")).toBeInTheDocument();
    expect(within(row).getByLabelText(`S3 · ${es.hero.timing.tones.sector}`)).toBeInTheDocument();
  });

  it("con movimiento arranca cuarto y adelanta según pasan los huecos", () => {
    setReducedMotion(false);
    vi.useFakeTimers();
    render(<TimingTower t={es.hero.timing} locale="es" />);
    expect(within(youRow()).getByText("P4")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(20_000));
    expect(within(youRow()).getByText("P3")).toBeInTheDocument();
  });
});

describe("TelemetryStrip", () => {
  afterEach(() => vi.useRealTimers());

  it("con reduced-motion enseña un instante fijo con velocidad, marcha y traza", () => {
    render(<TelemetryStrip t={es.hero.telemetry} />);
    expect(screen.getByRole("img", { name: es.hero.telemetry.trace })).toBeInTheDocument();
    const speed = screen.getByTestId("speed").textContent;
    vi.useFakeTimers();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByTestId("speed").textContent).toBe(speed);
  });

  it("con movimiento la velocidad cambia con el tiempo", () => {
    setReducedMotion(false);
    vi.useFakeTimers();
    render(<TelemetryStrip t={es.hero.telemetry} />);
    const before = screen.getByTestId("speed").textContent;
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByTestId("speed").textContent).not.toBe(before);
  });
});

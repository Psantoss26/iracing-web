import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { es } from "@/i18n/dictionaries/es";
import { Countdown } from "./countdown";
import { TrackMap } from "./track-map";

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

describe("TrackMap con reduced-motion", () => {
  it("enseña una vuelta completa y quieta con sus sectores y el delta", () => {
    render(<TrackMap t={es.hero.track} locale="es" />);
    expect(screen.getByRole("img", { name: es.hero.track.label })).toBeInTheDocument();
    expect(screen.getByText("28,502")).toHaveClass("text-pb");
    expect(screen.getByText("34,019")).toHaveClass("text-sector");
    expect(screen.getByText("−0,087")).toHaveClass("text-pb");
  });
});

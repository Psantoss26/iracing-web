import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { coachingLosses } from "@/data/coaching-lap";
import { publicSetups } from "@/data/setups";
import { es } from "@/i18n/dictionaries/es";
import { formatLapTime, formatSeconds } from "@/lib/format";
import { rules } from "@/lib/setup-advisor";
import { Coaching } from "./coaching";
import { Configurator } from "./configurator";
import { Setups, STRIP_SECTORS } from "./setups";

describe("Diccionario", () => {
  it("la navegación solo lleva a Setups, Configurador y Coaching", () => {
    expect(es.nav.links.map((l) => l.href)).toEqual(["#setups", "#configurador", "#coaching"]);
    expect([es.setups.eyebrow, es.configurator.eyebrow, es.coaching.eyebrow]).toEqual([
      "01 · Setups",
      "02 · Configurador",
      "03 · Coaching",
    ]);
  });

  it("tiene texto para cada regla del configurador", () => {
    for (const { id } of rules) {
      expect(es.configurator.rules[id], id).toMatchObject({
        change: expect.any(String),
        amount: expect.any(String),
        why: expect.any(String),
      });
    }
  });
});

describe("Setups", () => {
  it("filtra las hojas por clase y actualiza el recuento", async () => {
    const user = userEvent.setup();
    render(<Setups t={es.setups} locale="es" />);
    expect(screen.getAllByRole("article")).toHaveLength(publicSetups.length);

    await user.click(screen.getByRole("button", { name: es.setups.classes.proto }));

    const visible = screen.getAllByRole("article");
    const protos = publicSetups.filter((s) => s.class === "proto");
    expect(visible).toHaveLength(protos.length);
    for (const s of protos) expect(screen.getByRole("article", { name: new RegExp(s.track) })).toBeVisible();
    expect(screen.getByRole("button", { name: es.setups.classes.proto })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(es.setups.count.replace("{n}", String(protos.length)))).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: es.setups.all }));
    expect(screen.getAllByRole("article")).toHaveLength(publicSetups.length);
  });

  it("cada hoja enseña el coche, su render de iRacing, el tiempo y las condiciones de pista", () => {
    render(<Setups t={es.setups} locale="es" />);
    for (const s of publicSetups) {
      const card = screen.getByRole("article", { name: `${s.car} ${s.track}` });
      expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent(s.car);
      expect(s.render).toMatch(/^\/cars\/[a-z0-9-]+\.webp$/);
      expect(card.querySelector("img")!.getAttribute("src")).toContain(encodeURIComponent(s.render));
      expect(within(card).getByText(es.setups.render)).toBeInTheDocument();
      expect(within(card).getByText(s.lapTime)).toBeInTheDocument();
      expect(within(card).getByText(`${s.conditions.trackTemp} °C`)).toBeInTheDocument();
      expect(within(card).getByText(es.setups.rubber[s.conditions.rubber])).toBeInTheDocument();
    }
  });
});

describe("Franja de carrera de Setups", () => {
  it("los parciales suman el tiempo de la hoja que enseña", () => {
    const sum = STRIP_SECTORS.reduce((a, b) => a + b, 0);
    expect(formatLapTime(sum, "es")).toBe(publicSetups[0].lapTime);
  });

  it("con reduced-motion se queda en la meta, con la vuelta cerrada y los sectores encendidos", () => {
    const { container } = render(<Setups t={es.setups} locale="es" />);
    const lap = publicSetups[0].lapTime;
    expect(screen.getByRole("img", { name: new RegExp(`${publicSetups[0].track}.*${lap}`) })).toBeInTheDocument();
    expect(container.querySelector("[data-car]")).toHaveAttribute("transform", expect.stringMatching(/^translate\(940 /));
    const lapCell = screen.getByText(es.setups.strip.lap).closest("div")!;
    expect(lapCell).toHaveTextContent(lap);
    const sectors = container.querySelectorAll<HTMLElement>("[data-sector]");
    expect(sectors).toHaveLength(3);
    for (const s of sectors) expect(s.style.opacity).toBe("");
  });
});

describe("Configurador", () => {
  const changes = () =>
    within(screen.getByRole("list", { name: es.configurator.resultTitle }))
      .getAllByRole("listitem")
      .map((li) => li.querySelector("h4")!.textContent);
  const text = (id: string) => es.configurator.rules[id].change;

  it("ordena los cambios según el síntoma y el estilo del piloto", async () => {
    const user = userEvent.setup();
    render(<Configurator t={es.configurator} />);

    await user.click(screen.getByRole("radio", { name: es.configurator.phase.options.entry }));
    await user.click(screen.getByRole("radio", { name: es.configurator.symptom.options.understeer }));
    await user.click(screen.getByRole("radio", { name: es.configurator.speed.options.slow }));

    const slider = screen.getByRole("slider", { name: es.configurator.style.label });
    fireEvent.change(slider, { target: { value: "100" } });
    expect(changes()).toEqual([text("brake-bias-rear"), text("diff-coast-less"), text("front-arb-soft")]);

    fireEvent.change(slider, { target: { value: "0" } });
    expect(changes()).toEqual([text("brake-bias-rear"), text("front-arb-soft"), text("diff-coast-less")]);
  });

  it("enseña en el coche el cambio que eliges", async () => {
    const user = userEvent.setup();
    render(<Configurator t={es.configurator} />);
    const car = () => screen.getByRole("img", { name: /Porsche 911 GT3 R/ });

    await user.click(screen.getByRole("radio", { name: es.configurator.phase.options.entry }));
    await user.click(screen.getByRole("radio", { name: es.configurator.symptom.options.understeer }));
    expect(car()).toHaveAccessibleName(expect.stringContaining(es.configurator.car.settings.brakeBias));

    const shows = screen.getAllByRole("button", { name: new RegExp(es.configurator.car.show) });
    expect(shows[0]).toHaveAttribute("aria-pressed", "true");
    await user.click(shows[1]);
    expect(shows[1]).toHaveAttribute("aria-pressed", "true");
    expect(car()).not.toHaveAccessibleName(expect.stringContaining(es.configurator.car.settings.brakeBias));
  });
});

describe("Coaching", () => {
  it("enseña cada hallazgo con el tiempo que se pierde en esa curva", () => {
    render(<Coaching t={es.coaching} locale="es" />);
    const items = within(screen.getByRole("list", { name: es.coaching.title })).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    coachingLosses.forEach((f, i) => {
      expect(items[i]).toHaveTextContent(es.coaching.corner.replace("{n}", String(f.corner + 1)));
      expect(items[i]).toHaveTextContent(formatSeconds(f.loss, "es", { signed: true }));
      expect(items[i]).toHaveTextContent(es.coaching.findings[i]);
    });
  });
});

describe("Duelo con el fantasma de Coaching", () => {
  it("con reduced-motion enseña el hueco ya abierto y los dos coches a la salida de la curva", () => {
    const { container } = render(<Coaching t={es.coaching} locale="es" />);
    const [first] = coachingLosses;
    const gap = formatSeconds(first.loss, "es", { signed: true });
    expect(
      screen.getByRole("img", { name: es.coaching.duel.label.replace("{n}", String(first.corner + 1)).replace("{s}", gap) }),
    ).toBeInTheDocument();
    expect(screen.getByText(es.coaching.duel.gap, { exact: false })).toHaveTextContent(gap);
    const x = (sel: string) => Number(container.querySelector(sel)!.getAttribute("transform")!.match(/translate\((\d+)/)![1]);
    // Salen hacia la izquierda: la referencia va por delante, con x menor.
    expect(x("[data-ghost]")).toBeLessThan(x("[data-you]"));
  });
});

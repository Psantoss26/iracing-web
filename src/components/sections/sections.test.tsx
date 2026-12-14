import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { coachingComparison, coachingLosses } from "@/data/coaching-lap";
import { coachingPlans, rateTiers } from "@/data/coaching-plans";
import { publicSetups } from "@/data/setups";
import { es } from "@/i18n/dictionaries/es";
import { quote } from "@/lib/coaching-price";
import { formatLapTime, formatSeconds } from "@/lib/format";
import { rules } from "@/lib/setup-advisor";
import { Coaching } from "./coaching";
import { Configurator } from "./configurator";
import { Setups } from "./setups";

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

describe("Coach de Coaching", () => {
  it("el coach se presenta con su foto, cómo es una sesión y el crédito de la foto", () => {
    render(<Coaching t={es.coaching} locale="es" />);
    const { coach } = es.coaching;
    const figure = screen.getByRole("figure", { name: coach.name });
    expect(within(figure).getByRole("img", { name: coach.alt })).toBeInTheDocument();
    expect(figure).toHaveTextContent(coach.intro);
    coach.steps.forEach((step) => expect(figure).toHaveTextContent(step.title));
    expect(within(figure).getByRole("link", { name: coach.credit })).toHaveAttribute("href", coach.creditHref);
  });

  it("el coach va antes de la telemetría y las tarifas cierran la sección", () => {
    render(<Coaching t={es.coaching} locale="es" />);
    const coach = screen.getByRole("figure", { name: es.coaching.coach.name });
    const chart = screen.getByRole("group", { name: es.coaching.chartLabel });
    const pricing = screen.getByRole("region", { name: es.coaching.pricing.title });
    const before = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(before(coach, chart)).toBe(true);
    expect(before(chart, pricing)).toBe(true);
  });
});

describe("Telemetría de Coaching", () => {
  it("enseña un carril por canal y los tiempos de las dos vueltas", () => {
    render(<Coaching t={es.coaching} locale="es" />);
    const chart = screen.getByRole("group", { name: es.coaching.chartLabel });
    for (const label of Object.values(es.coaching.channels)) {
      expect(within(chart).getByRole("img", { name: label })).toBeInTheDocument();
    }
    expect(chart).toHaveTextContent(formatLapTime(coachingComparison.lapTime.you, "es"));
    expect(chart).toHaveTextContent(formatLapTime(coachingComparison.lapTime.reference, "es"));
  });
});

describe("Tarifas de Coaching", () => {
  // toHaveTextContent normaliza el espacio duro que pone Intl antes de «€»; el esperado también.
  const eur = (n: number) =>
    new Intl.NumberFormat("es", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n).replace(/\s/g, " ");

  it("cada plan enseña sus horas, el precio por hora y el total", () => {
    render(<Coaching t={es.coaching} locale="es" />);
    const list = screen.getByRole("list", { name: es.coaching.pricing.plansLabel });
    const plans = within(list).getAllByRole("listitem").filter((li) => li.parentElement === list);
    expect(plans).toHaveLength(coachingPlans.length);
    coachingPlans.forEach((plan, i) => {
      const q = quote(rateTiers, plan.hours);
      expect(plans[i]).toHaveTextContent(es.coaching.pricing.plans[i].name);
      expect(plans[i]).toHaveTextContent(eur(q.total));
      expect(plans[i]).toHaveTextContent(eur(q.rate));
    });
  });

  it("la calculadora rehace el presupuesto al cambiar las horas", () => {
    render(<Coaching t={es.coaching} locale="es" />);
    const slider = screen.getByRole("slider", { name: es.coaching.pricing.calculator.label });
    const result = screen.getByRole("status");
    fireEvent.change(slider, { target: { value: "12" } });
    expect(result).toHaveTextContent(eur(quote(rateTiers, 12).total));
    expect(result).toHaveTextContent(eur(quote(rateTiers, 12).saving));
    fireEvent.change(slider, { target: { value: "3" } });
    expect(result).toHaveTextContent(eur(105));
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

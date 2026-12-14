import { describe, expect, it } from "vitest";
import { formatLapTime, formatSeconds } from "./format";

describe("formatSeconds", () => {
  it("usa coma decimal y tres cifras", () => {
    expect(formatSeconds(25.54, "es")).toBe("25,540");
  });
  it("pone signo y menos tipográfico a los deltas", () => {
    expect(formatSeconds(-0.087, "es", { signed: true })).toBe("−0,087");
    expect(formatSeconds(0.214, "es", { signed: true })).toBe("+0,214");
  });
});

describe("formatLapTime", () => {
  it("separa minutos y segundos con tres decimales", () => {
    expect(formatLapTime(137.412, "es")).toBe("2:17,412");
  });
  it("rellena con cero los segundos de un dígito", () => {
    expect(formatLapTime(65.04, "es")).toBe("1:05,040");
  });
  it("no da 60 segundos al redondear a milésimas", () => {
    expect(formatLapTime(119.9996, "es")).toBe("2:00,000");
  });
});

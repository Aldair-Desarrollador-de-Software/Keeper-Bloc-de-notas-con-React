import { describe, expect, it } from "vitest";
import { formatRelative } from "./date";

const NOW = new Date("2026-06-15T12:00:00Z").getTime();
const minutes = (n: number) => n * 60 * 1000;
const hours = (n: number) => minutes(n * 60);

describe("formatRelative", () => {
  it("muestra «justo ahora» para tiempos muy recientes", () => {
    expect(formatRelative(NOW - 10_000, NOW)).toBe("justo ahora");
  });

  it("usa minutos, horas y días", () => {
    expect(formatRelative(NOW - minutes(5), NOW)).toBe("hace 5 minutos");
    expect(formatRelative(NOW - hours(3), NOW)).toBe("hace 3 horas");
    expect(formatRelative(NOW - hours(24), NOW)).toBe("ayer");
    expect(formatRelative(NOW - hours(24 * 3), NOW)).toBe("hace 3 días");
  });
});

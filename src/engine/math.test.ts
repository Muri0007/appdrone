// @vitest-environment node
import { describe, expect, it } from "vitest";
import { divIfPositive, roundUp, sum } from "@/engine/math";

describe("roundUp (ROUNDUP do Excel)", () => {
  it("arredonda para cima, inclusive frações pequenas", () => {
    expect(roundUp(4.01)).toBe(5);
    expect(roundUp(4)).toBe(4);
    expect(roundUp(0)).toBe(0);
  });

  it("ignora ruído de ponto flutuante: (0,1 + 0,2) × 10 dá 3 dias, não 4", () => {
    expect((0.1 + 0.2) * 10).not.toBe(3);
    expect(roundUp((0.1 + 0.2) * 10)).toBe(3);
  });

  it("negativos vão para longe do zero, como no Excel", () => {
    expect(roundUp(-1.2)).toBe(-2);
  });

  it("aceita casas decimais", () => {
    expect(roundUp(1.231, 2)).toBe(1.24);
  });
});

describe("sum e divIfPositive", () => {
  it("lista vazia soma 0", () => {
    expect(sum([])).toBe(0);
    expect(sum([1, 2, 3.5])).toBe(6.5);
  });

  it("divisor zero ou negativo dá 0, como IF(b>0, a/b, 0)", () => {
    expect(divIfPositive(10, 4)).toBe(2.5);
    expect(divIfPositive(10, 0)).toBe(0);
    expect(divIfPositive(10, -1)).toBe(0);
  });
});

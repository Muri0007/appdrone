// @vitest-environment node
import { describe, expect, it } from "vitest";
import { evaluate, mix, ratio } from "./contrast.mjs";

describe("contraste WCAG", () => {
  it("preto sobre branco é 21:1 e branco sobre branco é 1:1", () => {
    expect(ratio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(ratio("#ffffff", "#ffffff")).toBe(1);
  });
  it("confere valores medidos na F0", () => {
    expect(ratio("#10231a", "#ffffff")).toBeCloseTo(16.44, 2);
    expect(ratio("#f2a900", "#ffffff")).toBeCloseTo(2.01, 2);
  });
  it("mistura como color-mix em srgb", () => {
    expect(mix("#000000", 0.5, "#ffffff")).toBe("#808080");
  });
  it("reprova par abaixo do mínimo", () => {
    const [r] = evaluate({ a: "#f2a900", b: "#ffffff" }, [{ fg: "a", bg: "b", kind: "text" }]);
    expect(r.pass).toBe(false);
  });
});

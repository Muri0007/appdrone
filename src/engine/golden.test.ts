// @vitest-environment node
import { describe, expect, it } from "vitest";
import { goldenBase, goldenCases } from "@/engine/__fixtures__/golden";

describe("casos de ouro (planilha como oráculo)", () => {
  const formulaCells = Object.keys(goldenBase.labels);

  it("tem pelo menos 40 casos (CLAUDE.md §5, fase F3)", () => {
    expect(goldenCases.length).toBeGreaterThanOrEqual(40);
  });

  it("o oráculo foi conferido com o próprio Excel nas 1.060 fórmulas das abas originais", () => {
    expect(goldenBase.excelCheckedCells).toBe(1060);
  });

  it("cada caso traz o valor de toda célula de fórmula", () => {
    for (const c of goldenCases) expect(Object.keys(c.outputs), c.id).toEqual(formulaCells);
  });

  it("só o caso de área zero tem erro de planilha (ADR-0011)", () => {
    const withErrors = goldenCases.filter((c) =>
      Object.values(c.outputs).some((v) => typeof v === "object" && v !== null),
    );
    expect(withErrors.map((c) => c.id)).toEqual(["area-zero"]);
  });
});

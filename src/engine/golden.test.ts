// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computePricing } from "@/engine/pricing";
import { computeProductivity } from "@/engine/productivity";
import { computeSettingsDerived } from "@/engine/settings";
import { computeStages } from "@/engine/stages";
import {
  type CellValue,
  type GoldenCase,
  goldenBase,
  goldenCases,
  inputOf,
} from "@/engine/__fixtures__/golden";
import { CELL_MAP, type Computed, MUST_BE_ZERO, TEXT_ONLY } from "@/engine/__fixtures__/cell-map";
import {
  equipmentFromCells,
  jobFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";

/** Tolerância da comparação (ADR-0017): relativa 1e-9, com piso 1 para valores perto de zero. */
function sameValue(actual: CellValue, expected: CellValue): boolean {
  if (typeof expected === "number")
    return (
      typeof actual === "number" &&
      Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected))
    );
  if (expected === null || expected === "") return actual === null || actual === "";
  return actual === expected;
}

const isSheetError = (v: CellValue) => typeof v === "object" && v !== null;

function compute(c: GoldenCase): Computed {
  const get = inputOf(c);
  const settings = settingsFromCells(get);
  const equipment = equipmentFromCells(get);
  const job = jobFromCells(get);
  const settingsDerived = computeSettingsDerived(settings);
  const equipmentCosts = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, equipmentCosts);
  const stages = computeStages(
    job,
    settings,
    settingsDerived,
    equipment,
    equipmentCosts,
    productivity,
  );
  return {
    settings: settingsDerived,
    equipment: equipmentCosts,
    productivity,
    stages,
    pricing: computePricing(job, settings, settingsDerived, equipment, productivity, stages),
  };
}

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
    const withErrors = goldenCases.filter((c) => Object.values(c.outputs).some(isSheetError));
    expect(withErrors.map((c) => c.id)).toEqual(["area-zero"]);
  });

  it("o mapa só usa células de fórmula que existem, e nenhuma está nos dois mapas", () => {
    const known = new Set(formulaCells);
    for (const cell of [...CELL_MAP.keys(), ...TEXT_ONLY.keys()])
      expect(known.has(cell), cell).toBe(true);
    for (const cell of TEXT_ONLY.keys()) expect(CELL_MAP.has(cell), cell).toBe(false);
  });
});

describe.each(goldenCases.map((c) => [c.id, c] as const))("motor × planilha: %s", (_, c) => {
  const r = compute(c);

  it("toda célula mapeada bate com a planilha (tolerância 1e-9)", () => {
    const diffs: string[] = [];
    for (const [cell, pick] of CELL_MAP) {
      const expected = c.outputs[cell]!;
      if (isSheetError(expected)) continue; // erro de propósito da planilha (área 0): o produto bloqueia a entrada
      const actual = pick(r);
      if (!sameValue(actual, expected))
        diffs.push(
          `${cell} (${goldenBase.labels[cell]}): motor ${String(actual)} × planilha ${String(expected)}`,
        );
    }
    expect(diffs).toEqual([]);
  });

  it("direcionador que não se aplica à linha (célula em branco na planilha) dá 0", () => {
    const nonZero = [...MUST_BE_ZERO].filter(([, pick]) => pick(r) !== 0).map(([cell]) => cell);
    expect(nonZero).toEqual([]);
  });

  it("nenhum número do motor é NaN ou infinito", () => {
    const bad = [...CELL_MAP].filter(([, pick]) => {
      const v = pick(r);
      return typeof v === "number" && !Number.isFinite(v);
    });
    expect(bad.map(([cell]) => cell)).toEqual([]);
  });
});

// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeSettingsDerived } from "@/engine/settings";
import { sheetSettings } from "@/engine/__fixtures__/spreadsheet";

describe("computeSettingsDerived", () => {
  it("planilha: R$ 2.350 de custo fixo por mês ÷ 50 h = R$ 47 por hora de campo", () => {
    const d = computeSettingsDerived(sheetSettings());
    expect(d.monthlyFixedTotal).toBe(2350);
    expect(d.fixedCostPerFieldHour).toBe(47);
    expect(d.financingCostPct).toBeCloseTo((0.1 * 30) / 365, 15);
    expect(d.deductionsPct).toBeCloseTo(0.06 + 0.02 + 0.01 + (0.1 * 30) / 365, 15);
  });

  it("sem horas faturadas no mês, o custo fixo não é rateado (em vez de dividir por zero)", () => {
    const d = computeSettingsDerived({ ...sheetSettings(), billableFieldHoursPerMonth: 0 });
    expect(d.fixedCostPerFieldHour).toBe(0);
  });

  it("sem custos fixos, o total é zero", () => {
    expect(
      computeSettingsDerived({ ...sheetSettings(), monthlyFixedCosts: [] }).monthlyFixedTotal,
    ).toBe(0);
  });
});

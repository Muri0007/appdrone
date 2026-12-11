// @vitest-environment node
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { exampleSettings } from "@/domain/calc/examples";
import { computeSettingsDerived, MIN_PRICE_DIVISOR, type CompanySettings } from "@/engine";
import { settingsArb } from "@/engine/__fixtures__/arbitraries";
import {
  LOW_BILLABLE_HOURS,
  MIN_BILLABLE_HOURS,
  rawPriceDivisor,
  settingsFormSchema,
  settingsWarnings,
} from "./settings";

const withChanges = (changes: Partial<CompanySettings>): CompanySettings => ({
  ...exampleSettings,
  ...changes,
});
const issues = (s: CompanySettings) =>
  settingsFormSchema.safeParse(s).error?.issues.map((i) => [i.path.join("."), i.message]) ?? [];

describe("Parâmetros: regras entre campos", () => {
  it("os valores de exemplo da planilha são aceitos e não geram aviso", () => {
    expect(issues(exampleSettings)).toEqual([]);
    expect(settingsWarnings(exampleSettings)).toEqual([]);
  });

  it("com custo fixo, 0 hora faturada é recusada (a planilha sumia com o rateio em silêncio)", () => {
    expect(issues(withChanges({ billableFieldHoursPerMonth: 0 }))).toEqual([
      ["billableFieldHoursPerMonth", "hoursRequired"],
    ]);
    expect(issues(withChanges({ billableFieldHoursPerMonth: 0.5 }))).toEqual([
      ["billableFieldHoursPerMonth", "hoursRequired"],
    ]);
    expect(issues(withChanges({ billableFieldHoursPerMonth: MIN_BILLABLE_HOURS }))).toEqual([]);
  });

  it("sem custo fixo, as horas faturadas não importam", () => {
    const none = withChanges({ monthlyFixedCosts: [], billableFieldHoursPerMonth: 0 });
    expect(issues(none)).toEqual([]);
    expect(settingsWarnings(none)).toEqual([]);
  });

  it("abaixo de 20 h por mês só avisa, com quanto cada hora carrega", () => {
    const few = withChanges({ billableFieldHoursPerMonth: 8 });
    expect(issues(few)).toEqual([]);
    expect(settingsWarnings(few)).toEqual([
      { code: "fewHours", field: "billableFieldHoursPerMonth", hours: 8, perHour: 2350 / 8 },
    ]);
    expect(
      settingsWarnings(withChanges({ billableFieldHoursPerMonth: LOW_BILLABLE_HOURS })),
    ).toEqual([]);
  });

  it("impostos, piloto e margem que não deixam 5% para os custos são recusados (1 piloto)", () => {
    const greedy = withChanges({ targetMarginPct: 0.7 });
    expect(rawPriceDivisor(greedy, 1)).toBeLessThan(MIN_PRICE_DIVISOR);
    expect(issues(greedy)).toEqual([["targetMarginPct", "dividerTooSmall"]]);
  });

  it("com 2 pilotos o mesmo aperto só avisa, porque o serviço é que escolhe quantos pilotos", () => {
    const s = withChanges({ pilotSharePct: 0.32, targetMarginPct: 0.25 });
    expect(rawPriceDivisor(s, 1)).toBeGreaterThanOrEqual(MIN_PRICE_DIVISOR);
    expect(rawPriceDivisor(s, 2)).toBeLessThan(MIN_PRICE_DIVISOR);
    expect(issues(s)).toEqual([]);
    const [warning] = settingsWarnings(s);
    expect(warning).toMatchObject({ code: "dividerTwoPilots", field: "targetMarginPct" });
    expect((warning as { leftover: number }).leftover).toBeCloseTo(rawPriceDivisor(s, 2), 12);
  });

  it("erros dos campos do motor continuam aparecendo (ex.: dias de campo 0)", () => {
    expect(issues(withChanges({ fieldDaysPerYear: 0 }))).toEqual([
      ["fieldDaysPerYear", "positive"],
    ]);
    expect(issues(withChanges({ billableFieldHoursPerMonth: 800 }))).toEqual([
      ["billableFieldHoursPerMonth", "tooLarge"],
    ]);
  });

  it("propriedade: o que o formulário aceita nunca some com o custo fixo nem zera o preço", () => {
    fc.assert(
      fc.property(settingsArb, (s) => {
        if (!settingsFormSchema.safeParse(s).success) return;
        const d = computeSettingsDerived(s);
        expect(Number.isFinite(d.fixedCostPerFieldHour)).toBe(true);
        if (d.monthlyFixedTotal > 0) expect(d.fixedCostPerFieldHour).toBeGreaterThan(0);
        expect(rawPriceDivisor(s, 1)).toBeGreaterThanOrEqual(MIN_PRICE_DIVISOR);
      }),
      { numRuns: 300 },
    );
  });
});

// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computePriceFactors, computePricing, MIN_PRICE_DIVISOR } from "@/engine/pricing";
import { computeProductivity } from "@/engine/productivity";
import { computeSettingsDerived } from "@/engine/settings";
import { computeStages } from "@/engine/stages";
import type { CompanySettings, JobInput } from "@/engine/types";
import { sheetEquipment, sheetJob, sheetSettings } from "@/engine/__fixtures__/spreadsheet";

function run(job: JobInput = sheetJob(), settings: CompanySettings = sheetSettings()) {
  const equipment = sheetEquipment();
  const derived = computeSettingsDerived(settings);
  const costs = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, costs);
  const stages = computeStages(job, settings, derived, equipment, costs, productivity);
  return computePricing(job, settings, derived, equipment, productivity, stages);
}
const atPrice = (marketPricePerHa: number): JobInput => ({ ...sheetJob(), marketPricePerHa });

describe("computePricing: exemplo da planilha", () => {
  const p = run();

  it("custo total R$ 10.780,94; preço sugerido R$ 119,32/ha, adotado R$ 120/ha (arredondado para cima)", () => {
    expect(p.totalCost).toBeCloseTo(10780.942, 2);
    expect(p.suggestedPricePerHa).toBeCloseTo(119.31606, 4);
    expect(p.adoptedPricePerHa).toBe(120);
    expect(p.revenue).toBe(24000);
  });

  it("piloto recebe 20% da receita bruta; dono fica com 25,3%", () => {
    expect(p.pilotEarnings).toBeCloseTo(4800, 9);
    expect(p.ownerMarginPct).toBeCloseTo(0.25257492, 7);
    expect(p.status).toBe("ok");
  });

  it("as categorias somam o custo direto e o motor de cenários também", () => {
    expect(p.categoriesCheck).toBe(0);
    expect(p.categoriesTotal.cost).toBeCloseTo(p.directCost, 9);
    expect(Object.values(p.costByDriver).reduce((a, b) => a + b, 0)).toBeCloseTo(p.directCost, 9);
  });
});

describe("computePricing: preço praticado e situação", () => {
  const base = run();
  const netShare =
    1 - computeSettingsDerived(sheetSettings()).deductionsPct - base.factors.pilotPriceSharePct;
  // Preço por ha que deixa a margem do dono exatamente em `margin`.
  const priceForMargin = (margin: number) => base.totalCost / (200 * (netShare - margin));

  it("preço de mercado informado substitui o sugerido", () => {
    expect(run(atPrice(95)).adoptedPricePerHa).toBe(95);
  });

  it("margem até 0,01 ponto abaixo da desejada ainda conta como atingida (tolerância da planilha)", () => {
    const p = run(atPrice(priceForMargin(0.25 - 0.00005)));
    expect(p.ownerMarginPct).toBeCloseTo(0.24995, 9);
    expect(p.status).toBe("ok");
  });

  it("margem 0,02 ponto abaixo: alerta de margem", () => {
    expect(run(atPrice(priceForMargin(0.25 - 0.0002))).status).toBe("below_target");
  });

  it("preço abaixo do custo: alerta de prejuízo", () => {
    const p = run(atPrice(40));
    expect(p.ownerProfit).toBeLessThan(0);
    expect(p.status).toBe("loss");
  });
});

describe("computePriceFactors (Parâmetros, bloco 6)", () => {
  const s = sheetSettings();

  it("2 pilotos a 20% somam 40%; nunca passa de 90%", () => {
    expect(computePriceFactors(s, 2, 0.1).pilotsSharePct).toBeCloseTo(0.4, 15);
    expect(computePriceFactors({ ...s, pilotSharePct: 0.6 }, 2, 0.1).pilotsSharePct).toBe(0.9);
  });

  it("base receita sem impostos: a parte do piloto desconta os impostos", () => {
    const f = computePriceFactors({ ...s, pilotShareBase: "net_revenue" }, 1, 0.1);
    expect(f.pilotPriceSharePct).toBeCloseTo(0.2 * (1 - s.taxPct), 15);
  });

  it("base lucro: piloto sai do lucro e a margem da conta sobe", () => {
    const f = computePriceFactors({ ...s, pilotShareBase: "profit" }, 1, 0.1);
    expect(f.pilotPriceSharePct).toBe(0);
    expect(f.pricingMarginPct).toBeCloseTo(0.25 / 0.8, 15);
  });

  it("divisor nunca fica abaixo de 5%", () => {
    const f = computePriceFactors({ ...s, targetMarginPct: 0.9 }, 2, 0.1);
    expect(f.priceDivisor).toBe(MIN_PRICE_DIVISOR);
  });
});

describe("computePricing: casos de borda", () => {
  it("base lucro com prejuízo: piloto não recebe porcentagem negativa", () => {
    const p = run(atPrice(10), { ...sheetSettings(), pilotShareBase: "profit" });
    expect(p.pilotEarnings).toBe(0);
  });

  it("sem auxiliares: cada auxiliar recebe 0 (sem dividir por zero)", () => {
    const job = sheetJob();
    const p = run({ ...job, before: { ...job.before, helpers: 0 } });
    expect(p.helpersTotal).toBe(0);
    expect(p.perHelper).toBe(0);
  });
});

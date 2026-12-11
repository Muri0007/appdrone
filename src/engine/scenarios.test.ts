// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computePricing } from "@/engine/pricing";
import { computeProductivity } from "@/engine/productivity";
import { computeScenarios } from "@/engine/scenarios";
import { computeSettingsDerived } from "@/engine/settings";
import { computeStages } from "@/engine/stages";
import type { CompanySettings, JobInput, ScenarioInput } from "@/engine/types";
import {
  sheetEquipment,
  sheetJob,
  sheetScenarios,
  sheetSettings,
} from "@/engine/__fixtures__/spreadsheet";

function run(
  patch: { scenarios?: Partial<ScenarioInput>; job?: JobInput; settings?: CompanySettings } = {},
) {
  const settings = patch.settings ?? sheetSettings();
  const job = patch.job ?? sheetJob();
  const equipment = sheetEquipment();
  const derived = computeSettingsDerived(settings);
  const costs = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, costs);
  const stages = computeStages(job, settings, derived, equipment, costs, productivity);
  const pricing = computePricing(job, settings, derived, equipment, productivity, stages);
  const input = { ...sheetScenarios(), ...patch.scenarios };
  return {
    pricing,
    scenarios: computeScenarios(
      input,
      job,
      settings,
      derived,
      costs,
      productivity,
      stages,
      pricing,
    ),
  };
}
const custom = (c: Partial<ScenarioInput["custom"]>) => ({
  custom: { ...sheetScenarios().custom, ...c },
});

describe("computeScenarios: exemplo da planilha", () => {
  const { scenarios: s, pricing } = run();

  it("cenário personalizado (300 ha, 40 km, 15% de vento): 6 dias, R$ 117,19/ha", () => {
    expect(s.custom.fieldDays).toBe(6);
    expect(s.custom.pricePerHa).toBeCloseTo(117.18786, 4);
    expect(s.custom.ownerProfit).toBeCloseTo(8789.0898, 3);
  });

  it("o motor de cenários refaz o custo direto do serviço atual (teste de integridade)", () => {
    expect(s.integrityCost).toBeCloseTo(pricing.directCost, 9);
    expect(s.integrityCheck).toBe(0);
  });

  it("com os dados do serviço, cenário e grade de vento × margem dão o preço sugerido do Resultado", () => {
    const same = run({
      scenarios: custom({
        areaHa: 200,
        distanceKm: 45,
        weatherLossPct: 0.1,
        targetMarginPct: 0.25,
      }),
    });
    expect(same.scenarios.custom.pricePerHa).toBeCloseTo(pricing.suggestedPricePerHa, 9);
    const row10 = s.weatherMargin.find((r) => r.value === 0.1)!;
    expect(row10.cells[3]).toBeCloseTo(pricing.suggestedPricePerHa, 9); // coluna de margem 25%
  });

  it("área pequena e distância longa custam mais por hectare", () => {
    const small = s.areaDistance[0]!;
    const large = s.areaDistance.at(-1)!;
    expect(small.cells[0]!).toBeGreaterThan(large.cells[0]!);
    expect(small.cells.at(-1)!).toBeGreaterThan(small.cells[0]!);
  });
});

describe("ADR-0018: correções em relação à planilha", () => {
  it("§1 grade D na base Lucro: com prejuízo, a margem é a mesma do Resultado (−17,6%, não −14,1%)", () => {
    const settings: CompanySettings = { ...sheetSettings(), pilotShareBase: "profit" };
    const { scenarios } = run({
      settings,
      scenarios: { marketPrice: { areas: [200], pricesPerHa: [50] } },
    });
    const resultado = run({ settings, job: { ...sheetJob(), marketPricePerHa: 50 } }).pricing;
    expect(resultado.ownerMarginPct).toBeCloseTo(-0.17631334, 7);
    expect(scenarios.marketPrice[0]!.cells[0]).toBeCloseTo(resultado.ownerMarginPct, 9);
  });

  it("§1 com lucro, a base Lucro continua descontando a parte do piloto", () => {
    const settings: CompanySettings = { ...sheetSettings(), pilotShareBase: "profit" };
    const { scenarios } = run({
      settings,
      scenarios: { marketPrice: { areas: [200], pricesPerHa: [150] } },
    });
    const resultado = run({ settings, job: { ...sheetJob(), marketPricePerHa: 150 } }).pricing;
    expect(scenarios.marketPrice[0]!.cells[0]).toBeCloseTo(resultado.ownerMarginPct, 9);
  });

  it("§2 margem de 90% (divisor no piso de 5%): lucro real de R$ 207.044, não preço × margem", () => {
    const c = run({ scenarios: custom({ targetMarginPct: 0.9 }) }).scenarios.custom;
    expect(c.price).toBeCloseTo(317659.38, 1);
    expect(c.ownerProfit).toBeCloseTo(207044.29, 1);
  });

  it("§3 sem horas de campo, as taxas do motor de cenários são 0 (sem NaN nem infinito)", () => {
    const job = sheetJob();
    const noField: JobInput = {
      ...job,
      before: { ...job.before, mapping: false },
      during: { ...job.during, dronesInUse: [] },
    };
    const { scenarios } = run({ job: noField });
    const all = [
      ...Object.values(scenarios.custom),
      ...[scenarios.areaDistance, scenarios.weatherMargin, scenarios.marketPrice].flatMap((g) =>
        g.flatMap((r) => [r.fieldHours, r.fieldDays, ...r.cells]),
      ),
    ];
    expect(all.every(Number.isFinite)).toBe(true);
  });

  it("perda por vento de 100% não tem horas (IFERROR da planilha) e conta 1 dia", () => {
    const { scenarios } = run({
      scenarios: { weatherMargin: { weatherLosses: [1], margins: [0.25] } },
    });
    expect(scenarios.weatherMargin[0]).toMatchObject({ fieldHours: 0, fieldDays: 1 });
  });

  it("preço de mercado 0 dá margem 0 (IFERROR da planilha)", () => {
    const { scenarios } = run({ scenarios: { marketPrice: { areas: [200], pricesPerHa: [0] } } });
    expect(scenarios.marketPrice[0]!.cells[0]).toBe(0);
  });
});

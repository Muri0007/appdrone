// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computeProductivity } from "@/engine/productivity";
import { computeSettingsDerived } from "@/engine/settings";
import {
  AFTER_ITEMS,
  BEFORE_ITEMS,
  COST_CATEGORIES,
  COST_DRIVERS,
  computeStages,
  DURING_ITEMS,
  type StageCosts,
} from "@/engine/stages";
import type { JobInput } from "@/engine/types";
import { sheetText } from "@/engine/__fixtures__/golden";
import { sheetEquipment, sheetJob, sheetSettings } from "@/engine/__fixtures__/spreadsheet";

function run(job: JobInput = sheetJob()) {
  const settings = sheetSettings();
  const equipment = sheetEquipment();
  const costs = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, costs);
  return computeStages(
    job,
    settings,
    computeSettingsDerived(settings),
    equipment,
    costs,
    productivity,
  );
}
const cost = (stage: StageCosts, item: string) => stage.lines.find((l) => l.item === item)!;

describe("computeStages: exemplo da planilha (200 ha, 45 km, volta todo dia)", () => {
  const r = run();

  it("totais das três etapas", () => {
    expect(r.before.total).toBeCloseTo(3421.6111111, 6);
    expect(r.during.total).toBeCloseTo(5546.3485, 4);
    expect(r.after.total).toBeCloseTo(1299.6038, 4);
  });

  it("4 viagens de ida e volta, 360 km de estrada, R$ 258,40 por viagem", () => {
    expect(r.travel).toMatchObject({
      teamSize: 2,
      roundTrips: 4,
      roadKm: 360,
      roadHours: 6,
      extraTrips: 0,
    });
    expect(r.travel.roundTripCost).toBeCloseTo(258.4, 9);
  });

  it("Compras: R$ 734 previstos; alimentação cresce com os dias, materiais da fazenda são por serviço", () => {
    expect(r.purchases.plannedTotal).toBe(734);
    expect(r.purchases.byCategory.team_food).toEqual({ perFieldDay: 504, perJob: 0 });
    expect(r.purchases.byCategory.farm_supplies).toEqual({ perFieldDay: 0, perJob: 100 });
  });

  it("o total de cada linha é a soma dos direcionadores", () => {
    for (const stage of [r.before, r.during, r.after])
      for (const l of stage.lines)
        expect(l.total).toBeCloseTo(
          COST_DRIVERS.reduce((t, d) => t + l.byDriver[d], 0),
          9,
        );
  });
});

describe("categoria de cada linha = coluna J da planilha", () => {
  // Texto das 22 categorias, na ordem de Resultado!A57:A78.
  const categoryText = Object.fromEntries(
    COST_CATEGORIES.map((c, i) => [c, sheetText(`Resultado!A${57 + i}`)]),
  );
  const r = run();
  it.each([
    ["1-ANTES", 64, BEFORE_ITEMS, r.before],
    ["2-DURANTE", 58, DURING_ITEMS, r.during],
    ["3-APÓS", 31, AFTER_ITEMS, r.after],
  ] as const)("%s", (sheet, firstRow, items, stage) => {
    expect(stage.lines.map((l) => l.item)).toEqual([...items]);
    const expected = items.map((_, i) => sheetText(`${sheet}!J${firstRow + i}`));
    expect(stage.lines.map((l) => categoryText[l.category])).toEqual(expected);
  });
});

describe("computeStages: opções do serviço", () => {
  const job = sheetJob();
  const withBefore = (patch: Partial<JobInput["before"]>): JobInput => ({
    ...job,
    before: { ...job.before, ...patch },
  });

  it("equipe dorme na fazenda: 1 viagem, hospedagem e dias de viagem dos auxiliares", () => {
    const r = run(withBefore({ returnsDaily: false }));
    expect(r.travel.roundTrips).toBe(1);
    expect(r.travel.paidHelperTravelDays).toBe(2);
    expect(cost(r.before, "lodging").total).toBe(4 * 2 * sheetSettings().lodgingPerPersonNight);
    expect(cost(r.before, "helpers_travel_days").byDriver.fixed).toBeGreaterThan(0);
  });

  it("visita técnica e monitoramento: duas viagens extras", () => {
    const r = run({
      ...withBefore({ technicalVisit: true }),
      after: { ...job.after, monitoring: true },
    });
    expect(r.travel.extraTrips).toBe(2);
    expect(cost(r.before, "visit_trip").byDriver.extraTrips).toBeCloseTo(r.travel.roundTripCost, 9);
    expect(cost(r.after, "monitoring_trip").byDriver.extraTrips).toBeCloseTo(
      r.travel.roundTripCost,
      9,
    );
    expect(r.monitoredAreaHa).toBeCloseTo(60, 9);
  });

  it("EPIs comprados para o serviço saem do rateio e entram como valor fixo", () => {
    const equipment = sheetEquipment();
    const buying = { ...equipment, ppe: equipment.ppe.map((p) => ({ ...p, buyForJob: true })) };
    const settings = sheetSettings();
    const costs = computeEquipmentCosts(buying, settings);
    const purchaseJob = withBefore({ ppeMode: "purchase" });
    const productivity = computeProductivity(purchaseJob, buying, costs);
    const r = computeStages(
      purchaseJob,
      settings,
      computeSettingsDerived(settings),
      buying,
      costs,
      productivity,
    );
    expect(costs.ppePurchaseCostPerPerson).toBeGreaterThan(0);
    expect(cost(r.during, "ppe_depreciation").total).toBe(0);
    expect(cost(r.during, "ppe_purchase").byDriver.fixed).toBeCloseTo(
      2 * costs.ppePurchaseCostPerPerson,
      9,
    );
  });

  it("produtos fornecidos por você entram no custo por hectare", () => {
    const r = run(withBefore({ suppliesProducts: true }));
    expect(cost(r.before, "products").byDriver.perHa).toBeCloseTo(200 * 75.5, 9);
  });

  it("item de compra marcado Não fica fora do custo", () => {
    const r = run({ ...job, purchases: job.purchases.map((p) => ({ ...p, include: false })) });
    expect(r.purchases.plannedTotal).toBe(0);
  });
});

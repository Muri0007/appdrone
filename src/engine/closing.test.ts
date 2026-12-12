// @vitest-environment node
import { describe, expect, it } from "vitest";
import { applicationsSummary, computeClosing } from "@/engine/closing";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computePricing } from "@/engine/pricing";
import { computeProductivity } from "@/engine/productivity";
import { COST_CATEGORIES } from "@/engine/stages";
import { computeSettingsDerived } from "@/engine/settings";
import { computeStages } from "@/engine/stages";
import type {
  ClosingInput,
  FieldApplication,
  FieldLogDay,
  JobExtra,
  JobInput,
} from "@/engine/types";
import { sheetText } from "@/engine/__fixtures__/golden";
import {
  sheetClosing,
  sheetEquipment,
  sheetJob,
  sheetSettings,
} from "@/engine/__fixtures__/spreadsheet";

function run(closing: Partial<ClosingInput> = {}, job: JobInput = sheetJob()) {
  const settings = sheetSettings();
  const equipment = sheetEquipment();
  const derived = computeSettingsDerived(settings);
  const costs = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, costs);
  const stages = computeStages(job, settings, derived, equipment, costs, productivity);
  const pricing = computePricing(job, settings, derived, equipment, productivity, stages);
  const input = { ...emptyClosing(), ...closing };
  return {
    pricing,
    closing: computeClosing(input, job, settings, derived, costs, productivity, stages, pricing),
  };
}
function emptyClosing(): ClosingInput {
  return {
    ...sheetClosing(),
    fieldLog: [],
    applications: [],
    extras: [],
    actualVehicleDiesel: null,
    actualGeneratorDiesel: null,
    actualPpe: null,
    actualWaterProducts: null,
    invoicedAmount: 0,
  };
}
const day = (patch: Partial<FieldLogDay>): FieldLogDay => ({
  date: "",
  fieldDay: true,
  travelDay: false,
  hectares: 0,
  sprayFlightHours: 0,
  mappingFlightHours: 0,
  crewHours: 0,
  batteryCycles: 0,
  generatorDieselL: 0,
  vehicleDieselL: 0,
  km: 0,
  note: "",
  ...patch,
});
const application = (patch: Partial<FieldApplication>): FieldApplication => ({
  date: "",
  plot: "",
  product: "",
  dosePerHa: null,
  sprayVolumeLHa: null,
  areaHa: null,
  flights: null,
  flightHours: null,
  heightM: null,
  speedMs: null,
  swathM: null,
  temperatureC: null,
  humidityPct: null,
  windKmh: null,
  note: "",
  ...patch,
});
const extra = (amount: number, category: JobExtra["category"]): JobExtra => ({
  date: "",
  description: "",
  category,
  amount,
  stage: "during",
  note: "",
});

describe("computeClosing: diário vazio", () => {
  const { closing: c, pricing } = run();

  it("o realizado é igual ao previsto", () => {
    expect(c.fieldLogFilled).toBe(false);
    expect(c.factors).toMatchObject({ haFactor: 1, hourFactor: 1, dayFactor: 1, tripFactor: 1 });
    expect(c.actualTotalCost).toBeCloseTo(pricing.directCost, 9);
    expect(c.financial.ownerProfit.actual).toBeCloseTo(
      pricing.ownerProfit + pricing.contingency,
      9,
    );
  });

  it("sem dado do diário, a operação não mostra diferença nem %", () => {
    expect(c.operation.fieldDays).toMatchObject({
      planned: 4,
      actual: 0,
      difference: null,
      changePct: null,
    });
  });

  it("as categorias seguem a ordem do Resultado", () => {
    expect(c.categories.map((x) => x.category)).toEqual([...COST_CATEGORIES]);
    const labels = COST_CATEGORIES.map((_, i) => sheetText(`Previsto x Realizado!A${35 + i}`));
    expect(labels).toEqual(COST_CATEGORIES.map((_, i) => sheetText(`Resultado!A${57 + i}`)));
  });
});

describe("computeClosing: com diário e valores reais", () => {
  it("um dia a mais: diárias, comida e veículo crescem; o custo do dia a mais aparece", () => {
    const log = [1, 2, 3, 4, 5].map(() => day({ hectares: 40 }));
    const { closing: c } = run({ fieldLog: log });
    expect(c.factors.fieldDays).toBe(5);
    expect(c.factors.dayFactor).toBeCloseTo(5 / 4, 15);
    expect(c.extraDays).toBe(1);
    expect(c.extraDaysCost).toBeCloseTo(c.extraDayCost, 9);
    const labor = c.categories.find((x) => x.category === "labor")!;
    expect(labor.actual).toBeGreaterThan(labor.planned);
  });

  it("diesel digitado em Compras vale mais que o do diário, que vale mais que o previsto", () => {
    const fuel = (closing: Partial<ClosingInput>) =>
      run(closing).closing.categories.find((x) => x.category === "vehicle_fuel")!.actual;
    expect(fuel({ fieldLog: [day({ vehicleDieselL: 10 })], actualVehicleDiesel: 999 })).toBe(999);
    expect(fuel({ fieldLog: [day({ vehicleDieselL: 10 })] })).toBe(
      10 * sheetSettings().vehicleFuelPrice,
    );
  });

  it("imprevistos sem categoria entram no total como 'Sem categoria'", () => {
    const { closing: c } = run({ extras: [extra(100, "repairs"), extra(30, null)] });
    expect(c.extras.byCategory.repairs).toBe(100);
    expect(c.extras.uncategorized).toBe(30);
    expect(c.extrasTotal.actual).toBe(130);
  });

  it("valor faturado substitui preço × hectares", () => {
    expect(run({ invoicedAmount: 30000 }).closing.financial.revenue.actual).toBe(30000);
  });

  it("realizado abaixo do previsto em compras: diferença negativa por item", () => {
    const job = sheetJob();
    const withActual = {
      ...job,
      purchases: job.purchases.map((p, i) => ({ ...p, actualAmount: i === 0 ? 100 : null })),
    };
    const { closing: c } = run({}, withActual);
    expect(c.purchases.differenceByLine[0]).toBe(100 - 216);
    expect(c.purchases.differenceByLine[1]).toBeNull();
  });
});

describe("computeClosing: dados do app", () => {
  it("médias ignoram campos vazios; vento mostra o máximo", () => {
    const { closing: c } = run({
      applications: [
        application({ areaHa: 50, sprayVolumeLHa: 10, heightM: 3, windKmh: 8 }),
        application({ areaHa: 30, sprayVolumeLHa: 12, heightM: null, windKmh: 12 }),
      ],
    });
    const a = c.applications;
    expect(a.sprayVolumeL).toBe(50 * 10 + 30 * 12);
    expect(a.averageSprayRateLHa).toBeCloseTo(860 / 80, 12);
    expect(a.averageHeightM).toBe(3);
    expect(a.averageSpeedMs).toBeNull();
    expect(a.maxWindKmh).toBe(12);
  });

  it("confere os hectares do app com o diário (tolerância de 0,5 ha)", () => {
    const check = (appHa: number, logHa: number) =>
      run({
        applications: appHa ? [application({ areaHa: appHa })] : [],
        fieldLog: logHa ? [day({ hectares: logHa })] : [],
      }).closing.applications.areaCheck;
    expect(check(0, 100)).toBe("missing");
    expect(check(100, 100.4)).toBe("ok");
    expect(check(100, 101)).toBe("mismatch");
  });

  it("linha sem calda não entra na média de calda", () => {
    const { closing: c } = run({ applications: [application({ areaHa: 20 })] });
    expect(c.applications.sprayVolumeLByLine).toEqual([null]);
    expect(c.applications.averageSprayRateLHa).toBeNull();
  });
});

describe("resumo das aplicações usado pelo modo campo (F7)", () => {
  const apps = [application({ areaHa: 100, sprayVolumeLHa: 10, dosePerHa: 0.5 })];
  it("é o mesmo do fechamento, sem precisar do resto do serviço", () => {
    const summary = applicationsSummary(apps, 100);
    // No fechamento sem diário, a área do diário é 0.
    expect(applicationsSummary(apps, 0)).toEqual(run({ applications: apps }).closing.applications);
    expect(summary.sprayVolumeL).toBe(1000);
    expect(summary.productUsedByLine).toEqual([50]);
  });
  it("avisa só quando a diferença passa de 0,5 ha", () => {
    expect(applicationsSummary(apps, 99.5).areaCheck).toBe("ok");
    expect(applicationsSummary(apps, 99.4).areaCheck).toBe("mismatch");
    expect(applicationsSummary(apps, 0).areaCheck).toBe("missing");
  });
});

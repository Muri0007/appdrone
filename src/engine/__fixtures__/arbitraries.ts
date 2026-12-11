/**
 * Geradores do fast-check para os testes de propriedade (T3.9): entradas sorteadas dentro dos limites do formulário,
 * partindo do caso padrão da planilha. `src/domain/calc` confere que todas passam nos schemas. Só para testes.
 */
import fc from "fast-check";
import type { JobCalculationInput } from "@/engine";
import type {
  ClosingInput,
  CompanySettings,
  Equipment,
  FieldLogDay,
  JobInput,
  SprayDrone,
} from "@/engine/types";
import {
  sheetEquipment,
  sheetJob,
  sheetScenarios,
  sheetSettings,
} from "@/engine/__fixtures__/spreadsheet";

export const baseSettings = sheetSettings();
export const baseEquipment = sheetEquipment();
export const baseJob = sheetJob();
export const baseScenarios = sheetScenarios();

/** Número como alguém digita no formulário: até 4 casas decimais (sem subnormais nem ruído de ponto flutuante). */
export const real = (min: number, max: number) =>
  fc.integer({ min: Math.round(min * 1e4), max: Math.round(max * 1e4) }).map((n) => n / 1e4);
export const pct = (max: number) => real(0, max);

export const settingsArb: fc.Arbitrary<CompanySettings> = fc
  .record({
    pilotSharePct: pct(0.45),
    pilotShareBase: fc.constantFrom("gross_revenue", "net_revenue", "profit") as fc.Arbitrary<
      CompanySettings["pilotShareBase"]
    >,
    taxPct: pct(0.2),
    badDebtPct: pct(0.05),
    paymentFeesPct: pct(0.05),
    paymentTermDays: fc.integer({ min: 0, max: 120 }),
    capitalCostPct: pct(0.2),
    contingencyPct: pct(0.3),
    targetMarginPct: pct(0.6),
    billableFieldHoursPerMonth: real(0, 300),
    helperFieldDailyRate: real(0, 400),
    pilotFixedDailyRate: real(0, 300),
    lodgingPerPersonNight: real(0, 200),
  })
  .map((patch) => ({ ...baseSettings, ...patch }));

export const droneArb = (id: string): fc.Arbitrary<SprayDrone> =>
  fc
    .record({
      speedKmh: real(5, 40),
      swathM: real(2, 12),
      tankL: real(5, 80),
      enduranceMin: real(3, 30),
      fieldEfficiencyPct: real(0.3, 1),
      groundTimeMin: real(0, 10),
      purchasePrice: real(10_000, 300_000),
      count: fc.integer({ min: 1, max: 10 }),
      chargers: fc.integer({ min: 1, max: 4 }),
      chargeTimeMin: real(5, 60),
    })
    .map(({ count, chargers, chargeTimeMin, ...d }) => {
      const base = baseEquipment.sprayDrones[0]!;
      return {
        ...base,
        ...d,
        id,
        name: `Drone ${id}`,
        battery: { ...base.battery, count, chargers, chargeTimeMin },
      };
    });

export const equipmentArb: fc.Arbitrary<Equipment> = fc
  .integer({ min: 1, max: 3 })
  .chain((n) => fc.tuple(...Array.from({ length: n }, (_, i) => droneArb(String(i + 1)))))
  .chain((sprayDrones) =>
    fc.record({ generatorPowerKw: real(1, 30) }).map(({ generatorPowerKw }) => ({
      ...baseEquipment,
      sprayDrones,
      generator: { ...baseEquipment.generator, powerKw: generatorPowerKw },
    })),
  );

export const jobArb = (equipment: Equipment): fc.Arbitrary<JobInput> =>
  fc
    .record({
      areaHa: real(0.5, 5000),
      applicationRateLHa: real(1, 50),
      pilots: fc.integer({ min: 1, max: 2 }),
      helpers: fc.integer({ min: 0, max: 2 }),
      distanceKm: real(0, 600),
      returnsDaily: fc.boolean(),
      technicalVisit: fc.boolean(),
      mapping: fc.boolean(),
      ppeMode: fc.constantFrom("depreciation", "purchase") as fc.Arbitrary<
        JobInput["before"]["ppeMode"]
      >,
      suppliesProducts: fc.boolean(),
      weatherLossPct: pct(0.6),
      generatorEnergyPct: pct(1),
      usefulFlightHoursPerDay: real(1, 12),
      dronesInUse: fc.subarray(
        equipment.sprayDrones.map((d) => d.id),
        { minLength: 1 },
      ),
      monitoring: fc.boolean(),
      marketPricePerHa: fc.oneof(fc.constant(0), real(10, 400)),
    })
    .map((g) => ({
      ...baseJob,
      before: {
        ...baseJob.before,
        areaHa: g.areaHa,
        applicationRateLHa: g.applicationRateLHa,
        pilots: g.pilots,
        helpers: g.helpers,
        distanceKm: g.distanceKm,
        returnsDaily: g.returnsDaily,
        technicalVisit: g.technicalVisit,
        mapping: g.mapping,
        ppeMode: g.ppeMode,
        suppliesProducts: g.suppliesProducts,
      },
      during: {
        ...baseJob.during,
        weatherLossPct: g.weatherLossPct,
        generatorEnergyPct: g.generatorEnergyPct,
        usefulFlightHoursPerDay: g.usefulFlightHoursPerDay,
        dronesInUse: g.dronesInUse,
      },
      after: { ...baseJob.after, monitoring: g.monitoring },
      marketPricePerHa: g.marketPricePerHa,
    }));

export const dayArb: fc.Arbitrary<FieldLogDay> = fc.record({
  date: fc.constant(""),
  fieldDay: fc.boolean(),
  travelDay: fc.boolean(),
  hectares: real(0, 500),
  sprayFlightHours: real(0, 12),
  mappingFlightHours: real(0, 4),
  crewHours: real(0, 14),
  batteryCycles: real(0, 200),
  generatorDieselL: real(0, 100),
  vehicleDieselL: real(0, 100),
  km: real(0, 800),
  note: fc.constant(""),
});
export const closingArb: fc.Arbitrary<ClosingInput> = fc.record({
  fieldLog: fc.array(dayArb, { maxLength: 8 }),
  applications: fc.constant([]),
  extras: fc.array(
    fc.record({
      date: fc.constant(""),
      description: fc.constant("gasto"),
      category: fc.constantFrom("repairs", "fuel", "other", null) as fc.Arbitrary<
        ClosingInput["extras"][number]["category"]
      >,
      amount: real(0, 5000),
      stage: fc.constant("during" as const),
      note: fc.constant(""),
    }),
    { maxLength: 4 },
  ),
  actualVehicleDiesel: fc.option(real(0, 3000), { nil: null }),
  actualGeneratorDiesel: fc.option(real(0, 3000), { nil: null }),
  actualPpe: fc.option(real(0, 2000), { nil: null }),
  actualWaterProducts: fc.option(real(0, 5000), { nil: null }),
  invoicedAmount: fc.oneof(fc.constant(0), real(100, 500_000)),
});

export interface Case {
  input: JobCalculationInput;
  settings: CompanySettings;
  equipment: Equipment;
}
export const caseArb: fc.Arbitrary<Case> = fc
  .tuple(settingsArb, equipmentArb)
  .chain(([settings, equipment]) =>
    fc.record({
      settings: fc.constant(settings),
      equipment: fc.constant(equipment),
      input: fc.record({
        job: jobArb(equipment),
        scenarios: fc.constant(baseScenarios),
        closing: closingArb,
      }),
    }),
  );

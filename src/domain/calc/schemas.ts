/**
 * Schemas Zod das entradas do motor (F3 T3.1). O mesmo schema valida no navegador e no servidor (CLAUDE.md §3).
 * Os tipos são os do motor (`src/engine/types.ts`): o `satisfies` abaixo e o teste de tipos garantem que os dois andam juntos.
 * Limites conforme RISCOS-CALCULO §B; área > 0 conforme ADR-0011.
 */
import { z } from "zod";
import type {
  AfterStage,
  BeforeStage,
  ClosingInput,
  CompanySettings,
  DuringStage,
  Equipment,
  FieldApplication,
  FieldLogDay,
  JobExtra,
  JobInput,
  JobPurchase,
  ScenarioInput,
} from "@/engine/types";
import { money, num, optionalNumber, percent, shortText, yesNo } from "./fields";

const LIST_MAX = 200;
const list = <T extends z.ZodType>(item: T, max = LIST_MAX) =>
  z.array(item).max(max, { error: "listTooLong" });
const choice = <const T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, { error: "choiceRequired" });

// ------------------------------------------------------------------ Parâmetros
export const PILOT_SHARE_BASES = ["gross_revenue", "net_revenue", "profit"] as const;

export const companySettingsSchema = z.object({
  vehicleFuelPrice: money("brlPerLiter", { example: true }),
  generatorFuelPrice: money("brlPerLiter", { example: true }),
  gridEnergyPrice: money("brlPerKwh", { example: true }),
  helperFieldDailyRate: money("brlPerDay", { example: true }),
  helperTravelDailyRate: money("brlPerDay", { example: true }),
  helperChargesPct: percent({ max: 2 }),
  pilotSharePct: percent({ example: true }),
  pilotShareBase: choice(PILOT_SHARE_BASES).meta({ assumption: true }),
  pilotFixedDailyRate: money("brlPerDay"),
  officeHourlyRate: money("brlPerHour", { example: true }),
  mappingAnalystHourlyRate: money("brlPerHour", { example: true }),
  lodgingPerPersonNight: money("brlPerPersonNight"),
  capitalCostPct: num({ unit: "percentPerYear", max: 1, example: true, assumption: true }),
  fieldDaysPerYear: num({
    unit: "daysPerYear",
    from: "positive",
    whole: true,
    max: 366,
    example: true,
    assumption: true,
  }),
  monthlyFixedCosts: list(
    z.object({ name: shortText(), amount: money("brlPerMonth", { example: true }) }),
    30,
  ),
  billableFieldHoursPerMonth: num({
    unit: "hoursPerMonth",
    max: 744,
    example: true,
    assumption: true,
  }),
  taxPct: percent({ example: true, assumption: true }),
  badDebtPct: percent({ example: true, assumption: true }),
  paymentFeesPct: percent({ assumption: true }),
  paymentTermDays: num({ unit: "days", whole: true, max: 365, assumption: true }),
  contingencyPct: percent({ example: true, assumption: true }),
  targetMarginPct: percent({ max: 1, maxExclusive: true, example: true, assumption: true }),
}) satisfies z.ZodType<CompanySettings>;

// ------------------------------------------------------------------ Equipamentos
const batterySchema = z.object({
  price: money("brl", { example: true }),
  ratedCycles: num({ unit: "cycles", from: "positive", assumption: true }),
  cycleUsePct: percent({ from: "positive", assumption: true }),
  lifeYears: num({ unit: "years", from: "positive" }),
  cyclesPerYear: num({ unit: "cyclesPerYear", from: "positive" }),
  count: num({ unit: "units", from: "positive", whole: true, assumption: true }),
  energyKwh: num({ unit: "kwh", from: "positive" }),
  dischargePct: percent({ from: "positive" }),
  chargerEfficiencyPct: percent({ from: "positive" }),
  chargeTimeMin: num({ unit: "minutes", from: "positive", assumption: true }),
  chargers: num({ unit: "units", from: "positive", whole: true, assumption: true }),
  chargerPowerKw: num({ unit: "kw" }),
});

export const sprayDroneSchema = z.object({
  id: z.string().min(1),
  name: shortText(),
  purchasePrice: money("brl", { example: true }),
  resalePct: percent(),
  lifeHours: num({ unit: "hours", from: "positive" }),
  lifeYears: num({ unit: "years", from: "positive" }),
  flightHoursPerYear: num({
    unit: "hoursPerYear",
    from: "positive",
    example: true,
    assumption: true,
  }),
  maintenancePerHour: money("brlPerFlightHour"),
  consumablesPerHour: money("brlPerFlightHour"),
  insurancePerYear: money("brlPerYear"),
  accidentReservePct: num({ unit: "percentPerYear", max: 1 }),
  tankL: num({ unit: "liters", from: "positive" }),
  swathM: num({ unit: "meters", from: "positive" }),
  speedKmh: num({ unit: "kmPerHour", from: "positive" }),
  fieldEfficiencyPct: percent({ from: "positive", assumption: true }),
  groundTimeMin: num({ unit: "minutes", assumption: true }),
  enduranceMin: num({ unit: "minutes", from: "positive", assumption: true }),
  battery: batterySchema,
});

const generatorSchema = z.object({
  purchasePrice: money("brl", { example: true }),
  resalePct: percent(),
  lifeHours: num({ unit: "hours", from: "positive" }),
  lifeYears: num({ unit: "years", from: "positive" }),
  hoursPerYear: num({ unit: "hoursPerYear", from: "positive" }),
  fuelLPerHour: num({ unit: "litersPerHour", assumption: true }),
  maintenancePerHour: money("brlPerHour", { example: true }),
  powerKw: num({ unit: "kw" }),
  runningTimePct: percent(),
});

const vehicleSchema = z.object({
  purchasePrice: money("brl", { example: true }),
  resalePct: percent(),
  lifeKm: num({ unit: "km", from: "positive" }),
  lifeYears: num({ unit: "years", from: "positive" }),
  kmPerYear: num({ unit: "kmPerYear", from: "positive" }),
  kmPerL: num({ unit: "kmPerLiter", from: "positive" }),
  maintenancePerKm: money("brlPerKm", { example: true }),
  insurancePerYear: money("brlPerYear"),
  averageSpeedKmh: num({ unit: "kmPerHour" }),
});

const mappingDroneSchema = z.object({
  name: shortText(),
  purchasePrice: money("brl", { example: true }),
  resalePct: percent(),
  lifeHours: num({ unit: "hours", from: "positive" }),
  lifeYears: num({ unit: "years", from: "positive" }),
  flightHoursPerYear: num({ unit: "hoursPerYear", from: "positive" }),
  maintenancePerHour: money("brlPerFlightHour"),
  insurancePerYear: money("brlPerYear"),
  batteryPrice: money("brl"),
  batteryCycles: num({ unit: "cycles", from: "positive" }),
  minutesPerBattery: num({ unit: "minutes", from: "positive" }),
  haPerHour: num({ unit: "haPerHour", from: "positive" }),
});

const ppeItemSchema = z.object({
  name: shortText(),
  price: money("brl"),
  lifeDays: num({ unit: "days" }),
  buyForJob: yesNo(),
  quantityPerPerson: num({ unit: "units" }),
});

const supportItemSchema = z.object({
  name: shortText(),
  price: money("brl"),
  resalePct: percent(),
  lifeYears: num({ unit: "years" }),
  maintenancePerYear: money("brlPerYear"),
});

export const equipmentSchema = z.object({
  sprayDrones: list(sprayDroneSchema, 20)
    .min(1, { error: "dronesRequired" })
    .refine((drones) => new Set(drones.map((d) => d.id)).size === drones.length, {
      error: "droneRepeated",
    }),
  generator: generatorSchema,
  vehicle: vehicleSchema,
  mappingDrone: mappingDroneSchema,
  ppe: list(ppeItemSchema, 40),
  supportEquipment: list(supportItemSchema, 40),
}) satisfies z.ZodType<Equipment>;

// ------------------------------------------------------------------ Serviço
export const PPE_MODES = ["depreciation", "purchase"] as const;
export const PURCHASE_CATEGORIES = ["team_food", "farm_supplies", "drone_cleaning"] as const;
export const PURCHASE_BASES = ["per_person_day", "per_day", "per_job"] as const;

const beforeSchema = z.object({
  areaHa: z
    .number({ error: "areaRequired" })
    .gt(0, { error: "areaRequired" })
    .max(100_000, { error: "tooLarge" })
    .meta({ unit: "ha", min: 0, minExclusive: true, max: 100_000 }),
  applicationRateLHa: num({ unit: "litersPerHa", from: "positive" }),
  pilots: num({ unit: "people", from: "positive", whole: true, max: 2 }),
  helpers: num({ unit: "people", whole: true, max: 2 }),
  helperTravelDays: num({ unit: "days", whole: true }),
  distanceKm: num({ unit: "km" }),
  returnsDaily: yesNo(),
  inFarmKmPerDay: num({ unit: "kmPerDay" }),
  tollsPerTrip: money("brl"),
  technicalVisit: yesNo(),
  visitHoursOnSite: num({ unit: "hours" }),
  visitPeople: num({ unit: "people", whole: true }),
  planningHours: num({ unit: "hours" }),
  permitsFees: money("brl"),
  agronomistFee: money("brl", { example: true }),
  extraInsurance: money("brl"),
  mapping: yesNo(),
  mappingProcessingHoursPer100Ha: num({ unit: "hoursPer100Ha" }),
  mappingDeliveryHours: num({ unit: "hours" }),
  mappingSoftwareLicense: money("brl"),
  setupHoursPerDay: num({ unit: "hoursPerDay", max: 24, informative: true }),
  ppeMode: choice(PPE_MODES),
  sprayWaterCostPerM3: money("brlPerCubicMeter"),
  suppliesProducts: yesNo(),
  products: list(
    z.object({
      name: shortText(),
      dosePerHa: num(),
      unit: shortText(20),
      unitPrice: money("brlPerUnit"),
    }),
    20,
  ),
}) satisfies z.ZodType<BeforeStage>;

const duringSchema = z.object({
  usefulFlightHoursPerDay: num({ unit: "hoursPerDay", from: "positive", max: 24 }),
  weatherLossPct: percent({ maxExclusive: true, assumption: true }),
  generatorEnergyPct: percent({ assumption: true }),
  dronesInUse: z
    .array(z.string().min(1))
    .min(1, { error: "dronesRequired" })
    .max(3, { error: "tooManyDrones" })
    .refine((ids) => new Set(ids).size === ids.length, { error: "droneRepeated" }),
}) satisfies z.ZodType<DuringStage>;

const afterSchema = z.object({
  washHoursPerDay: num({ unit: "hoursPerDay", max: 24, informative: true }),
  ppeWashingPerDay: money("brlPerDay"),
  packagesPer100Ha: num({ unit: "unitsPer100Ha" }),
  packageReturnCost: money("brlPerUnit", { example: true }),
  leftoverDisposalCost: money("brl"),
  reportHours: num({ unit: "hours" }),
  monitoring: yesNo(),
  monitoringAreaPct: percent(),
  monitoringProcessingHoursPer100Ha: num({ unit: "hoursPer100Ha" }),
  monitoringDeliveryHours: num({ unit: "hours" }),
  monitoringSoftwareLicense: money("brl"),
}) satisfies z.ZodType<AfterStage>;

export const jobPurchaseSchema = z.object({
  name: shortText(),
  category: choice(PURCHASE_CATEGORIES),
  basis: choice(PURCHASE_BASES),
  quantity: num(),
  unit: shortText(20),
  unitPrice: money("brlPerUnit"),
  include: yesNo(),
  actualAmount: optionalNumber({ unit: "brl" }),
}) satisfies z.ZodType<JobPurchase>;

export const jobInputSchema = z.object({
  before: beforeSchema,
  during: duringSchema,
  after: afterSchema,
  purchases: list(jobPurchaseSchema, 100),
  marketPricePerHa: money("brlPerHa"),
}) satisfies z.ZodType<JobInput>;

/** Os drones escolhidos no serviço têm de existir na frota. */
export function unknownDrones(
  job: Pick<JobInput, "during">,
  equipment: Pick<Equipment, "sprayDrones">,
): string[] {
  const fleet = new Set(equipment.sprayDrones.map((d) => d.id));
  return job.during.dronesInUse.filter((id) => !fleet.has(id));
}

// ------------------------------------------------------------------ Cenários
const axis = <T extends z.ZodType>(item: T) =>
  z.array(item).min(1, { error: "numberRequired" }).max(12, { error: "listTooLong" });

export const scenarioInputSchema = z.object({
  custom: z.object({
    areaHa: num({ unit: "ha", from: "positive" }),
    distanceKm: num({ unit: "km" }),
    weatherLossPct: percent({ maxExclusive: true }),
    targetMarginPct: percent({ maxExclusive: true }),
  }),
  areaDistance: z.object({
    areas: axis(num({ unit: "ha", from: "positive" })),
    distances: axis(num({ unit: "km" })),
  }),
  weatherMargin: z.object({
    weatherLosses: axis(percent({ maxExclusive: true })),
    margins: axis(percent({ maxExclusive: true })),
  }),
  marketPrice: z.object({
    areas: axis(num({ unit: "ha", from: "positive" })),
    pricesPerHa: axis(num({ unit: "brlPerHa", from: "positive" })),
  }),
}) satisfies z.ZodType<ScenarioInput>;

// ------------------------------------------------------------------ Fechamento
export const EXTRA_CATEGORIES = [
  "water_food",
  "fuel",
  "repairs",
  "materials",
  "extra_labor",
  "tolls_freight_lodging",
  "other",
] as const;
export const JOB_STAGES = ["before", "during", "after"] as const;

const fieldLogDaySchema = z.object({
  date: shortText(20),
  fieldDay: yesNo(),
  travelDay: yesNo(),
  hectares: num({ unit: "ha" }),
  sprayFlightHours: num({ unit: "hours", max: 24 }),
  mappingFlightHours: num({ unit: "hours", max: 24 }),
  crewHours: num({ unit: "hours", max: 24 }),
  batteryCycles: num({ unit: "cycles" }),
  generatorDieselL: num({ unit: "liters" }),
  vehicleDieselL: num({ unit: "liters" }),
  km: num({ unit: "km" }),
  note: shortText(500),
}) satisfies z.ZodType<FieldLogDay>;

const fieldApplicationSchema = z.object({
  date: shortText(20),
  plot: shortText(),
  product: shortText(),
  dosePerHa: optionalNumber(),
  sprayVolumeLHa: optionalNumber({ unit: "litersPerHa" }),
  areaHa: optionalNumber({ unit: "ha" }),
  flights: optionalNumber({ unit: "units" }),
  flightHours: optionalNumber({ unit: "hours" }),
  heightM: optionalNumber({ unit: "meters" }),
  speedMs: optionalNumber({ unit: "metersPerSecond" }),
  swathM: optionalNumber({ unit: "meters" }),
  temperatureC: optionalNumber({ unit: "celsius", from: "any" }),
  humidityPct: optionalNumber({ unit: "relativeHumidity", max: 100 }),
  windKmh: optionalNumber({ unit: "kmPerHour" }),
  note: shortText(500),
}) satisfies z.ZodType<FieldApplication>;

const jobExtraSchema = z.object({
  date: shortText(20),
  description: shortText(200),
  category: choice(EXTRA_CATEGORIES).nullable(),
  amount: money("brl"),
  stage: choice(JOB_STAGES),
  note: shortText(500),
}) satisfies z.ZodType<JobExtra>;

export const closingInputSchema = z.object({
  fieldLog: list(fieldLogDaySchema, 366),
  applications: list(fieldApplicationSchema, 500),
  extras: list(jobExtraSchema, 500),
  actualVehicleDiesel: optionalNumber({ unit: "brl" }),
  actualGeneratorDiesel: optionalNumber({ unit: "brl" }),
  actualPpe: optionalNumber({ unit: "brl" }),
  actualWaterProducts: optionalNumber({ unit: "brl" }),
  invoicedAmount: money("brl"),
}) satisfies z.ZodType<ClosingInput>;

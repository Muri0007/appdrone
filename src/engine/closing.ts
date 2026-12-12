/**
 * Fechamento do serviço (abas Diário de campo, Dados do app, Imprevistos, o realizado de Compras e Previsto x
 * Realizado).
 *
 * O realizado reescala os custos previstos pelos hectares, horas e dias reais do diário. Onde há valor real digitado
 * (compras, diesel, EPIs, água e produtos), ele substitui o previsto. No fim, somam-se os imprevistos lançados.
 */
import { divIfPositive, sum } from "@/engine/math";
import type { Pricing, ProfitStatus } from "@/engine/pricing";
import type { Productivity } from "@/engine/productivity";
import type { SettingsDerived } from "@/engine/settings";
import {
  type ByDriver,
  COST_CATEGORIES,
  COST_DRIVERS,
  type CostCategory,
  type StagesResult,
} from "@/engine/stages";
import type {
  ClosingInput,
  CompanySettings,
  ExtraCategory,
  FieldApplication,
  FieldLogDay,
  JobInput,
  PurchaseCategory,
} from "@/engine/types";
import type { EquipmentCosts } from "@/engine/equipment";

/** Categorias de imprevistos, na ordem da aba Imprevistos (C6:C12). */
export const EXTRA_CATEGORY_ORDER: readonly ExtraCategory[] = [
  "water_food",
  "fuel",
  "repairs",
  "materials",
  "extra_labor",
  "tolls_freight_lodging",
  "other",
];

/** Totais do diário de campo (Diário de campo, linha 26). */
export interface FieldLogTotals {
  fieldDays: number;
  travelDays: number;
  hectares: number;
  sprayFlightHours: number;
  mappingFlightHours: number;
  crewHours: number;
  batteryCycles: number;
  generatorDieselL: number;
  vehicleDieselL: number;
  km: number;
}

export type AreaCheck = "missing" | "mismatch" | "ok";

/** Aba Dados do app. `null` = sem dado (a planilha mostra a célula vazia). */
export interface ApplicationsSummary {
  /** Calda aplicada em cada linha, L (coluna H) */
  sprayVolumeLByLine: (number | null)[];
  /** Produto usado em cada linha (coluna I) */
  productUsedByLine: (number | null)[];
  /** Calda média ponderada pela área, L/ha (F21) */
  averageSprayRateLHa: number | null;
  /** Totais (G21, H21, J21, K21) */
  areaHa: number;
  sprayVolumeL: number;
  flights: number;
  flightHours: number;
  /** Médias das linhas preenchidas (L21 a P21) */
  averageHeightM: number | null;
  averageSpeedMs: number | null;
  averageSwathM: number | null;
  averageTemperatureC: number | null;
  averageHumidityPct: number | null;
  /** Vento máximo (Q21) */
  maxWindKmh: number | null;
  /** Hectares do diário (G25) e diferença app − diário (G26) */
  logAreaHa: number;
  areaDifferenceHa: number;
  /** Conferência dos hectares do app com o diário (A27); tolerância de 0,5 ha */
  areaCheck: AreaCheck;
}

export interface ExtrasSummary {
  /** Na ordem de `EXTRA_CATEGORY_ORDER` (Imprevistos!C6:C12) */
  byCategory: Record<ExtraCategory, number>;
  /** Lançado sem categoria (Previsto x Realizado!C66) */
  uncategorized: number;
  /** Total de imprevistos (Imprevistos!C13) */
  total: number;
}

export interface SupplyLine {
  /** Previsto, R$ */
  planned: number;
  /** Quanto realmente gastou; `null` = não informado */
  actual: number | null;
  /** Realizado − previsto; `null` sem realizado */
  difference: number | null;
}

export interface PurchaseActuals {
  /** Realizado − previsto de cada item; `null` sem realizado (Compras, coluna J) */
  differenceByLine: (number | null)[];
  /** Total realizado da lista (I25) e diferença; `null` se nada foi lançado (J25) */
  actualTotal: number;
  totalDifference: number | null;
  /** Realizado por categoria (G28:G30) */
  actualByCategory: Record<PurchaseCategory, number>;
  /** Compras calculadas (Compras, linhas 35 a 38) */
  vehicleDiesel: SupplyLine & { plannedLiters: number };
  generatorDiesel: SupplyLine & { plannedLiters: number };
  ppe: SupplyLine;
  waterProducts: SupplyLine & { plannedSprayM3: number };
}

/** Fatores reais (Previsto x Realizado, linhas 11 a 18). */
export interface ActualFactors {
  areaHa: number;
  fieldDays: number;
  travelDays: number;
  fieldHours: number;
  haFactor: number;
  hourFactor: number;
  dayFactor: number;
  /** Igual ao fator de dias se a equipe volta todo dia; senão 1 */
  tripFactor: number;
}

/** Linha de comparação. `difference` e `changePct` ficam `null` quando a planilha deixa a célula vazia. */
export interface Comparison {
  planned: number;
  actual: number;
  difference: number | null;
  changePct: number | null;
}

export const OPERATION_KEYS = [
  "fieldDays",
  "hectares",
  "haPerDay",
  "sprayFlightHours",
  "mappingFlightHours",
  "crewHours",
  "batteryCycles",
  "generatorDieselL",
  "vehicleDieselL",
  "km",
] as const;
export type OperationKey = (typeof OPERATION_KEYS)[number];

export const FINANCIAL_KEYS = [
  "revenue",
  "deductions",
  "totalCost",
  "pilotEarnings",
  "ownerProfit",
  "ownerMarginPct",
  "ownerProfitPerFieldDay",
  "totalCostPerHa",
  "helpersTotal",
] as const;
export type FinancialKey = (typeof FINANCIAL_KEYS)[number];

export interface CategoryComparison extends Comparison {
  category: CostCategory;
  /** Previsto por direcionador (colunas G a M) */
  plannedByDriver: ByDriver;
}

export interface Closing {
  fieldLog: FieldLogTotals;
  /** O diário tem pelo menos um dia de campo (Previsto x Realizado!B7) */
  fieldLogFilled: boolean;
  applications: ApplicationsSummary;
  extras: ExtrasSummary;
  purchases: PurchaseActuals;
  factors: ActualFactors;
  /** Operação, previsto × diário (linhas 22 a 31) */
  operation: Record<OperationKey, Comparison>;
  /** Custos por categoria (linhas 35 a 56), na ordem de `COST_CATEGORIES` */
  categories: CategoryComparison[];
  /** Custo direto do modelo (linha 57) */
  directCost: Comparison;
  /** Imprevistos por categoria (linhas 59 a 66); o previsto é sempre 0 */
  extrasByCategory: { category: ExtraCategory | null; actual: number; difference: number }[];
  /** Total de imprevistos (linha 67) */
  extrasTotal: { planned: number; actual: number; difference: number };
  /** Contingência prevista (B68) */
  contingency: number;
  /** Custo total, previsto × realizado (linha 69) */
  totalCost: Comparison;
  /** Folga (+) ou estouro (−) da contingência (B70) */
  contingencySlack: number;
  /** Custo real total, sem a porcentagem do piloto (B71) */
  actualTotalCost: number;
  /** Resultado financeiro (linhas 75 a 83); a margem não tem variação % */
  financial: Record<FinancialKey, Comparison>;
  /** Situação do resultado real (B84) */
  status: ProfitStatus;
  /** Custo de um dia a mais de campo (B87), dias a mais (B88) e custo dos dias a mais (B89) */
  extraDayCost: number;
  extraDays: number;
  extraDaysCost: number;
}

const average = (values: (number | null)[]) => {
  const present = values.filter((v): v is number => v !== null);
  return present.length > 0 ? sum(present) / present.length : null;
};
const positive = (v: number | null) => v !== null && v > 0;

/** Também usada pelo modo campo (F7) para totais, médias e conferência de hectares. */
export function applicationsSummary(
  apps: FieldApplication[],
  logAreaHa: number,
): ApplicationsSummary {
  const n = (v: number | null) => v ?? 0;
  const sprayVolumeLByLine = apps.map((a) =>
    n(a.sprayVolumeLHa) > 0 && n(a.areaHa) > 0 ? n(a.sprayVolumeLHa) * n(a.areaHa) : null,
  );
  const productUsedByLine = apps.map((a) =>
    n(a.dosePerHa) > 0 && n(a.areaHa) > 0 ? n(a.dosePerHa) * n(a.areaHa) : null,
  );
  const sprayVolumeL = sum(sprayVolumeLByLine.map(n));
  const areaWithSpray = sum(apps.map((a, i) => (sprayVolumeLByLine[i] !== null ? n(a.areaHa) : 0)));
  const areaHa = sum(apps.map((a) => n(a.areaHa)));
  const winds = apps.map((a) => a.windKmh).filter((v): v is number => v !== null);
  const areaDifferenceHa = areaHa - logAreaHa;
  let areaCheck: AreaCheck = "ok";
  if (areaHa === 0 || logAreaHa === 0) areaCheck = "missing";
  else if (Math.abs(areaDifferenceHa) > 0.5) areaCheck = "mismatch";
  return {
    sprayVolumeLByLine,
    productUsedByLine,
    // IFERROR(H21 ÷ área das linhas com calda, ""): sem área, sem média.
    averageSprayRateLHa: areaWithSpray === 0 ? null : sprayVolumeL / areaWithSpray,
    areaHa,
    sprayVolumeL,
    flights: sum(apps.map((a) => n(a.flights))),
    flightHours: sum(apps.map((a) => n(a.flightHours))),
    averageHeightM: average(apps.map((a) => a.heightM)),
    averageSpeedMs: average(apps.map((a) => a.speedMs)),
    averageSwathM: average(apps.map((a) => a.swathM)),
    averageTemperatureC: average(apps.map((a) => a.temperatureC)),
    averageHumidityPct: average(apps.map((a) => a.humidityPct)),
    maxWindKmh: winds.length > 0 ? Math.max(...winds) : null,
    logAreaHa,
    areaDifferenceHa,
    areaCheck,
  };
}

function comparison(planned: number, actual: number): Comparison {
  return {
    planned,
    actual,
    difference: actual - planned,
    changePct: planned === 0 ? null : actual / planned - 1,
  };
}

export function computeClosing(
  closing: ClosingInput,
  job: JobInput,
  settings: CompanySettings,
  settingsDerived: SettingsDerived,
  costs: EquipmentCosts,
  productivity: Productivity,
  stages: StagesResult,
  pricing: Pricing,
): Closing {
  const s = settings;
  const b = job.before;
  const log = closing.fieldLog;

  // Diário de campo.
  const total = (pick: (d: FieldLogDay) => number) => sum(log.map(pick));
  const fieldLog: FieldLogTotals = {
    fieldDays: log.filter((d) => d.fieldDay).length,
    travelDays: log.filter((d) => d.travelDay).length,
    hectares: total((d) => d.hectares),
    sprayFlightHours: total((d) => d.sprayFlightHours),
    mappingFlightHours: total((d) => d.mappingFlightHours),
    crewHours: total((d) => d.crewHours),
    batteryCycles: total((d) => d.batteryCycles),
    generatorDieselL: total((d) => d.generatorDieselL),
    vehicleDieselL: total((d) => d.vehicleDieselL),
    km: total((d) => d.km),
  };

  // Imprevistos.
  const extraTotal = (c: ExtraCategory) =>
    sum(closing.extras.filter((e) => e.category === c).map((e) => e.amount));
  const byCategory = Object.fromEntries(
    EXTRA_CATEGORY_ORDER.map((c) => [c, extraTotal(c)]),
  ) as Record<ExtraCategory, number>;
  const extrasGrandTotal = sum(closing.extras.map((e) => e.amount));
  const categorizedExtras = sum(EXTRA_CATEGORY_ORDER.map((c) => byCategory[c]));
  const extras: ExtrasSummary = {
    byCategory,
    uncategorized: extrasGrandTotal - categorizedExtras,
    total: extrasGrandTotal,
  };

  // Previsto por categoria e por direcionador (Previsto x Realizado, colunas G a M).
  const stageLines = [stages.before.lines, stages.during.lines, stages.after.lines];
  const plannedByDriver = (category: CostCategory) =>
    Object.fromEntries(
      COST_DRIVERS.map((d) => [
        d,
        sum(
          stageLines.map((lines) =>
            sum(lines.filter((l) => l.category === category).map((l) => l.byDriver[d])),
          ),
        ),
      ]),
    ) as ByDriver;
  const plannedOf = (category: CostCategory) =>
    sum(COST_DRIVERS.map((d) => plannedByDriver(category)[d]));

  // Compras: realizado.
  const purchases = job.purchases;
  const planned = stages.purchases.plannedByLine;
  const actualTotal = sum(purchases.map((p) => p.actualAmount ?? 0));
  const actualByCategory = (c: PurchaseCategory) =>
    sum(purchases.filter((p) => p.category === c).map((p) => p.actualAmount ?? 0));
  const supply = (plannedValue: number, actual: number | null): SupplyLine => ({
    planned: plannedValue,
    actual,
    difference: actual === null ? null : actual - plannedValue,
  });
  const purchaseActuals: PurchaseActuals = {
    differenceByLine: purchases.map((p, i) =>
      p.actualAmount === null ? null : p.actualAmount - planned[i]!,
    ),
    actualTotal,
    totalDifference: actualTotal === 0 ? null : actualTotal - stages.purchases.plannedTotal,
    actualByCategory: {
      team_food: actualByCategory("team_food"),
      farm_supplies: actualByCategory("farm_supplies"),
      drone_cleaning: actualByCategory("drone_cleaning"),
    },
    vehicleDiesel: {
      plannedLiters: pricing.vehicleDieselL,
      ...supply(pricing.vehicleDieselL * s.vehicleFuelPrice, closing.actualVehicleDiesel),
    },
    generatorDiesel: {
      plannedLiters: productivity.generatorDieselL,
      ...supply(
        productivity.generatorDieselL * s.generatorFuelPrice,
        closing.actualGeneratorDiesel,
      ),
    },
    ppe: supply(plannedOf("ppe"), closing.actualPpe),
    waterProducts: {
      plannedSprayM3: stages.sprayVolumeL / 1000,
      ...supply(plannedOf("water_products"), closing.actualWaterProducts),
    },
  };

  // Fatores reais: o que o diário não trouxe vem do previsto.
  const plannedDays = productivity.fieldDays;
  const plannedHours = productivity.fieldHours;
  const actualArea = fieldLog.hectares > 0 ? fieldLog.hectares : b.areaHa;
  const actualDays = fieldLog.fieldDays > 0 ? fieldLog.fieldDays : plannedDays;
  const actualTravelDays =
    fieldLog.travelDays > 0 ? fieldLog.travelDays : stages.travel.paidHelperTravelDays;
  const actualHours =
    fieldLog.crewHours > 0
      ? fieldLog.crewHours
      : plannedDays > 0
        ? (plannedHours * actualDays) / plannedDays
        : 0;
  const dayFactor = plannedDays > 0 ? actualDays / plannedDays : 1;
  const factors: ActualFactors = {
    areaHa: actualArea,
    fieldDays: actualDays,
    travelDays: actualTravelDays,
    fieldHours: actualHours,
    haFactor: b.areaHa > 0 ? actualArea / b.areaHa : 1,
    hourFactor: plannedHours > 0 ? actualHours / plannedHours : 1,
    dayFactor,
    tripFactor: b.returnsDaily ? dayFactor : 1,
  };

  // Operação: diferença e % só quando o diário trouxe o número.
  const operationRow = (plannedValue: number, actual: number): Comparison => ({
    planned: plannedValue,
    actual,
    difference: actual === 0 ? null : actual - plannedValue,
    changePct: actual === 0 || plannedValue === 0 ? null : actual / plannedValue - 1,
  });
  const operation: Record<OperationKey, Comparison> = {
    fieldDays: operationRow(plannedDays, fieldLog.fieldDays),
    hectares: operationRow(b.areaHa, fieldLog.hectares),
    haPerDay: operationRow(
      productivity.haPerDay,
      divIfPositive(fieldLog.hectares, fieldLog.fieldDays),
    ),
    sprayFlightHours: operationRow(productivity.flightHours, fieldLog.sprayFlightHours),
    mappingFlightHours: operationRow(productivity.mappingFlightHours, fieldLog.mappingFlightHours),
    crewHours: operationRow(plannedHours, fieldLog.crewHours),
    batteryCycles: operationRow(productivity.sorties, fieldLog.batteryCycles),
    generatorDieselL: operationRow(productivity.generatorDieselL, fieldLog.generatorDieselL),
    vehicleDieselL: operationRow(pricing.vehicleDieselL, fieldLog.vehicleDieselL),
    km: operationRow(pricing.vehicleKm, fieldLog.km),
  };

  // Custos por categoria: previsto reescalonado pelos fatores reais, ou o valor real quando foi digitado.
  const rescale = (d: ByDriver) =>
    d.perHa * factors.haFactor +
    d.perFieldHour * factors.hourFactor +
    d.perFieldDay * factors.dayFactor +
    d.perTrip * factors.tripFactor +
    d.perKm * factors.tripFactor +
    d.fixed +
    d.extraTrips;
  const positiveOr = (value: number | null, otherwise: () => number) =>
    positive(value) ? (value as number) : otherwise();
  const actualRules: Partial<Record<CostCategory, (rescaled: number) => number>> = {
    // Dias de viagem a mais (ou a menos) dos auxiliares.
    labor: (r) =>
      r +
      b.helpers *
        (actualTravelDays - stages.travel.paidHelperTravelDays) *
        s.helperTravelDailyRate *
        (1 + s.helperChargesPct),
    vehicle_fuel: (r) =>
      positiveOr(closing.actualVehicleDiesel, () =>
        fieldLog.vehicleDieselL > 0 ? fieldLog.vehicleDieselL * s.vehicleFuelPrice : r,
      ),
    generator_fuel: (r) =>
      positiveOr(closing.actualGeneratorDiesel, () =>
        fieldLog.generatorDieselL > 0 ? fieldLog.generatorDieselL * s.generatorFuelPrice : r,
      ),
    team_food: (r) => positiveOr(purchaseActuals.actualByCategory.team_food, () => r),
    farm_supplies: (r) => positiveOr(purchaseActuals.actualByCategory.farm_supplies, () => r),
    drone_cleaning: (r) => positiveOr(purchaseActuals.actualByCategory.drone_cleaning, () => r),
    ppe: (r) => positiveOr(closing.actualPpe, () => r),
    water_products: (r) => positiveOr(closing.actualWaterProducts, () => r),
  };
  const categories: CategoryComparison[] = COST_CATEGORIES.map((category) => {
    const byDriver = plannedByDriver(category);
    const rescaled = rescale(byDriver);
    const actual = actualRules[category]?.(rescaled) ?? rescaled;
    return {
      category,
      plannedByDriver: byDriver,
      ...comparison(sum(COST_DRIVERS.map((d) => byDriver[d])), actual),
    };
  });
  const directCost = comparison(
    sum(categories.map((c) => c.planned)),
    sum(categories.map((c) => c.actual)),
  );

  // Imprevistos: no previsto só existe a contingência.
  const extrasByCategory = [
    ...EXTRA_CATEGORY_ORDER.map((category) => ({ category, actual: byCategory[category] })),
    { category: null, actual: extras.uncategorized },
  ].map((e) => ({ ...e, difference: e.actual - 0 }));
  const extrasActual = sum(extrasByCategory.map((e) => e.actual));
  const actualTotalCost = directCost.actual + extrasActual;

  // Resultado financeiro real.
  const revenue =
    closing.invoicedAmount > 0 ? closing.invoicedAmount : pricing.adoptedPricePerHa * actualArea;
  const deductions = revenue * settingsDerived.deductionsPct;
  const pilotEarnings =
    s.pilotShareBase === "profit"
      ? pricing.factors.pilotsSharePct * Math.max(0, revenue - deductions - actualTotalCost)
      : pricing.factors.pilotPriceSharePct * revenue;
  const ownerProfit = revenue - deductions - actualTotalCost - pilotEarnings;
  const ownerMarginPct = revenue > 0 ? ownerProfit / revenue : 0;
  let status: ProfitStatus = "ok";
  if (ownerProfit < 0) status = "loss";
  else if (ownerMarginPct < s.targetMarginPct - 0.0001) status = "below_target";

  const financial: Record<FinancialKey, Comparison> = {
    revenue: comparison(pricing.revenue, revenue),
    deductions: comparison(pricing.deductions, deductions),
    totalCost: comparison(pricing.totalCost, actualTotalCost),
    pilotEarnings: comparison(pricing.pilotEarnings, pilotEarnings),
    ownerProfit: comparison(pricing.ownerProfit, ownerProfit),
    ownerMarginPct: { ...comparison(pricing.ownerMarginPct, ownerMarginPct), changePct: null },
    ownerProfitPerFieldDay: comparison(
      pricing.ownerProfitPerFieldDay,
      divIfPositive(ownerProfit, actualDays),
    ),
    totalCostPerHa: comparison(pricing.totalCostPerHa, divIfPositive(actualTotalCost, actualArea)),
    helpersTotal: comparison(
      pricing.helpersTotal,
      b.helpers *
        (actualDays * s.helperFieldDailyRate + actualTravelDays * s.helperTravelDailyRate) *
        (1 + s.helperChargesPct),
    ),
  };

  // Quanto custa um dia a mais na fazenda (sem o gerador parado).
  const extraDayCost =
    plannedDays > 0
      ? pricing.costByDriver.perFieldDay / plannedDays +
        (b.returnsDaily ? b.tollsPerTrip + 2 * b.distanceKm * costs.vehicle.costPerKm : 0)
      : 0;
  const extraDays = actualDays - plannedDays;

  return {
    fieldLog,
    fieldLogFilled: fieldLog.fieldDays > 0,
    applications: applicationsSummary(closing.applications, fieldLog.hectares),
    extras,
    purchases: purchaseActuals,
    factors,
    operation,
    categories,
    directCost,
    extrasByCategory,
    extrasTotal: { planned: 0, actual: extrasActual, difference: extrasActual - 0 },
    contingency: pricing.contingency,
    totalCost: comparison(pricing.totalCost, actualTotalCost),
    contingencySlack: pricing.contingency - (actualTotalCost - pricing.directCost),
    actualTotalCost,
    financial,
    status,
    extraDayCost,
    extraDays,
    extraDaysCost: Math.max(0, extraDays) * extraDayCost,
  };
}

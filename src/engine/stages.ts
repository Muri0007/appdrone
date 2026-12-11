/**
 * Custos das etapas do serviço (abas 1-ANTES, 2-DURANTE, 3-APÓS e Compras).
 *
 * Cada linha de custo é dividida pelo que a faz crescer (o "direcionador"): hectares, horas de campo, dias de campo,
 * viagens, km rodados, valor fixo ou viagens extras. É essa divisão que deixa a aba Cenários recalcular o custo para
 * outra área ou distância sem refazer o serviço inteiro.
 */
import type { EquipmentCosts } from "@/engine/equipment";
import { divIfPositive, sum } from "@/engine/math";
import type { Productivity } from "@/engine/productivity";
import type { SettingsDerived } from "@/engine/settings";
import type {
  CompanySettings,
  Equipment,
  JobInput,
  JobPurchase,
  PurchaseCategory,
} from "@/engine/types";

/** O que faz o custo crescer: as colunas C a I das tabelas de resumo das etapas, nessa ordem. */
export const COST_DRIVERS = [
  "perHa",
  "perFieldHour",
  "perFieldDay",
  "perTrip",
  "perKm",
  "fixed",
  "extraTrips",
] as const;
export type CostDriver = (typeof COST_DRIVERS)[number];
export type ByDriver = Record<CostDriver, number>;

/** Para onde vai o dinheiro: as 22 categorias de Resultado (linhas 57 a 78), nessa ordem. */
export const COST_CATEGORIES = [
  "labor",
  "vehicle_fuel",
  "vehicle_ownership",
  "tolls_lodging",
  "team_food",
  "farm_supplies",
  "extra_trips",
  "generator_fuel",
  "generator_ownership",
  "grid_energy",
  "drone_ownership",
  "drone_maintenance",
  "drone_insurance",
  "batteries",
  "ppe",
  "support_equipment",
  "water_products",
  "fees_documents",
  "mapping_monitoring",
  "drone_cleaning",
  "cleaning_disposal",
  "fixed_costs",
] as const;
export type CostCategory = (typeof COST_CATEGORIES)[number];

/** Linhas da etapa 1 – ANTES (1-ANTES, linhas 64 a 85). */
export const BEFORE_ITEMS = [
  "vehicle_fuel",
  "vehicle_maintenance",
  "vehicle_ownership",
  "tolls",
  "lodging",
  "helpers_field_days",
  "helpers_travel_days",
  "pilots_fixed_daily",
  "planning",
  "visit_trip",
  "visit_hours",
  "permits_fees",
  "agronomist",
  "extra_insurance",
  "mapping_flight",
  "mapping_processing",
  "mapping_delivery",
  "spray_water",
  "products",
  "purchases_team_food",
  "purchases_farm_supplies",
  "purchases_drone_cleaning",
] as const;
/** Linhas da etapa 2 – DURANTE (2-DURANTE, linhas 58 a 69). */
export const DURING_ITEMS = [
  "drone_depreciation",
  "drone_capital",
  "drone_maintenance",
  "drone_insurance_reserve",
  "battery_wear",
  "grid_energy",
  "generator_fuel",
  "generator_ownership",
  "generator_maintenance",
  "ppe_depreciation",
  "ppe_purchase",
  "support_equipment",
] as const;
/** Linhas da etapa 3 – APÓS (3-APÓS, linhas 31 a 39). */
export const AFTER_ITEMS = [
  "ppe_washing",
  "package_return",
  "leftover_disposal",
  "report",
  "monitoring_flight",
  "monitoring_processing",
  "monitoring_delivery",
  "monitoring_trip",
  "fixed_costs",
] as const;
export type BeforeItem = (typeof BEFORE_ITEMS)[number];
export type DuringItem = (typeof DURING_ITEMS)[number];
export type AfterItem = (typeof AFTER_ITEMS)[number];

export interface CostLine<Item extends string = string> {
  item: Item;
  category: CostCategory;
  /** Valor da linha em cada direcionador; o que não se aplica é 0. */
  byDriver: ByDriver;
  /** Total da linha, R$ (coluna B) */
  total: number;
}

export interface StageCosts<Item extends string = string> {
  /** Na ordem da planilha. */
  lines: CostLine<Item>[];
  /** Total de cada direcionador (linha de TOTAL, colunas C a I) */
  byDriver: ByDriver;
  /** Total da etapa, R$ (linha de TOTAL, coluna B) */
  total: number;
}

/** Deslocamento e dados da equipe (1-ANTES, blocos 1.2 e 1.3). */
export interface TravelPlan {
  /** Pilotos + auxiliares (B14) */
  teamSize: number;
  /** Dias de viagem pagos aos auxiliares; 0 se voltam todo dia (B16) */
  paidHelperTravelDays: number;
  /** Viagens de ida e volta com a equipe (B24) */
  roundTrips: number;
  /** Km totais de estrada (B25) */
  roadKm: number;
  /** Horas de estrada da equipe, informativo (B26) */
  roadHours: number;
  /** Custo de uma viagem de ida e volta: veículo + pedágio (B27 = B32) */
  roundTripCost: number;
  /** Viagens extras: visita + monitoramento (B33) */
  extraTrips: number;
}

/** Custos de cada drone no serviço (2-DURANTE, linhas 33 a 37). */
export interface DroneJobCosts {
  depreciation: number;
  capital: number;
  maintenance: number;
  insuranceReserve: number;
  batteryWear: number;
}

export interface PurchasePlan {
  /** Previsto de cada item, na ordem de `JobInput.purchases` (Compras, coluna H) */
  plannedByLine: number[];
  /** Total previsto da lista (H25) */
  plannedTotal: number;
  /** Previsto por categoria: o que cresce com os dias de campo e o que é por serviço (C28:C30 e E28:E30) */
  byCategory: Record<PurchaseCategory, { perFieldDay: number; perJob: number }>;
}

export interface StagesResult {
  travel: TravelPlan;
  /** Volume total de calda, L (1-ANTES!B52) */
  sprayVolumeL: number;
  /** Custo de cada produto por ha, na ordem de `before.products` (E55:E59) */
  productCostPerHaByLine: number[];
  /** Custo dos produtos por ha (B60) */
  productCostPerHa: number;
  /** Na mesma ordem de `Equipment.sprayDrones`. */
  droneCosts: DroneJobCosts[];
  /** Soma dos drones (2-DURANTE, coluna E das linhas 33 a 37) */
  droneCostsTotal: DroneJobCosts;
  /** Área monitorada depois do serviço, ha (3-APÓS!B22) */
  monitoredAreaHa: number;
  /** Horas de voo do monitoramento (3-APÓS!B23) */
  monitoringFlightHours: number;
  /** Parte dos custos fixos que este serviço paga (3-APÓS!B27) */
  fixedCostShare: number;
  purchases: PurchasePlan;
  before: StageCosts<BeforeItem>;
  during: StageCosts<DuringItem>;
  after: StageCosts<AfterItem>;
}

function line<Item extends string>(
  item: Item,
  category: CostCategory,
  values: Partial<ByDriver>,
): CostLine<Item> {
  const byDriver = Object.fromEntries(COST_DRIVERS.map((d) => [d, values[d] ?? 0])) as ByDriver;
  return { item, category, byDriver, total: sum(COST_DRIVERS.map((d) => byDriver[d])) };
}

function stage<Item extends string>(lines: CostLine<Item>[]): StageCosts<Item> {
  const byDriver = Object.fromEntries(
    COST_DRIVERS.map((d) => [d, sum(lines.map((l) => l.byDriver[d]))]),
  ) as ByDriver;
  return { lines, byDriver, total: sum(lines.map((l) => l.total)) };
}

function purchasePlan(purchases: JobPurchase[], teamSize: number, fieldDays: number): PurchasePlan {
  const multiplier = { per_person_day: teamSize * fieldDays, per_day: fieldDays, per_job: 1 };
  const plannedByLine = purchases.map((p) =>
    p.include ? p.quantity * p.unitPrice * multiplier[p.basis] : 0,
  );
  const total = (category: PurchaseCategory, basis: JobPurchase["basis"]) =>
    sum(
      plannedByLine.filter(
        (_, i) => purchases[i]!.category === category && purchases[i]!.basis === basis,
      ),
    );
  const category = (c: PurchaseCategory) => ({
    perFieldDay: total(c, "per_person_day") + total(c, "per_day"),
    perJob: total(c, "per_job"),
  });
  return {
    plannedByLine,
    plannedTotal: sum(plannedByLine),
    byCategory: {
      team_food: category("team_food"),
      farm_supplies: category("farm_supplies"),
      drone_cleaning: category("drone_cleaning"),
    },
  };
}

export function computeStages(
  job: JobInput,
  settings: CompanySettings,
  settingsDerived: SettingsDerived,
  equipment: Equipment,
  costs: EquipmentCosts,
  productivity: Productivity,
): StagesResult {
  const { before: b, after: a } = job;
  const s = settings;
  const v = costs.vehicle;
  const fieldDays = productivity.fieldDays;
  const fieldHours = productivity.fieldHours;

  // 1.2 e 1.3: equipe e deslocamento.
  const teamSize = b.pilots + b.helpers;
  const paidHelperTravelDays = b.returnsDaily ? 0 : b.helperTravelDays;
  const roundTrips = b.returnsDaily ? fieldDays : 1;
  const roadKm = roundTrips * 2 * b.distanceKm;
  const roundTripCost = b.tollsPerTrip + 2 * b.distanceKm * v.costPerKm;
  const extraTrips = (b.technicalVisit ? 1 : 0) + (a.monitoring ? 1 : 0);
  const travel: TravelPlan = {
    teamSize,
    paidHelperTravelDays,
    roundTrips,
    roadKm,
    roadHours: divIfPositive(roadKm, equipment.vehicle.averageSpeedKmh),
    roundTripCost,
    extraTrips,
  };

  // 1.6: calda e produtos.
  const sprayVolumeL = b.areaHa * b.applicationRateLHa;
  const productCostPerHaByLine = b.products.map((p) => p.dosePerHa * p.unitPrice);
  const productCostPerHa = sum(productCostPerHaByLine);

  const purchases = purchasePlan(job.purchases, teamSize, fieldDays);
  const inFarmKm = b.inFarmKmPerDay * fieldDays;
  const tripKm = roundTrips * 2 * b.distanceKm;
  const helperCharges = 1 + s.helperChargesPct;

  const before = stage<BeforeItem>([
    line("vehicle_fuel", "vehicle_fuel", {
      perFieldDay: inFarmKm * v.fuelPerKm,
      perKm: tripKm * v.fuelPerKm,
    }),
    line("vehicle_maintenance", "vehicle_ownership", {
      perFieldDay: inFarmKm * equipment.vehicle.maintenancePerKm,
      perKm: tripKm * equipment.vehicle.maintenancePerKm,
    }),
    line("vehicle_ownership", "vehicle_ownership", {
      perFieldDay: inFarmKm * v.ownershipPerKm,
      perKm: tripKm * v.ownershipPerKm,
    }),
    line("tolls", "tolls_lodging", { perTrip: roundTrips * b.tollsPerTrip }),
    line("lodging", "tolls_lodging", {
      perFieldDay: (b.returnsDaily ? 0 : fieldDays) * teamSize * s.lodgingPerPersonNight,
    }),
    line("helpers_field_days", "labor", {
      perFieldDay: b.helpers * fieldDays * s.helperFieldDailyRate * helperCharges,
    }),
    line("helpers_travel_days", "labor", {
      fixed: b.helpers * paidHelperTravelDays * s.helperTravelDailyRate * helperCharges,
    }),
    line("pilots_fixed_daily", "labor", {
      perFieldDay: b.pilots * fieldDays * s.pilotFixedDailyRate,
    }),
    line("planning", "labor", { fixed: b.planningHours * s.officeHourlyRate }),
    line("visit_trip", "extra_trips", { extraTrips: b.technicalVisit ? roundTripCost : 0 }),
    line("visit_hours", "extra_trips", {
      fixed: b.technicalVisit ? b.visitHoursOnSite * b.visitPeople * s.officeHourlyRate : 0,
    }),
    line("permits_fees", "fees_documents", { fixed: b.permitsFees }),
    line("agronomist", "fees_documents", { fixed: b.agronomistFee }),
    line("extra_insurance", "fees_documents", { fixed: b.extraInsurance }),
    line("mapping_flight", "mapping_monitoring", {
      perHa: productivity.mappingFlightHours * costs.mappingDrone.costPerFlightHour,
    }),
    line("mapping_processing", "mapping_monitoring", {
      perHa: b.mapping
        ? (b.areaHa / 100) * b.mappingProcessingHoursPer100Ha * s.mappingAnalystHourlyRate
        : 0,
    }),
    line("mapping_delivery", "mapping_monitoring", {
      fixed: b.mapping
        ? b.mappingDeliveryHours * s.mappingAnalystHourlyRate + b.mappingSoftwareLicense
        : 0,
    }),
    line("spray_water", "water_products", { perHa: (sprayVolumeL / 1000) * b.sprayWaterCostPerM3 }),
    line("products", "water_products", {
      perHa: b.suppliesProducts ? b.areaHa * productCostPerHa : 0,
    }),
    line("purchases_team_food", "team_food", {
      perFieldDay: purchases.byCategory.team_food.perFieldDay,
      fixed: purchases.byCategory.team_food.perJob,
    }),
    line("purchases_farm_supplies", "farm_supplies", {
      perFieldDay: purchases.byCategory.farm_supplies.perFieldDay,
      fixed: purchases.byCategory.farm_supplies.perJob,
    }),
    line("purchases_drone_cleaning", "drone_cleaning", {
      perFieldDay: purchases.byCategory.drone_cleaning.perFieldDay,
      fixed: purchases.byCategory.drone_cleaning.perJob,
    }),
  ]);

  // 2.2: custos de cada drone (horas de voo × custo por hora; sorties × desgaste da bateria por ciclo).
  const droneCosts: DroneJobCosts[] = productivity.drones.map((p, i) => {
    const c = costs.sprayDrones[i]!;
    const drone = equipment.sprayDrones[i]!;
    return {
      depreciation: p.flightHours * c.depreciationPerHour,
      capital: p.flightHours * c.capitalPerHour,
      maintenance: p.flightHours * (drone.maintenancePerHour + drone.consumablesPerHour),
      insuranceReserve: p.flightHours * c.insuranceReservePerHour,
      batteryWear: p.sorties * c.batteryCostPerCycle,
    };
  });
  const droneTotal = (k: keyof DroneJobCosts) => sum(droneCosts.map((c) => c[k]));
  const droneCostsTotal: DroneJobCosts = {
    depreciation: droneTotal("depreciation"),
    capital: droneTotal("capital"),
    maintenance: droneTotal("maintenance"),
    insuranceReserve: droneTotal("insuranceReserve"),
    batteryWear: droneTotal("batteryWear"),
  };
  const g = costs.generator;
  const during = stage<DuringItem>([
    line("drone_depreciation", "drone_ownership", { perHa: droneCostsTotal.depreciation }),
    line("drone_capital", "drone_ownership", { perHa: droneCostsTotal.capital }),
    line("drone_maintenance", "drone_maintenance", { perHa: droneCostsTotal.maintenance }),
    line("drone_insurance_reserve", "drone_insurance", { perHa: droneCostsTotal.insuranceReserve }),
    line("battery_wear", "batteries", { perHa: droneCostsTotal.batteryWear }),
    line("grid_energy", "grid_energy", { perHa: productivity.gridEnergyKwh * s.gridEnergyPrice }),
    line("generator_fuel", "generator_fuel", {
      perFieldHour: productivity.generatorDieselL * s.generatorFuelPrice,
    }),
    line("generator_ownership", "generator_ownership", {
      perFieldHour: productivity.generatorHours * (g.depreciationPerHour + g.capitalPerHour),
    }),
    line("generator_maintenance", "generator_ownership", {
      perFieldHour: productivity.generatorHours * equipment.generator.maintenancePerHour,
    }),
    line("ppe_depreciation", "ppe", {
      perFieldDay:
        b.ppeMode === "depreciation" ? fieldDays * teamSize * costs.ppeDailyCostPerPerson : 0,
    }),
    line("ppe_purchase", "ppe", {
      fixed: b.ppeMode === "purchase" ? teamSize * costs.ppePurchaseCostPerPerson : 0,
    }),
    line("support_equipment", "support_equipment", {
      perFieldDay: fieldDays * costs.supportDailyCost,
    }),
  ]);

  // 3.4 e 3.5: monitoramento e custos fixos rateados.
  const monitoredAreaHa = a.monitoring ? b.areaHa * a.monitoringAreaPct : 0;
  const monitoringFlightHours = divIfPositive(monitoredAreaHa, equipment.mappingDrone.haPerHour);
  const fixedCostShare = settingsDerived.fixedCostPerFieldHour * fieldHours;
  const after = stage<AfterItem>([
    line("ppe_washing", "cleaning_disposal", { perFieldDay: fieldDays * a.ppeWashingPerDay }),
    line("package_return", "water_products", {
      perHa: (b.areaHa / 100) * a.packagesPer100Ha * a.packageReturnCost,
    }),
    line("leftover_disposal", "cleaning_disposal", { fixed: a.leftoverDisposalCost }),
    line("report", "labor", { fixed: a.reportHours * s.officeHourlyRate }),
    line("monitoring_flight", "mapping_monitoring", {
      perHa: monitoringFlightHours * costs.mappingDrone.costPerFlightHour,
    }),
    line("monitoring_processing", "mapping_monitoring", {
      perHa: a.monitoring
        ? (monitoredAreaHa / 100) * a.monitoringProcessingHoursPer100Ha * s.mappingAnalystHourlyRate
        : 0,
    }),
    line("monitoring_delivery", "mapping_monitoring", {
      fixed: a.monitoring
        ? a.monitoringDeliveryHours * s.mappingAnalystHourlyRate + a.monitoringSoftwareLicense
        : 0,
    }),
    line("monitoring_trip", "extra_trips", { extraTrips: a.monitoring ? roundTripCost : 0 }),
    line("fixed_costs", "fixed_costs", { perFieldHour: fixedCostShare }),
  ]);

  return {
    travel,
    sprayVolumeL,
    productCostPerHaByLine,
    productCostPerHa,
    droneCosts,
    droneCostsTotal,
    monitoredAreaHa,
    monitoringFlightHours,
    fixedCostShare,
    purchases,
    before,
    during,
    after,
  };
}

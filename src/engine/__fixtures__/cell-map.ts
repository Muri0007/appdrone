/**
 * Mapa célula da planilha → saída do motor, usado pelos testes de ouro (ADR-0017 §4).
 * Cada célula de fórmula ou está aqui, ou em `TEXT_ONLY` (montagem de texto dos documentos, F6/F8), com o motivo.
 * Só para testes.
 */
import {
  type Closing,
  EXTRA_CATEGORY_ORDER,
  FINANCIAL_KEYS,
  OPERATION_KEYS,
} from "@/engine/closing";
import {
  FINAL_REPORT_FIGURES,
  type FinalReportNumbers,
  type QuoteNumbers,
} from "@/engine/documents";
import type { EquipmentCosts } from "@/engine/equipment";
import type { Pricing } from "@/engine/pricing";
import type { Productivity } from "@/engine/productivity";
import type { ScenarioGridRow, Scenarios } from "@/engine/scenarios";
import type { SettingsDerived } from "@/engine/settings";
import {
  AFTER_ITEMS,
  BEFORE_ITEMS,
  COST_DRIVERS,
  DURING_ITEMS,
  type StageCosts,
  type StagesResult,
} from "@/engine/stages";
import { type CellValue, goldenBase } from "@/engine/__fixtures__/golden";
import {
  APPLICATION_ROWS,
  DRONE_COLUMNS,
  PPE_ROWS,
  PRODUCT_ROWS,
  PURCHASE_ROWS,
  SUPPORT_ROWS,
} from "@/engine/__fixtures__/from-cells";

/** Tudo o que o motor calcula para um caso. Cresce a cada módulo da F3. */
export interface Computed {
  settings: SettingsDerived;
  equipment: EquipmentCosts;
  productivity: Productivity;
  stages: StagesResult;
  pricing: Pricing;
  scenarios: Scenarios;
  closing: Closing;
  quote: QuoteNumbers;
  finalReport: FinalReportNumbers;
}

export type CellPick = (r: Computed) => CellValue;

export const CELL_MAP = new Map<string, CellPick>();
const map = (cell: string, pick: CellPick) => {
  if (CELL_MAP.has(cell)) throw new Error(`célula mapeada duas vezes: ${cell}`);
  CELL_MAP.set(cell, pick);
};
const rowsOf = ({ first, last }: { first: number; last: number }) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i);

// ------------------------------------------------------------------ Parâmetros
map("Parâmetros!B42", (r) => r.settings.monthlyFixedTotal);
map("Parâmetros!B44", (r) => r.settings.fixedCostPerFieldHour);
map("Parâmetros!B52", (r) => r.settings.financingCostPct);
map("Parâmetros!B55", (r) => r.settings.deductionsPct);

// ------------------------------------------------------------------ Equipamentos
DRONE_COLUMNS.forEach((col, i) => {
  const d = (r: Computed) => r.equipment.sprayDrones[i]!;
  map(`Equipamentos!${col}19`, (r) => d(r).depreciationPerHour);
  map(`Equipamentos!${col}20`, (r) => d(r).capitalPerHour);
  map(`Equipamentos!${col}21`, (r) => d(r).insuranceReservePerHour);
  map(`Equipamentos!${col}22`, (r) => d(r).costPerFlightHour);
  map(`Equipamentos!${col}43`, (r) => d(r).batteryCostPerCycle);
  map(`Equipamentos!${col}44`, (r) => d(r).energyPerSortieKwh);
});
map("Equipamentos!B56", (r) => r.equipment.generator.depreciationPerHour);
map("Equipamentos!B57", (r) => r.equipment.generator.capitalPerHour);
map("Equipamentos!B58", (r) => r.equipment.generator.fuelPerHour);
map("Equipamentos!B59", (r) => r.equipment.generator.costPerHour);
map("Equipamentos!B71", (r) => r.equipment.vehicle.fuelPerKm);
map("Equipamentos!B72", (r) => r.equipment.vehicle.depreciationPerKm);
map("Equipamentos!B73", (r) => r.equipment.vehicle.capitalPerKm);
map("Equipamentos!B74", (r) => r.equipment.vehicle.insurancePerKm);
map("Equipamentos!B75", (r) => r.equipment.vehicle.ownershipPerKm);
map("Equipamentos!B76", (r) => r.equipment.vehicle.costPerKm);
map("Equipamentos!B91", (r) => r.equipment.mappingDrone.depreciationPerHour);
map("Equipamentos!B92", (r) => r.equipment.mappingDrone.capitalPerHour);
map("Equipamentos!B93", (r) => r.equipment.mappingDrone.insurancePerHour);
map("Equipamentos!B94", (r) => r.equipment.mappingDrone.batteriesPerHour);
map("Equipamentos!B95", (r) => r.equipment.mappingDrone.costPerFlightHour);
rowsOf(PPE_ROWS).forEach((row, i) =>
  map(`Equipamentos!D${row}`, (r) => r.equipment.ppeCostPerPersonDay[i]!),
);
map("Equipamentos!B113", (r) => r.equipment.ppeDailyCostPerPerson);
map("Equipamentos!B114", (r) => r.equipment.ppePurchaseCostPerPerson);
rowsOf(SUPPORT_ROWS).forEach((row, i) =>
  map(`Equipamentos!F${row}`, (r) => r.equipment.supportCostPerFieldDay[i]!),
);
map("Equipamentos!B130", (r) => r.equipment.supportDailyCost);

// ------------------------------------------------------------------ 1-ANTES (horas de mapeamento)
map("1-ANTES!B46", (r) => r.productivity.mappingFlightHours);

// ------------------------------------------------------------------ 2-DURANTE: produtividade e tempo de campo
const LIMIT_TEXT = { tank: "Tanque", battery: "Bateria" } as const;
const POWER_TEXT = {
  grid_only: "Rede (sem gerador)",
  ok: "OK",
  chargers_exceed_generator: "ALERTA: carregadores pedem mais que o gerador",
} as const;
DRONE_COLUMNS.forEach((col, i) => {
  const d = (r: Computed) => r.productivity.drones[i]!;
  map(`2-DURANTE!${col}13`, (r) => d(r).haPerTank);
  map(`2-DURANTE!${col}14`, (r) => d(r).theoreticalHaPerHour);
  map(`2-DURANTE!${col}15`, (r) => d(r).effectiveHaPerHour);
  map(`2-DURANTE!${col}16`, (r) => d(r).tankFlightMin);
  map(`2-DURANTE!${col}17`, (r) => d(r).sortieFlightMin);
  map(`2-DURANTE!${col}18`, (r) => LIMIT_TEXT[d(r).limitedBy]);
  map(`2-DURANTE!${col}19`, (r) => d(r).haPerSortie);
  map(`2-DURANTE!${col}20`, (r) => d(r).cycleMin);
  map(`2-DURANTE!${col}21`, (r) => d(r).demandedSortiesPerHour);
  map(`2-DURANTE!${col}22`, (r) => d(r).rechargeSortiesPerHour);
  map(`2-DURANTE!${col}23`, (r) => d(r).sortiesPerHour);
  map(`2-DURANTE!${col}24`, (r) => (d(r).rechargeBottleneck ? "ALERTA: RECARGA" : "Operação"));
  map(`2-DURANTE!${col}25`, (r) => d(r).haPerFieldHour);
  map(`2-DURANTE!${col}27`, (r) => d(r).areaHa);
  map(`2-DURANTE!${col}28`, (r) => d(r).sorties);
  map(`2-DURANTE!${col}29`, (r) => d(r).flightHours);
  map(`2-DURANTE!${col}30`, (r) => d(r).rechargeEnergyKwh);
  map(`2-DURANTE!${col}31`, (r) => d(r).chargerPowerKw);
});
map("2-DURANTE!E25", (r) => r.productivity.haPerFieldHour);
map("2-DURANTE!E27", (r) => r.productivity.dronesAreaHa);
map("2-DURANTE!E28", (r) => r.productivity.sorties);
map("2-DURANTE!E29", (r) => r.productivity.flightHours);
map("2-DURANTE!E30", (r) => r.productivity.rechargeEnergyKwh);
map("2-DURANTE!E31", (r) => r.productivity.chargerPowerKw);
map("2-DURANTE!B40", (r) => r.productivity.fieldHoursPerHa);
map("2-DURANTE!B41", (r) => r.productivity.mappingFlightHours);
map("2-DURANTE!B42", (r) => r.productivity.goodWeatherFieldHours);
map("2-DURANTE!B43", (r) => r.productivity.fieldHours);
map("2-DURANTE!B44", (r) => r.productivity.weatherStopHours);
map("2-DURANTE!B45", (r) => r.productivity.fieldDays);
map("2-DURANTE!B46", (r) => r.productivity.haPerDay);
map("2-DURANTE!B47", (r) => r.productivity.workdayHours);
map("2-DURANTE!B48", (r) => r.productivity.rechargeEnergyKwh);
map("2-DURANTE!B49", (r) => r.productivity.generatorEnergyKwh);
map("2-DURANTE!B50", (r) => r.productivity.gridEnergyKwh);
map("2-DURANTE!B51", (r) => r.productivity.generatorHours);
map("2-DURANTE!B52", (r) => r.productivity.generatorDieselL);
map("2-DURANTE!B53", (r) => POWER_TEXT[r.productivity.powerCheck]);
map("2-DURANTE!B54", (r) =>
  r.productivity.dronesSelected ? "OK" : "ALERTA: selecione pelo menos um drone",
);

// ------------------------------------------------------------------ Tabelas de resumo das etapas
/**
 * Células em branco das tabelas de resumo (direcionador que não se aplica à linha): o motor tem de dar 0 nelas.
 * Ficam fora do `CELL_MAP` porque não são fórmulas.
 */
export const MUST_BE_ZERO = new Map<string, CellPick>();
const DRIVER_COLUMNS = ["C", "D", "E", "F", "G", "H", "I"] as const;
const isFormula = (cell: string) => cell in goldenBase.labels;
/** Uma linha da planilha por item da etapa, a partir de `firstRow`, e a linha de TOTAL logo abaixo. */
function mapStage(
  sheet: string,
  firstRow: number,
  items: readonly string[],
  pick: (r: Computed) => StageCosts,
) {
  const mapOrZero = (cell: string, value: CellPick) =>
    isFormula(cell) ? map(cell, value) : MUST_BE_ZERO.set(cell, value);
  items.forEach((_, i) => {
    const row = firstRow + i;
    map(`${sheet}!B${row}`, (r) => pick(r).lines[i]!.total);
    COST_DRIVERS.forEach((driver, k) =>
      mapOrZero(`${sheet}!${DRIVER_COLUMNS[k]}${row}`, (r) => pick(r).lines[i]!.byDriver[driver]),
    );
  });
  const totalRow = firstRow + items.length;
  map(`${sheet}!B${totalRow}`, (r) => pick(r).total);
  COST_DRIVERS.forEach((driver, k) =>
    map(`${sheet}!${DRIVER_COLUMNS[k]}${totalRow}`, (r) => pick(r).byDriver[driver]),
  );
}

// 1-ANTES: equipe, deslocamento, calda e produtos
const travel = (r: Computed) => r.stages.travel;
map("1-ANTES!B14", (r) => travel(r).teamSize);
map("1-ANTES!B16", (r) => travel(r).paidHelperTravelDays);
map("1-ANTES!B23", (r) => r.productivity.fieldDays);
map("1-ANTES!B24", (r) => travel(r).roundTrips);
map("1-ANTES!B25", (r) => travel(r).roadKm);
map("1-ANTES!B26", (r) => travel(r).roadHours);
map("1-ANTES!B27", (r) => travel(r).roundTripCost);
map("1-ANTES!B32", (r) => travel(r).roundTripCost);
map("1-ANTES!B33", (r) => travel(r).extraTrips);
map("1-ANTES!B52", (r) => r.stages.sprayVolumeL);
rowsOf(PRODUCT_ROWS).forEach((row, i) =>
  map(`1-ANTES!E${row}`, (r) => r.stages.productCostPerHaByLine[i]!),
);
map("1-ANTES!B60", (r) => r.stages.productCostPerHa);
mapStage("1-ANTES", 64, BEFORE_ITEMS, (r) => r.stages.before);

// 2-DURANTE: custos de cada drone e resumo
const DRONE_COST_ROWS = {
  depreciation: 33,
  capital: 34,
  maintenance: 35,
  insuranceReserve: 36,
  batteryWear: 37,
} as const;
for (const [key, row] of Object.entries(DRONE_COST_ROWS) as [
  keyof typeof DRONE_COST_ROWS,
  number,
][]) {
  DRONE_COLUMNS.forEach((col, i) =>
    map(`2-DURANTE!${col}${row}`, (r) => r.stages.droneCosts[i]![key]),
  );
  map(`2-DURANTE!E${row}`, (r) => r.stages.droneCostsTotal[key]);
}
mapStage("2-DURANTE", 58, DURING_ITEMS, (r) => r.stages.during);

// 3-APÓS: monitoramento, custos fixos e resumo
map("3-APÓS!B22", (r) => r.stages.monitoredAreaHa);
map("3-APÓS!B23", (r) => r.stages.monitoringFlightHours);
map("3-APÓS!B26", (r) => r.settings.fixedCostPerFieldHour);
map("3-APÓS!B27", (r) => r.stages.fixedCostShare);
mapStage("3-APÓS", 31, AFTER_ITEMS, (r) => r.stages.after);

// Compras: previsto da lista e totais por categoria
rowsOf(PURCHASE_ROWS).forEach((row, i) =>
  map(`Compras!H${row}`, (r) => r.stages.purchases.plannedByLine[i]!),
);
map("Compras!H25", (r) => r.stages.purchases.plannedTotal);
(["team_food", "farm_supplies", "drone_cleaning"] as const).forEach((category, i) => {
  map(`Compras!C${28 + i}`, (r) => r.stages.purchases.byCategory[category].perFieldDay);
  map(`Compras!E${28 + i}`, (r) => r.stages.purchases.byCategory[category].perJob);
});

// ------------------------------------------------------------------ Parâmetros (frações do preço) e Resultado
const pr = (r: Computed) => r.pricing;
map("Parâmetros!B18", (r) => pr(r).factors.pilotsSharePct);
map("Parâmetros!B56", (r) => pr(r).factors.pilotPriceSharePct);
map("Parâmetros!B57", (r) => pr(r).factors.pricingMarginPct);
map("Parâmetros!B58", (r) => pr(r).factors.priceDivisor);
(["before", "during", "after"] as const).forEach((stageKey, i) => {
  map(`Resultado!B${6 + i}`, (r) => pr(r).stages[stageKey].cost);
  map(`Resultado!C${6 + i}`, (r) => pr(r).stages[stageKey].perHa);
  map(`Resultado!D${6 + i}`, (r) => pr(r).stages[stageKey].shareOfDirect);
});
const STATUS_TEXT = {
  loss: "ALERTA: PREJUÍZO neste preço",
  below_target: "ALERTA: abaixo da margem desejada",
  ok: "OK: margem desejada atingida",
} as const;
const RESULT_CELLS: Record<string, (p: Pricing) => CellValue> = {
  B9: (p) => p.directCost,
  C9: (p) => p.directCostPerHa,
  B10: (p) => p.contingency,
  C10: (p) => p.contingencyPerHa,
  B11: (p) => p.totalCost,
  C11: (p) => p.totalCostPerHa,
  B14: (p) => p.minimumPrice,
  B15: (p) => p.suggestedPrice,
  B16: (p) => p.minimumPricePerHa,
  B17: (p) => p.suggestedPricePerHa,
  B18: (p) => p.suggestedPricePerFlightHour,
  B19: (p) => p.suggestedPricePerFieldHour,
  B20: (p) => p.markupPct,
  B24: (p) => p.adoptedPricePerHa,
  B25: (p) => p.revenue,
  B26: (p) => p.deductions,
  B27: (p) => p.totalCost,
  B28: (p) => p.pilotEarnings,
  B29: (p) => p.ownerProfit,
  B30: (p) => p.ownerMarginPct,
  B31: (p) => p.ownerProfitPerFieldDay,
  B32: (p) => STATUS_TEXT[p.status],
  B35: (p) => p.helpersTotal,
  B36: (p) => p.perHelper,
  B37: (p) => p.perPilot,
  B38: (p) => p.perPilotPerFieldDay,
  B45: (p) => p.haPerFieldHour,
  B50: (p) => p.vehicleKm,
  B51: (p) => p.vehicleDieselL,
  B52: (p) => p.totalCostPerHa,
  B79: (p) => p.categoriesTotal.cost,
  C79: (p) => p.categoriesTotal.perHa,
  D79: (p) => p.categoriesTotal.shareOfDirect,
  B80: (p) => p.categoriesCheck,
};
for (const [cell, pick] of Object.entries(RESULT_CELLS))
  map(`Resultado!${cell}`, (r) => pick(pr(r)));
// Indicadores que repetem números das etapas (bloco 5).
map("Resultado!B41", (r) => r.productivity.fieldDays);
map("Resultado!B42", (r) => r.productivity.fieldHours);
map("Resultado!B43", (r) => r.productivity.flightHours);
map("Resultado!B44", (r) => r.productivity.haPerDay);
map("Resultado!B46", (r) => r.productivity.sorties);
map("Resultado!B47", (r) => r.stages.sprayVolumeL);
map("Resultado!B48", (r) => r.productivity.rechargeEnergyKwh);
map("Resultado!B49", (r) => r.productivity.generatorDieselL);
map("Resultado!B53", (r) => r.stages.purchases.plannedTotal);
// Categorias (linhas 57 a 78) e motor de cenários (84 a 90).
for (let i = 0; i < 22; i++) {
  map(`Resultado!B${57 + i}`, (r) => pr(r).categories[i]!.cost);
  map(`Resultado!C${57 + i}`, (r) => pr(r).categories[i]!.perHa);
  map(`Resultado!D${57 + i}`, (r) => pr(r).categories[i]!.shareOfDirect);
}
COST_DRIVERS.forEach((driver, i) => map(`Resultado!B${84 + i}`, (r) => pr(r).costByDriver[driver]));

// ------------------------------------------------------------------ Cenários
const ce = (r: Computed) => r.scenarios;
map("Cenários!B9", (r) => ce(r).custom.fieldHours);
map("Cenários!B10", (r) => ce(r).custom.fieldDays);
map("Cenários!B11", (r) => ce(r).custom.directCost);
map("Cenários!B12", (r) => ce(r).custom.totalCost);
map("Cenários!B13", (r) => ce(r).custom.price);
map("Cenários!B14", (r) => ce(r).custom.pricePerHa);
map("Cenários!B15", (r) => ce(r).custom.ownerProfit);
map("Cenários!B18", (r) => ce(r).integrityCost);
map("Cenários!B19", (r) => ce(r).integrityCheck);
map("Cenários!B56", (r) => ce(r).targetMarginPct);
const GRID_COLUMNS = ["D", "E", "F", "G", "H", "I"] as const;
function mapGrid(
  firstRow: number,
  rows: number,
  columns: number,
  pick: (r: Computed) => ScenarioGridRow<string>[],
) {
  for (let i = 0; i < rows; i++) {
    map(`Cenários!B${firstRow + i}`, (r) => pick(r)[i]!.fieldHours);
    map(`Cenários!C${firstRow + i}`, (r) => pick(r)[i]!.fieldDays);
    for (let k = 0; k < columns; k++)
      map(`Cenários!${GRID_COLUMNS[k]}${firstRow + i}`, (r) => pick(r)[i]!.cells[k]!);
  }
}
mapGrid(24, 8, 5, (r) => ce(r).areaDistance);
mapGrid(36, 7, 6, (r) => ce(r).weatherMargin);
mapGrid(47, 8, 5, (r) => ce(r).marketPrice);

// ------------------------------------------------------------------ Fechamento: Diário, Imprevistos, Dados do app
const cl = (r: Computed) => r.closing;
(
  [
    ["C", "fieldDays"],
    ["D", "travelDays"],
    ["E", "hectares"],
    ["F", "sprayFlightHours"],
    ["G", "mappingFlightHours"],
    ["H", "crewHours"],
    ["I", "batteryCycles"],
    ["J", "generatorDieselL"],
    ["K", "vehicleDieselL"],
    ["L", "km"],
  ] as const
).forEach(([col, key]) => map(`Diário de campo!${col}26`, (r) => cl(r).fieldLog[key]));
EXTRA_CATEGORY_ORDER.forEach((category, i) =>
  map(`Imprevistos!C${6 + i}`, (r) => cl(r).extras.byCategory[category]),
);
map("Imprevistos!C13", (r) => cl(r).extras.total);
const app = (r: Computed) => cl(r).applications;
rowsOf(APPLICATION_ROWS).forEach((row, i) => {
  map(`Dados do app!H${row}`, (r) => app(r).sprayVolumeLByLine[i]!);
  map(`Dados do app!I${row}`, (r) => app(r).productUsedByLine[i]!);
});
const APP_TOTALS = {
  F21: (a) => a.averageSprayRateLHa,
  G21: (a) => a.areaHa,
  H21: (a) => a.sprayVolumeL,
  J21: (a) => a.flights,
  K21: (a) => a.flightHours,
  L21: (a) => a.averageHeightM,
  M21: (a) => a.averageSpeedMs,
  N21: (a) => a.averageSwathM,
  O21: (a) => a.averageTemperatureC,
  P21: (a) => a.averageHumidityPct,
  Q21: (a) => a.maxWindKmh,
  G24: (a) => a.areaHa,
  G25: (a) => a.logAreaHa,
  G26: (a) => a.areaDifferenceHa,
  A27: (a) =>
    ({
      missing: "Preencha esta aba e o Diário de campo para comparar os hectares.",
      mismatch:
        "ALERTA: os hectares do app e do diário não batem – confira antes de fechar o relatório",
      ok: "OK: hectares do app e do diário conferem",
    })[a.areaCheck],
} satisfies Record<string, (a: Closing["applications"]) => CellValue>;
for (const [cell, pick] of Object.entries(APP_TOTALS))
  map(`Dados do app!${cell}`, (r) => pick(app(r)));

// ------------------------------------------------------------------ Fechamento: realizado de Compras
const pu = (r: Computed) => cl(r).purchases;
rowsOf(PURCHASE_ROWS).forEach((row, i) =>
  map(`Compras!J${row}`, (r) => pu(r).differenceByLine[i]!),
);
map("Compras!I25", (r) => pu(r).actualTotal);
map("Compras!J25", (r) => pu(r).totalDifference);
(["team_food", "farm_supplies", "drone_cleaning"] as const).forEach((category, i) =>
  map(`Compras!G${28 + i}`, (r) => pu(r).actualByCategory[category]),
);
map("Compras!B35", (r) => pu(r).vehicleDiesel.plannedLiters);
map("Compras!H35", (r) => pu(r).vehicleDiesel.planned);
map("Compras!J35", (r) => pu(r).vehicleDiesel.difference);
map("Compras!B36", (r) => pu(r).generatorDiesel.plannedLiters);
map("Compras!H36", (r) => pu(r).generatorDiesel.planned);
map("Compras!J36", (r) => pu(r).generatorDiesel.difference);
map("Compras!H37", (r) => pu(r).ppe.planned);
map("Compras!J37", (r) => pu(r).ppe.difference);
map("Compras!B38", (r) => pu(r).waterProducts.plannedSprayM3);
map("Compras!H38", (r) => pu(r).waterProducts.planned);
map("Compras!J38", (r) => pu(r).waterProducts.difference);

// ------------------------------------------------------------------ Previsto x Realizado
const PR = "Previsto x Realizado";
map(`${PR}!B7`, (r) =>
  cl(r).fieldLogFilled
    ? `Diário preenchido: ${cl(r).fieldLog.fieldDays} dia(s) de campo`
    : "Diário vazio: o realizado usa os dados previstos",
);
(
  [
    "areaHa",
    "fieldDays",
    "travelDays",
    "fieldHours",
    "haFactor",
    "hourFactor",
    "dayFactor",
    "tripFactor",
  ] as const
).forEach((key, i) => map(`${PR}!B${11 + i}`, (r) => cl(r).factors[key]));
const mapComparison = (
  row: number,
  pick: (r: Computed) => {
    planned: number;
    actual: number;
    difference: number | null;
    changePct?: number | null;
  },
  withPct = true,
) => {
  map(`${PR}!B${row}`, (r) => pick(r).planned);
  map(`${PR}!C${row}`, (r) => pick(r).actual);
  map(`${PR}!D${row}`, (r) => pick(r).difference);
  if (withPct) map(`${PR}!E${row}`, (r) => pick(r).changePct ?? null);
};
OPERATION_KEYS.forEach((key, i) => mapComparison(22 + i, (r) => cl(r).operation[key]));
for (let i = 0; i < 22; i++) {
  mapComparison(35 + i, (r) => cl(r).categories[i]!);
  COST_DRIVERS.forEach((driver, k) =>
    map(
      `${PR}!${["G", "H", "I", "J", "K", "L", "M"][k]}${35 + i}`,
      (r) => cl(r).categories[i]!.plannedByDriver[driver],
    ),
  );
}
mapComparison(57, (r) => cl(r).directCost);
for (let i = 0; i < 8; i++) {
  map(`${PR}!C${59 + i}`, (r) => cl(r).extrasByCategory[i]!.actual);
  map(`${PR}!D${59 + i}`, (r) => cl(r).extrasByCategory[i]!.difference);
}
mapComparison(67, (r) => cl(r).extrasTotal, false);
map(`${PR}!B68`, (r) => cl(r).contingency);
mapComparison(69, (r) => cl(r).totalCost);
map(`${PR}!B70`, (r) => cl(r).contingencySlack);
map(`${PR}!B71`, (r) => cl(r).actualTotalCost);
FINANCIAL_KEYS.forEach((key, i) =>
  mapComparison(75 + i, (r) => cl(r).financial[key], key !== "ownerMarginPct"),
);
map(
  `${PR}!B84`,
  (r) =>
    ({
      loss: "ALERTA: PREJUÍZO",
      below_target: "ALERTA: margem abaixo da desejada",
      ok: "OK: margem desejada atingida",
    })[cl(r).status],
);
map(`${PR}!B87`, (r) => cl(r).extraDayCost);
map(`${PR}!B88`, (r) => cl(r).extraDays);
map(`${PR}!B89`, (r) => cl(r).extraDaysCost);

// ------------------------------------------------------------------ Documentos: números (o texto é F6/F8)
/** A célula do documento mostra o mesmo número de outra célula já mapeada. */
const alias = (cell: string, source: string) => {
  const pick = CELL_MAP.get(source);
  if (!pick) throw new Error(`fonte não mapeada: ${source}`);
  map(cell, pick);
};
const OR = "Orçamento";
map(`${OR}!C14`, (r) => r.quote.areaHa);
map(`${OR}!C15`, (r) => r.quote.applicationRateLHa);
map(`${OR}!C16`, (r) => r.quote.fieldDays);
map(`${OR}!C20`, (r) => r.quote.areaHa);
map(`${OR}!E20`, (r) => r.quote.pricePerHa);
map(`${OR}!F20`, (r) => r.quote.total);
map(`${OR}!F25`, (r) => r.quote.total);

const RF = "Relatório final";
const rf = (r: Computed) => r.finalReport;
FINAL_REPORT_FIGURES.forEach((key, i) => {
  map(`${RF}!D${17 + i}`, (r) => rf(r).figures[key].planned);
  map(`${RF}!F${17 + i}`, (r) => rf(r).figures[key].actual);
});
alias(`${RF}!A27`, "Dados do app!L21");
alias(`${RF}!C27`, "Dados do app!M21");
alias(`${RF}!E27`, "Dados do app!N21");
alias(`${RF}!G27`, "Dados do app!O21");
alias(`${RF}!A29`, "Dados do app!P21");
alias(`${RF}!C29`, "Dados do app!Q21");
alias(`${RF}!E29`, "Dados do app!F21");
map(`${RF}!G29`, (r) => rf(r).haPerFlightHour);
rowsOf(APPLICATION_ROWS).forEach((_, i) => {
  const row = 33 + 2 * i;
  const line = (r: Computed) => rf(r).applications[i]!;
  map(`${RF}!E${row}`, (r) => line(r).dosePerHa);
  map(`${RF}!F${row}`, (r) => line(r).sprayRateLHa);
  map(`${RF}!G${row}`, (r) => line(r).areaHa);
  map(`${RF}!H${row}`, (r) => line(r).sprayVolumeL);
});
map(`${RF}!A63`, (r) =>
  rf(r).hasApplications ? "TOTAL DA OPERAÇÃO" : "Nenhuma aplicação lançada na aba Dados do app.",
);
alias(`${RF}!G63`, "Dados do app!G21");
alias(`${RF}!H63`, "Dados do app!H21");
map(`${RF}!F66`, (r) => rf(r).pricePerHa);
map(`${RF}!F67`, (r) => rf(r).quotedTotal);
map(`${RF}!F68`, (r) => rf(r).finalValue);
map(`${RF}!F69`, (r) => rf(r).extraFieldDays);

// O Relatório interno repete o Previsto x Realizado.
const RI = "Relatório interno";
for (let i = 0; i < 9; i++)
  for (const col of ["B", "C", "D", "E"]) {
    if (`${col}${75 + i}` === "E80")
      map(`${RI}!E${6 + i}`, () => null); // a margem não tem variação %
    else alias(`${RI}!${col}${6 + i}`, `${PR}!${col}${75 + i}`);
  }
alias(`${RI}!A15`, `${PR}!B84`);
for (let i = 0; i < 10; i++)
  for (const col of ["B", "C", "D", "E"]) alias(`${RI}!${col}${19 + i}`, `${PR}!${col}${22 + i}`);
for (let i = 0; i < 23; i++)
  for (const col of ["B", "C", "D", "E"]) alias(`${RI}!${col}${32 + i}`, `${PR}!${col}${35 + i}`);
(
  [
    ["D57", "C67"],
    ["D58", "B68"],
    ["D59", "B71"],
    ["D60", "B70"],
    ["D61", "B88"],
    ["D62", "B87"],
    ["D63", "B89"],
  ] as const
).forEach(([cell, source]) => alias(`${RI}!${cell}`, `${PR}!${source}`));

/**
 * ADR-0018: células em que o motor corrige a planilha de propósito. O valor esperado é refeito a partir das outras
 * células da própria planilha, com a regra corrigida; fora das situações corrigidas, ele é igual ao da planilha.
 */
export type ExpectedFix = (
  value: CellValue,
  sheet: (cell: string) => CellValue,
  input: (cell: string) => CellValue,
) => CellValue;
export const CORRECTED = new Map<string, { adr: string; fix: ExpectedFix }>();
const n = (v: CellValue) => v as number;
// Grade D com base "Lucro": a planilha multiplica a margem por (1 − parte dos pilotos) mesmo com prejuízo.
for (let i = 0; i < 8; i++)
  for (let k = 0; k < 5; k++)
    CORRECTED.set(`Cenários!${GRID_COLUMNS[k]}${47 + i}`, {
      adr: "ADR-0018 §1",
      fix: (value, sheet, input) =>
        input("Parâmetros!B16") === "Lucro" && typeof value === "number" && value < 0
          ? value / (1 - n(sheet("Parâmetros!B18")))
          : value,
    });
// Cenário personalizado: lucro do dono = preço − deduções − piloto − custo (a planilha usa preço × margem).
CORRECTED.set("Cenários!B15", {
  adr: "ADR-0018 §2",
  fix: (value, sheet, input) => {
    const price = n(sheet("Cenários!B13"));
    const total = n(sheet("Cenários!B12"));
    const deductions = price * n(sheet("Parâmetros!B55"));
    const pilot =
      input("Parâmetros!B16") === "Lucro"
        ? n(sheet("Parâmetros!B18")) * Math.max(0, price - deductions - total)
        : n(sheet("Parâmetros!B56")) * price;
    return typeof value === "number" ? price - deductions - total - pilot : value;
  },
});

/** Células que só montam texto de documento (F6/F8) ou repetem texto digitado: ficam fora da comparação. */
export const TEXT_ONLY = new Map<string, string>();
const textOnly = (cell: string, reason: string) => {
  if (TEXT_ONLY.has(cell)) throw new Error(`célula listada duas vezes: ${cell}`);
  TEXT_ONLY.set(cell, reason);
};
DRONE_COLUMNS.forEach((col) =>
  textOnly(`2-DURANTE!${col}12`, "repete o nome do drone digitado em Equipamentos"),
);
const TYPED = "texto do documento (F6/F8): repete dado digitado do serviço ou da empresa";
for (const cell of ["C11", "C12", "C13"]) textOnly(`${OR}!${cell}`, TYPED);
for (const cell of ["C21", "C22", "C23", "C24"])
  textOnly(`${OR}!${cell}`, "texto do documento (F6): o que está incluso, pelas opções do serviço");
for (const cell of ["C28", "C29"])
  textOnly(`${OR}!${cell}`, "frase do documento (F6) com prazo de pagamento ou validade");
for (const cell of ["C5", "C6", "C7", "C11"]) textOnly(`${RF}!${cell}`, TYPED);
textOnly(`${RF}!C70`, "frase do documento (F8) com o prazo de pagamento");
rowsOf(APPLICATION_ROWS).forEach((_, i) => {
  for (const col of ["A", "B", "C"])
    textOnly(
      `${RF}!${col}${33 + 2 * i}`,
      "texto do documento (F8): data, talhão e produto digitados",
    );
  textOnly(
    `${RF}!A${34 + 2 * i}`,
    "texto do documento (F8): resumo da aplicação montado com os números do app",
  );
});
for (let i = 0; i < 23; i++)
  textOnly(`${RI}!A${32 + i}`, "rótulo da categoria, texto fixo repetido do Previsto x Realizado");

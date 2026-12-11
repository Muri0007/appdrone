/**
 * Mapa célula da planilha → saída do motor, usado pelos testes de ouro (ADR-0017 §4).
 * Cada célula de fórmula ou está aqui, ou em `TEXT_ONLY` (montagem de texto dos documentos, F6/F8), com o motivo.
 * Só para testes.
 */
import type { EquipmentCosts } from "@/engine/equipment";
import type { Productivity } from "@/engine/productivity";
import type { SettingsDerived } from "@/engine/settings";
import type { CellValue } from "@/engine/__fixtures__/golden";
import { DRONE_COLUMNS, PPE_ROWS, SUPPORT_ROWS } from "@/engine/__fixtures__/from-cells";

/** Tudo o que o motor calcula para um caso. Cresce a cada módulo da F3. */
export interface Computed {
  settings: SettingsDerived;
  equipment: EquipmentCosts;
  productivity: Productivity;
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

/** Células que só montam texto de documento (F6/F8) ou repetem texto digitado: ficam fora da comparação. */
export const TEXT_ONLY = new Map<string, string>();
const textOnly = (cell: string, reason: string) => {
  if (TEXT_ONLY.has(cell)) throw new Error(`célula listada duas vezes: ${cell}`);
  TEXT_ONLY.set(cell, reason);
};
DRONE_COLUMNS.forEach((col) =>
  textOnly(`2-DURANTE!${col}12`, "repete o nome do drone digitado em Equipamentos"),
);

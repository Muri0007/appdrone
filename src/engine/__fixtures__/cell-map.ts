/**
 * Mapa célula da planilha → saída do motor, usado pelos testes de ouro (ADR-0017 §4).
 * Cada célula de fórmula ou está aqui, ou em `TEXT_ONLY` (montagem de texto dos documentos, F6/F8), com o motivo.
 * Só para testes.
 */
import type { EquipmentCosts } from "@/engine/equipment";
import type { SettingsDerived } from "@/engine/settings";
import type { CellValue } from "@/engine/__fixtures__/golden";
import { DRONE_COLUMNS, PPE_ROWS, SUPPORT_ROWS } from "@/engine/__fixtures__/from-cells";

/** Tudo o que o motor calcula para um caso. Cresce a cada módulo da F3. */
export interface Computed {
  settings: SettingsDerived;
  equipment: EquipmentCosts;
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

/** Células que só montam texto de documento (F6/F8) ou repetem texto digitado: ficam fora da comparação. */
export const TEXT_ONLY = new Map<string, string>();

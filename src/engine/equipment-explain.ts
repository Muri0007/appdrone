/**
 * Explicação dos custos de cada equipamento (F4 T4.3): as mesmas linhas de `computeEquipmentCosts`, com o que a tela
 * precisa para mostrar a conta armada (qual limite valeu e sobre qual valor a conta é feita).
 * Só leitura: os valores vêm de `computeEquipmentCosts`, então nunca divergem dele (o teste confere).
 */
import { computeEquipmentCosts } from "@/engine/equipment";
import type { CompanySettings, Equipment } from "@/engine/types";

export type EquipmentLineId =
  | "depreciation"
  | "capital"
  | "insuranceReserve"
  | "insurance"
  | "maintenance"
  | "consumables"
  | "fuel"
  | "batteries";

export interface EquipmentLine {
  id: EquipmentLineId;
  /** R$ por unidade de uso (hora de voo, hora ligada ou km). */
  value: number;
  /** Depreciação: o limite que valeu, o desgaste pelo uso ou pelo tempo. */
  basis?: "use" | "time";
  /**
   * Valor sobre o qual a conta é feita: a parte que se deprecia (compra − revenda), o capital médio investido
   * (compra × (1 + revenda) ÷ 2) ou o seguro mais a reserva de acidente por ano.
   */
  base?: number;
}

export interface EquipmentExplanation {
  lines: EquipmentLine[];
  /** Soma das linhas = custo por hora de voo (ou por hora ligada, ou por km). */
  total: number;
}

export interface BatteryExplanation {
  /** R$ por ciclo. */
  perCycle: number;
  /** Vale o limite que acabar primeiro: os ciclos aproveitados ou os anos de calendário. */
  basis: "cycles" | "calendar";
  /** Ciclos aproveitáveis (nominais × aproveitamento). */
  cycleLimit: number;
  /** Ciclos até vencer pelo calendário (anos × ciclos por ano). */
  calendarLimit: number;
}

export interface EquipmentExplained {
  /** Na mesma ordem de `Equipment.sprayDrones`. */
  sprayDrones: (EquipmentExplanation & { battery: BatteryExplanation })[];
  generator: EquipmentExplanation;
  vehicle: EquipmentExplanation;
  mappingDrone: EquipmentExplanation;
}

type Wear = {
  price: number;
  resalePct: number;
  life: number;
  lifeYears: number;
  perYear: number;
};

const depreciable = (w: Wear) => w.price - w.price * w.resalePct;
const averageInvested = (w: Wear) => (w.price * (1 + w.resalePct)) / 2;
const depreciationBasis = (w: Wear): "use" | "time" =>
  depreciable(w) / w.life >= depreciable(w) / (w.lifeYears * w.perYear) ? "use" : "time";

const depreciationLine = (w: Wear, value: number): EquipmentLine => ({
  id: "depreciation",
  value,
  basis: depreciationBasis(w),
  base: depreciable(w),
});
const capitalLine = (w: Wear, value: number): EquipmentLine => ({
  id: "capital",
  value,
  base: averageInvested(w),
});
const line = (id: EquipmentLineId, value: number): EquipmentLine => ({ id, value });

export function explainEquipment(e: Equipment, s: CompanySettings): EquipmentExplained {
  const costs = computeEquipmentCosts(e, s);

  const sprayDrones = e.sprayDrones.map((d, i) => {
    const c = costs.sprayDrones[i];
    const wear: Wear = {
      price: d.purchasePrice,
      resalePct: d.resalePct,
      life: d.lifeHours,
      lifeYears: d.lifeYears,
      perYear: d.flightHoursPerYear,
    };
    const lines = [
      depreciationLine(wear, c.depreciationPerHour),
      capitalLine(wear, c.capitalPerHour),
      {
        id: "insuranceReserve" as const,
        value: c.insuranceReservePerHour,
        base: d.insurancePerYear + d.purchasePrice * d.accidentReservePct,
      },
      line("maintenance", d.maintenancePerHour),
      line("consumables", d.consumablesPerHour),
    ];
    const b = d.battery;
    const cycleLimit = b.ratedCycles * b.cycleUsePct;
    const calendarLimit = b.lifeYears * b.cyclesPerYear;
    return {
      lines,
      total: c.costPerFlightHour,
      battery: {
        perCycle: c.batteryCostPerCycle,
        basis: cycleLimit <= calendarLimit ? ("cycles" as const) : ("calendar" as const),
        cycleLimit,
        calendarLimit,
      },
    };
  });

  const g = e.generator;
  const gw: Wear = {
    price: g.purchasePrice,
    resalePct: g.resalePct,
    life: g.lifeHours,
    lifeYears: g.lifeYears,
    perYear: g.hoursPerYear,
  };
  const generatorLines = [
    depreciationLine(gw, costs.generator.depreciationPerHour),
    capitalLine(gw, costs.generator.capitalPerHour),
    line("fuel", costs.generator.fuelPerHour),
    line("maintenance", g.maintenancePerHour),
  ];

  const v = e.vehicle;
  const vw: Wear = {
    price: v.purchasePrice,
    resalePct: v.resalePct,
    life: v.lifeKm,
    lifeYears: v.lifeYears,
    perYear: v.kmPerYear,
  };
  const vehicleLines = [
    line("fuel", costs.vehicle.fuelPerKm),
    depreciationLine(vw, costs.vehicle.depreciationPerKm),
    capitalLine(vw, costs.vehicle.capitalPerKm),
    line("insurance", costs.vehicle.insurancePerKm),
    line("maintenance", v.maintenancePerKm),
  ];

  const m = e.mappingDrone;
  const mw: Wear = {
    price: m.purchasePrice,
    resalePct: m.resalePct,
    life: m.lifeHours,
    lifeYears: m.lifeYears,
    perYear: m.flightHoursPerYear,
  };
  const mappingLines = [
    depreciationLine(mw, costs.mappingDrone.depreciationPerHour),
    capitalLine(mw, costs.mappingDrone.capitalPerHour),
    line("insurance", costs.mappingDrone.insurancePerHour),
    line("batteries", costs.mappingDrone.batteriesPerHour),
    line("maintenance", m.maintenancePerHour),
  ];

  return {
    sprayDrones,
    generator: { lines: generatorLines, total: costs.generator.costPerHour },
    vehicle: { lines: vehicleLines, total: costs.vehicle.costPerKm },
    mappingDrone: { lines: mappingLines, total: costs.mappingDrone.costPerFlightHour },
  };
}

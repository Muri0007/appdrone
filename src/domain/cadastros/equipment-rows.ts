/**
 * Equipamentos: ligação entre as linhas do banco e os números do motor (F4 T4.3).
 * As colunas guardam o que é divisor ou o que a tela filtra; o resto fica em `extra` (jsonb), ADR-0008.
 * Aqui não há cálculo: só trocar de nome e arredondar para as 4 casas do banco (`numeric(14,4)`).
 */
import { exampleEquipment } from "@/domain/calc/examples";
import { sprayDroneSchema } from "@/domain/calc/schemas";
import type { Equipment } from "@/engine";
import {
  batteryFormSchema,
  droneFormSchema,
  generatorFormSchema,
  mappingDroneFormSchema,
  ppeItemFormSchema,
  supportItemFormSchema,
  vehicleFormSchema,
  type BatteryForm,
  type DroneForm,
  type GeneratorForm,
  type MappingDroneForm,
  type PpeItemForm,
  type SupportItemForm,
  type VehicleForm,
} from "./equipment";
import { exampleKeysOf } from "./example-flags";

type Spec = {
  /** campo do formulário → coluna do banco */
  columns: Readonly<Record<string, string>>;
  /** campos do formulário guardados em `extra` */
  extra: readonly string[];
};
export type Row = Record<string, unknown>;

export const DRONE_SPEC = {
  columns: {
    name: "name",
    purchasePrice: "purchase_price",
    resalePct: "resale_pct",
    lifeHours: "life_hours",
    lifeYears: "life_years",
    flightHoursPerYear: "hours_per_year",
    tankL: "tank_l",
    swathM: "swath_m",
    speedKmh: "speed_kmh",
    fieldEfficiencyPct: "field_efficiency",
    groundTimeMin: "ground_time_min",
  },
  extra: [
    "maintenancePerHour",
    "consumablesPerHour",
    "insurancePerYear",
    "accidentReservePct",
    "enduranceMin",
  ],
} as const satisfies Spec;

export const BATTERY_SPEC = {
  columns: {
    price: "price",
    ratedCycles: "rated_cycles",
    cycleUsePct: "cycle_use_pct",
    count: "quantity",
    lifeYears: "life_years",
    cyclesPerYear: "cycles_per_year",
  },
  extra: [
    "energyKwh",
    "dischargePct",
    "chargerEfficiencyPct",
    "chargeTimeMin",
    "chargers",
    "chargerPowerKw",
  ],
} as const satisfies Spec;

export const GENERATOR_SPEC = {
  columns: {
    name: "name",
    purchasePrice: "purchase_price",
    resalePct: "resale_pct",
    lifeHours: "life_hours",
    lifeYears: "life_years",
    hoursPerYear: "hours_per_year",
  },
  extra: ["fuelLPerHour", "maintenancePerHour", "powerKw", "runningTimePct"],
} as const satisfies Spec;

export const VEHICLE_SPEC = {
  columns: {
    name: "name",
    purchasePrice: "purchase_price",
    resalePct: "resale_pct",
    lifeKm: "life_km",
    lifeYears: "life_years",
    kmPerYear: "km_per_year",
    kmPerL: "km_per_l",
  },
  extra: ["maintenancePerKm", "insurancePerYear", "averageSpeedKmh"],
} as const satisfies Spec;

export const MAPPING_SPEC = {
  columns: {
    name: "name",
    purchasePrice: "purchase_price",
    resalePct: "resale_pct",
    lifeHours: "life_hours",
    lifeYears: "life_years",
    flightHoursPerYear: "flight_hours_per_year",
  },
  extra: [
    "maintenancePerHour",
    "insurancePerYear",
    "batteryPrice",
    "batteryCycles",
    "minutesPerBattery",
    "haPerHour",
  ],
} as const satisfies Spec;

export const PPE_SPEC = {
  columns: {
    name: "name",
    price: "price",
    lifeDays: "life_days",
    buyForJob: "buy_for_job",
    quantityPerPerson: "quantity_per_person",
  },
  extra: [],
} as const satisfies Spec;

export const SUPPORT_SPEC = {
  columns: {
    name: "name",
    price: "price",
    resalePct: "resale_pct",
    lifeYears: "life_years",
    maintenancePerYear: "maintenance_per_year",
  },
  extra: [],
} as const satisfies Spec;

/** O banco guarda 4 casas decimais. */
export const round4 = (n: number) => Math.round(n * 1e4) / 1e4;
const prep = (v: unknown) => (typeof v === "number" ? round4(v) : v);

/** Valores do formulário → colunas do banco (sem id, empresa, datas, marcas de exemplo nem nota de fonte). */
export function toRow(spec: Spec, values: object): Row {
  const v = values as Row;
  const out: Row = {};
  for (const [field, column] of Object.entries(spec.columns)) out[column] = prep(v[field]);
  if (spec.extra.length > 0) {
    out.extra = Object.fromEntries(spec.extra.map((field) => [field, prep(v[field])]));
  }
  return out;
}

/** Linha do banco → valores do formulário. */
export function fromRow(spec: Spec, row: Row): Row {
  const out: Row = {};
  for (const [field, column] of Object.entries(spec.columns)) out[field] = row[column];
  const extra = (row.extra ?? {}) as Row;
  for (const field of spec.extra) out[field] = extra[field];
  return out;
}

export const droneToRow = (v: DroneForm) => toRow(DRONE_SPEC, v);
export const droneFromRow = (row: Row): DroneForm =>
  droneFormSchema.parse(fromRow(DRONE_SPEC, row));
export const batteryToRow = (v: BatteryForm) => toRow(BATTERY_SPEC, v);
export const batteryFromRow = (row: Row): BatteryForm =>
  batteryFormSchema.parse(fromRow(BATTERY_SPEC, row));
export const generatorToRow = (v: GeneratorForm) => toRow(GENERATOR_SPEC, v);
export const generatorFromRow = (row: Row): GeneratorForm =>
  generatorFormSchema.parse(fromRow(GENERATOR_SPEC, row));
export const vehicleToRow = (v: VehicleForm) => toRow(VEHICLE_SPEC, v);
export const vehicleFromRow = (row: Row): VehicleForm =>
  vehicleFormSchema.parse(fromRow(VEHICLE_SPEC, row));
export const mappingToRow = (v: MappingDroneForm) => toRow(MAPPING_SPEC, v);
export const mappingFromRow = (row: Row): MappingDroneForm =>
  mappingDroneFormSchema.parse(fromRow(MAPPING_SPEC, row));
export const ppeToRow = (v: PpeItemForm) => toRow(PPE_SPEC, v);
export const ppeFromRow = (row: Row): PpeItemForm =>
  ppeItemFormSchema.parse(fromRow(PPE_SPEC, row));
export const supportToRow = (v: SupportItemForm) => toRow(SUPPORT_SPEC, v);
export const supportFromRow = (row: Row): SupportItemForm =>
  supportItemFormSchema.parse(fromRow(SUPPORT_SPEC, row));

/** Campos que nascem como exemplo em cada formulário (lidos dos metadados dos schemas). */
export const DRONE_EXAMPLE_KEYS = exampleKeysOf(droneFormSchema.shape);
export const BATTERY_EXAMPLE_KEYS = exampleKeysOf(sprayDroneSchema.shape.battery.shape);
export const GENERATOR_EXAMPLE_KEYS = exampleKeysOf(generatorFormSchema.shape);
export const VEHICLE_EXAMPLE_KEYS = exampleKeysOf(vehicleFormSchema.shape);
export const MAPPING_EXAMPLE_KEYS = exampleKeysOf(mappingDroneFormSchema.shape);
/** EPIs e apoio vindos da lista da planilha: todos os números são exemplo. */
export const PPE_EXAMPLE_KEYS = ["price", "lifeDays", "quantityPerPerson"] as const;
export const SUPPORT_EXAMPLE_KEYS = [
  "price",
  "resalePct",
  "lifeYears",
  "maintenancePerYear",
] as const;

/** Valores de um equipamento novo: os exemplos da planilha (o primeiro drone é o T70P da planilha). */
export function exampleDrone(): DroneForm {
  const { id: _id, battery: _battery, ...rest } = exampleEquipment.sprayDrones[0];
  void _id;
  void _battery;
  return droneFormSchema.parse(rest);
}
export const exampleBattery = (): BatteryForm => ({ ...exampleEquipment.sprayDrones[0].battery });
export const exampleGenerator = (): GeneratorForm => ({
  name: "Gerador",
  ...exampleEquipment.generator,
});
export const exampleVehicle = (): VehicleForm => ({ name: "Veículo", ...exampleEquipment.vehicle });
export const exampleMapping = (): MappingDroneForm => ({ ...exampleEquipment.mappingDrone });
export const examplePpe = (): PpeItemForm[] => exampleEquipment.ppe.map((p) => ({ ...p }));
export const exampleSupport = (): SupportItemForm[] =>
  exampleEquipment.supportEquipment.map((a) => ({ ...a }));

/**
 * Monta o `Equipment` do motor com o que a empresa cadastrou. Peça que ainda não existe usa o exemplo da planilha só
 * para o motor não receber lacuna: a tela não mostra custo de peça que não foi cadastrada.
 */
export function buildEngineEquipment(parts: {
  drones: { id: string; values: DroneForm; battery: BatteryForm | null }[];
  generator: GeneratorForm | null;
  vehicle: VehicleForm | null;
  mapping: MappingDroneForm | null;
  ppe: PpeItemForm[];
  support: SupportItemForm[];
}): Equipment {
  const fallbackGenerator = exampleEquipment.generator;
  const fallbackVehicle = exampleEquipment.vehicle;
  const strip = <T extends { name: string }>(v: T) => {
    const { name: _name, ...rest } = v;
    void _name;
    return rest;
  };
  return {
    sprayDrones: parts.drones.map((d) => ({
      id: d.id,
      ...d.values,
      battery: d.battery ?? exampleBattery(),
    })),
    generator: parts.generator ? strip(parts.generator) : fallbackGenerator,
    vehicle: parts.vehicle ? strip(parts.vehicle) : fallbackVehicle,
    mappingDrone: parts.mapping ?? exampleEquipment.mappingDrone,
    ppe: parts.ppe,
    supportEquipment: parts.support,
  };
}

/** Um cadastro com a versão que a tela carregou e os campos que ainda são exemplo. */
export type Flagged<T> = {
  id: string;
  values: T;
  /** Campos que ainda têm o valor de exemplo (ou "a confirmar com o fabricante", no caso do modelo). */
  flags: string[];
  updatedAt: string;
  sourceNote: string | null;
};

/**
 * Converte as células de um caso de ouro nas entradas tipadas do motor. Só para testes.
 * Os mapas campo → célula daqui também alimentam o `docs/MOTOR.md`.
 */
import type {
  AfterStage,
  BeforeStage,
  ClosingInput,
  CompanySettings,
  DuringStage,
  Equipment,
  ExtraCategory,
  FieldApplication,
  FieldLogDay,
  Generator,
  JobInput,
  JobPurchase,
  JobStage,
  MappingDrone,
  PilotShareBase,
  PpeMode,
  PurchaseBasis,
  PurchaseCategory,
  ScenarioInput,
  SprayDrone,
  Vehicle,
} from "@/engine/types";
import type { CellValue } from "@/engine/__fixtures__/golden";

type Get = (cell: string) => CellValue;
type NumericKeys<T> = { [K in keyof T]: T[K] extends number ? K : never }[keyof T];

const P = "Parâmetros";
const EQ = "Equipamentos";
const A1 = "1-ANTES";
const CO = "Compras";
const D2 = "2-DURANTE";
const A3 = "3-APÓS";
const CE = "Cenários";
const DI = "Diário de campo";
const DA = "Dados do app";
const IM = "Imprevistos";

// ------------------------------------------------------------------ células → valores (semântica do Excel)
/** Como `N()` do Excel: vazio e texto valem 0. */
const num = (v: CellValue): number => (typeof v === "number" ? v : 0);
/** Número ou vazio (para médias, que ignoram célula vazia). */
const numOrNull = (v: CellValue): number | null => (typeof v === "number" ? v : null);
const text = (v: CellValue): string => (v === null || typeof v === "object" ? "" : String(v));
const yes = (v: CellValue): boolean => v === "Sim";

const PILOT_BASE: Record<string, PilotShareBase> = {
  "Receita bruta": "gross_revenue",
  "Receita sem impostos": "net_revenue",
  Lucro: "profit",
};
const PPE_MODE: Record<string, PpeMode> = {
  "Rateio pela vida útil": "depreciation",
  "Compra neste serviço": "purchase",
};
export const PURCHASE_CATEGORY: Record<string, PurchaseCategory> = {
  "Alimentação e água da equipe": "team_food",
  "Materiais e compras da fazenda": "farm_supplies",
  "Materiais de limpeza dos drones": "drone_cleaning",
};
const PURCHASE_BASIS: Record<string, PurchaseBasis> = {
  "Por pessoa/dia": "per_person_day",
  "Por dia": "per_day",
  "Por serviço": "per_job",
};
export const EXTRA_CATEGORY: Record<string, ExtraCategory> = {
  "Água e alimentação": "water_food",
  "Combustível (extra)": "fuel",
  "Conserto e peças": "repairs",
  Materiais: "materials",
  "Diárias extras e pessoal": "extra_labor",
  "Pedágio / frete / hospedagem": "tolls_freight_lodging",
  Outros: "other",
};
const STAGE: Record<string, JobStage> = { Antes: "before", Durante: "during", Após: "after" };

function choice<T>(map: Record<string, T>, v: CellValue, cell: string): T {
  const out = map[text(v)];
  if (out === undefined) throw new Error(`${cell}: opção desconhecida ${JSON.stringify(v)}`);
  return out;
}

// ------------------------------------------------------------------ mapas campo → célula
export const SETTINGS_CELLS = {
  vehicleFuelPrice: `${P}!B5`,
  generatorFuelPrice: `${P}!B6`,
  gridEnergyPrice: `${P}!B7`,
  helperFieldDailyRate: `${P}!B11`,
  helperTravelDailyRate: `${P}!B12`,
  helperChargesPct: `${P}!B13`,
  pilotSharePct: `${P}!B15`,
  pilotFixedDailyRate: `${P}!B17`,
  officeHourlyRate: `${P}!B20`,
  mappingAnalystHourlyRate: `${P}!B21`,
  lodgingPerPersonNight: `${P}!B24`,
  capitalCostPct: `${P}!B27`,
  fieldDaysPerYear: `${P}!B28`,
  billableFieldHoursPerMonth: `${P}!B43`,
  taxPct: `${P}!B48`,
  badDebtPct: `${P}!B49`,
  paymentFeesPct: `${P}!B50`,
  paymentTermDays: `${P}!B51`,
  contingencyPct: `${P}!B53`,
  targetMarginPct: `${P}!B54`,
} as const satisfies Record<NumericKeys<CompanySettings>, string>;
export const PILOT_BASE_CELL = `${P}!B16`;
/** Custos fixos mensais: rótulo na coluna A, valor na B. */
export const FIXED_COST_ROWS = [32, 33, 34, 35, 36, 37, 38, 39, 40, 41];

/** Linha de cada campo do drone; a coluna é B, C ou D (drone 1, 2 ou 3). */
export const SPRAY_DRONE_ROWS = {
  purchasePrice: 8,
  resalePct: 9,
  lifeHours: 10,
  lifeYears: 11,
  flightHoursPerYear: 12,
  maintenancePerHour: 14,
  consumablesPerHour: 15,
  insurancePerYear: 16,
  accidentReservePct: 17,
  tankL: 24,
  swathM: 25,
  speedKmh: 26,
  fieldEfficiencyPct: 27,
  groundTimeMin: 28,
  enduranceMin: 29,
} as const satisfies Record<NumericKeys<SprayDrone>, number>;
export const BATTERY_ROWS = {
  price: 31,
  ratedCycles: 32,
  cycleUsePct: 33,
  lifeYears: 34,
  cyclesPerYear: 35,
  count: 36,
  energyKwh: 37,
  dischargePct: 38,
  chargerEfficiencyPct: 39,
  chargeTimeMin: 40,
  chargers: 41,
  chargerPowerKw: 42,
} as const satisfies Record<keyof SprayDrone["battery"], number>;
export const DRONE_COLUMNS = ["B", "C", "D"] as const;

export const GENERATOR_CELLS = {
  purchasePrice: `${EQ}!B47`,
  resalePct: `${EQ}!B48`,
  lifeHours: `${EQ}!B49`,
  lifeYears: `${EQ}!B50`,
  hoursPerYear: `${EQ}!B51`,
  fuelLPerHour: `${EQ}!B52`,
  maintenancePerHour: `${EQ}!B53`,
  powerKw: `${EQ}!B54`,
  runningTimePct: `${EQ}!B55`,
} as const satisfies Record<keyof Generator, string>;
export const VEHICLE_CELLS = {
  purchasePrice: `${EQ}!B62`,
  resalePct: `${EQ}!B63`,
  lifeKm: `${EQ}!B64`,
  lifeYears: `${EQ}!B65`,
  kmPerYear: `${EQ}!B66`,
  kmPerL: `${EQ}!B67`,
  maintenancePerKm: `${EQ}!B68`,
  insurancePerYear: `${EQ}!B69`,
  averageSpeedKmh: `${EQ}!B70`,
} as const satisfies Record<keyof Vehicle, string>;
export const MAPPING_DRONE_CELLS = {
  purchasePrice: `${EQ}!B80`,
  resalePct: `${EQ}!B81`,
  lifeHours: `${EQ}!B82`,
  lifeYears: `${EQ}!B83`,
  flightHoursPerYear: `${EQ}!B84`,
  maintenancePerHour: `${EQ}!B85`,
  insurancePerYear: `${EQ}!B86`,
  batteryPrice: `${EQ}!B87`,
  batteryCycles: `${EQ}!B88`,
  minutesPerBattery: `${EQ}!B89`,
  haPerHour: `${EQ}!B90`,
} as const satisfies Record<NumericKeys<MappingDrone>, string>;
export const PPE_ROWS = { first: 100, last: 112 };
export const SUPPORT_ROWS = { first: 118, last: 129 };

export const BEFORE_CELLS = {
  areaHa: `${A1}!B8`,
  applicationRateLHa: `${A1}!B9`,
  pilots: `${A1}!B12`,
  helpers: `${A1}!B13`,
  helperTravelDays: `${A1}!B15`,
  distanceKm: `${A1}!B19`,
  inFarmKmPerDay: `${A1}!B21`,
  tollsPerTrip: `${A1}!B22`,
  visitHoursOnSite: `${A1}!B30`,
  visitPeople: `${A1}!B31`,
  planningHours: `${A1}!B36`,
  permitsFees: `${A1}!B37`,
  agronomistFee: `${A1}!B38`,
  extraInsurance: `${A1}!B39`,
  mappingProcessingHoursPer100Ha: `${A1}!B43`,
  mappingDeliveryHours: `${A1}!B44`,
  mappingSoftwareLicense: `${A1}!B45`,
  setupHoursPerDay: `${A1}!B49`,
  sprayWaterCostPerM3: `${A1}!B51`,
} as const satisfies Record<NumericKeys<BeforeStage>, string>;
export const BEFORE_FLAG_CELLS = {
  returnsDaily: `${A1}!B20`,
  technicalVisit: `${A1}!B29`,
  mapping: `${A1}!B42`,
  suppliesProducts: `${A1}!B53`,
} as const;
export const PPE_MODE_CELL = `${A1}!B50`;
export const PRODUCT_ROWS = { first: 55, last: 59 };

export const DURING_CELLS = {
  usefulFlightHoursPerDay: `${D2}!B5`,
  weatherLossPct: `${D2}!B6`,
  generatorEnergyPct: `${D2}!B7`,
} as const satisfies Record<NumericKeys<DuringStage>, string>;

export const AFTER_CELLS = {
  washHoursPerDay: `${A3}!B5`,
  ppeWashingPerDay: `${A3}!B6`,
  packagesPer100Ha: `${A3}!B9`,
  packageReturnCost: `${A3}!B10`,
  leftoverDisposalCost: `${A3}!B11`,
  reportHours: `${A3}!B14`,
  monitoringAreaPct: `${A3}!B18`,
  monitoringProcessingHoursPer100Ha: `${A3}!B19`,
  monitoringDeliveryHours: `${A3}!B20`,
  monitoringSoftwareLicense: `${A3}!B21`,
} as const satisfies Record<NumericKeys<AfterStage>, string>;
export const MONITORING_CELL = `${A3}!B17`;

export const PURCHASE_ROWS = { first: 7, last: 24 };
export const MARKET_PRICE_CELL = "Resultado!B23";
export const DIARY_ROWS = { first: 6, last: 25 };
export const APPLICATION_ROWS = { first: 6, last: 20 };
export const EXTRA_ROWS = { first: 17, last: 76 };
export const INVOICED_CELL = "Previsto x Realizado!B8";

const rows = ({ first, last }: { first: number; last: number }) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i);

function numbers<K extends string>(get: Get, cells: Record<K, string>): Record<K, number> {
  return Object.fromEntries(
    Object.entries<string>(cells).map(([k, cell]) => [k, num(get(cell))]),
  ) as Record<K, number>;
}

// ------------------------------------------------------------------ conversões
export function settingsFromCells(get: Get): CompanySettings {
  return {
    ...numbers(get, SETTINGS_CELLS),
    pilotShareBase: choice(PILOT_BASE, get(PILOT_BASE_CELL), PILOT_BASE_CELL),
    monthlyFixedCosts: FIXED_COST_ROWS.map((r) => ({
      name: text(get(`${P}!A${r}`)),
      amount: num(get(`${P}!B${r}`)),
    })),
  };
}

export function equipmentFromCells(get: Get): Equipment {
  const sprayDrones: SprayDrone[] = DRONE_COLUMNS.map((col, i) => {
    const at = (row: number) => num(get(`${EQ}!${col}${row}`));
    const fields = Object.fromEntries(
      Object.entries(SPRAY_DRONE_ROWS).map(([k, row]) => [k, at(row)]),
    );
    const battery = Object.fromEntries(
      Object.entries(BATTERY_ROWS).map(([k, row]) => [k, at(row)]),
    );
    return {
      id: String(i + 1),
      name: text(get(`${EQ}!${col}7`)),
      ...(fields as Record<keyof typeof SPRAY_DRONE_ROWS, number>),
      battery: battery as unknown as SprayDrone["battery"],
    };
  });
  return {
    sprayDrones,
    generator: numbers(get, GENERATOR_CELLS),
    vehicle: numbers(get, VEHICLE_CELLS),
    mappingDrone: { name: text(get(`${EQ}!B79`)), ...numbers(get, MAPPING_DRONE_CELLS) },
    ppe: rows(PPE_ROWS).map((r) => ({
      name: text(get(`${EQ}!A${r}`)),
      price: num(get(`${EQ}!B${r}`)),
      lifeDays: num(get(`${EQ}!C${r}`)),
      buyForJob: yes(get(`${EQ}!E${r}`)),
      quantityPerPerson: num(get(`${EQ}!F${r}`)),
    })),
    supportEquipment: rows(SUPPORT_ROWS).map((r) => ({
      name: text(get(`${EQ}!A${r}`)),
      price: num(get(`${EQ}!B${r}`)),
      resalePct: num(get(`${EQ}!C${r}`)),
      lifeYears: num(get(`${EQ}!D${r}`)),
      maintenancePerYear: num(get(`${EQ}!E${r}`)),
    })),
  };
}

function purchaseFromRow(get: Get, r: number): JobPurchase {
  const actual = get(`${CO}!I${r}`);
  return {
    name: text(get(`${CO}!A${r}`)),
    category: choice(PURCHASE_CATEGORY, get(`${CO}!B${r}`), `${CO}!B${r}`),
    basis: choice(PURCHASE_BASIS, get(`${CO}!C${r}`), `${CO}!C${r}`),
    quantity: num(get(`${CO}!D${r}`)),
    unit: text(get(`${CO}!E${r}`)),
    unitPrice: num(get(`${CO}!F${r}`)),
    include: yes(get(`${CO}!G${r}`)),
    actualAmount: numOrNull(actual),
  };
}

export function jobFromCells(get: Get): JobInput {
  const flags = Object.fromEntries(
    Object.entries(BEFORE_FLAG_CELLS).map(([k, cell]) => [k, yes(get(cell))]),
  ) as Record<keyof typeof BEFORE_FLAG_CELLS, boolean>;
  return {
    before: {
      ...numbers(get, BEFORE_CELLS),
      ...flags,
      ppeMode: choice(PPE_MODE, get(PPE_MODE_CELL), PPE_MODE_CELL),
      products: rows(PRODUCT_ROWS).map((r) => ({
        name: text(get(`${A1}!A${r}`)),
        dosePerHa: num(get(`${A1}!B${r}`)),
        unit: text(get(`${A1}!C${r}`)),
        unitPrice: num(get(`${A1}!D${r}`)),
      })),
    },
    during: {
      ...numbers(get, DURING_CELLS),
      dronesInUse: DRONE_COLUMNS.flatMap((col, i) =>
        yes(get(`${D2}!${col}11`)) ? [String(i + 1)] : [],
      ),
    },
    after: { ...numbers(get, AFTER_CELLS), monitoring: yes(get(MONITORING_CELL)) },
    purchases: rows(PURCHASE_ROWS).map((r) => purchaseFromRow(get, r)),
    marketPricePerHa: num(get(MARKET_PRICE_CELL)),
  };
}

export function scenariosFromCells(get: Get): ScenarioInput {
  const list = (cells: string[]) => cells.map((c) => num(get(`${CE}!${c}`)));
  const colRange = (cols: string, row: number) => [...cols].map((c) => `${c}${row}`);
  const rowRange = (col: string, first: number, last: number) =>
    rows({ first, last }).map((r) => `${col}${r}`);
  return {
    custom: {
      areaHa: num(get(`${CE}!B5`)),
      distanceKm: num(get(`${CE}!B6`)),
      weatherLossPct: num(get(`${CE}!B7`)),
      targetMarginPct: num(get(`${CE}!B8`)),
    },
    areaDistance: { areas: list(rowRange("A", 24, 31)), distances: list(colRange("DEFGH", 23)) },
    weatherMargin: {
      weatherLosses: list(rowRange("A", 36, 42)),
      margins: list(colRange("DEFGHI", 35)),
    },
    marketPrice: { areas: list(rowRange("A", 47, 54)), pricesPerHa: list(colRange("DEFGH", 46)) },
  };
}

export function closingFromCells(get: Get): ClosingInput {
  const fieldLog: FieldLogDay[] = rows(DIARY_ROWS).map((r) => {
    const at = (col: string) => get(`${DI}!${col}${r}`);
    return {
      date: text(at("B")),
      fieldDay: yes(at("C")),
      travelDay: yes(at("D")),
      hectares: num(at("E")),
      sprayFlightHours: num(at("F")),
      mappingFlightHours: num(at("G")),
      crewHours: num(at("H")),
      batteryCycles: num(at("I")),
      generatorDieselL: num(at("J")),
      vehicleDieselL: num(at("K")),
      km: num(at("L")),
      note: text(at("M")),
    };
  });
  const applications: FieldApplication[] = rows(APPLICATION_ROWS).map((r) => {
    const at = (col: string) => get(`${DA}!${col}${r}`);
    return {
      date: text(at("B")),
      plot: text(at("C")),
      product: text(at("D")),
      dosePerHa: numOrNull(at("E")),
      sprayVolumeLHa: numOrNull(at("F")),
      areaHa: numOrNull(at("G")),
      flights: numOrNull(at("J")),
      flightHours: numOrNull(at("K")),
      heightM: numOrNull(at("L")),
      speedMs: numOrNull(at("M")),
      swathM: numOrNull(at("N")),
      temperatureC: numOrNull(at("O")),
      humidityPct: numOrNull(at("P")),
      windKmh: numOrNull(at("Q")),
      note: text(at("R")),
    };
  });
  const extras = rows(EXTRA_ROWS).map((r) => {
    const at = (col: string) => get(`${IM}!${col}${r}`);
    const category = text(at("C"));
    return {
      date: text(at("A")),
      description: text(at("B")),
      category: category === "" ? null : choice(EXTRA_CATEGORY, category, `${IM}!C${r}`),
      amount: num(at("D")),
      stage: choice(STAGE, text(at("E")) || "Durante", `${IM}!E${r}`),
      note: text(at("F")),
    };
  });
  return {
    fieldLog,
    applications,
    extras,
    actualVehicleDiesel: numOrNull(get(`${CO}!I35`)),
    actualGeneratorDiesel: numOrNull(get(`${CO}!I36`)),
    actualPpe: numOrNull(get(`${CO}!I37`)),
    actualWaterProducts: numOrNull(get(`${CO}!I38`)),
    invoicedAmount: num(get(INVOICED_CELL)),
  };
}

/**
 * Custos unitários dos equipamentos (aba Equipamentos): quanto custa cada hora de voo, cada ciclo de bateria,
 * cada km rodado, cada dia de EPI e de equipamento de apoio. A ordem das contas segue a planilha.
 */
import type { CompanySettings, Equipment, MappingDrone, SprayDrone, Vehicle } from "@/engine/types";

/**
 * Depreciação por unidade de uso (hora ou km): vale o maior entre o desgaste pelo uso e o desgaste pelo tempo
 * (`MAX((compra − revenda) ÷ vida em uso, (compra − revenda) ÷ (vida em anos × uso por ano))`).
 */
export function depreciationPerUse(
  price: number,
  resalePct: number,
  lifeUse: number,
  lifeYears: number,
  usePerYear: number,
): number {
  const depreciable = price - price * resalePct;
  return Math.max(depreciable / lifeUse, depreciable / (lifeYears * usePerYear));
}

/** Juros sobre o valor médio investido, por unidade de uso (`compra × (1 + revenda) ÷ 2 × juros ÷ uso por ano`). */
export function capitalPerUse(
  price: number,
  resalePct: number,
  capitalCostPct: number,
  usePerYear: number,
): number {
  return (((price * (1 + resalePct)) / 2) * capitalCostPct) / usePerYear;
}

export interface SprayDroneCosts {
  /** R$/h de voo (Equipamentos!B19) */
  depreciationPerHour: number;
  /** R$/h de voo (B20) */
  capitalPerHour: number;
  /** Seguro + reserva de acidentes, R$/h de voo (B21) */
  insuranceReservePerHour: number;
  /** Custo total do drone por hora de voo, sem baterias, energia e mão de obra (B22) */
  costPerFlightHour: number;
  /** Custo da bateria por ciclo, R$ (B43) */
  batteryCostPerCycle: number;
  /** Energia tirada da fonte por sortie, kWh (B44) */
  energyPerSortieKwh: number;
}

export interface GeneratorCosts {
  /** R$/h (B56) */
  depreciationPerHour: number;
  /** R$/h (B57) */
  capitalPerHour: number;
  /** R$/h (B58) */
  fuelPerHour: number;
  /** Custo total do gerador por hora ligado (B59) */
  costPerHour: number;
}

export interface VehicleCosts {
  /** R$/km (B71) */
  fuelPerKm: number;
  /** R$/km (B72) */
  depreciationPerKm: number;
  /** R$/km (B73) */
  capitalPerKm: number;
  /** Seguro, IPVA e licenciamento por km (B74) */
  insurancePerKm: number;
  /** Depreciação + capital + seguro por km (B75) */
  ownershipPerKm: number;
  /** Custo total do veículo por km (B76) */
  costPerKm: number;
}

export interface MappingDroneCosts {
  /** R$/h (B91) */
  depreciationPerHour: number;
  /** R$/h (B92) */
  capitalPerHour: number;
  /** R$/h (B93) */
  insurancePerHour: number;
  /** Baterias por hora de voo, R$/h (B94) */
  batteriesPerHour: number;
  /** Custo total do mapeador por hora de voo (B95) */
  costPerFlightHour: number;
}

export interface EquipmentCosts {
  /** Na mesma ordem de `Equipment.sprayDrones`. */
  sprayDrones: SprayDroneCosts[];
  generator: GeneratorCosts;
  vehicle: VehicleCosts;
  mappingDrone: MappingDroneCosts;
  /** Custo de cada EPI por pessoa por dia de uso, na ordem de `Equipment.ppe` (coluna D, linhas 100 a 112) */
  ppeCostPerPersonDay: number[];
  /** Custo de EPI por pessoa por dia, rateio (B113) */
  ppeDailyCostPerPerson: number;
  /** Compra dos EPIs marcados, por pessoa (B114) */
  ppePurchaseCostPerPerson: number;
  /** Custo de cada equipamento de apoio por dia de campo, na ordem de `Equipment.supportEquipment` (coluna F) */
  supportCostPerFieldDay: number[];
  /** Custo de apoio por dia de campo (B130) */
  supportDailyCost: number;
}

function sprayDroneCosts(d: SprayDrone, capitalCostPct: number): SprayDroneCosts {
  const depreciationPerHour = depreciationPerUse(
    d.purchasePrice,
    d.resalePct,
    d.lifeHours,
    d.lifeYears,
    d.flightHoursPerYear,
  );
  const capitalPerHour = capitalPerUse(
    d.purchasePrice,
    d.resalePct,
    capitalCostPct,
    d.flightHoursPerYear,
  );
  const insuranceReservePerHour =
    (d.insurancePerYear + d.purchasePrice * d.accidentReservePct) / d.flightHoursPerYear;
  const b = d.battery;
  return {
    depreciationPerHour,
    capitalPerHour,
    insuranceReservePerHour,
    costPerFlightHour:
      depreciationPerHour +
      capitalPerHour +
      d.maintenancePerHour +
      d.consumablesPerHour +
      insuranceReservePerHour,
    // Vale o limite que acabar primeiro: ciclos aproveitados ou anos de calendário.
    batteryCostPerCycle:
      b.price / Math.min(b.ratedCycles * b.cycleUsePct, b.lifeYears * b.cyclesPerYear),
    energyPerSortieKwh: (b.energyKwh * b.dischargePct) / b.chargerEfficiencyPct,
  };
}

function vehicleCosts(v: Vehicle, s: CompanySettings): VehicleCosts {
  const fuelPerKm = s.vehicleFuelPrice / v.kmPerL;
  const depreciationPerKm = depreciationPerUse(
    v.purchasePrice,
    v.resalePct,
    v.lifeKm,
    v.lifeYears,
    v.kmPerYear,
  );
  const capitalPerKm = capitalPerUse(v.purchasePrice, v.resalePct, s.capitalCostPct, v.kmPerYear);
  const insurancePerKm = v.insurancePerYear / v.kmPerYear;
  const ownershipPerKm = depreciationPerKm + capitalPerKm + insurancePerKm;
  return {
    fuelPerKm,
    depreciationPerKm,
    capitalPerKm,
    insurancePerKm,
    ownershipPerKm,
    costPerKm: fuelPerKm + v.maintenancePerKm + ownershipPerKm,
  };
}

function mappingDroneCosts(m: MappingDrone, capitalCostPct: number): MappingDroneCosts {
  const depreciationPerHour = depreciationPerUse(
    m.purchasePrice,
    m.resalePct,
    m.lifeHours,
    m.lifeYears,
    m.flightHoursPerYear,
  );
  const capitalPerHour = capitalPerUse(
    m.purchasePrice,
    m.resalePct,
    capitalCostPct,
    m.flightHoursPerYear,
  );
  const insurancePerHour = m.insurancePerYear / m.flightHoursPerYear;
  const batteriesPerHour = ((m.batteryPrice / m.batteryCycles) * 60) / m.minutesPerBattery;
  return {
    depreciationPerHour,
    capitalPerHour,
    insurancePerHour,
    batteriesPerHour,
    costPerFlightHour:
      depreciationPerHour +
      capitalPerHour +
      insurancePerHour +
      batteriesPerHour +
      m.maintenancePerHour,
  };
}

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);

export function computeEquipmentCosts(e: Equipment, s: CompanySettings): EquipmentCosts {
  const g = e.generator;
  const generatorDepreciation = depreciationPerUse(
    g.purchasePrice,
    g.resalePct,
    g.lifeHours,
    g.lifeYears,
    g.hoursPerYear,
  );
  const generatorCapital = capitalPerUse(
    g.purchasePrice,
    g.resalePct,
    s.capitalCostPct,
    g.hoursPerYear,
  );
  const generatorFuel = g.fuelLPerHour * s.generatorFuelPrice;

  // EPI sem vida útil informada não entra no rateio (coluna D: IF(OR(B="",C="",C=0), 0, B/C)).
  const ppeCostPerPersonDay = e.ppe.map((p) => (p.lifeDays === 0 ? 0 : p.price / p.lifeDays));
  // Apoio sem vida útil informada não entra (coluna F: IF(OR(B="",D="",D=0), 0, …)).
  const supportCostPerFieldDay = e.supportEquipment.map((a) =>
    a.lifeYears === 0
      ? 0
      : ((a.price * (1 - a.resalePct)) / a.lifeYears +
          a.maintenancePerYear +
          ((a.price * (1 + a.resalePct)) / 2) * s.capitalCostPct) /
        s.fieldDaysPerYear,
  );

  return {
    sprayDrones: e.sprayDrones.map((d) => sprayDroneCosts(d, s.capitalCostPct)),
    generator: {
      depreciationPerHour: generatorDepreciation,
      capitalPerHour: generatorCapital,
      fuelPerHour: generatorFuel,
      costPerHour: generatorDepreciation + generatorCapital + g.maintenancePerHour + generatorFuel,
    },
    vehicle: vehicleCosts(e.vehicle, s),
    mappingDrone: mappingDroneCosts(e.mappingDrone, s.capitalCostPct),
    ppeCostPerPersonDay,
    ppeDailyCostPerPerson: sum(ppeCostPerPersonDay),
    ppePurchaseCostPerPerson: sum(
      e.ppe.map((p) => (p.buyForJob ? p.price * p.quantityPerPerson : 0)),
    ),
    supportCostPerFieldDay,
    supportDailyCost: sum(supportCostPerFieldDay),
  };
}

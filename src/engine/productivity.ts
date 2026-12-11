/**
 * Produtividade e tempo de campo (aba 2-DURANTE, blocos 2.2 e 2.3): quanto cada drone aplica por hora, como a área
 * se divide entre os drones, quantas horas e dias de campo o serviço leva e quanto o gerador trabalha.
 */
import type { EquipmentCosts } from "@/engine/equipment";
import { divIfPositive, roundUp, sum } from "@/engine/math";
import type { Equipment, JobInput } from "@/engine/types";

export interface DroneProductivity {
  /** O drone foi escolhido para este serviço (2-DURANTE!B11) */
  inUse: boolean;
  /** Hectares que um tanque cheio cobre (B13) */
  haPerTank: number;
  /** Capacidade teórica, ha/h de voo (B14) */
  theoreticalHaPerHour: number;
  /** Capacidade efetiva com a eficiência de campo, ha/h de voo (B15) */
  effectiveHaPerHour: number;
  /** Tempo de voo para esvaziar um tanque, min (B16) */
  tankFlightMin: number;
  /** Tempo de voo por sortie: o menor entre tanque e bateria, min (B17) */
  sortieFlightMin: number;
  /** O que limita a sortie (B18) */
  limitedBy: "tank" | "battery";
  /** Hectares por sortie (B19) */
  haPerSortie: number;
  /** Duração do ciclo voo + solo, min (B20) */
  cycleMin: number;
  /** Sorties por hora que o drone pediria (B21) */
  demandedSortiesPerHour: number;
  /** Sorties por hora que a recarga entrega (B22) */
  rechargeSortiesPerHour: number;
  /** Sorties por hora realmente possíveis (B23) */
  sortiesPerHour: number;
  /** Faltam baterias ou carregadores: o drone fica esperando (B24 "ALERTA: RECARGA") */
  rechargeBottleneck: boolean;
  /** Produtividade de campo, ha/h de relógio; 0 se o drone não está no serviço (B25) */
  haPerFieldHour: number;
  /** Área aplicada por este drone, ha (B27) */
  areaHa: number;
  /** Sorties (voos) deste drone (B28) */
  sorties: number;
  /** Horas de voo deste drone (B29) */
  flightHours: number;
  /** Energia para recarregar as baterias, kWh (B30) */
  rechargeEnergyKwh: number;
  /** Potência dos carregadores em uso, kW (B31) */
  chargerPowerKw: number;
}

export type PowerCheck = "grid_only" | "ok" | "chargers_exceed_generator";

export interface Productivity {
  /** Na mesma ordem de `Equipment.sprayDrones`. */
  drones: DroneProductivity[];
  /** Produtividade somada, ha/h (E25) */
  haPerFieldHour: number;
  /** Área somada dos drones, ha (E27) */
  dronesAreaHa: number;
  /** Sorties e ciclos de bateria do serviço (E28) */
  sorties: number;
  /** Horas de voo de pulverização (E29) */
  flightHours: number;
  /** Energia total de recarga, kWh (E30 = B48) */
  rechargeEnergyKwh: number;
  /** Potência somada dos carregadores, kW (E31) */
  chargerPowerKw: number;
  /** Horas de voo do mapeamento (1-ANTES!B46 = 2-DURANTE!B41) */
  mappingFlightHours: number;
  /** Horas de campo por hectare, pulverização + mapeamento (B40, "hha") */
  fieldHoursPerHa: number;
  /** Horas de campo com tempo bom (B42) */
  goodWeatherFieldHours: number;
  /** Horas de campo com paradas por clima: relógio da equipe, do gerador e do custo fixo (B43) */
  fieldHours: number;
  /** Horas paradas esperando condição (B44) */
  weatherStopHours: number;
  /** Dias de campo, arredondado para cima (B45) */
  fieldDays: number;
  /** Hectares por dia (B46) */
  haPerDay: number;
  /** Jornada estimada por dia: montagem + voo + limpeza, h (B47) */
  workdayHours: number;
  /** Energia gerada no gerador, kWh (B49) */
  generatorEnergyKwh: number;
  /** Energia comprada da rede, kWh (B50) */
  gridEnergyKwh: number;
  /** Horas de gerador ligado (B51) */
  generatorHours: number;
  /** Diesel gasto no gerador, L (B52) */
  generatorDieselL: number;
  /** Conferência de potência carregadores × gerador (B53) */
  powerCheck: PowerCheck;
  /** Pelo menos um drone produz (B54) */
  dronesSelected: boolean;
}

export function computeProductivity(
  job: JobInput,
  equipment: Equipment,
  costs: EquipmentCosts,
): Productivity {
  const { before, during, after } = job;
  const inUse = new Set(during.dronesInUse);

  // Tabela por drone, até a produtividade de campo (linhas 13 a 25).
  const partial = equipment.sprayDrones.map((d, i) => {
    const haPerTank = divIfPositive(d.tankL, before.applicationRateLHa);
    const theoreticalHaPerHour = (d.swathM * d.speedKmh) / 10;
    const effectiveHaPerHour = theoreticalHaPerHour * d.fieldEfficiencyPct;
    const tankFlightMin = effectiveHaPerHour > 0 ? (haPerTank / effectiveHaPerHour) * 60 : 0;
    const sortieFlightMin = Math.min(d.enduranceMin, tankFlightMin);
    const haPerSortie = (sortieFlightMin / 60) * effectiveHaPerHour;
    const cycleMin = sortieFlightMin + d.groundTimeMin;
    const demandedSortiesPerHour = divIfPositive(60, cycleMin);
    const b = d.battery;
    // Enquanto um drone voa, as outras baterias carregam: no máximo (baterias − 1) ao mesmo tempo, e pelo menos 1.
    const rechargeSortiesPerHour =
      (Math.min(b.chargers, Math.max(b.count - 1, 1)) * 60) / b.chargeTimeMin;
    const sortiesPerHour = Math.min(demandedSortiesPerHour, rechargeSortiesPerHour);
    const used = inUse.has(d.id);
    return {
      inUse: used,
      haPerTank,
      theoreticalHaPerHour,
      effectiveHaPerHour,
      tankFlightMin,
      sortieFlightMin,
      limitedBy: tankFlightMin <= d.enduranceMin ? ("tank" as const) : ("battery" as const),
      haPerSortie,
      cycleMin,
      demandedSortiesPerHour,
      rechargeSortiesPerHour,
      sortiesPerHour,
      rechargeBottleneck: rechargeSortiesPerHour < demandedSortiesPerHour,
      haPerFieldHour: used ? sortiesPerHour * haPerSortie : 0,
      chargerPowerKw: used ? b.chargers * b.chargerPowerKw : 0,
      energyPerSortieKwh: costs.sprayDrones[i]!.energyPerSortieKwh,
    };
  });
  const haPerFieldHour = sum(partial.map((d) => d.haPerFieldHour));

  // Divisão da área: cada drone recebe área proporcional à sua produtividade (linhas 27 a 30).
  const drones: DroneProductivity[] = partial.map(({ energyPerSortieKwh, ...d }) => {
    const areaHa = haPerFieldHour > 0 ? (before.areaHa * d.haPerFieldHour) / haPerFieldHour : 0;
    const sorties = d.haPerSortie > 0 ? areaHa / d.haPerSortie : 0;
    return {
      ...d,
      areaHa,
      sorties,
      flightHours: (sorties * d.sortieFlightMin) / 60,
      rechargeEnergyKwh: sorties * energyPerSortieKwh,
    };
  });

  // Tempo de campo, dias e gerador (bloco 2.3).
  const haPerMappingHour = equipment.mappingDrone.haPerHour;
  const mappingFlightHours = before.mapping ? before.areaHa / haPerMappingHour : 0;
  const fieldHoursPerHa =
    (haPerFieldHour > 0 ? 1 / haPerFieldHour : 0) + (before.mapping ? 1 / haPerMappingHour : 0);
  const goodWeatherFieldHours = before.areaHa * fieldHoursPerHa;
  const fieldHours = goodWeatherFieldHours / (1 - during.weatherLossPct);
  const fieldDays =
    fieldHours > 0 ? Math.max(1, roundUp(fieldHours / during.usefulFlightHoursPerDay)) : 0;
  const rechargeEnergyKwh = sum(drones.map((d) => d.rechargeEnergyKwh));
  const chargerPowerKw = sum(drones.map((d) => d.chargerPowerKw));
  const generatorHours =
    during.generatorEnergyPct > 0 ? fieldHours * equipment.generator.runningTimePct : 0;

  let powerCheck: PowerCheck = "grid_only";
  if (during.generatorEnergyPct !== 0)
    powerCheck = chargerPowerKw <= equipment.generator.powerKw ? "ok" : "chargers_exceed_generator";

  return {
    drones,
    haPerFieldHour,
    dronesAreaHa: sum(drones.map((d) => d.areaHa)),
    sorties: sum(drones.map((d) => d.sorties)),
    flightHours: sum(drones.map((d) => d.flightHours)),
    rechargeEnergyKwh,
    chargerPowerKw,
    mappingFlightHours,
    fieldHoursPerHa,
    goodWeatherFieldHours,
    fieldHours,
    weatherStopHours: fieldHours - goodWeatherFieldHours,
    fieldDays,
    haPerDay: divIfPositive(before.areaHa, fieldDays),
    workdayHours: before.setupHoursPerDay + during.usefulFlightHoursPerDay + after.washHoursPerDay,
    generatorEnergyKwh: rechargeEnergyKwh * during.generatorEnergyPct,
    gridEnergyKwh: rechargeEnergyKwh * (1 - during.generatorEnergyPct),
    generatorHours,
    generatorDieselL: generatorHours * equipment.generator.fuelLPerHour,
    powerCheck,
    dronesSelected: haPerFieldHour > 0,
  };
}

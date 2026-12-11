// @vitest-environment node
import { describe, expect, it } from "vitest";
import { exampleEquipment, exampleSettings } from "@/domain/calc/examples";
import { computeEquipmentCosts } from "@/engine";
import {
  batteryFromRow,
  batteryToRow,
  BATTERY_EXAMPLE_KEYS,
  buildEngineEquipment,
  droneFromRow,
  droneToRow,
  DRONE_EXAMPLE_KEYS,
  exampleBattery,
  exampleDrone,
  exampleGenerator,
  exampleMapping,
  examplePpe,
  exampleSupport,
  exampleVehicle,
  generatorFromRow,
  generatorToRow,
  GENERATOR_EXAMPLE_KEYS,
  mappingFromRow,
  mappingToRow,
  MAPPING_EXAMPLE_KEYS,
  ppeFromRow,
  ppeToRow,
  round4,
  supportFromRow,
  supportToRow,
  vehicleFromRow,
  vehicleToRow,
  VEHICLE_EXAMPLE_KEYS,
  type Row,
} from "./equipment-rows";

/** O que o banco devolve: as colunas e o `extra` que gravamos. */
const viaDb = (row: Row): Row => JSON.parse(JSON.stringify(row)) as Row;

describe("equipamentos: linha do banco ↔ formulário", () => {
  it("cada equipamento de exemplo volta igual depois de ir ao banco e voltar", () => {
    expect(droneFromRow(viaDb(droneToRow(exampleDrone())))).toEqual(exampleDrone());
    expect(batteryFromRow(viaDb(batteryToRow(exampleBattery())))).toEqual(exampleBattery());
    expect(generatorFromRow(viaDb(generatorToRow(exampleGenerator())))).toEqual(exampleGenerator());
    expect(vehicleFromRow(viaDb(vehicleToRow(exampleVehicle())))).toEqual(exampleVehicle());
    expect(mappingFromRow(viaDb(mappingToRow(exampleMapping())))).toEqual(exampleMapping());
    for (const p of examplePpe()) expect(ppeFromRow(viaDb(ppeToRow(p)))).toEqual(p);
    for (const a of exampleSupport()) expect(supportFromRow(viaDb(supportToRow(a)))).toEqual(a);
  });

  it("usa as colunas certas e deixa o resto em `extra`", () => {
    const row = droneToRow(exampleDrone());
    expect(row).toMatchObject({
      name: "Agras T70P",
      purchase_price: 300000,
      hours_per_year: 300,
      tank_l: 70,
      field_efficiency: 0.85,
    });
    expect(row.extra).toEqual({
      maintenancePerHour: 40,
      consumablesPerHour: 25,
      insurancePerYear: 6000,
      accidentReservePct: 0.03,
      enduranceMin: 9,
    });
    expect(batteryToRow(exampleBattery())).toMatchObject({ quantity: 4, rated_cycles: 1500 });
  });

  it("arredonda para as 4 casas do banco", () => {
    expect(round4(0.123456)).toBe(0.1235);
    expect(droneToRow({ ...exampleDrone(), purchasePrice: 100.123456 }).purchase_price).toBe(
      100.1235,
    );
  });

  it("linha com dado estragado é recusada, não vira número do motor", () => {
    const row = viaDb(droneToRow(exampleDrone()));
    (row as { life_hours: unknown }).life_hours = 0;
    expect(() => droneFromRow(row)).toThrow();
  });

  it("os campos de exemplo vêm dos metadados do schema", () => {
    expect(DRONE_EXAMPLE_KEYS.sort()).toEqual(["flightHoursPerYear", "purchasePrice"]);
    expect(BATTERY_EXAMPLE_KEYS).toEqual(["price"]);
    expect(GENERATOR_EXAMPLE_KEYS.sort()).toEqual(["maintenancePerHour", "purchasePrice"]);
    expect(VEHICLE_EXAMPLE_KEYS.sort()).toEqual(["maintenancePerKm", "purchasePrice"]);
    expect(MAPPING_EXAMPLE_KEYS).toEqual(["purchasePrice"]);
  });
});

describe("buildEngineEquipment", () => {
  const parts = {
    drones: [{ id: "d1", values: exampleDrone(), battery: exampleBattery() }],
    generator: exampleGenerator(),
    vehicle: exampleVehicle(),
    mapping: exampleMapping(),
    ppe: examplePpe(),
    support: exampleSupport(),
  };

  it("com os exemplos cadastrados dá o mesmo custo da planilha (R$ 320,00 por hora e R$ 11,67 por ciclo)", () => {
    const costs = computeEquipmentCosts(buildEngineEquipment(parts), exampleSettings);
    expect(costs.sprayDrones[0].costPerFlightHour).toBeCloseTo(320, 6);
    expect(costs.sprayDrones[0].batteryCostPerCycle).toBeCloseTo(11.6667, 3);
    expect(costs.generator.costPerHour).toBeCloseTo(35.31, 2);
    expect(costs.vehicle.costPerKm).toBeCloseTo(2.87, 2);
    expect(costs.ppeDailyCostPerPerson).toBeCloseTo(26, 2);
    expect(costs.supportDailyCost).toBeCloseTo(103.13, 2);
  });

  it("sem gerador, veículo, mapeador, kit e listas, o motor ainda recebe tudo preenchido", () => {
    const eq = buildEngineEquipment({
      drones: [{ id: "d1", values: exampleDrone(), battery: null }],
      generator: null,
      vehicle: null,
      mapping: null,
      ppe: [],
      support: [],
    });
    expect(eq.generator).toEqual(exampleEquipment.generator);
    expect(eq.sprayDrones[0].battery).toEqual(exampleBattery());
    expect(computeEquipmentCosts(eq, exampleSettings).ppeDailyCostPerPerson).toBe(0);
  });

  it("tira o nome do gerador e do veículo (o motor não tem nome nessas peças)", () => {
    const eq = buildEngineEquipment(parts);
    expect("name" in eq.generator).toBe(false);
    expect("name" in eq.vehicle).toBe(false);
  });
});

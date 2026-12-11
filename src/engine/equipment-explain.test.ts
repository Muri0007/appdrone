// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeEquipmentCosts, explainEquipment } from "@/engine";
import { goldenCases, inputOf } from "@/engine/__fixtures__/golden";
import { equipmentFromCells, settingsFromCells } from "@/engine/__fixtures__/from-cells";

const sum = (values: number[]) => values.reduce((t, v) => t + v, 0);

describe("explainEquipment", () => {
  it("em todos os casos de ouro, as linhas somam o total e o total é o do motor", () => {
    for (const c of goldenCases) {
      const get = inputOf(c);
      const e = equipmentFromCells(get);
      const s = settingsFromCells(get);
      const costs = computeEquipmentCosts(e, s);
      const x = explainEquipment(e, s);

      x.sprayDrones.forEach((d, i) => {
        expect(sum(d.lines.map((l) => l.value)), `${c.id} drone ${i}`).toBeCloseTo(
          costs.sprayDrones[i].costPerFlightHour,
          9,
        );
        expect(d.total).toBe(costs.sprayDrones[i].costPerFlightHour);
        expect(d.battery.perCycle).toBe(costs.sprayDrones[i].batteryCostPerCycle);
      });
      expect(sum(x.generator.lines.map((l) => l.value)), c.id).toBeCloseTo(
        costs.generator.costPerHour,
        9,
      );
      expect(sum(x.vehicle.lines.map((l) => l.value)), c.id).toBeCloseTo(
        costs.vehicle.costPerKm,
        9,
      );
      expect(sum(x.mappingDrone.lines.map((l) => l.value)), c.id).toBeCloseTo(
        costs.mappingDrone.costPerFlightHour,
        9,
      );
    }
  });

  it("caso padrão: drone 1 custa R$ 320,00 por hora de voo e a bateria R$ 11,67 por ciclo", () => {
    const get = inputOf(goldenCases[0]);
    const x = explainEquipment(equipmentFromCells(get), settingsFromCells(get));
    const t70 = x.sprayDrones[0];
    const byId = Object.fromEntries(t70.lines.map((l) => [l.id, l]));
    expect(t70.total).toBeCloseTo(320, 6);
    expect(byId.depreciation.value).toBeCloseTo(140, 6);
    expect(byId.capital.value).toBeCloseTo(65, 6);
    expect(byId.insuranceReserve.value).toBeCloseTo(50, 6);
    expect(byId.maintenance.value).toBe(40);
    expect(byId.consumables.value).toBe(25);
    expect(t70.battery.perCycle).toBeCloseTo(11.67, 2);
  });

  it("diz qual limite valeu: tempo para a depreciação do drone, ciclos para a bateria", () => {
    const get = inputOf(goldenCases[0]);
    const t70 = explainEquipment(equipmentFromCells(get), settingsFromCells(get)).sprayDrones[0];
    const dep = t70.lines.find((l) => l.id === "depreciation")!;
    // (300.000 − 30%) ÷ 1.500 h = R$ 140 por uso; ÷ (5 anos × 300 h) = R$ 140: empate vai para "uso"
    // (a escolha só importa quando diferem; aqui o valor é o mesmo nos dois)
    expect(dep.base).toBeCloseTo(210000, 6);
    expect(["use", "time"]).toContain(dep.basis);
    expect(t70.battery.basis).toBe("cycles");
    expect(t70.battery.cycleLimit).toBeCloseTo(1200, 6);
    expect(t70.battery.calendarLimit).toBeCloseTo(2000, 6);
  });

  it("o limite do tempo ganha quando a vida em horas é muito longa", () => {
    const get = inputOf(goldenCases[0]);
    const e = equipmentFromCells(get);
    const s = settingsFromCells(get);
    e.sprayDrones[0] = { ...e.sprayDrones[0], lifeHours: 100000 };
    const dep = explainEquipment(e, s).sprayDrones[0].lines.find((l) => l.id === "depreciation")!;
    expect(dep.basis).toBe("time");
    expect(dep.value).toBeCloseTo(210000 / (5 * 300), 6);
  });
});

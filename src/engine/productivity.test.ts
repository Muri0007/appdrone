// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computeProductivity } from "@/engine/productivity";
import type { Equipment, JobInput } from "@/engine/types";
import { sheetEquipment, sheetJob, sheetSettings } from "@/engine/__fixtures__/spreadsheet";

function run(job: JobInput = sheetJob(), equipment: Equipment = sheetEquipment()) {
  return computeProductivity(job, equipment, computeEquipmentCosts(equipment, sheetSettings()));
}
const withDuring = (patch: Partial<JobInput["during"]>): JobInput => {
  const job = sheetJob();
  return { ...job, during: { ...job.during, ...patch } };
};

describe("computeProductivity: exemplo da planilha (200 ha, T70P, com mapeamento)", () => {
  const p = run();

  it("o T70P aplica 13,77 ha por hora de relógio, limitado pela bateria", () => {
    expect(p.drones[0]!.limitedBy).toBe("battery");
    expect(p.drones[0]!.haPerFieldHour).toBeCloseTo(13.77, 12);
    expect(p.haPerFieldHour).toBeCloseTo(13.77, 12);
  });

  it("os drones fora do serviço não recebem área", () => {
    expect(p.drones.map((d) => d.inUse)).toEqual([true, false, false]);
    expect(p.drones[1]!.areaHa).toBe(0);
    expect(p.dronesAreaHa).toBe(200);
  });

  it("serviço leva 4 dias de campo, 50 ha por dia", () => {
    expect(p.mappingFlightHours).toBe(5);
    expect(p.fieldDays).toBe(4);
    expect(p.haPerDay).toBe(50);
    expect(p.powerCheck).toBe("ok");
    expect(p.dronesSelected).toBe(true);
  });
});

describe("computeProductivity: casos de borda", () => {
  it("área dividida pela produtividade: drone 2× mais rápido recebe 2/3 da área", () => {
    const equipment = sheetEquipment();
    const fast = { ...equipment.sprayDrones[0]!, id: "rápido" };
    const slow = {
      ...fast,
      id: "lento",
      speedKmh: fast.speedKmh / 2,
      enduranceMin: 10_000,
      tankL: 10_000,
      groundTimeMin: 0,
      battery: { ...fast.battery, chargers: 99, count: 100, chargeTimeMin: 1 },
    };
    const quick = { ...slow, id: "rápido", speedKmh: fast.speedKmh };
    const p = run(withDuring({ dronesInUse: ["rápido", "lento"] }), {
      ...equipment,
      sprayDrones: [quick, slow],
    });
    expect(p.drones[0]!.areaHa).toBeCloseTo((200 * 2) / 3, 9);
    expect(p.drones[1]!.areaHa).toBeCloseTo(200 / 3, 9);
  });

  it("tanque e bateria empatados: a planilha diz que limita o tanque", () => {
    const equipment = sheetEquipment();
    const d = equipment.sprayDrones[0]!;
    const tankMin = run().drones[0]!.tankFlightMin;
    const p = run(sheetJob(), { ...equipment, sprayDrones: [{ ...d, enduranceMin: tankMin }] });
    expect(p.drones[0]!.limitedBy).toBe("tank");
  });

  it("poucas baterias: alerta de recarga e produtividade limitada pela recarga", () => {
    const equipment = sheetEquipment();
    const d = equipment.sprayDrones[0]!;
    const p = run(sheetJob(), {
      ...equipment,
      sprayDrones: [{ ...d, battery: { ...d.battery, count: 2, chargers: 1, chargeTimeMin: 30 } }],
    });
    expect(p.drones[0]!.rechargeBottleneck).toBe(true);
    expect(p.drones[0]!.sortiesPerHour).toBe(2);
  });

  it("nenhum drone produzindo: sem horas de pulverização e alerta de seleção", () => {
    const job = withDuring({ dronesInUse: [] });
    const p = run({ ...job, before: { ...job.before, mapping: false } });
    expect(p.dronesSelected).toBe(false);
    expect(p.fieldHours).toBe(0);
    expect(p.fieldDays).toBe(0);
    expect(p.haPerDay).toBe(0);
  });

  it("serviço curto ainda conta 1 dia de campo", () => {
    const job = sheetJob();
    const p = run({ ...job, before: { ...job.before, areaHa: 1, mapping: false } });
    expect(p.fieldDays).toBe(1);
  });

  it("sem gerador, a energia vem da rede e o gerador não liga", () => {
    const p = run(withDuring({ generatorEnergyPct: 0 }));
    expect(p.powerCheck).toBe("grid_only");
    expect(p.generatorHours).toBe(0);
    expect(p.gridEnergyKwh).toBeCloseTo(p.rechargeEnergyKwh, 12);
  });

  it("drone parado (velocidade 0, que o formulário bloqueia) dá zero, nunca NaN", () => {
    const equipment = sheetEquipment();
    const d = equipment.sprayDrones[0]!;
    const p = run(sheetJob(), { ...equipment, sprayDrones: [{ ...d, speedKmh: 0 }] });
    expect(p.drones[0]!.tankFlightMin).toBe(0);
    expect(p.drones[0]!.sorties).toBe(0);
    expect(p.drones[0]!.haPerFieldHour).toBe(0);
    expect(p.dronesSelected).toBe(false);
  });

  it("carregadores acima da potência do gerador geram alerta", () => {
    const equipment = sheetEquipment();
    const p = run(sheetJob(), { ...equipment, generator: { ...equipment.generator, powerKw: 1 } });
    expect(p.powerCheck).toBe("chargers_exceed_generator");
  });
});

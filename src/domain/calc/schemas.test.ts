// @vitest-environment node
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import messages from "../../../messages/pt-BR.json";
import type {
  ClosingInput,
  CompanySettings,
  Equipment,
  JobInput,
  ScenarioInput,
} from "@/engine/types";
import { goldenBase, goldenCases, inputOf } from "@/engine/__fixtures__/golden";
import {
  closingFromCells,
  equipmentFromCells,
  jobFromCells,
  scenariosFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";
import { CALC_ERROR_CODES, UNITS, type FieldMeta } from "./fields";
import {
  closingInputSchema,
  companySettingsSchema,
  equipmentSchema,
  jobInputSchema,
  scenarioInputSchema,
  unknownDrones,
} from "./schemas";
import { exampleEquipment, exampleJob, exampleScenarios, exampleSettings } from "./examples";

const firstError = (r: { success: boolean; error?: z.ZodError }) =>
  r.success
    ? null
    : { path: r.error!.issues[0]!.path.join("."), code: r.error!.issues[0]!.message };

describe("tipos: schemas Zod produzem exatamente os tipos do motor", () => {
  it("cada schema bate com o tipo", () => {
    expectTypeOf<z.output<typeof companySettingsSchema>>().toEqualTypeOf<CompanySettings>();
    expectTypeOf<z.output<typeof equipmentSchema>>().toEqualTypeOf<Equipment>();
    expectTypeOf<z.output<typeof jobInputSchema>>().toEqualTypeOf<JobInput>();
    expectTypeOf<z.output<typeof scenarioInputSchema>>().toEqualTypeOf<ScenarioInput>();
    expectTypeOf<z.output<typeof closingInputSchema>>().toEqualTypeOf<ClosingInput>();
  });
});

describe("exemplos (valores iniciais)", () => {
  it("passam na validação", () => {
    expect(companySettingsSchema.safeParse(exampleSettings).success).toBe(true);
    expect(equipmentSchema.safeParse(exampleEquipment).success).toBe(true);
    expect(jobInputSchema.safeParse(exampleJob).success).toBe(true);
    expect(scenarioInputSchema.safeParse(exampleScenarios).success).toBe(true);
  });

  it("são exatamente os valores de exemplo da planilha (sem as linhas em branco)", () => {
    const get = (cell: string) => goldenBase.inputs[cell] ?? null;
    const equipment = equipmentFromCells(get);
    const job = jobFromCells(get);
    expect(exampleSettings).toEqual(settingsFromCells(get));
    expect(exampleEquipment).toEqual({
      ...equipment,
      ppe: equipment.ppe.filter((p) => p.name !== ""),
      supportEquipment: equipment.supportEquipment.filter((s) => s.name !== ""),
    });
    expect(exampleJob).toEqual({
      ...job,
      before: { ...job.before, products: job.before.products.filter((p) => p.name !== "") },
      purchases: job.purchases.filter((p) => p.name !== ""),
    });
    expect(exampleScenarios).toEqual(scenariosFromCells(get));
  });
});

describe("casos de ouro", () => {
  /** Casos que a planilha calcula mas o produto bloqueia, com o primeiro erro esperado. */
  const BLOCKED: Record<string, { schema: string; code: string }> = {
    "area-zero": { schema: "job", code: "areaRequired" },
    "borda-sem-drone-ativo": { schema: "job", code: "dronesRequired" },
    "borda-zero-baterias": { schema: "equipment", code: "positive" },
  };

  it.each(goldenCases.map((c) => [c.id, c] as const))(
    "%s: entradas válidas ou bloqueadas de propósito",
    (id, c) => {
      const get = inputOf(c);
      const results = {
        settings: companySettingsSchema.safeParse(settingsFromCells(get)),
        equipment: equipmentSchema.safeParse(equipmentFromCells(get)),
        job: jobInputSchema.safeParse(jobFromCells(get)),
        scenarios: scenarioInputSchema.safeParse(scenariosFromCells(get)),
        closing: closingInputSchema.safeParse(closingFromCells(get)),
      };
      const failures = Object.entries(results)
        .filter(([, r]) => !r.success)
        .map(([schema, r]) => ({ schema, code: firstError(r)!.code }));
      expect(failures).toEqual(BLOCKED[id] ? [BLOCKED[id]] : []);
    },
  );
});

describe("validação (RISCOS-CALCULO §B, ADR-0011)", () => {
  const drone = exampleEquipment.sprayDrones[0]!;
  const withDrone = (
    patch: Partial<typeof drone>,
    battery: Partial<typeof drone.battery> = {},
  ) => ({
    ...exampleEquipment,
    sprayDrones: [{ ...drone, ...patch, battery: { ...drone.battery, ...battery } }],
  });
  const job = (patch: { before?: object; during?: object }) => ({
    ...exampleJob,
    before: { ...exampleJob.before, ...patch.before },
    during: { ...exampleJob.during, ...patch.during },
  });

  it.each([
    ["tempo de carga 0", withDrone({}, { chargeTimeMin: 0 }), "positive"],
    ["ciclos nominais 0", withDrone({}, { ratedCycles: 0 }), "positive"],
    ["aproveitamento dos ciclos 0", withDrone({}, { cycleUsePct: 0 }), "positive"],
    ["vida da bateria em anos 0", withDrone({}, { lifeYears: 0 }), "positive"],
    ["ciclos por ano 0", withDrone({}, { cyclesPerYear: 0 }), "positive"],
    ["eficiência do carregador 0", withDrone({}, { chargerEfficiencyPct: 0 }), "positive"],
    ["eficiência do carregador 110%", withDrone({}, { chargerEfficiencyPct: 1.1 }), "atMost100"],
    ["zero baterias", withDrone({}, { count: 0 }), "positive"],
    ["baterias fracionadas", withDrone({}, { count: 2.5 }), "whole"],
    ["vida útil em horas 0", withDrone({ lifeHours: 0 }), "positive"],
    ["horas de voo por ano 0", withDrone({ flightHoursPerYear: 0 }), "positive"],
    ["eficiência de campo 0", withDrone({ fieldEfficiencyPct: 0 }), "positive"],
    ["preço negativo", withDrone({ purchasePrice: -1 }), "notNegative"],
    ["sem drone na frota", { ...exampleEquipment, sprayDrones: [] }, "dronesRequired"],
    [
      "drone repetido na frota",
      { ...exampleEquipment, sprayDrones: [drone, drone] },
      "droneRepeated",
    ],
    [
      "produtividade de mapeamento 0",
      { ...exampleEquipment, mappingDrone: { ...exampleEquipment.mappingDrone, haPerHour: 0 } },
      "positive",
    ],
    [
      "vida do veículo em km 0",
      { ...exampleEquipment, vehicle: { ...exampleEquipment.vehicle, lifeKm: 0 } },
      "positive",
    ],
    [
      "vida do gerador em horas 0",
      { ...exampleEquipment, generator: { ...exampleEquipment.generator, lifeHours: 0 } },
      "positive",
    ],
  ])("equipamento: %s", (_, value, code) => {
    expect(firstError(equipmentSchema.safeParse(value))?.code).toBe(code);
  });

  it.each([
    ["área 0", job({ before: { areaHa: 0 } }), "areaRequired"],
    ["área vazia", job({ before: { areaHa: undefined } }), "areaRequired"],
    ["taxa de aplicação 0", job({ before: { applicationRateLHa: 0 } }), "positive"],
    ["3 pilotos", job({ before: { pilots: 3 } }), "tooLarge"],
    ["nenhum piloto", job({ before: { pilots: 0 } }), "positive"],
    ["3 auxiliares", job({ before: { helpers: 3 } }), "tooLarge"],
    ["1,5 piloto", job({ before: { pilots: 1.5 } }), "whole"],
    ["horas úteis por dia 0", job({ during: { usefulFlightHoursPerDay: 0 } }), "positive"],
    ["perda por vento 100%", job({ during: { weatherLossPct: 1 } }), "below100"],
    ["energia do gerador 120%", job({ during: { generatorEnergyPct: 1.2 } }), "atMost100"],
    ["nenhum drone no serviço", job({ during: { dronesInUse: [] } }), "dronesRequired"],
    [
      "4 drones no serviço",
      job({ during: { dronesInUse: ["1", "2", "3", "4"] } }),
      "tooManyDrones",
    ],
    ["drone repetido no serviço", job({ during: { dronesInUse: ["1", "1"] } }), "droneRepeated"],
    ["número inválido (NaN)", job({ before: { distanceKm: Number.NaN } }), "numberRequired"],
    [
      "número infinito",
      job({ before: { distanceKm: Number.POSITIVE_INFINITY } }),
      "numberRequired",
    ],
  ])("serviço: %s", (_, value, code) => {
    expect(firstError(jobInputSchema.safeParse(value))?.code).toBe(code);
  });

  it("perda por vento de 60% é aceita (a tela só alerta)", () => {
    expect(jobInputSchema.safeParse(job({ during: { weatherLossPct: 0.6 } })).success).toBe(true);
  });

  it("drone escolhido no serviço precisa existir na frota", () => {
    expect(unknownDrones(exampleJob, exampleEquipment)).toEqual([]);
    expect(unknownDrones(job({ during: { dronesInUse: ["1", "9"] } }), exampleEquipment)).toEqual([
      "9",
    ]);
  });
});

describe("metadados e textos", () => {
  type Leaf = { path: string; schema: z.ZodType };
  function leaves(schema: z.ZodType, path = ""): Leaf[] {
    if (schema instanceof z.ZodObject)
      return Object.entries(schema.shape as Record<string, z.ZodType>).flatMap(([k, s]) =>
        leaves(s, path ? `${path}.${k}` : k),
      );
    if (schema instanceof z.ZodArray) return leaves(schema.element as z.ZodType, `${path}[]`);
    if (schema instanceof z.ZodNullable) return leaves(schema.unwrap() as z.ZodType, path);
    return [{ path, schema }];
  }
  const all = [
    companySettingsSchema,
    equipmentSchema,
    jobInputSchema,
    scenarioInputSchema,
    closingInputSchema,
  ].flatMap((s) => leaves(s));
  const numeric = all.filter((l) => l.schema instanceof z.ZodNumber);

  it("todo campo numérico tem unidade, menos os que dependem da linha (dose, quantidade)", () => {
    const withoutUnit = numeric
      .filter((l) => !(l.schema.meta() as FieldMeta | undefined)?.unit)
      .map((l) => l.path)
      .filter((p) => !["before.areaHa"].includes(p));
    expect(withoutUnit).toEqual([
      "before.products[].dosePerHa",
      "purchases[].quantity",
      "applications[].dosePerHa",
    ]);
  });

  it("todo código de erro e toda unidade têm texto no catálogo", () => {
    for (const code of CALC_ERROR_CODES) expect(messages.calcErrors[code], code).toBeTruthy();
    for (const unit of UNITS) expect(messages.calcUnits[unit], unit).toBeTruthy();
  });

  it("todo campo de entrada tem rótulo no catálogo", () => {
    const groups: [string, z.ZodType][] = [
      ["settings", companySettingsSchema],
      ["sprayDrone", equipmentSchema.shape.sprayDrones.element],
      ["battery", equipmentSchema.shape.sprayDrones.element.shape.battery],
      ["generator", equipmentSchema.shape.generator],
      ["vehicle", equipmentSchema.shape.vehicle],
      ["mappingDrone", equipmentSchema.shape.mappingDrone],
      ["ppeItem", equipmentSchema.shape.ppe.element],
      ["supportItem", equipmentSchema.shape.supportEquipment.element],
      ["before", jobInputSchema.shape.before],
      ["product", jobInputSchema.shape.before.shape.products.element],
      ["during", jobInputSchema.shape.during],
      ["after", jobInputSchema.shape.after],
      ["purchase", jobInputSchema.shape.purchases.element],
      ["fieldLogDay", closingInputSchema.shape.fieldLog.element],
      ["application", closingInputSchema.shape.applications.element],
      ["extra", closingInputSchema.shape.extras.element],
    ];
    const fields = messages.calcFields as unknown as Record<
      string,
      Record<string, { label?: string }>
    >;
    for (const [group, schema] of groups) {
      const keys = Object.keys((schema as z.ZodObject).shape).filter(
        (k) => !["id", "battery"].includes(k),
      );
      for (const k of keys) expect(fields[group]?.[k]?.label, `${group}.${k}`).toBeTruthy();
    }
  });
});

// @vitest-environment node
/** As entradas sorteadas nos testes de propriedade do motor (T3.9) são entradas válidas do formulário. */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { caseArb } from "@/engine/__fixtures__/arbitraries";
import { benchCases, LIST_LIMITS } from "@/engine/__fixtures__/bench";
import {
  closingInputSchema,
  companySettingsSchema,
  equipmentSchema,
  jobInputSchema,
  scenarioInputSchema,
} from "@/domain/calc/schemas";

describe("geradores dos testes de propriedade do motor", () => {
  it("só sorteiam entradas que passam nos schemas", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        expect(companySettingsSchema.safeParse(c.settings).success).toBe(true);
        expect(equipmentSchema.safeParse(c.equipment).success).toBe(true);
        expect(jobInputSchema.safeParse(c.input.job).success).toBe(true);
        expect(scenarioInputSchema.safeParse(c.input.scenarios).success).toBe(true);
        expect(closingInputSchema.safeParse(c.input.closing).success).toBe(true);
      }),
      { numRuns: 100 },
    );
  });

  it("os casos da medição de tempo passam nos schemas, e as listas estão no limite", () => {
    for (const c of benchCases()) {
      expect(companySettingsSchema.safeParse(c.settings).success, c.id).toBe(true);
      expect(equipmentSchema.safeParse(c.equipment).success, c.id).toBe(true);
      expect(jobInputSchema.safeParse(c.input.job).success, c.id).toBe(true);
      expect(scenarioInputSchema.safeParse(c.input.scenarios).success, c.id).toBe(true);
      expect(closingInputSchema.safeParse(c.input.closing).success, c.id).toBe(true);
    }
    // Um item a mais em cada lista é recusado: LIST_LIMITS é o máximo do formulário.
    const c = benchCases().find((x) => x.id === "maximo")!;
    const { job, closing } = c.input;
    const plusOne = <T>(list: T[]) => [...list, list[0]!];
    const tooLong = [
      companySettingsSchema.safeParse({
        ...c.settings,
        monthlyFixedCosts: plusOne(c.settings.monthlyFixedCosts),
      }),
      equipmentSchema.safeParse({ ...c.equipment, ppe: plusOne(c.equipment.ppe) }),
      equipmentSchema.safeParse({
        ...c.equipment,
        supportEquipment: plusOne(c.equipment.supportEquipment),
      }),
      jobInputSchema.safeParse({
        ...job,
        before: { ...job.before, products: plusOne(job.before.products) },
      }),
      jobInputSchema.safeParse({ ...job, purchases: plusOne(job.purchases) }),
      closingInputSchema.safeParse({ ...closing, fieldLog: plusOne(closing!.fieldLog) }),
      closingInputSchema.safeParse({ ...closing, applications: plusOne(closing!.applications) }),
      closingInputSchema.safeParse({ ...closing, extras: plusOne(closing!.extras) }),
    ];
    expect(tooLong.map((r) => r.success)).toEqual(
      Array(Object.keys(LIST_LIMITS).length).fill(false),
    );
  });
});

// @vitest-environment node
/** As entradas sorteadas nos testes de propriedade do motor (T3.9) são entradas válidas do formulário. */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { caseArb } from "@/engine/__fixtures__/arbitraries";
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
});

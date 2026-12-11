// @vitest-environment node
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { exampleEquipment } from "@/domain/calc/examples";
import type { FieldMeta } from "@/domain/calc/fields";
import {
  batteryFormSchema,
  droneFormSchema,
  generatorFormSchema,
  mappingDroneFormSchema,
  ppeItemFormSchema,
  supportItemFormSchema,
  vehicleFormSchema,
} from "./equipment";

const forms = {
  // O objeto do motor traz `id` e `battery`; o formulário do drone ignora o que não é dele.
  drone: [droneFormSchema, exampleEquipment.sprayDrones[0]!],
  battery: [batteryFormSchema, exampleEquipment.sprayDrones[0]!.battery],
  generator: [generatorFormSchema, { ...exampleEquipment.generator, name: "Gerador" }],
  vehicle: [vehicleFormSchema, { ...exampleEquipment.vehicle, name: "Hilux" }],
  mappingDrone: [mappingDroneFormSchema, exampleEquipment.mappingDrone],
  ppe: [ppeItemFormSchema, exampleEquipment.ppe[0]!],
  support: [supportItemFormSchema, exampleEquipment.supportEquipment[0]!],
} as const;

/** Campos numéricos em que 0 não é aceito (são divisores ou o valor precisa existir). */
function positiveFields(schema: z.ZodObject): string[] {
  return Object.entries(schema.shape as Record<string, z.ZodType>)
    .filter(([, s]) => {
      const meta = s.meta() as FieldMeta | undefined;
      return s instanceof z.ZodNumber && meta?.min === 0 && meta.minExclusive;
    })
    .map(([k]) => k);
}

describe("Equipamentos: formulários", () => {
  it.each(Object.entries(forms))(
    "%s: os valores de exemplo da planilha são aceitos",
    (_n, [schema, value]) => {
      expect(schema.safeParse(value).error?.issues ?? []).toEqual([]);
    },
  );

  it.each(Object.entries(forms))(
    "%s: campo que divide não aceita 0 e diz o motivo",
    (_n, [schema, value]) => {
      const fields = positiveFields(schema as z.ZodObject);
      for (const field of fields) {
        const r = schema.safeParse({ ...value, [field]: 0 });
        expect(
          r.error?.issues.map((i) => [i.path.join("."), i.message]),
          field,
        ).toEqual([[field, "positive"]]);
      }
    },
  );

  it("a vida útil em horas, os ciclos e o rendimento por hora estão entre os que não aceitam 0", () => {
    expect(positiveFields(droneFormSchema)).toEqual(
      expect.arrayContaining([
        "lifeHours",
        "lifeYears",
        "flightHoursPerYear",
        "tankL",
        "swathM",
        "speedKmh",
      ]),
    );
    expect(positiveFields(batteryFormSchema)).toEqual(
      expect.arrayContaining(["ratedCycles", "cycleUsePct", "count", "energyKwh"]),
    );
    expect(positiveFields(generatorFormSchema)).toEqual(
      expect.arrayContaining(["lifeHours", "hoursPerYear"]),
    );
    expect(positiveFields(vehicleFormSchema)).toEqual(expect.arrayContaining(["lifeKm", "kmPerL"]));
    expect(positiveFields(mappingDroneFormSchema)).toEqual(
      expect.arrayContaining(["lifeHours", "haPerHour", "minutesPerBattery"]),
    );
  });

  it("o nome é obrigatório e tem limite", () => {
    const base = forms.drone[1];
    expect(droneFormSchema.safeParse({ ...base, name: "   " }).error?.issues[0]?.message).toBe(
      "nameRequired",
    );
    expect(
      droneFormSchema.safeParse({ ...base, name: "x".repeat(121) }).error?.issues[0]?.message,
    ).toBe("nameTooLong");
    expect(droneFormSchema.parse({ ...base, name: "  Agras T70P  " }).name).toBe("Agras T70P");
  });

  it("percentuais acima de 100% e valores negativos são recusados com o código certo", () => {
    const base = forms.drone[1];
    expect(droneFormSchema.safeParse({ ...base, resalePct: 1.2 }).error?.issues[0]?.message).toBe(
      "atMost100",
    );
    expect(
      droneFormSchema.safeParse({ ...base, purchasePrice: -1 }).error?.issues[0]?.message,
    ).toBe("notNegative");
    expect(
      droneFormSchema.safeParse({ ...base, tankL: Number.NaN }).error?.issues[0]?.message,
    ).toBe("numberRequired");
  });
});

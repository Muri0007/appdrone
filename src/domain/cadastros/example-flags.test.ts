// @vitest-environment node
import { describe, expect, it } from "vitest";
import { exampleSettings } from "@/domain/calc/examples";
import {
  changedKeys,
  reconcileExampleFlags,
  sameValue,
  SETTINGS_EXAMPLE_KEYS,
} from "./example-flags";

describe("valores de exemplo dos Parâmetros", () => {
  it("são os 16 campos que a planilha marca como exemplo (a lista de custos fixos conta como um)", () => {
    expect([...SETTINGS_EXAMPLE_KEYS].sort()).toEqual(
      [
        "badDebtPct",
        "billableFieldHoursPerMonth",
        "capitalCostPct",
        "contingencyPct",
        "fieldDaysPerYear",
        "generatorFuelPrice",
        "gridEnergyPrice",
        "helperFieldDailyRate",
        "helperTravelDailyRate",
        "mappingAnalystHourlyRate",
        "monthlyFixedCosts",
        "officeHourlyRate",
        "pilotSharePct",
        "targetMarginPct",
        "taxPct",
        "vehicleFuelPrice",
      ].sort(),
    );
  });

  it("compara listas e objetos por conteúdo", () => {
    expect(sameValue([{ name: "a", amount: 1 }], [{ name: "a", amount: 1 }])).toBe(true);
    expect(sameValue([{ name: "a", amount: 1 }], [{ name: "a", amount: 2 }])).toBe(false);
    expect(sameValue([1], [1, 2])).toBe(false);
    expect(sameValue(0.06, 0.06)).toBe(true);
    expect(sameValue(null, 0)).toBe(false);
    expect(sameValue([], {})).toBe(false);
  });

  it("o aviso sai quando o valor muda ou quando a pessoa mantém, e nunca volta sozinho", () => {
    const stored = ["taxPct", "vehicleFuelPrice", "badDebtPct"];
    const before = { taxPct: 0.06, vehicleFuelPrice: 6.4, badDebtPct: 0.02 };
    // imposto mudou; combustível continua marcado; inadimplência foi mantida (a tela deixou de pedir)
    expect(
      reconcileExampleFlags(stored, ["taxPct", "vehicleFuelPrice"], before, {
        taxPct: 0.08,
        vehicleFuelPrice: 6.4,
        badDebtPct: 0.02,
      }),
    ).toEqual(["vehicleFuelPrice"]);
    // a tela não consegue marcar um campo que já tinha sido confirmado
    expect(reconcileExampleFlags(["taxPct"], ["taxPct", "badDebtPct"], before, before)).toEqual([
      "taxPct",
    ]);
    // quem manda a lista vazia confirma tudo
    expect(reconcileExampleFlags(stored, [], before, before)).toEqual([]);
  });

  it("lista os campos que mudaram", () => {
    expect(
      changedKeys(exampleSettings, { ...exampleSettings, taxPct: 0.09, paymentTermDays: 45 }),
    ).toEqual(
      ["paymentTermDays", "taxPct"].sort(
        (a, b) => Object.keys(exampleSettings).indexOf(a) - Object.keys(exampleSettings).indexOf(b),
      ),
    );
  });
});

describe("Parâmetros iniciais", () => {
  it("são os exemplos da planilha, com os 10 nomes de custo fixo preenchidos", async () => {
    const { defaultSettings, EXAMPLE_FIXED_COST_NAMES } = await import("./defaults");
    expect(EXAMPLE_FIXED_COST_NAMES).toHaveLength(exampleSettings.monthlyFixedCosts.length);
    expect(defaultSettings.monthlyFixedCosts.every((c) => c.name.length > 0)).toBe(true);
    expect(defaultSettings.monthlyFixedCosts.map((c) => c.amount)).toEqual(
      exampleSettings.monthlyFixedCosts.map((c) => c.amount),
    );
    expect({ ...defaultSettings, monthlyFixedCosts: [] }).toEqual({
      ...exampleSettings,
      monthlyFixedCosts: [],
    });
  });
});

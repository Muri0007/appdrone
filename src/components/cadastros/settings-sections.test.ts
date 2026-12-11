import { describe, expect, it } from "vitest";
import { defaultSettings } from "@/domain/cadastros/defaults";
import { SETTINGS_LINKS } from "./settings-conta";
import { SETTINGS_SECTIONS } from "./settings-sections";

const ALL_KEYS = Object.keys(defaultSettings).sort();
const PLACED = SETTINGS_SECTIONS.flatMap((s) => s.groups.flatMap((g) => [...g.fields]));

describe("seções dos Parâmetros", () => {
  it("cada parâmetro do motor aparece em exatamente um lugar da tela", () => {
    expect([...PLACED].sort()).toEqual(ALL_KEYS);
    expect(new Set(PLACED).size).toBe(PLACED.length);
  });

  it("são as 6 seções da planilha, nesta ordem", () => {
    expect(SETTINGS_SECTIONS.map((s) => s.id)).toEqual([
      "fuelEnergy",
      "people",
      "lodging",
      "capital",
      "fixedCosts",
      "pricing",
    ]);
  });

  it("os campos ligados a uma linha da conta existem de verdade", () => {
    for (const key of Object.keys(SETTINGS_LINKS)) expect(ALL_KEYS).toContain(key);
  });
});

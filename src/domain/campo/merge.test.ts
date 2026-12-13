import { describe, expect, it } from "vitest";
import { merge3 } from "./merge";

const FIELDS = ["hectares", "notes", "weather"] as const;
const base = { hectares: 80, notes: "", weather: null };
const run = (server: object, mine: object) =>
  merge3(FIELDS, base, { ...base, ...server }, { ...base, ...mine });

describe("mescla por campo (base × servidor × celular)", () => {
  it("só o celular mudou: fica o do celular, sem perguntar", () => {
    expect(run({}, { hectares: 86 })).toEqual({ merged: { ...base, hectares: 86 }, conflicts: [] });
  });
  it("só o servidor mudou: fica o do servidor", () => {
    expect(run({ hectares: 90 }, {})).toEqual({
      merged: { ...base, hectares: 90 },
      conflicts: [],
    });
  });
  it("campos diferentes dos dois lados: junta os dois", () => {
    expect(run({ notes: "vento" }, { hectares: 86 }).merged).toEqual({
      hectares: 86,
      notes: "vento",
      weather: null,
    });
  });
  it("mesmo campo com o mesmo valor dos dois lados: não pergunta", () => {
    expect(run({ hectares: 86 }, { hectares: 86 }).conflicts).toEqual([]);
  });
  it("mesmo campo com valores diferentes: pergunta, mostrando os dois", () => {
    const out = run({ hectares: 90 }, { hectares: 86, notes: "meu" });
    expect(out.conflicts).toEqual([{ field: "hectares", server: 90, mine: 86 }]);
    expect(out.merged.notes).toBe("meu");
    expect(out.merged.hectares).toBe(90);
  });
  it("vazio e ausente são a mesma coisa", () => {
    expect(merge3(FIELDS, base, { hectares: 80, notes: "" }, base).conflicts).toEqual([]);
  });
});

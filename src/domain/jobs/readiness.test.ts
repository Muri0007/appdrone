import { describe, expect, it } from "vitest";
import { jobGaps } from "./readiness";

const ok = { drones: [{ hasKit: true }], vehicle: true, generator: true, noGenerator: false };

describe("pronto para o primeiro serviço", () => {
  it("tudo cadastrado: nada falta", () => {
    expect(jobGaps(ok)).toEqual([]);
  });
  it("empresa nova: falta tudo", () => {
    expect(jobGaps({ drones: [], vehicle: false, generator: false, noGenerator: false })).toEqual([
      "drone",
      "vehicle",
      "generator",
    ]);
  });
  it("drone sem kit de baterias: falta o kit", () => {
    expect(jobGaps({ ...ok, drones: [{ hasKit: true }, { hasKit: false }] })).toEqual(["battery"]);
  });
  it('"Não tenho" gerador dispensa o gerador', () => {
    expect(jobGaps({ ...ok, generator: false, noGenerator: true })).toEqual([]);
  });
});

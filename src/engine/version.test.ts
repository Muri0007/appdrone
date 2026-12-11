// @vitest-environment node
/**
 * Trava da versão do motor (T3.11): a impressão digital dos resultados de todos os casos de ouro fica registrada
 * para cada `ENGINE_VERSION`. Mudou um resultado? Suba a versão (index.ts explica quando é MAJOR, MINOR ou PATCH),
 * registre o ADR e grave a impressão digital nova em `__fixtures__/engine-versions.json`.
 */
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { computeJob, ENGINE_VERSION, explainCosts } from "@/engine";
import versions from "@/engine/__fixtures__/engine-versions.json";
import { goldenCases, inputOf } from "@/engine/__fixtures__/golden";
import {
  closingFromCells,
  equipmentFromCells,
  jobFromCells,
  scenariosFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";

/** 10 algarismos significativos: ignora diferença de último bit entre máquinas, pega qualquer mudança de regra. */
const stable = (_key: string, value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value !== 0
    ? Number(value.toPrecision(10))
    : value;

function fingerprint(): string {
  const hash = createHash("sha256");
  for (const c of goldenCases) {
    const get = inputOf(c);
    const input = {
      job: jobFromCells(get),
      scenarios: scenariosFromCells(get),
      closing: closingFromCells(get),
    };
    const settings = settingsFromCells(get);
    const equipment = equipmentFromCells(get);
    const result = computeJob(input, settings, equipment);
    hash.update(c.id);
    // Sem a versão: ela muda sozinha a cada subida, os valores não.
    hash.update(JSON.stringify({ ...result, engineVersion: undefined }, stable));
    hash.update(JSON.stringify(explainCosts(input.job, settings, equipment, result), stable));
  }
  return hash.digest("hex");
}

describe("versão do motor", () => {
  it("é semântica (MAJOR.MINOR.PATCH)", () => {
    expect(ENGINE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("os resultados dos casos de ouro são os registrados para esta versão", () => {
    const registered = (versions as Record<string, string>)[ENGINE_VERSION];
    const current = fingerprint();
    expect(
      registered,
      `Os resultados mudaram (impressão digital ${current}). Suba ENGINE_VERSION, registre o ADR e grave a impressão ` +
        "digital nova em src/engine/__fixtures__/engine-versions.json.",
    ).toBe(current);
  });
});

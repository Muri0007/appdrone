// @vitest-environment node
/**
 * Tempo do cálculo completo no Node (T3.11): tem de ficar bem abaixo de 5 ms, porque a tela recalcula a cada tecla.
 * A medição no Edge, com e sem CPU de celular, é `pnpm bench:engine` (scripts/bench-engine.run.ts), com os mesmos
 * casos.
 */
import { describe, expect, it } from "vitest";
import { computeJob, explainCosts } from "@/engine";
import { benchCases } from "@/engine/__fixtures__/bench";

const BUDGET_MS = 5;

function measure(run: () => unknown, iterations: number) {
  for (let i = 0; i < 50; i++) run();
  const times: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    run();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  return { median: times[Math.floor(iterations / 2)]!, p95: times[Math.floor(iterations * 0.95)]! };
}

describe("desempenho do motor", () => {
  for (const c of benchCases())
    it(`${c.id}: cálculo completo abaixo de ${BUDGET_MS} ms (${c.description})`, () => {
      const t = measure(() => computeJob(c.input, c.settings, c.equipment), 200);
      expect(t.p95).toBeLessThan(BUDGET_MS);
    });

  it("explicar os custos também cabe no orçamento", () => {
    const c = benchCases()[1]!;
    const result = computeJob(c.input, c.settings, c.equipment);
    const t = measure(() => explainCosts(c.input.job, c.settings, c.equipment, result), 200);
    expect(t.p95).toBeLessThan(BUDGET_MS);
  });
});

// @vitest-environment node
/**
 * Propriedades do motor (T3.9, ADR-0017 §7): regras que valem para qualquer entrada válida, conferidas em centenas de
 * entradas sorteadas pelo fast-check dentro dos limites do formulário.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { computeJob, type JobResult } from "@/engine";
import type { ClosingInput } from "@/engine/types";
import { baseScenarios, type Case, caseArb, real } from "@/engine/__fixtures__/arbitraries";

const RUNS = { numRuns: 200 };
const run = (c: Case): JobResult => computeJob(c.input, c.settings, c.equipment);

/** Todos os números do resultado, com o caminho de cada um. */
function numbers(value: unknown, path = "", out: [string, number][] = []): [string, number][] {
  if (typeof value === "number") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => numbers(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) numbers(v, path ? `${path}.${k}` : k, out);
  return out;
}
const close = (a: number, b: number, rel = 1e-9) =>
  Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));

describe("propriedades do motor", () => {
  it("nenhum número é NaN ou infinito", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const bad = numbers(run(c)).filter(([, v]) => !Number.isFinite(v));
        expect(bad).toEqual([]);
      }),
      RUNS,
    );
  });

  it("mesma entrada, mesmo resultado (função pura)", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        expect(run(c)).toEqual(run(c));
      }),
      { numRuns: 50 },
    );
  });

  it("as contas fecham: categorias, direcionadores e cenários refazem o custo direto", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const { pricing, scenarios } = run(c);
        expect(close(pricing.categoriesTotal.cost, pricing.directCost)).toBe(true);
        const byDriver = Object.values(pricing.costByDriver).reduce((a, b) => a + b, 0);
        expect(close(byDriver, pricing.directCost)).toBe(true);
        expect(pricing.categoriesCheck).toBe(0);
        expect(scenarios!.integrityCheck).toBe(0);
      }),
      RUNS,
    );
  });

  it("a receita se divide em deduções + custo + piloto + lucro do dono", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const p = run(c).pricing;
        const parts = [p.deductions, p.totalCost, p.pilotEarnings, p.ownerProfit];
        // Custo e prejuízo enormes se cancelam: o erro de arredondamento acompanha a maior parcela, não a receita.
        const scale = Math.max(1, ...parts.map(Math.abs));
        const sum = parts.reduce((a, b) => a + b, 0);
        expect(Math.abs(sum - p.revenue)).toBeLessThanOrEqual(1e-9 * scale);
        expect(p.pilotEarnings).toBeGreaterThanOrEqual(0);
        expect(p.status === "loss").toBe(p.ownerProfit < 0);
      }),
      RUNS,
    );
  });

  it("preço sugerido cobre o custo; sem preço de mercado, o adotado é o sugerido arredondado para cima", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const { pricing: p } = run(c);
        expect(p.suggestedPrice).toBeGreaterThanOrEqual(p.totalCost);
        expect(close(p.suggestedPrice * p.factors.priceDivisor, p.totalCost)).toBe(true);
        expect(p.factors.priceDivisor).toBeGreaterThanOrEqual(0.05);
        if (c.input.job.marketPricePerHa === 0) {
          expect(Number.isInteger(p.adoptedPricePerHa)).toBe(true);
          expect(p.adoptedPricePerHa).toBeGreaterThanOrEqual(p.suggestedPricePerHa - 1e-9);
          expect(p.adoptedPricePerHa).toBeLessThan(p.suggestedPricePerHa + 1);
        } else expect(p.adoptedPricePerHa).toBe(c.input.job.marketPricePerHa);
      }),
      RUNS,
    );
  });

  it("dias de campo: inteiros, pelo menos 1, e cobrem as horas de campo", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const p = run(c).productivity;
        const perDay = c.input.job.during.usefulFlightHoursPerDay;
        expect(p.fieldHours).toBeGreaterThan(0);
        expect(Number.isInteger(p.fieldDays)).toBe(true);
        expect(p.fieldDays).toBeGreaterThanOrEqual(1);
        expect(p.fieldDays * perDay).toBeGreaterThanOrEqual(p.fieldHours * (1 - 1e-9));
        if (p.fieldDays > 1)
          expect((p.fieldDays - 1) * perDay).toBeLessThan(p.fieldHours * (1 + 1e-9));
      }),
      RUNS,
    );
  });

  it("a área dividida entre os drones soma a área do serviço; drone fora do serviço não recebe área", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const p = run(c).productivity;
        expect(close(p.dronesAreaHa, c.input.job.before.areaHa)).toBe(true);
        p.drones.forEach((d, i) => {
          if (!c.input.job.during.dronesInUse.includes(c.equipment.sprayDrones[i]!.id))
            expect(d.areaHa).toBe(0);
        });
      }),
      RUNS,
    );
  });

  it("mais área ou mais distância nunca baixam o custo direto", () => {
    fc.assert(
      fc.property(caseArb, real(1, 3), real(0, 300), (c, areaFactor, extraKm) => {
        const base = run(c).pricing.directCost;
        const job = c.input.job;
        const bigger = {
          ...c,
          input: {
            job: { ...job, before: { ...job.before, areaHa: job.before.areaHa * areaFactor } },
          },
        };
        const farther = {
          ...c,
          input: {
            job: { ...job, before: { ...job.before, distanceKm: job.before.distanceKm + extraKm } },
          },
        };
        expect(run(bigger).pricing.directCost).toBeGreaterThanOrEqual(base * (1 - 1e-9));
        expect(run(farther).pricing.directCost).toBeGreaterThanOrEqual(base * (1 - 1e-9));
      }),
      RUNS,
    );
  });

  it("fechamento sem diário e sem valores reais: o realizado é o previsto", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const empty: ClosingInput = {
          fieldLog: [],
          applications: [],
          extras: [],
          actualVehicleDiesel: null,
          actualGeneratorDiesel: null,
          actualPpe: null,
          actualWaterProducts: null,
          invoicedAmount: 0,
        };
        const job = {
          ...c.input.job,
          purchases: c.input.job.purchases.map((p) => ({ ...p, actualAmount: null })),
        };
        const r = run({ ...c, input: { job, closing: empty } });
        expect(close(r.closing!.actualTotalCost, r.pricing.directCost)).toBe(true);
        expect(r.closing!.extraDays).toBe(0);
      }),
      RUNS,
    );
  });

  it("o cenário personalizado com os dados do serviço dá o preço sugerido do Resultado", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const job = c.input.job;
        const custom = {
          areaHa: job.before.areaHa,
          distanceKm: job.before.distanceKm,
          weatherLossPct: job.during.weatherLossPct,
          targetMarginPct: c.settings.targetMarginPct,
        };
        const r = run({ ...c, input: { job, scenarios: { ...baseScenarios, custom } } });
        expect(close(r.scenarios!.custom.pricePerHa, r.pricing.suggestedPricePerHa)).toBe(true);
      }),
      RUNS,
    );
  });
});

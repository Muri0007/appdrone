// @vitest-environment node
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { computeJob, type JobResult } from "@/engine";
import { type CostExplanation, explainCosts, explainedTotal } from "@/engine/explain";
import type { CompanySettings, Equipment, JobInput } from "@/engine/types";
import { caseArb } from "@/engine/__fixtures__/arbitraries";
import { goldenCases, inputOf } from "@/engine/__fixtures__/golden";
import {
  equipmentFromCells,
  jobFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";
import { sheetEquipment, sheetJob, sheetSettings } from "@/engine/__fixtures__/spreadsheet";

const close = (a: number, b: number) =>
  Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

function explain(job: JobInput, settings: CompanySettings, equipment: Equipment) {
  const result = computeJob({ job }, settings, equipment);
  return { result, lines: explainCosts(job, settings, equipment, result) };
}

/** As parcelas refazem cada linha, e a lista segue as linhas das etapas. */
function expectConsistent(result: JobResult, lines: CostExplanation[]) {
  const st = result.stages;
  const all = [...st.before.lines, ...st.during.lines, ...st.after.lines];
  expect(lines.map((l) => l.item)).toEqual(all.map((l) => l.item));
  lines.forEach((l, i) => {
    expect(l.total).toBe(all[i]!.total);
    if (l.off) {
      expect(l.parts, l.item).toEqual([]);
      expect(l.total, l.item).toBe(0);
    } else
      expect(
        close(explainedTotal(l), l.total),
        `${l.item}: ${explainedTotal(l)} ≠ ${l.total}`,
      ).toBe(true);
    for (const p of l.parts) {
      const driverTotal = all[i]!.byDriver[p.driver];
      if (p.value !== 0) expect(driverTotal, `${l.item}.${p.driver}`).not.toBe(0);
    }
  });
}

describe("explainCosts", () => {
  it("as parcelas refazem o total de cada linha em todos os casos de ouro", () => {
    for (const c of goldenCases) {
      const get = inputOf(c);
      const { result, lines } = explain(
        jobFromCells(get),
        settingsFromCells(get),
        equipmentFromCells(get),
      );
      expectConsistent(result, lines);
    }
  });

  it("e em entradas sorteadas", () => {
    fc.assert(
      fc.property(caseArb, (c) => {
        const { result, lines } = explain(c.input.job, c.settings, c.equipment);
        expectConsistent(result, lines);
      }),
      { numRuns: 200 },
    );
  });

  it("caso padrão: diárias dos auxiliares = auxiliares × dias × diária × (1 + encargos)", () => {
    const job = sheetJob();
    const { lines } = explain(job, sheetSettings(), sheetEquipment());
    const helpers = lines.find((l) => l.item === "helpers_field_days")!;
    expect(helpers.parts).toHaveLength(1);
    expect(helpers.parts[0]!.factors.map((x) => x.term)).toEqual([
      "helpers",
      "fieldDays",
      "helperFieldDailyRate",
      "helperCharges",
    ]);
    expect(helpers.parts[0]!.value).toBe(helpers.total);
  });

  it("linha desligada por uma opção do serviço diz qual opção", () => {
    const job = sheetJob();
    const off = {
      ...job,
      before: { ...job.before, technicalVisit: false, mapping: false, returnsDaily: true },
    };
    const { lines } = explain(off, sheetSettings(), sheetEquipment());
    const byItem = new Map(lines.map((l) => [l.item, l]));
    expect(byItem.get("visit_trip")!.off).toBe("noTechnicalVisit");
    expect(byItem.get("mapping_processing")!.off).toBe("noMapping");
    expect(byItem.get("lodging")!.off).toBe("returnsDaily");
    expect(byItem.get("helpers_travel_days")!.off).toBe("returnsDaily");
  });

  it("cada drone em uso, produto e compra aparece com a referência da linha da entrada", () => {
    const { lines } = explain(sheetJob(), sheetSettings(), sheetEquipment());
    const refs = lines.flatMap((l) =>
      l.parts.flatMap((p) => (p.ref ? [`${l.item}:${p.ref.kind}${p.ref.index}`] : [])),
    );
    expect(refs).toContain("drone_depreciation:drone0");
    expect(refs.some((r) => r.startsWith("purchases_team_food:purchase"))).toBe(true);
  });
});

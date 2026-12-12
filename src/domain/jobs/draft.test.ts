import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { calculateJob, jobCopies } from "./calc";
import {
  blankDraft,
  completeData,
  dropUnknownDrones,
  missingFields,
  normalizeDraft,
  sanitizeDraft,
  shapeDraft,
  type JobDraft,
} from "./draft";
import { exampleJobData } from "./defaults";

const example = (): JobDraft => shapeDraft(exampleJobData());
const paths = (d: JobDraft) => missingFields(d).map((m) => m.path);

describe("rascunho do serviço", () => {
  it("o serviço de exemplo está completo", () => {
    expect(missingFields(example())).toEqual([]);
    expect(completeData(example())).not.toBeNull();
  });

  it("serviço em branco: diz o que falta, na ordem do formulário, e não entrega nada ao motor", () => {
    const blank = blankDraft();
    expect(completeData(blank)).toBeNull();
    const missing = paths(blank);
    expect(missing[0]).toBe("before.areaHa");
    expect(missing).toContain("before.distanceKm");
    expect(missing).toContain("before.suppliesProducts");
    expect(missing).toContain("during.dronesInUse");
    expect(missing).toContain("after.leftoverDisposalCost");
    // preço a praticar em branco = "automático" (0), nunca falta
    expect(missing).not.toContain("marketPricePerHa");
  });

  it("campo vazio vira 'falta'; o resto continua", () => {
    const d = example();
    d.before.distanceKm = null;
    d.before.areaHa = null;
    expect(paths(d)).toEqual(["before.areaHa", "before.distanceKm"]);
    expect(d.before.pilots).toBe(1);
  });

  it("valor inválido (negativo, acima do limite) não é gravado: vira vazio, e o resto é mantido", () => {
    const d = example();
    d.before.distanceKm = -5;
    d.during.weatherLossPct = 1.4;
    d.before.areaHa = 0;
    const clean = sanitizeDraft(d);
    expect(clean.before.distanceKm).toBeNull();
    expect(clean.during.weatherLossPct).toBeNull();
    expect(clean.before.areaHa).toBeNull();
    expect(clean.before.helpers).toBe(exampleJob.before.helpers);
    expect(paths(clean)).toEqual(["before.areaHa", "before.distanceKm", "during.weatherLossPct"]);
  });

  it("linha de produto com valor inválido: só o campo ruim fica vazio", () => {
    const d = example();
    d.before.suppliesProducts = true;
    d.before.products = [{ name: "Fungicida", dosePerHa: -1, unit: "L/ha", unitPrice: 10 }];
    const clean = sanitizeDraft(d);
    expect(clean.before.products[0]).toEqual({
      name: "Fungicida",
      dosePerHa: null,
      unit: "L/ha",
      unitPrice: 10,
    });
    expect(paths(clean)).toEqual(["before.products.0.dosePerHa"]);
  });

  it("forma do rascunho: chaves desconhecidas saem, listas respeitam o limite, NaN e texto no lugar de número viram vazio", () => {
    const shaped = normalizeDraft({
      before: {
        areaHa: Number.NaN,
        distanceKm: "80",
        lixo: 1,
        products: Array(30).fill({ name: "x", extra: {} }),
      },
      during: { dronesInUse: ["1", "1", "2", "3", "4", 7] },
      marketPricePerHa: "abc",
      outraCoisa: true,
    });
    expect(shaped.before.areaHa).toBeNull();
    expect(shaped.before.distanceKm).toBeNull();
    expect("lixo" in shaped.before).toBe(false);
    expect("outraCoisa" in shaped).toBe(false);
    expect(shaped.before.products).toHaveLength(20);
    expect(shaped.before.products[0]).toEqual({
      name: "x",
      dosePerHa: null,
      unit: null,
      unitPrice: null,
    });
    expect(shaped.during.dronesInUse).toEqual(["1", "2", "3"]);
    expect(shaped.marketPricePerHa).toBe(0);
  });

  it("entrada que não é objeto vira serviço em branco", () => {
    for (const junk of [null, undefined, 3, "x", [], true]) {
      expect(normalizeDraft(junk)).toEqual(blankDraft());
    }
  });

  it("drone que saiu do cadastro sai do serviço, e a tela avisa quais", () => {
    const d = example();
    d.during.dronesInUse = ["1", "sumiu"];
    const { draft, removed } = dropUnknownDrones(d, exampleEquipment);
    expect(removed).toEqual(["sumiu"]);
    expect(draft.during.dronesInUse).toEqual(["1"]);
  });
});

const base = () => ({
  purchases: exampleJob.purchases,
  settings: exampleSettings,
  equipment: exampleEquipment,
});

describe("cálculo do serviço: nunca NaN nem infinito", () => {
  it("completo: calcula com o motor", () => {
    const calc = calculateJob({ draft: example(), ...base() });
    expect(calc.ok).toBe(true);
    if (calc.ok) {
      expect(calc.result.pricing.suggestedPricePerHa).toBeCloseTo(119.316, 3);
      expect(calc.result.pricing.adoptedPricePerHa).toBe(120);
    }
  });

  it("incompleto: devolve o que falta, sem resultado", () => {
    const d = example();
    d.before.areaHa = null;
    const calc = calculateJob({ draft: d, ...base() });
    expect(calc).toEqual({ ok: false, missing: [{ path: "before.areaHa", code: "areaRequired" }] });
  });

  it("drone que não existe mais: falta escolher um drone", () => {
    const d = example();
    d.during.dronesInUse = ["sumiu"];
    const calc = calculateJob({ draft: d, ...base() });
    expect(calc.ok).toBe(false);
    if (!calc.ok) expect(calc.missing.map((m) => m.path)).toEqual(["during.dronesInUse"]);
  });

  it("cópias para a lista: completas quando calcula, nulas (menos a área) quando falta campo", () => {
    const ok = jobCopies(calculateJob({ draft: example(), ...base() }), 200);
    expect(ok).toMatchObject({
      area_ha: 200,
      adopted_price_per_ha: 120,
      price_status: "ok",
      engine_version: "1.1.0",
    });
    expect(ok.price_per_ha).toBeCloseTo(119.316, 3);
    expect(ok.total_cost).toBeCloseTo(10780.9416, 3);

    const d = example();
    d.before.distanceKm = null;
    const partial = jobCopies(calculateJob({ draft: d, ...base() }), 200);
    expect(partial).toEqual({
      area_ha: 200,
      adopted_price_per_ha: null,
      total_cost: null,
      price_per_ha: null,
      price_status: null,
      engine_version: null,
    });
    expect(jobCopies({ ok: false, missing: [] }, 0).area_ha).toBeNull();
  });

  const finiteDeep = (v: unknown): boolean => {
    if (typeof v === "number") return Number.isFinite(v);
    if (Array.isArray(v)) return v.every(finiteDeep);
    if (v && typeof v === "object") return Object.values(v).every(finiteDeep);
    return true;
  };

  it("propriedade: com qualquer lixo num campo, ou falta campo ou o resultado é todo finito", () => {
    const leaves: string[][] = [];
    const walk = (node: unknown, path: string[]) => {
      if (node && typeof node === "object" && !Array.isArray(node)) {
        for (const [k, v] of Object.entries(node)) walk(v, [...path, k]);
      } else if (!Array.isArray(node)) leaves.push(path);
    };
    walk(example(), []);
    const junk = fc.oneof(
      fc.double({ noNaN: false }),
      fc.integer({ min: -5, max: 200_000 }),
      fc.string(),
      fc.boolean(),
      fc.constant(null),
      fc.constant(undefined),
    );
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.constantFrom(...leaves), junk), { minLength: 1, maxLength: 6 }),
        (edits) => {
          const raw = structuredClone(example()) as unknown as Record<
            string,
            Record<string, unknown>
          >;
          for (const [path, value] of edits) {
            if (path.length === 1) (raw as Record<string, unknown>)[path[0]] = value;
            else raw[path[0]][path[1]] = value;
          }
          const calc = calculateJob({ draft: normalizeDraft(raw), ...base() });
          if (calc.ok) expect(finiteDeep(calc.result)).toBe(true);
          else expect(calc.tooBig === true || calc.missing.length > 0).toBe(true);
        },
      ),
      { numRuns: 300 },
    );
  });
});

import { fillHidden, isVisible } from "./visibility";
import { fieldIssues } from "./draft";

describe("campos que dependem de Sim/Não", () => {
  it("escondido e vazio conta como 0: não falta nada que a pessoa não vê", () => {
    const d = example();
    d.before.technicalVisit = false;
    d.before.visitHoursOnSite = null;
    d.before.visitPeople = null;
    d.before.mapping = false;
    d.before.mappingDeliveryHours = null;
    d.after.monitoring = false;
    d.after.monitoringAreaPct = null;
    expect(paths(d)).toEqual([]);
    const filled = fillHidden(d);
    expect(filled.before.visitHoursOnSite).toBe(0);
    expect(filled.after.monitoringAreaPct).toBe(0);
    expect(completeData(d)).not.toBeNull();
  });

  it("aparecendo (Sim), passa a faltar", () => {
    const d = example();
    d.before.technicalVisit = true;
    d.before.visitHoursOnSite = null;
    expect(paths(d)).toEqual(["before.visitHoursOnSite"]);
    expect(isVisible(d, "before.visitHoursOnSite")).toBe(true);
  });

  it("sem resposta (nulo) nas perguntas Sim/Não: falta a pergunta, não os campos escondidos", () => {
    const d = example();
    d.before.technicalVisit = null;
    d.before.visitHoursOnSite = null;
    expect(paths(d)).toEqual(["before.technicalVisit"]);
  });

  it("auxiliar só viaja se dorme na fazenda", () => {
    const d = example();
    d.before.helpers = 1;
    d.before.returnsDaily = true;
    d.before.helperTravelDays = null;
    expect(paths(d)).toEqual([]);
    d.before.returnsDaily = false;
    expect(paths(d)).toEqual(["before.helperTravelDays"]);
    d.before.returnsDaily = false;
    d.before.helpers = 0;
    expect(paths(d)).toEqual([]);
  });

  it("produtos escondidos com lacuna não travam o serviço", () => {
    const d = example();
    d.before.suppliesProducts = false;
    d.before.products = [{ name: "x", dosePerHa: null, unit: null, unitPrice: null }];
    expect(paths(d)).toEqual([]);
    d.before.suppliesProducts = true;
    expect(paths(d)).toEqual([
      "before.products.0.dosePerHa",
      "before.products.0.unit",
      "before.products.0.unitPrice",
    ]);
  });

  it("preço a praticar em branco vale 0 (automático): não é campo que falta", () => {
    const d = example();
    d.marketPricePerHa = null;
    expect(paths(d)).toEqual([]);
    expect(completeData(d)?.marketPricePerHa).toBe(0);
  });

  it("erro por campo diz se está vazio ou com valor ruim", () => {
    const d = example();
    d.before.distanceKm = null;
    d.before.inFarmKmPerDay = -3;
    const issues = fieldIssues(d);
    expect(issues.get("before.distanceKm")).toEqual({ code: "numberRequired", empty: true });
    expect(issues.get("before.inFarmKmPerDay")).toEqual({ code: "notNegative", empty: false });
  });
});

describe("número grande demais", () => {
  it("tudo preenchido, mas a conta estoura: não mostra preço, avisa que é grande demais", () => {
    const d = example();
    d.after.packagesPer100Ha = 6.4e306;
    const calc = calculateJob({ draft: d, ...base() });
    expect(calc.ok).toBe(false);
    if (!calc.ok) expect(calc.tooBig).toBe(true);
  });

  it("valor que não cabe na coluna do banco também é recusado", () => {
    const d = example();
    d.before.areaHa = 5e11;
    const calc = calculateJob({ draft: d, ...base() });
    expect(calc.ok).toBe(false);
    expect(jobCopies(calc, 5e11).area_ha).toBeNull();
  });
});

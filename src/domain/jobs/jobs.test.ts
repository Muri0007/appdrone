import { describe, expect, it } from "vitest";
import { computeJob } from "@/engine";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { calculateJob } from "./calc";
import { exampleJobData, newJobDraft, type NewJobContext } from "./defaults";
import { missingFields, shapeDraft } from "./draft";
import { purchaseFromRow, purchaseToRow, purchasesForEngine } from "./rows";
import { buildSnapshot, calcSource, parseSnapshot } from "./snapshot";
import { priceDrift, pricePartsOf, summaryOf } from "./summary";
import { autoTitle, monthLabel } from "./title";

const ctx = (over: Partial<NewJobContext> = {}): NewJobContext => ({
  last: null,
  droneIds: ["d1", "d2"],
  noGenerator: false,
  noMappingDrone: false,
  propertyAreaHa: null,
  ...over,
});

describe("serviço novo (decisão 5)", () => {
  it("primeiro serviço: operação vem da planilha; área, distância, produtos e drones começam vazios e obrigatórios", () => {
    const d = newJobDraft(ctx());
    expect(d.before.pilots).toBe(exampleJob.before.pilots);
    expect(d.during.usefulFlightHoursPerDay).toBe(exampleJob.during.usefulFlightHoursPerDay);
    expect(missingFields(d).map((m) => m.path)).toEqual([
      "before.areaHa",
      "before.distanceKm",
      "before.suppliesProducts",
      "during.dronesInUse",
    ]);
  });

  it("um drone só cadastrado: já vem escolhido", () => {
    expect(newJobDraft(ctx({ droneIds: ["d1"] })).during.dronesInUse).toEqual(["d1"]);
  });

  it("a propriedade sugere a área", () => {
    expect(newJobDraft(ctx({ propertyAreaHa: 1200 })).before.areaHa).toBe(1200);
    expect(newJobDraft(ctx({ propertyAreaHa: 0 })).before.areaHa).toBeNull();
  });

  it("os próximos serviços herdam a operação do último, menos o que é só de cada serviço", () => {
    const last = exampleJobData();
    last.before.pilots = 2;
    last.during.weatherLossPct = 0.25;
    last.during.dronesInUse = ["d2", "sumiu"];
    last.before.areaHa = 999;
    const d = newJobDraft(ctx({ last }));
    expect(d.before.pilots).toBe(2);
    expect(d.during.weatherLossPct).toBe(0.25);
    expect(d.before.areaHa).toBeNull();
    expect(d.before.distanceKm).toBeNull();
    expect(d.during.dronesInUse).toEqual(["d2"]);
  });

  it("sem gerador: energia do gerador em 0%; sem drone de mapeamento: mapeamento desligado", () => {
    const d = newJobDraft(ctx({ noGenerator: true, noMappingDrone: true }));
    expect(d.during.generatorEnergyPct).toBe(0);
    expect(d.before.mapping).toBe(false);
  });

  it("preço a praticar nasce automático (0)", () => {
    expect(newJobDraft(ctx()).marketPricePerHa).toBe(0);
  });
});

describe("nome automático (decisão 4)", () => {
  it("propriedade · cultura · mês/ano", () => {
    expect(autoTitle({ propertyName: "Fazenda Boa Vista", crop: "soja", date: "2026-12-12" })).toBe(
      "Fazenda Boa Vista · soja · dez/2026",
    );
  });
  it("sem propriedade usa o cliente; sem nenhum, 'Serviço'", () => {
    expect(autoTitle({ clientName: "João", date: "2026-01-05" })).toBe("João · jan/2026");
    expect(autoTitle({ date: new Date(2026, 5, 1) })).toBe("Serviço · jun/2026");
    expect(autoTitle({ propertyName: "  ", crop: " ", date: "2026-03-01" })).toBe(
      "Serviço · mar/2026",
    );
  });
  it("não passa de 160 letras", () => {
    const t = autoTitle({ propertyName: "x".repeat(300), date: "2026-12-12" });
    expect(t.length).toBeLessThanOrEqual(160);
    expect(t.endsWith("…")).toBe(true);
  });
  it("mês por extenso curto", () => {
    expect(monthLabel("2026-12-31")).toBe("dez/2026");
  });
});

describe("compras: linha do banco ⇄ motor", () => {
  const row = {
    id: "p1",
    position: 2,
    updated_at: "2026-12-12T10:00:00Z",
    name: "Água",
    category: "team_food",
    basis: "per_person_day",
    quantity: 2,
    unit: "L",
    unit_price: 3,
    included: true,
    actual_amount: null,
  };
  it("vai e volta sem perder nada", () => {
    const rec = purchaseFromRow(row);
    expect(rec).toMatchObject({
      id: "p1",
      position: 2,
      include: true,
      actualAmount: null,
      unitPrice: 3,
    });
    expect(purchaseToRow(rec, 2)).toEqual({
      position: 2,
      name: "Água",
      category: "team_food",
      basis: "per_person_day",
      quantity: 2,
      unit: "L",
      unit_price: 3,
      included: true,
      actual_amount: null,
    });
  });
  it("arredonda para 4 casas e apara os nomes", () => {
    const out = purchaseToRow(
      { ...purchaseFromRow(row), name: "  Água  ", unitPrice: 1.23456789, actualAmount: 7.123456 },
      0,
    );
    expect(out).toMatchObject({ name: "Água", unit_price: 1.2346, actual_amount: 7.1235 });
  });
  it("para o motor: na ordem da lista e sem os campos do banco", () => {
    const list = purchasesForEngine([
      { ...purchaseFromRow(row), id: "b", position: 5, name: "B" },
      { ...purchaseFromRow(row), id: "a", position: 1, name: "A" },
    ]);
    expect(list.map((p) => p.name)).toEqual(["A", "B"]);
    expect(Object.keys(list[0]).sort()).toEqual(
      [
        "actualAmount",
        "basis",
        "category",
        "include",
        "name",
        "quantity",
        "unit",
        "unitPrice",
      ].sort(),
    );
  });
});

describe("foto do cálculo (decisão 2)", () => {
  const data = exampleJobData();
  const snap = () =>
    buildSnapshot({
      data,
      purchases: exampleJob.purchases,
      settings: exampleSettings,
      equipment: exampleEquipment,
      scenarios: null,
    });

  it("grava e lê de volta, igual", () => {
    const back = parseSnapshot(JSON.parse(JSON.stringify(snap())));
    expect(back).not.toBeNull();
    expect(back?.settings).toEqual(exampleSettings);
    expect(back?.equipment).toEqual(exampleEquipment);
  });

  it("foto estragada ou de versão desconhecida não vale", () => {
    expect(parseSnapshot(null)).toBeNull();
    expect(parseSnapshot({ ...snap(), version: 99 })).toBeNull();
    expect(parseSnapshot({ ...snap(), settings: { taxPct: -1 } })).toBeNull();
  });

  it("depois de aprovado usa a foto: mudar o diesel nos cadastros não mexe no preço do serviço", () => {
    const changed = { ...exampleSettings, vehicleFuelPrice: exampleSettings.vehicleFuelPrice * 2 };
    const draft = shapeDraft(data);
    const price = (settings: typeof exampleSettings) => {
      const calc = calculateJob({
        draft,
        purchases: exampleJob.purchases,
        settings,
        equipment: exampleEquipment,
      });
      return calc.ok ? calc.result.pricing.suggestedPricePerHa : NaN;
    };
    const frozen = calcSource({
      useApprovedSnapshot: true,
      approved: snap(),
      live: { settings: changed, equipment: exampleEquipment },
    });
    expect(frozen.frozen).toBe(true);
    expect(price(frozen.settings)).toBeCloseTo(price(exampleSettings), 6);
    const live = calcSource({
      useApprovedSnapshot: false,
      approved: snap(),
      live: { settings: changed, equipment: exampleEquipment },
    });
    expect(live.frozen).toBe(false);
    expect(price(live.settings)).toBeGreaterThan(price(exampleSettings));
  });

  it("sem foto da aprovação, segue os cadastros mesmo que o status mande congelar", () => {
    const src = calcSource({
      useApprovedSnapshot: true,
      approved: null,
      live: { settings: exampleSettings, equipment: exampleEquipment },
    });
    expect(src.frozen).toBe(false);
  });
});

describe("resumo e aviso de preço", () => {
  const calc = calculateJob({
    draft: shapeDraft(exampleJobData()),
    purchases: exampleJob.purchases,
    settings: exampleSettings,
    equipment: exampleEquipment,
  });
  it("as três etapas somam o custo direto e batem com os números da planilha", () => {
    expect(calc.ok).toBe(true);
    if (!calc.ok) return;
    const s = summaryOf(calc.result);
    expect(s.stages.map((x) => x.key)).toEqual(["before", "during", "after"]);
    expect(s.stages.reduce((a, x) => a + x.cost, 0)).toBeCloseTo(s.directCost, 6);
    expect(s.directCost).toBeCloseTo(10267.56, 2);
    expect(s.totalCost).toBeCloseTo(10780.94, 2);
    expect(s.suggestedPricePerHa).toBeCloseTo(119.32, 2);
    expect(s.adoptedPricePerHa).toBe(120);
    expect(s.minimumPricePerHa).toBeCloseTo(76.81, 2);
    expect(s.pricePerFlightHour).toBeCloseTo(2281.92, 2);
    expect(s.ownerProfit).toBeCloseTo(6061.8, 2);
    expect(s.ownerMarginPct).toBeCloseTo(0.2526, 4);
    expect(s.status).toBe("ok");
  });
  it("aviso 'o preço mudou' só com diferença de pelo menos 1 centavo", () => {
    expect(priceDrift(119.32, 121.1)).toEqual({ from: 119.32, to: 121.1 });
    expect(priceDrift(119.32, 119.321)).toBeNull();
    expect(priceDrift(null, 120)).toBeNull();
    expect(priceDrift(120, null)).toBeNull();
  });
});

import { jobErrorOf } from "./errors";

describe("erros do banco → código da tela", () => {
  it("usa a dica do banco quando existe", () => {
    expect(jobErrorOf({ code: "23514", hint: "job_locked" })).toBe("locked");
    expect(jobErrorOf({ code: "23514", hint: "job_closed" })).toBe("closed");
    expect(jobErrorOf({ code: "42501", hint: "admin_required" })).toBe("adminRequired");
    expect(jobErrorOf({ code: "23514", hint: "note_required" })).toBe("noteRequired");
    expect(jobErrorOf({ code: "23514", hint: "client_required" })).toBe("clientRequired");
    expect(jobErrorOf({ code: "23514", hint: "only_draft" })).toBe("onlyDraft");
  });
  it("sem dica, pelo código", () => {
    expect(jobErrorOf({ code: "P0002" })).toBe("notFound");
    expect(jobErrorOf({ code: "42501" })).toBe("notAllowed");
    expect(jobErrorOf({ code: "23505" })).toBe("alreadyExists");
    expect(jobErrorOf({ code: "xx" })).toBe("generic");
  });
});

describe("para onde vai cada hectare", () => {
  it("as partes fecham com o preço praticado", () => {
    const result = computeJob({ job: exampleJob }, exampleSettings, exampleEquipment);
    const parts = pricePartsOf(result, exampleJob.before.areaHa);
    const total = parts.reduce((acc, x) => acc + x.perHa, 0);
    expect(total).toBeCloseTo(result.pricing.adoptedPricePerHa, 2);
    expect(parts.map((x) => x.key)).toEqual([
      "before",
      "during",
      "after",
      "contingency",
      "deductions",
      "pilot",
      "profit",
    ]);
  });
});

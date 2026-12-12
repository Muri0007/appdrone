import { describe, expect, it } from "vitest";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { computeJob } from "@/engine";
import {
  buildScenarioInput,
  defaultCustom,
  emptyScenarioDoc,
  marginCellState,
  parseScenarioDoc,
  priceCellState,
} from "./scenarios";

const job = {
  areaHa: exampleJob.before.areaHa,
  distanceKm: exampleJob.before.distanceKm,
  weatherLossPct: exampleJob.during.weatherLossPct,
  adoptedPricePerHa: 120,
};

describe("cenários do serviço", () => {
  it("lê o que está no banco e ignora lixo", () => {
    expect(parseScenarioDoc(null)).toEqual(emptyScenarioDoc());
    expect(parseScenarioDoc({ custom: "x" })).toEqual(emptyScenarioDoc());
    const doc = {
      custom: { areaHa: 300, distanceKm: null, weatherLossPct: 0.1, targetMarginPct: 0.25 },
      saved: [
        {
          id: "a",
          name: "Safra grande",
          custom: { areaHa: 900, distanceKm: 80, weatherLossPct: 0.1, targetMarginPct: 0.2 },
        },
      ],
    };
    expect(parseScenarioDoc(doc)).toEqual(doc);
    expect(parseScenarioDoc({ ...doc, saved: Array(6).fill(doc.saved[0]) })).toEqual(
      emptyScenarioDoc(),
    );
  });

  it("começa pelo próprio serviço", () => {
    expect(defaultCustom(exampleJob, exampleSettings)).toEqual({
      areaHa: 200,
      distanceKm: 45,
      weatherLossPct: 0.1,
      targetMarginPct: exampleSettings.targetMarginPct,
    });
  });

  it("os eixos trazem o valor do serviço (a célula dele existe) e ficam em ordem", () => {
    const input = buildScenarioInput(
      defaultCustom(exampleJob, exampleSettings),
      job,
      exampleSettings,
    )!;
    expect(input.areaDistance.areas).toContain(200);
    expect(input.areaDistance.distances).toContain(45);
    expect(input.areaDistance.distances).toEqual(
      [...input.areaDistance.distances].sort((a, b) => a - b),
    );
    expect(input.marketPrice.pricesPerHa).toContain(120);
    expect(input.weatherMargin.weatherLosses).toContain(0.1);
  });

  it("cenário com campo em branco ou fora das regras não vai para o motor", () => {
    const custom = defaultCustom(exampleJob, exampleSettings);
    expect(buildScenarioInput({ ...custom, areaHa: null }, job, exampleSettings)).toBeNull();
    expect(buildScenarioInput({ ...custom, areaHa: 0 }, job, exampleSettings)).toBeNull();
    expect(buildScenarioInput({ ...custom, weatherLossPct: 1 }, job, exampleSettings)).toBeNull();
  });

  it("o motor refaz o serviço atual na grade: a célula dele bate com o preço sugerido", () => {
    const input = buildScenarioInput(
      defaultCustom(exampleJob, exampleSettings),
      job,
      exampleSettings,
    )!;
    const result = computeJob(
      { job: exampleJob, scenarios: input },
      exampleSettings,
      exampleEquipment,
    );
    const s = result.scenarios!;
    const row = s.areaDistance.find((r) => r.value === 200)!;
    const col = input.areaDistance.distances.indexOf(45);
    expect(row.cells[col]).toBeCloseTo(result.pricing.suggestedPricePerHa, 6);
    expect(s.integrityCheck).toBe(0);
  });

  it("cada célula é ok, abaixo da margem ou prejuízo", () => {
    expect(priceCellState(119.32, 120)).toBe("ok");
    expect(priceCellState(130, 120)).toBe("below_target");
    expect(marginCellState(0.3, 0.25)).toBe("ok");
    expect(marginCellState(0.1, 0.25)).toBe("below_target");
    expect(marginCellState(-0.05, 0.25)).toBe("loss");
  });
});

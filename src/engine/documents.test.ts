// @vitest-environment node
import { describe, expect, it } from "vitest";
import { computeClosing } from "@/engine/closing";
import { computeFinalReport, computeQuote } from "@/engine/documents";
import { computeEquipmentCosts } from "@/engine/equipment";
import { computePricing } from "@/engine/pricing";
import { computeProductivity } from "@/engine/productivity";
import { computeSettingsDerived } from "@/engine/settings";
import { computeStages } from "@/engine/stages";
import type { ClosingInput, FieldApplication } from "@/engine/types";
import {
  sheetClosing,
  sheetEquipment,
  sheetJob,
  sheetSettings,
} from "@/engine/__fixtures__/spreadsheet";

function run(closingPatch: Partial<ClosingInput> = {}) {
  const settings = sheetSettings();
  const equipment = sheetEquipment();
  const job = sheetJob();
  const derived = computeSettingsDerived(settings);
  const costs = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, costs);
  const stages = computeStages(job, settings, derived, equipment, costs, productivity);
  const pricing = computePricing(job, settings, derived, equipment, productivity, stages);
  const input: ClosingInput = { ...sheetClosing(), ...closingPatch };
  const closing = computeClosing(
    input,
    job,
    settings,
    derived,
    costs,
    productivity,
    stages,
    pricing,
  );
  const quote = computeQuote(job, productivity, pricing);
  return {
    quote,
    report: computeFinalReport(input, job, productivity, stages, pricing, closing, quote),
  };
}
const app = (patch: Partial<FieldApplication>): FieldApplication => ({
  date: "",
  plot: "",
  product: "",
  dosePerHa: null,
  sprayVolumeLHa: null,
  areaHa: null,
  flights: null,
  flightHours: null,
  heightM: null,
  speedMs: null,
  swathM: null,
  temperatureC: null,
  humidityPct: null,
  windKmh: null,
  note: "",
  ...patch,
});

describe("computeQuote (Orçamento)", () => {
  it("200 ha a R$ 120/ha = R$ 24.000, em 4 dias de campo", () => {
    expect(run().quote).toEqual({
      areaHa: 200,
      applicationRateLHa: 10,
      fieldDays: 4,
      pricePerHa: 120,
      total: 24000,
    });
  });
});

describe("computeFinalReport (Relatório final)", () => {
  it("sem app nem diário, o realizado fica em branco e não há aplicações", () => {
    const { report } = run({ applications: [], fieldLog: [] });
    expect(report.figures.treatedAreaHa).toEqual({ planned: 200, actual: null });
    expect(report.hasApplications).toBe(false);
    expect(report.haPerFlightHour).toBeNull();
    expect(report.extraFieldDays).toBe(0);
  });

  it("o realizado vem primeiro do app; ha por hora de voo sai do app", () => {
    const { report } = run({
      applications: [app({ areaHa: 100, flightHours: 8, flights: 30, plot: "T1" })],
    });
    expect(report.figures.treatedAreaHa.actual).toBe(100);
    expect(report.figures.flights.actual).toBe(30);
    expect(report.haPerFlightHour).toBe(12.5);
    expect(report.applications[0]).toMatchObject({ visible: true, areaHa: 100, dosePerHa: null });
  });

  it("linha vazia do app não aparece no relatório", () => {
    const { report } = run({ applications: [app({})] });
    expect(report.applications[0]).toEqual({
      visible: false,
      dosePerHa: null,
      sprayRateLHa: null,
      areaHa: null,
      sprayVolumeL: null,
    });
  });
});

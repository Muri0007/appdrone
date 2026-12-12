/**
 * Conta dos cenários do serviço (F5 T5.7): junta o serviço aberto com o cenário que a pessoa montou e chama o motor.
 * Nenhuma fórmula aqui: o motor (`computeScenarios`) é quem calcula; este arquivo só escolhe as entradas.
 */
import type { CompanySettings, Equipment, JobPurchase, ScenarioInput, Scenarios } from "@/engine";
import { calculateJob } from "./calc";
import type { JobDraft } from "./draft";
import { buildScenarioInput, type CustomDraft } from "./scenarios";

export type ScenarioCalc =
  | {
      ok: true;
      scenarios: Scenarios;
      input: ScenarioInput;
      adoptedPricePerHa: number;
      suggestedPricePerHa: number;
    }
  /** `incomplete` = o serviço ainda tem campo faltando; `custom` = o cenário personalizado tem campo vazio ou fora das regras. */
  | { ok: false; reason: "incomplete" | "custom" | "tooBig" };

export function calculateScenarios(args: {
  draft: JobDraft;
  purchases: JobPurchase[];
  settings: CompanySettings;
  equipment: Equipment;
  custom: CustomDraft;
}): ScenarioCalc {
  const { draft, purchases, settings, equipment, custom } = args;
  const base = calculateJob({ draft, purchases, settings, equipment });
  if (!base.ok) return { ok: false, reason: base.tooBig ? "tooBig" : "incomplete" };
  const job = base.input;
  const adoptedPricePerHa = base.result.pricing.adoptedPricePerHa;
  const input = buildScenarioInput(
    custom,
    {
      areaHa: job.before.areaHa,
      distanceKm: job.before.distanceKm,
      weatherLossPct: job.during.weatherLossPct,
      adoptedPricePerHa,
    },
    settings,
  );
  if (!input) return { ok: false, reason: "custom" };
  const withScenarios = calculateJob({ draft, purchases, settings, equipment, scenarios: input });
  if (!withScenarios.ok || !withScenarios.result.scenarios) return { ok: false, reason: "tooBig" };
  return {
    ok: true,
    scenarios: withScenarios.result.scenarios,
    input,
    adoptedPricePerHa,
    suggestedPricePerHa: base.result.pricing.suggestedPricePerHa,
  };
}

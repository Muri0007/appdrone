/** Motor de cálculo (F3). Versão semântica: toda mudança de regra exige ADR + golden novo (ADR-0004). */
import { type Closing, computeClosing } from "@/engine/closing";
import {
  computeFinalReport,
  computeQuote,
  type FinalReportNumbers,
  type QuoteNumbers,
} from "@/engine/documents";
import { computeEquipmentCosts, type EquipmentCosts } from "@/engine/equipment";
import { computePricing, type Pricing } from "@/engine/pricing";
import { computeProductivity, type Productivity } from "@/engine/productivity";
import { computeScenarios, type Scenarios } from "@/engine/scenarios";
import { computeSettingsDerived, type SettingsDerived } from "@/engine/settings";
import { computeStages, type StagesResult } from "@/engine/stages";
import type {
  ClosingInput,
  CompanySettings,
  Equipment,
  JobInput,
  ScenarioInput,
} from "@/engine/types";

export const ENGINE_VERSION = "0.0.0";

/** O que o serviço precisa para ser calculado. Cenários e fechamento são opcionais. */
export interface JobCalculationInput {
  job: JobInput;
  scenarios?: ScenarioInput;
  closing?: ClosingInput;
}

export interface JobResult {
  engineVersion: string;
  settings: SettingsDerived;
  equipment: EquipmentCosts;
  productivity: Productivity;
  stages: StagesResult;
  pricing: Pricing;
  quote: QuoteNumbers;
  /** Só quando a entrada traz `scenarios`. */
  scenarios?: Scenarios;
  /** Só quando a entrada traz `closing`. */
  closing?: Closing;
  finalReport?: FinalReportNumbers;
}

/**
 * Calcula o serviço inteiro. Função pura: mesma entrada, mesma saída. As entradas devem passar pelos schemas de
 * `src/domain/calc` antes (área > 0, de 1 a 3 drones da frota…); o motor não valida.
 */
export function computeJob(
  input: JobCalculationInput,
  settings: CompanySettings,
  equipment: Equipment,
): JobResult {
  const { job } = input;
  const settingsDerived = computeSettingsDerived(settings);
  const equipmentCosts = computeEquipmentCosts(equipment, settings);
  const productivity = computeProductivity(job, equipment, equipmentCosts);
  const stages = computeStages(
    job,
    settings,
    settingsDerived,
    equipment,
    equipmentCosts,
    productivity,
  );
  const pricing = computePricing(job, settings, settingsDerived, equipment, productivity, stages);
  const quote = computeQuote(job, productivity, pricing);
  const result: JobResult = {
    engineVersion: ENGINE_VERSION,
    settings: settingsDerived,
    equipment: equipmentCosts,
    productivity,
    stages,
    pricing,
    quote,
  };
  if (input.scenarios)
    result.scenarios = computeScenarios(
      input.scenarios,
      job,
      settings,
      settingsDerived,
      equipmentCosts,
      productivity,
      stages,
      pricing,
    );
  if (input.closing) {
    const closing = computeClosing(
      input.closing,
      job,
      settings,
      settingsDerived,
      equipmentCosts,
      productivity,
      stages,
      pricing,
    );
    result.closing = closing;
    result.finalReport = computeFinalReport(
      input.closing,
      job,
      productivity,
      stages,
      pricing,
      closing,
      quote,
    );
  }
  return result;
}

export type * from "@/engine/types";
export type { Closing } from "@/engine/closing";
export type { FinalReportNumbers, QuoteNumbers } from "@/engine/documents";
export type { EquipmentCosts } from "@/engine/equipment";
export type { Pricing, ProfitStatus } from "@/engine/pricing";
export type { Productivity } from "@/engine/productivity";
export type { Scenarios } from "@/engine/scenarios";
export type { SettingsDerived } from "@/engine/settings";
export type { CostCategory, CostDriver, StagesResult } from "@/engine/stages";
export { COST_CATEGORIES, COST_DRIVERS } from "@/engine/stages";
export {
  type CostExplanation,
  EXPLAIN_OFF,
  EXPLAIN_TERMS,
  EXPLAIN_UNITS,
  type ExplainFactor,
  type ExplainPart,
  explainCosts,
} from "@/engine/explain";

/** Números que a barra e o painel de resultado mostram, tirados do resultado do motor (F5 T5.3). Sem cálculo novo. */
import type { JobResult } from "@/engine";
import type { JobStatus } from "./status";

export type StageKey = "before" | "during" | "after";

export type JobSummary = {
  suggestedPricePerHa: number;
  adoptedPricePerHa: number;
  minimumPricePerHa: number;
  totalCost: number;
  directCost: number;
  contingency: number;
  contingencyPerHa: number;
  pricePerFlightHour: number;
  ownerProfit: number;
  ownerMarginPct: number;
  status: "ok" | "below_target" | "loss";
  stages: { key: StageKey; cost: number; perHa: number }[];
  fieldDays: number;
  fieldHours: number;
};

export function summaryOf(result: JobResult): JobSummary {
  const p = result.pricing;
  return {
    suggestedPricePerHa: p.suggestedPricePerHa,
    adoptedPricePerHa: p.adoptedPricePerHa,
    minimumPricePerHa: p.minimumPricePerHa,
    totalCost: p.totalCost,
    directCost: p.directCost,
    contingency: p.contingency,
    contingencyPerHa: p.contingencyPerHa,
    pricePerFlightHour: p.suggestedPricePerFlightHour,
    ownerProfit: p.ownerProfit,
    ownerMarginPct: p.ownerMarginPct,
    status: p.status,
    stages: (["before", "during", "after"] as const).map((key) => ({
      key,
      cost: p.stages[key].cost,
      perHa: p.stages[key].perHa,
    })),
    fieldDays: result.productivity.fieldDays,
    fieldHours: result.productivity.fieldHours,
  };
}

/** O preço de hoje mudou em relação ao que o serviço tinha gravado? (decisão 2: aviso "O preço mudou de X para Y") */
export function priceDrift(
  stored: number | null,
  current: number | null,
): { from: number; to: number } | null {
  if (stored === null || current === null) return null;
  return Math.abs(stored - current) >= 0.005 ? { from: stored, to: current } : null;
}

/** Cópias do resultado que a lista e o topo mostram (gravadas pelo servidor em `jobs`). */
export type JobCopiesView = {
  areaHa: number | null;
  pricePerHa: number | null;
  adoptedPricePerHa: number | null;
  totalCost: number | null;
  priceStatus: "ok" | "below_target" | "loss" | null;
  engineVersion: string | null;
};

/** Uma linha da lista de serviços. */
export type JobListItem = {
  id: string;
  title: string;
  status: JobStatus;
  clientName: string | null;
  areaHa: number | null;
  pricePerHa: number | null;
  totalCost: number | null;
  priceStatus: "ok" | "below_target" | "loss" | null;
  plannedStart: string | null;
  createdAt: string;
  archived: boolean;
  /** `true` = falta campo obrigatório (não há preço calculado). */
  incomplete: boolean;
};

export type PricePartKey =
  "before" | "during" | "after" | "contingency" | "deductions" | "pilot" | "profit";

/**
 * Para onde vai cada hectare do preço praticado: custo de cada etapa, contingência, impostos e taxas, parte do piloto e
 * lucro do dono. Só divide os valores que o motor já calculou pela área (sem fórmula nova); a soma fecha com o preço
 * praticado (conferido em teste).
 */
export function pricePartsOf(
  result: JobResult,
  areaHa: number,
): { key: PricePartKey; perHa: number }[] {
  const p = result.pricing;
  return [
    { key: "before", perHa: p.stages.before.perHa },
    { key: "during", perHa: p.stages.during.perHa },
    { key: "after", perHa: p.stages.after.perHa },
    { key: "contingency", perHa: p.contingencyPerHa },
    { key: "deductions", perHa: p.deductions / areaHa },
    { key: "pilot", perHa: p.pilotEarnings / areaHa },
    { key: "profit", perHa: p.ownerProfit / areaHa },
  ];
}

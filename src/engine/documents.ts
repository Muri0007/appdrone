/**
 * Números dos documentos (abas Orçamento, Relatório final e Relatório interno). A montagem do texto fica para F6/F8
 * (ADR-0017 §3). O Relatório interno não tem conta própria: ele mostra os números de `Closing`.
 */
import type { Closing } from "@/engine/closing";
import type { Pricing } from "@/engine/pricing";
import type { Productivity } from "@/engine/productivity";
import type { StagesResult } from "@/engine/stages";
import type { ClosingInput, JobInput } from "@/engine/types";

/** Proposta comercial (aba Orçamento). Nenhum custo interno aparece aqui. */
export interface QuoteNumbers {
  /** Área a aplicar, ha (C14 = C20) */
  areaHa: number;
  /** Taxa de aplicação, L/ha (C15) */
  applicationRateLHa: number;
  /** Prazo estimado em dias de campo (C16) */
  fieldDays: number;
  /** Valor por hectare (E20) */
  pricePerHa: number;
  /** Valor total da proposta (F20 = F25) */
  total: number;
}

/** Linha de previsto × realizado do Relatório final; `actual` é `null` quando não há dado real. */
export interface ReportFigure {
  planned: number;
  actual: number | null;
}

export const FINAL_REPORT_FIGURES = [
  "treatedAreaHa",
  "fieldDays",
  "haPerDay",
  "sprayFlightHours",
  "flights",
  "sprayVolumeL",
  "sprayRateLHa",
] as const;
export type FinalReportFigure = (typeof FINAL_REPORT_FIGURES)[number];

/** Uma aplicação do app no Relatório final. Linha totalmente vazia não aparece. */
export interface ReportApplication {
  visible: boolean;
  dosePerHa: number | null;
  sprayRateLHa: number | null;
  areaHa: number | null;
  sprayVolumeL: number | null;
}

/** Relatório final para o agrônomo e o proprietário (sem custos internos). */
export interface FinalReportNumbers {
  /** Resumo da operação (linhas 17 a 23) */
  figures: Record<FinalReportFigure, ReportFigure>;
  /** Hectares por hora de voo, pelo app (G29) */
  haPerFlightHour: number | null;
  /** Aplicações, na ordem de `ClosingInput.applications` (linhas 33 a 62) */
  applications: ReportApplication[];
  /** Há aplicação lançada no app (A63) */
  hasApplications: boolean;
  /** Valor por hectare (F66), valor da proposta (F67) e valor final (F68) */
  pricePerHa: number;
  quotedTotal: number;
  finalValue: number;
  /** Dias de campo a mais que o previsto, nunca negativo (F69) */
  extraFieldDays: number;
}

export function computeQuote(
  job: JobInput,
  productivity: Productivity,
  pricing: Pricing,
): QuoteNumbers {
  const areaHa = job.before.areaHa;
  return {
    areaHa,
    applicationRateLHa: job.before.applicationRateLHa,
    fieldDays: productivity.fieldDays,
    pricePerHa: pricing.adoptedPricePerHa,
    total: areaHa * pricing.adoptedPricePerHa,
  };
}

const positiveOrNull = (v: number | null) => (v !== null && v > 0 ? v : null);
/** O primeiro valor positivo da lista, ou `null`. */
const firstPositive = (...values: (number | null)[]) => {
  for (const v of values) if (v !== null && v > 0) return v;
  return null;
};

export function computeFinalReport(
  closingInput: ClosingInput,
  job: JobInput,
  productivity: Productivity,
  stages: StagesResult,
  pricing: Pricing,
  closing: Closing,
  quote: QuoteNumbers,
): FinalReportNumbers {
  const app = closing.applications;
  const log = closing.fieldLog;
  const figures: Record<FinalReportFigure, ReportFigure> = {
    treatedAreaHa: { planned: job.before.areaHa, actual: firstPositive(app.areaHa, log.hectares) },
    fieldDays: { planned: productivity.fieldDays, actual: positiveOrNull(log.fieldDays) },
    haPerDay: {
      planned: productivity.haPerDay,
      actual: positiveOrNull(closing.operation.haPerDay.actual),
    },
    sprayFlightHours: {
      planned: productivity.flightHours,
      actual: firstPositive(app.flightHours, log.sprayFlightHours),
    },
    flights: {
      planned: productivity.sorties,
      actual: firstPositive(app.flights, log.batteryCycles),
    },
    sprayVolumeL: { planned: stages.sprayVolumeL, actual: positiveOrNull(app.sprayVolumeL) },
    sprayRateLHa: {
      planned: job.before.applicationRateLHa,
      actual: positiveOrNull(app.averageSprayRateLHa),
    },
  };
  const applications = closingInput.applications.map((a, i): ReportApplication => {
    const visible = !(a.date === "" && a.plot === "" && a.product === "" && (a.areaHa ?? 0) === 0);
    const show = (v: number | null) => (visible ? positiveOrNull(v) : null);
    return {
      visible,
      dosePerHa: show(a.dosePerHa),
      sprayRateLHa: show(a.sprayVolumeLHa),
      areaHa: show(a.areaHa),
      sprayVolumeL: show(app.sprayVolumeLByLine[i]!),
    };
  });
  return {
    figures,
    haPerFlightHour: app.flightHours > 0 ? app.areaHa / app.flightHours : null,
    applications,
    hasApplications: !(app.areaHa === 0 && app.flightHours === 0),
    pricePerHa: pricing.adoptedPricePerHa,
    quotedTotal: quote.total,
    finalValue: closing.financial.revenue.actual,
    extraFieldDays: Math.max(0, closing.extraDays),
  };
}

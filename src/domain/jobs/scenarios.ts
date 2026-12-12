/**
 * Cenários do serviço (F5 T5.7, decisão 8): o cenário personalizado e até 5 cenários com nome ficam em
 * `job_inputs.scenarios`. As grades usam eixos fixos da planilha, mais o valor do próprio serviço (assim a grade
 * sempre tem a célula "deste serviço" para destacar).
 */
import { z } from "zod";
import { exampleScenarios } from "@/domain/calc/examples";
import { scenarioInputSchema } from "@/domain/calc/schemas";
import type { CompanySettings, ScenarioInput } from "@/engine";

export const MAX_SAVED_SCENARIOS = 5;

/** O cenário personalizado como a tela guarda: campo em branco = `null`. */
export type CustomDraft = {
  areaHa: number | null;
  distanceKm: number | null;
  weatherLossPct: number | null;
  targetMarginPct: number | null;
};

export type SavedScenario = { id: string; name: string; custom: CustomDraft };
export type ScenarioDoc = { custom: CustomDraft | null; saved: SavedScenario[] };

const leaf = z.number().finite().nullable();
const customDraftSchema = z.object({
  areaHa: leaf,
  distanceKm: leaf,
  weatherLossPct: leaf,
  targetMarginPct: leaf,
});
export const scenarioDocSchema = z.object({
  custom: customDraftSchema.nullable(),
  saved: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        name: z.string().trim().min(1).max(60),
        custom: customDraftSchema,
      }),
    )
    .max(MAX_SAVED_SCENARIOS),
});

export const emptyScenarioDoc = (): ScenarioDoc => ({ custom: null, saved: [] });

/** Lê o que está no banco; qualquer coisa fora do formato vira "sem cenários" (nunca derruba a tela). */
export function parseScenarioDoc(json: unknown): ScenarioDoc {
  const parsed = scenarioDocSchema.safeParse(json);
  return parsed.success ? parsed.data : emptyScenarioDoc();
}

/** Ponto de partida do cenário: o próprio serviço (o que a pessoa quer variar é a partir dele). */
export function defaultCustom(
  data: {
    before: { areaHa: number | null; distanceKm: number | null };
    during: { weatherLossPct: number | null };
  },
  settings: Pick<CompanySettings, "targetMarginPct">,
): CustomDraft {
  return {
    areaHa: data.before.areaHa,
    distanceKm: data.before.distanceKm,
    weatherLossPct: data.during.weatherLossPct,
    targetMarginPct: settings.targetMarginPct,
  };
}

/** O preço por ha do serviço como entra no eixo da grade (centavos), para achar a célula "deste serviço". */
export const priceAxisValue = (pricePerHa: number) => Math.round(pricePerHa * 100) / 100;

const sortedWith = (axis: readonly number[], extra: number | null | undefined, max = 12) => {
  const values = new Set(axis);
  if (extra !== null && extra !== undefined && Number.isFinite(extra)) values.add(extra);
  return [...values].sort((a, b) => a - b).slice(0, max);
};

/**
 * Entrada completa do motor de cenários, ou `null` se algum campo do cenário personalizado está em branco ou fora das
 * regras. Os eixos das grades são os da planilha mais o valor do serviço.
 */
export function buildScenarioInput(
  custom: CustomDraft,
  job: { areaHa: number; distanceKm: number; weatherLossPct: number; adoptedPricePerHa: number },
  settings: Pick<CompanySettings, "targetMarginPct">,
): ScenarioInput | null {
  const input: ScenarioInput = {
    custom: custom as ScenarioInput["custom"],
    areaDistance: {
      areas: sortedWith(exampleScenarios.areaDistance.areas, job.areaHa),
      distances: sortedWith(exampleScenarios.areaDistance.distances, job.distanceKm),
    },
    weatherMargin: {
      weatherLosses: sortedWith(exampleScenarios.weatherMargin.weatherLosses, job.weatherLossPct),
      margins: sortedWith(exampleScenarios.weatherMargin.margins, settings.targetMarginPct),
    },
    marketPrice: {
      areas: sortedWith(exampleScenarios.marketPrice.areas, job.areaHa),
      pricesPerHa: sortedWith(
        exampleScenarios.marketPrice.pricesPerHa,
        priceAxisValue(job.adoptedPricePerHa),
      ),
    },
  };
  return scenarioInputSchema.safeParse(input).success ? input : null;
}

export type CellState = "ok" | "below_target" | "loss";

/**
 * Grades de preço (área × distância, perda × margem): o preço da célula é o necessário para a margem pedida naquele
 * caso. Se o preço que você cobra cobre, está ok; se não cobre, fica abaixo da margem.
 */
export const priceCellState = (cellPricePerHa: number, adoptedPricePerHa: number): CellState =>
  adoptedPricePerHa + 0.005 >= cellPricePerHa ? "ok" : "below_target";

/** Grade de margem (área × preço de mercado): prejuízo, abaixo da margem pedida, ou ok. */
export const marginCellState = (marginPct: number, targetMarginPct: number): CellState =>
  marginPct < 0 ? "loss" : marginPct + 1e-9 < targetMarginPct ? "below_target" : "ok";

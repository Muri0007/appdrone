/**
 * Peças dos schemas de entrada do motor (F3, ADR-0017 §8).
 *
 * Cada campo numérico carrega metadados para a tela (F4/F5): unidade, limites, se o valor inicial é **exemplo** da
 * planilha (rótulo "exemplo") e se é **premissa** que pesa muito no preço (âmbar, RISCOS-CALCULO §C).
 * Rótulo e texto de ajuda ficam em `messages/pt-BR.json` (`calcFields`), herdados das notas da planilha.
 * As mensagens de erro são códigos do catálogo (`calcErrors`).
 */
import { z } from "zod";

export const CALC_ERROR_CODES = [
  "numberRequired",
  "notNegative",
  "positive",
  "whole",
  "atMost100",
  "below100",
  "tooLarge",
  "textTooLong",
  "areaRequired",
  "dronesRequired",
  "tooManyDrones",
  "droneRepeated",
  "droneUnknown",
  "listTooLong",
  "choiceRequired",
] as const;
export type CalcErrorCode = (typeof CALC_ERROR_CODES)[number];

/** Unidades exibidas ao lado do campo; o texto de cada uma fica em `calcUnits`. */
export const UNITS = [
  "brl",
  "brlPerLiter",
  "brlPerKwh",
  "brlPerDay",
  "brlPerHour",
  "brlPerFlightHour",
  "brlPerKm",
  "brlPerMonth",
  "brlPerYear",
  "brlPerCubicMeter",
  "brlPerPersonNight",
  "brlPerUnit",
  "brlPerHa",
  "percent",
  "percentPerYear",
  "days",
  "daysPerYear",
  "hours",
  "hoursPerDay",
  "hoursPerMonth",
  "hoursPerYear",
  "hoursPer100Ha",
  "years",
  "minutes",
  "km",
  "kmPerDay",
  "kmPerYear",
  "kmPerLiter",
  "kmPerHour",
  "liters",
  "litersPerHa",
  "litersPerHour",
  "meters",
  "metersPerSecond",
  "celsius",
  "relativeHumidity",
  "kw",
  "kwh",
  "ha",
  "haPerHour",
  "cycles",
  "cyclesPerYear",
  "units",
  "unitsPer100Ha",
  "people",
] as const;
export type Unit = (typeof UNITS)[number];

export interface FieldMeta {
  unit?: Unit;
  /** O valor inicial é exemplo da planilha: a tela mostra "exemplo" até a pessoa trocar. */
  example?: true;
  /** Premissa que pesa muito no resultado (RISCOS-CALCULO §C): destaque âmbar e ajuda. */
  assumption?: true;
  /** Só informativo: não muda nenhum custo. */
  informative?: true;
  min?: number;
  /** O mínimo não é aceito (campo tem de ser maior que `min`). */
  minExclusive?: true;
  max?: number;
  /** O máximo não é aceito (campo tem de ser menor que `max`). */
  maxExclusive?: true;
}

type NumberSpec = Omit<FieldMeta, "min" | "minExclusive"> & {
  /** "zero" = 0 ou mais (padrão); "positive" = maior que 0; "any" = sem mínimo. */
  from?: "zero" | "positive" | "any";
  whole?: true;
};

/** Número de entrada com limites e metadados. Zod já recusa `NaN` e infinito. */
export function num(spec: NumberSpec = {}) {
  const { from = "zero", whole, max, maxExclusive, ...meta } = spec;
  let s = z.number({ error: "numberRequired" });
  if (from === "zero") s = s.min(0, { error: "notNegative" });
  if (from === "positive") s = s.gt(0, { error: "positive" });
  if (whole) s = s.int({ error: "whole" });
  if (max !== undefined) {
    const code: CalcErrorCode =
      meta.unit === "percent" ? (maxExclusive ? "below100" : "atMost100") : "tooLarge";
    s = maxExclusive ? s.lt(max, { error: code }) : s.max(max, { error: code });
  }
  return s.meta({
    ...meta,
    ...(from === "zero"
      ? { min: 0 }
      : from === "positive"
        ? { min: 0, minExclusive: true as const }
        : {}),
    ...(max !== undefined ? { max } : {}),
    ...(maxExclusive ? { maxExclusive } : {}),
  } satisfies FieldMeta);
}

/** Fração de 0 a 100% (inclusive). */
export const percent = (spec: Omit<NumberSpec, "unit" | "max"> & { max?: number } = {}) =>
  num({ max: 1, ...spec, unit: "percent" });

/** Valor em R$, 0 ou mais. */
export const money = (unit: Unit = "brl", spec: Omit<NumberSpec, "unit"> = {}) =>
  num({ ...spec, unit });

/** Texto livre curto (nomes, unidades, observações). */
export const shortText = (max = 120) => z.string().max(max, { error: "textTooLong" });

/** Número opcional (célula em branco = `null`, fica fora das médias). */
export const optionalNumber = (spec: NumberSpec = {}) => num(spec).nullable();

export const yesNo = () => z.boolean({ error: "choiceRequired" });

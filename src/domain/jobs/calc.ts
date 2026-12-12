/**
 * Cálculo do serviço para a tela e para o servidor (F5 T5.3).
 * Junta rascunho + compras + parâmetros + equipamentos, confere se está completo e só então chama o motor.
 */
import {
  computeJob,
  type CompanySettings,
  type Equipment,
  type JobPurchase,
  type JobResult,
  type ScenarioInput,
} from "@/engine";
import { jobInputSchema } from "@/domain/calc/schemas";
import {
  completeData,
  dropUnknownDrones,
  missingFields,
  sanitizeDraft,
  toJobInput,
  type JobDraft,
  type MissingField,
} from "./draft";

export type JobCalc =
  | { ok: true; input: ReturnType<typeof toJobInput>; result: JobResult }
  | { ok: false; missing: MissingField[] };

export function calculateJob(args: {
  draft: JobDraft;
  purchases: JobPurchase[];
  settings: CompanySettings;
  equipment: Equipment;
  scenarios?: ScenarioInput | null;
}): JobCalc {
  const { draft: raw, purchases, settings, equipment, scenarios } = args;
  const { draft } = dropUnknownDrones(sanitizeDraft(raw), equipment);
  const data = completeData(draft);
  if (!data) return { ok: false, missing: missingFields(draft) };
  const input = toJobInput(data, purchases);
  const checked = jobInputSchema.safeParse(input);
  if (!checked.success) {
    return {
      ok: false,
      missing: checked.error.issues.map((i) => ({
        path: i.path.map(String).join("."),
        code: i.message,
      })),
    };
  }
  return {
    ok: true,
    input,
    result: computeJob({ job: input, ...(scenarios ? { scenarios } : {}) }, settings, equipment),
  };
}

/** O que `jobs` guarda para a lista, a partir do resultado do motor. `null` = ainda incompleto. */
export type JobCopies = {
  area_ha: number | null;
  adopted_price_per_ha: number | null;
  total_cost: number | null;
  price_per_ha: number | null;
  price_status: "ok" | "below_target" | "loss" | null;
  engine_version: string | null;
};

const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

export function jobCopies(calc: JobCalc, areaHa: number | null): JobCopies {
  if (!calc.ok) {
    return {
      area_ha: areaHa !== null && areaHa > 0 ? areaHa : null,
      adopted_price_per_ha: null,
      total_cost: null,
      price_per_ha: null,
      price_status: null,
      engine_version: null,
    };
  }
  const p = calc.result.pricing;
  return {
    area_ha: round4(calc.input.before.areaHa),
    adopted_price_per_ha: round4(p.adoptedPricePerHa),
    total_cost: round4(p.totalCost),
    price_per_ha: round4(p.suggestedPricePerHa),
    price_status: p.status,
    engine_version: calc.result.engineVersion,
  };
}

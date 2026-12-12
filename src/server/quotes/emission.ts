import "server-only";
import { normalizeTaxId } from "@/domain/tax-id";
import { calculateJob, type JobCalc } from "@/domain/jobs/calc";
import {
  emitBlockers,
  emitWarnings,
  examplesInUse,
  marksOf,
  type EmitBlocker,
  type EmitWarning,
} from "@/domain/quotes/blockers";
import { buildQuoteDocument, type QuoteDocument, type Translate } from "@/domain/quotes/document";
import { todayBR } from "@/domain/quotes/dates";
import type { QuoteOptions } from "@/domain/quotes/options";
import {
  loadCalcContext,
  loadJob,
  purchasesOf,
  readinessOf,
  type JobCalcContext,
  type JobRecord,
} from "@/server/jobs/jobs";
import { loadQuoteSettings, type QuoteSettingsRecord } from "./settings";

/**
 * O que a emissão precisa saber do serviço (F6, docs/F6-PLANO.md decisões 13 e 18): o preço sai SEMPRE do cálculo do
 * serviço (motor, com parâmetros e equipamentos que valem para ele), nunca de um campo da proposta. Usado pela tela
 * ("Antes de emitir") e pela ação que emite, que confere tudo de novo no servidor.
 */
export type EmissionPlan = {
  job: JobRecord;
  ctx: JobCalcContext;
  calc: JobCalc;
  template: QuoteSettingsRecord;
  blockers: EmitBlocker[];
  warnings: EmitWarning[];
};

export async function planEmission(orgId: string, jobId: string): Promise<EmissionPlan | null> {
  const job = await loadJob(orgId, jobId);
  if (!job) return null;
  const [ctx, template] = await Promise.all([
    loadCalcContext(orgId, job),
    loadQuoteSettings(orgId),
  ]);
  const calc = calculateJob({
    draft: job.draft,
    purchases: purchasesOf(job),
    settings: ctx.settings,
    equipment: ctx.equipment,
  });
  const blockers = emitBlockers({
    job: {
      status: job.status,
      clientId: job.clientId,
      propertyId: job.propertyId,
      calculable: calc.ok,
    },
    gaps: readinessOf(ctx.state),
    examples: examplesInUse({
      dronesInUse: job.draft.during.dronesInUse ?? [],
      mapping: calc.ok ? calc.input.before.mapping : Boolean(job.draft.before.mapping),
      marks: marksOf(ctx.state),
    }),
  });
  const warnings = emitWarnings({
    priceStatus: calc.ok ? calc.result.pricing.status : null,
    logoPath: template.logoPath,
  });
  return { job, ctx, calc, template, blockers, warnings };
}

/** Monta o documento do cliente. Só com serviço calculável (o `planEmission` já bloqueia o contrário). */
export function documentFor(
  plan: EmissionPlan,
  options: QuoteOptions,
  t: Translate,
  opts: { hasLogo: boolean; issuedOn?: string } = { hasLogo: false },
): QuoteDocument {
  if (!plan.calc.ok) throw new Error("O serviço ainda não pode ser calculado.");
  const { input, result } = plan.calc;
  const { company, settings } = plan.template;
  const taxId = company.taxId ? normalizeTaxId(company.taxId) : "";
  return buildQuoteDocument({
    issuedOn: opts.issuedOn ?? todayBR(),
    company: {
      name: company.name,
      taxId: taxId || null,
      state: company.state,
      hasLogo: opts.hasLogo,
    },
    settings,
    clientName: plan.job.clientName ?? "",
    propertyName: plan.job.propertyName ?? "",
    cropTarget: plan.job.cropTarget,
    quote: result.quote,
    included: {
      mapping: input.before.mapping,
      visit: input.before.technicalVisit,
      monitoring: input.after.monitoring,
      products: input.before.suppliesProducts,
    },
    paymentTermDays: plan.ctx.settings.paymentTermDays,
    options,
    t,
  });
}

/** O mínimo que a prévia (no navegador) precisa para montar o mesmo documento. `null` se o serviço não calcula. */
export function previewSourceOf(plan: EmissionPlan) {
  if (!plan.calc.ok) return null;
  const { input, result } = plan.calc;
  return {
    quote: result.quote,
    included: {
      mapping: input.before.mapping,
      visit: input.before.technicalVisit,
      monitoring: input.after.monitoring,
      products: input.before.suppliesProducts,
    },
    paymentTermDays: plan.ctx.settings.paymentTermDays,
    clientName: plan.job.clientName ?? "",
    propertyName: plan.job.propertyName ?? "",
    cropTarget: plan.job.cropTarget,
  };
}

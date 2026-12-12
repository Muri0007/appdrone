"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { jobCopies } from "@/domain/jobs/calc";
import { buildSnapshot } from "@/domain/jobs/snapshot";
import { purchasesForEngine } from "@/domain/jobs/rows";
import type { EmitBlocker } from "@/domain/quotes/blockers";
import type { Translate } from "@/domain/quotes/document";
import { quoteErrorOf, type QuoteErrorCode } from "@/domain/quotes/errors";
import {
  defaultQuoteOptions,
  parseQuoteOptions,
  quoteOptionsSchema,
  type QuoteOptions,
} from "@/domain/quotes/options";
import {
  canMarkRejected,
  canRenewLink,
  canStartNewVersion,
  displayStatus,
  jobAcceptsQuote,
  NOTICE_EVENTS,
} from "@/domain/quotes/status";
import { todayBR } from "@/domain/quotes/dates";
import { requireMember } from "@/server/auth/organization";
import type { Json } from "@/server/db/types";
import { planEmission, documentFor } from "@/server/quotes/emission";
import { sendClientQuoteMail } from "@/server/quotes/mail";
import { linkCredentials, publicQuoteUrl } from "@/server/quotes/token";
import { mailDriver } from "@/server/mail";
import { checkRateLimit } from "@/server/security/rate-limit";
import { activeLinkId, loadQuote } from "@/server/quotes/quotes";
import { loadQuoteSettings } from "@/server/quotes/settings";
import { createAdminClient } from "@/server/supabase/admin";
import { createClient } from "@/server/supabase/server";

type Fail = { status: "error"; error: QuoteErrorCode };
const fail = (error: QuoteErrorCode): Fail => ({ status: "error", error });

export type QuoteIdResult = { status: "success"; quoteId: string } | Fail;
export type SimpleQuoteResult = { status: "success" } | Fail;
export type EmitResult =
  | { status: "success"; quoteId: string; number: number; version: number }
  /** Falta algo; a tela mostra cada item com o atalho (nada foi emitido). */
  | { status: "blocked"; blockers: EmitBlocker[] }
  /** Preço com prejuízo: só emite com a confirmação do dono. */
  | { status: "confirm"; warning: "loss" }
  | Fail;

function revalidate(jobId: string) {
  revalidatePath(`/servicos/${jobId}`, "layout");
  revalidatePath("/servicos");
  revalidatePath("/inicio");
}

/** Objeto já validado pelo Zod, no formato que as colunas `jsonb` aceitam. */
const asJson = (value: unknown) => value as NonNullable<Json>;

const idInput = z.object({ id: z.uuid() });

/**
 * Começa o rascunho da proposta de um serviço (ou devolve o que já existe: um rascunho por serviço). As opções
 * iniciais são as do modelo da empresa. Nenhum número é gasto: ele nasce na emissão.
 */
export async function startQuoteAction(input: unknown): Promise<QuoteIdResult> {
  const { membership, user } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const jobId = request.data.id;
  const db = await createClient();

  const { data: job, error: jobError } = await db
    .from("jobs")
    .select("id, status")
    .eq("id", jobId)
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null)
    .maybeSingle();
  if (jobError) return fail("generic");
  if (!job) return fail("notFound");
  if (!jobAcceptsQuote(job.status as Parameters<typeof jobAcceptsQuote>[0]))
    return fail("jobLocked");

  const { data: existing, error: existingError } = await db
    .from("quotes")
    .select("id")
    .eq("job_id", jobId)
    .eq("status", "draft")
    .is("deleted_at", null)
    .limit(1);
  if (existingError) return fail("generic");
  if (existing?.[0]) return { status: "success", quoteId: existing[0].id };

  const template = await loadQuoteSettings(membership.orgId);
  return insertDraft(jobId, membership.orgId, user.id, defaultQuoteOptions(template.settings));
}

async function insertDraft(
  jobId: string,
  orgId: string,
  userId: string,
  options: QuoteOptions,
): Promise<QuoteIdResult> {
  const db = await createClient();
  const { data, error } = await db
    .from("quotes")
    .insert({
      organization_id: orgId,
      job_id: jobId,
      options: asJson(options),
      created_by: userId,
    })
    .select("id")
    .single();
  if (error) {
    // Duas abas criaram o rascunho ao mesmo tempo: fica com o que já existe.
    if (error.code === "23505") {
      const { data: again } = await db
        .from("quotes")
        .select("id")
        .eq("job_id", jobId)
        .eq("status", "draft")
        .is("deleted_at", null)
        .limit(1);
      if (again?.[0]) return { status: "success", quoteId: again[0].id };
    }
    return fail(quoteErrorOf(error));
  }
  revalidate(jobId);
  return { status: "success", quoteId: data.id };
}

const saveInput = z.object({ id: z.uuid(), options: z.unknown() });

/** Salva as escolhas do rascunho (itens que aparecem, validade, pagamento, observações). Só rascunho. */
export async function saveQuoteOptionsAction(input: unknown): Promise<SimpleQuoteResult> {
  const { membership } = await requireMember();
  const request = saveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const options = quoteOptionsSchema.safeParse(request.data.options);
  if (!options.success) return fail("invalidOptions");

  const db = await createClient();
  const { data, error } = await db
    .from("quotes")
    .update({ options: asJson(options.data) })
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId)
    .eq("status", "draft")
    .is("deleted_at", null)
    .select("id");
  if (error) return fail(quoteErrorOf(error));
  // Nenhuma linha: não existe, é de outra empresa ou já foi emitida em outro aparelho.
  if (!data?.length) return fail("alreadyIssued");
  return { status: "success" };
}

const emitInput = z.object({ id: z.uuid(), confirmLoss: z.boolean().optional() });

const LOGO_BUCKET = "org-logos";

/**
 * Emite a proposta: confere TUDO de novo no servidor (serviço, valores de exemplo, preço), monta o documento do cliente
 * a partir do cálculo do serviço, copia o logotipo e chama `emit_quote` (uma transação só: número, versão, link,
 * substituição da versão anterior e, se o serviço estava em Rascunho, "Orçado"). Depois de emitida, nada muda.
 */
export async function emitQuoteAction(input: unknown): Promise<EmitResult> {
  const { membership } = await requireMember();
  const request = emitInput.safeParse(input);
  if (!request.success) return fail("generic");
  const orgId = membership.orgId;

  const db = await createClient();
  const { data: row, error: rowError } = await db
    .from("quotes")
    .select("id, job_id, status, options")
    .eq("id", request.data.id)
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .maybeSingle();
  if (rowError) return fail("generic");
  if (!row) return fail("notFound");
  if (row.status !== "draft") return fail("alreadyIssued");

  const plan = await planEmission(orgId, row.job_id);
  if (!plan) return fail("notFound");
  if (plan.blockers.length > 0) return { status: "blocked", blockers: plan.blockers };
  if (!plan.calc.ok) return fail("incomplete");
  if (plan.warnings.some((w) => w.kind === "loss") && !request.data.confirmLoss) {
    return { status: "confirm", warning: "loss" };
  }

  const options = parseQuoteOptions(row.options, plan.template.settings);
  const issuedOn = todayBR();

  // Cópia do logotipo: a proposta emitida não muda se a empresa trocar o logotipo depois.
  let logoPath: string | null = null;
  if (plan.template.logoPath) {
    const ext = plan.template.logoPath.split(".").pop() ?? "png";
    const target = `${orgId}/quote-${row.id}.${ext}`;
    const storage = createAdminClient().storage.from(LOGO_BUCKET);
    await storage.remove([target]);
    const copied = await storage.copy(plan.template.logoPath, target);
    if (copied.error) {
      console.error(
        JSON.stringify({
          level: "error",
          msg: "quote_logo_copy_failed",
          error: copied.error.message,
        }),
      );
      return fail("logoCopy");
    }
    logoPath = target;
  }

  const t = (await getTranslations("quotes.doc")) as unknown as Translate;
  const document = documentFor(plan, options, t, { hasLogo: logoPath !== null, issuedOn });
  const linkId = randomUUID();
  const { hash } = linkCredentials(linkId);

  // Serviço em Rascunho vira Orçado junto com a emissão: o banco pede a foto do cálculo (como em "Marcar como orçado").
  let jobInputs: Json | undefined;
  let jobResult: Json | undefined;
  if (plan.job.status === "draft") {
    const purchases = purchasesForEngine(plan.job.purchases);
    const { purchases: _p, ...data } = plan.calc.input;
    void _p;
    jobInputs = buildSnapshot({
      data,
      purchases,
      settings: plan.ctx.settings,
      equipment: plan.ctx.equipment,
      scenarios: null,
    }) as unknown as Json;
    jobResult = plan.calc.result as unknown as Json;
    const { error: copyError } = await db
      .from("jobs")
      .update(jobCopies(plan.calc, plan.calc.input.before.areaHa) as never)
      .eq("id", plan.job.id)
      .eq("organization_id", orgId);
    if (copyError) return fail(quoteErrorOf(copyError));
  }

  const { data, error } = await db.rpc("emit_quote", {
    p_quote: row.id,
    p_options: options as unknown as Json,
    p_snapshot: document as unknown as Json,
    p_valid_until: document.conditions.validUntil,
    // Sem logotipo vai nulo (a função não tem valor padrão neste parâmetro).
    p_logo_path: logoPath,
    p_engine_version: plan.calc.result.engineVersion,
    p_link_id: linkId,
    p_token_hash: hash,
    ...(jobInputs && jobResult ? { p_job_inputs: jobInputs, p_job_result: jobResult } : {}),
  } as never);
  if (error || !data) {
    if (error) {
      console.error(
        JSON.stringify({
          level: "error",
          msg: "emit_quote_failed",
          code: error.code,
          hint: error.hint,
        }),
      );
    }
    return fail(error ? quoteErrorOf(error) : "generic");
  }
  const done = data as unknown as { number: number; version: number };
  revalidate(plan.job.id);
  return { status: "success", quoteId: row.id, number: done.number, version: done.version };
}

/**
 * "Nova versão": abre um rascunho novo com as escolhas da proposta anterior. A versão emitida continua valendo até a
 * nova ser emitida (aí ela passa a "Substituída"). Só enquanto o serviço aceita proposta e sem outro rascunho aberto.
 */
export async function newQuoteVersionAction(input: unknown): Promise<QuoteIdResult> {
  const { membership, user } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();

  const { data: src, error } = await db
    .from("quotes")
    .select("id, job_id")
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return fail("generic");
  if (!src) return fail("notFound");

  const [quote, { data: job }, { data: drafts }] = await Promise.all([
    loadQuote(membership.orgId, src.job_id, src.id),
    db.from("jobs").select("status").eq("id", src.job_id).maybeSingle(),
    db
      .from("quotes")
      .select("id")
      .eq("job_id", src.job_id)
      .eq("status", "draft")
      .is("deleted_at", null)
      .limit(1),
  ]);
  if (!quote || !job) return fail("notFound");
  if (drafts?.[0]) return { status: "success", quoteId: drafts[0].id };
  const shown = displayStatus(quote.status, quote.validUntil, todayBR());
  if (!canStartNewVersion(shown, job.status as Parameters<typeof jobAcceptsQuote>[0], false)) {
    return fail("jobLocked");
  }
  const template = await loadQuoteSettings(membership.orgId);
  return insertDraft(
    src.job_id,
    membership.orgId,
    user.id,
    parseQuoteOptions(quote.options, template.settings),
  );
}

/** Descarta o rascunho (nada foi emitido; nenhum número se perde). */
export async function removeQuoteDraftAction(input: unknown): Promise<SimpleQuoteResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();
  const { data, error } = await db
    .from("quotes")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId)
    .eq("status", "draft")
    .is("deleted_at", null)
    .select("job_id");
  if (error) return fail(quoteErrorOf(error));
  if (!data?.length) return fail("alreadyIssued");
  revalidate(data[0].job_id);
  return { status: "success" };
}

// ───────────────────────── Compartilhar e acompanhar (T6.7) ─────────────────────────

const rejectInput = z.object({ id: z.uuid(), reason: z.string().max(500) });
const emailInput = z.object({
  id: z.uuid(),
  to: z.string().trim().max(200),
  note: z.string().trim().max(500).optional(),
});

/** Serviço e situação da proposta, só se for da empresa de quem chama (a RLS também confere). */
async function quoteJob(orgId: string, quoteId: string) {
  const db = await createClient();
  const { data } = await db
    .from("quotes")
    .select("job_id")
    .eq("id", quoteId)
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .maybeSingle();
  return data?.job_id ?? null;
}

/** Desativa o link: quem abrir vê "Link desativado". A proposta continua guardada. */
export async function revokeQuoteLinkAction(input: unknown): Promise<SimpleQuoteResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const jobId = await quoteJob(membership.orgId, request.data.id);
  if (!jobId) return fail("notFound");
  const db = await createClient();
  const { error } = await db.rpc("revoke_quote_link", { p_quote: request.data.id });
  if (error) return fail(quoteErrorOf(error));
  revalidate(jobId);
  return { status: "success" };
}

/** Gera um link novo (o anterior, se ainda valia, é desativado). O token sai do id do link e da chave do servidor. */
export async function renewQuoteLinkAction(input: unknown): Promise<SimpleQuoteResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const jobId = await quoteJob(membership.orgId, request.data.id);
  if (!jobId) return fail("notFound");
  const linkId = randomUUID();
  const db = await createClient();
  const { error } = await db.rpc("renew_quote_link", {
    p_quote: request.data.id,
    p_link_id: linkId,
    p_token_hash: linkCredentials(linkId).hash,
  });
  if (error) return fail(quoteErrorOf(error));
  revalidate(jobId);
  return { status: "success" };
}

/** O dono marca que o cliente recusou (o cliente só tem "Aceitar" e "Pedir ajuste"). Exige o motivo. */
export async function markQuoteRejectedAction(input: unknown): Promise<SimpleQuoteResult> {
  const { membership } = await requireMember();
  const request = rejectInput.safeParse(input);
  if (!request.success) return fail("generic");
  if (request.data.reason.trim().length < 3) return fail("reasonRequired");
  const jobId = await quoteJob(membership.orgId, request.data.id);
  if (!jobId) return fail("notFound");
  const quote = await loadQuote(membership.orgId, jobId, request.data.id);
  if (!quote) return fail("notFound");
  if (!canMarkRejected(displayStatus(quote.status, quote.validUntil, todayBR()))) {
    return fail("invalidTransition");
  }
  const db = await createClient();
  const { error } = await db.rpc("mark_quote_rejected", {
    p_quote: request.data.id,
    p_reason: request.data.reason.trim(),
  });
  if (error) return fail(quoteErrorOf(error));
  revalidate(jobId);
  return { status: "success" };
}

/** Marca como vistos os avisos (aceite e pedido de ajuste) desta proposta: some do Início e da lista. */
export async function markQuoteEventsSeenAction(input: unknown): Promise<SimpleQuoteResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();
  const { error } = await db
    .from("quote_events")
    .update({ seen_at: new Date().toISOString() })
    .eq("organization_id", membership.orgId)
    .eq("quote_id", request.data.id)
    .in("kind", [...NOTICE_EVENTS])
    .is("seen_at", null);
  if (error) return fail("generic");
  revalidatePath("/inicio");
  return { status: "success" };
}

export type SendEmailResult = { status: "success"; driver: "local" } | Fail;

/**
 * Manda o link por e-mail. O envio real está DESLIGADO (só com a liberação do dono do produto): com o motor desligado
 * a ação recusa antes de fazer qualquer coisa; no ambiente local o e-mail cai no Mailpit, não chega a ninguém.
 */
export async function sendQuoteEmailAction(input: unknown): Promise<SendEmailResult> {
  const { membership, user } = await requireMember();
  const request = emailInput.safeParse(input);
  if (!request.success) return fail("generic");
  if (!z.email().safeParse(request.data.to).success) return fail("emailInvalid");
  if (mailDriver() === "off") return fail("emailOff");
  if (!(await checkRateLimit("quote-email", { user: user.id }))) return fail("rateLimited");

  const jobId = await quoteJob(membership.orgId, request.data.id);
  if (!jobId) return fail("notFound");
  const [quote, linkId] = await Promise.all([
    loadQuote(membership.orgId, jobId, request.data.id),
    activeLinkId(membership.orgId, request.data.id),
  ]);
  if (!quote?.document || quote.number === null || !quote.validUntil) return fail("notFound");
  if (!canRenewLink(displayStatus(quote.status, quote.validUntil, todayBR())) || !linkId) {
    return fail("superseded");
  }
  const sent = await sendClientQuoteMail({
    to: request.data.to,
    clientName: quote.document.client.name,
    company: quote.document.company.name,
    number: quote.number,
    total: quote.document.total.amount,
    validUntil: quote.validUntil,
    url: publicQuoteUrl(linkCredentials(linkId).token),
    note: request.data.note || null,
  });
  if (!sent.sent) return fail("emailFailed");
  return { status: "success", driver: "local" };
}

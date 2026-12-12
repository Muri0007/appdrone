"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { exampleJob } from "@/domain/calc/examples";
import { jobPurchaseSchema } from "@/domain/calc/schemas";
import { calculateJob, jobCopies } from "@/domain/jobs/calc";
import { newJobDraft } from "@/domain/jobs/defaults";
import { normalizeDraft } from "@/domain/jobs/draft";
import { jobErrorOf, type JobErrorCode } from "@/domain/jobs/errors";
import { purchasesForEngine } from "@/domain/jobs/rows";
import { scenarioDocSchema } from "@/domain/jobs/scenarios";
import { buildSnapshot } from "@/domain/jobs/snapshot";
import { canTransition, isJobStatus, JOB_STATUSES, transitionOf } from "@/domain/jobs/status";
import type { JobCopiesView } from "@/domain/jobs/summary";
import { autoTitle, MAX_TITLE } from "@/domain/jobs/title";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import type { Json } from "@/server/db/types";
import { loadCalcContext, loadLastJobData, readinessOf, loadJob } from "@/server/jobs/jobs";
import { loadEquipment } from "@/server/cadastros/equipment";
import { createClient } from "@/server/supabase/server";

type Fail = { status: "error"; error: JobErrorCode; currentUpdatedAt?: string | null };
const fail = (error: JobErrorCode, extra: { currentUpdatedAt?: string | null } = {}): Fail => ({
  status: "error",
  error,
  ...extra,
});

export type CreateJobResult = { status: "success"; id: string } | Fail;
export type SaveJobResult =
  { status: "success"; inputsUpdatedAt: string; copies: JobCopiesView; missing: number } | Fail;
export type SimpleJobResult = { status: "success" } | Fail;

function revalidate(id?: string) {
  revalidatePath("/servicos");
  if (id) revalidatePath(`/servicos/${id}`, "layout");
  revalidatePath("/inicio");
}

// ───────────────────────── Criar ─────────────────────────
const createInput = z.object({
  clientId: z.uuid().nullable().optional(),
  propertyId: z.uuid().nullable().optional(),
  crop: z.string().max(80).nullable().optional(),
  title: z.string().max(MAX_TITLE).nullable().optional(),
  templateId: z.uuid().nullable().optional(),
});

/** Qualquer membro cria serviço. Exige equipamento cadastrado (decisão 6 do plano da F5). */
export async function createJobAction(input: unknown): Promise<CreateJobResult> {
  const { membership } = await requireMember();
  const request = createInput.safeParse(input);
  if (!request.success) return fail("generic");
  const orgId = membership.orgId;
  const db = await createClient();

  const state = await loadEquipment(orgId);
  if (readinessOf(state).length > 0) return fail("equipmentMissing");

  const { clientId = null, propertyId = null } = request.data;
  const [client, property, last] = await Promise.all([
    clientId
      ? db
          .from("clients")
          .select("name")
          .eq("id", clientId)
          .eq("organization_id", orgId)
          .is("deleted_at", null)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    propertyId
      ? db
          .from("properties")
          .select("name, area_ha, client_id")
          .eq("id", propertyId)
          .eq("organization_id", orgId)
          .is("deleted_at", null)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    loadLastJobData(orgId),
  ]);
  if (clientId && !client.data) return fail("notFound");
  if (propertyId && (!property.data || property.data.client_id !== clientId))
    return fail("notFound");

  let purchases = exampleJob.purchases;
  if (request.data.templateId) {
    const { data: tpl } = await db
      .from("purchase_templates")
      .select("items")
      .eq("id", request.data.templateId)
      .eq("organization_id", orgId)
      .is("deleted_at", null)
      .maybeSingle();
    const items = z.array(jobPurchaseSchema).safeParse(tpl?.items);
    if (!items.success) return fail("notFound");
    purchases = items.data.map((p) => ({ ...p, actualAmount: null }));
  }

  const draft = newJobDraft({
    last,
    droneIds: state.drones.map((d) => d.id),
    noGenerator: state.settings.noGenerator,
    noMappingDrone: state.settings.noMappingDrone,
    propertyAreaHa: property.data?.area_ha ? Number(property.data.area_ha) : null,
  });
  const crop = request.data.crop?.trim() || null;
  const title =
    request.data.title?.trim() ||
    autoTitle({
      propertyName: property.data?.name,
      clientName: client.data?.name,
      crop,
      date: new Date(),
    });

  const { data, error } = await db.rpc("create_job", {
    p_org: orgId,
    p_title: title,
    p_client: clientId as string,
    p_property: propertyId as string,
    p_crop: crop as string,
    p_area: draft.before.areaHa as number,
    p_data: draft as unknown as Json,
    p_purchases: purchases.map((p) => ({ ...p, actualAmount: undefined })) as unknown as Json,
  });
  if (error || !data) return fail(error ? jobErrorOf(error) : "generic");
  revalidate();
  return { status: "success", id: data };
}

// ───────────────────────── Salvar (automático) ─────────────────────────
const dateText = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const saveInput = z.object({
  id: z.uuid(),
  /** `job_inputs.updated_at` que a tela carregou. */
  expectedUpdatedAt: z.string().max(60),
  /** Entradas das 3 etapas. Ausente = só o cabeçalho mudou. */
  draft: z.unknown().optional(),
  header: z
    .object({
      title: z.string().max(MAX_TITLE).optional(),
      cropTarget: z.string().max(80).nullable().optional(),
      clientId: z.uuid().nullable().optional(),
      propertyId: z.uuid().nullable().optional(),
      plannedStart: dateText.nullable().optional(),
    })
    .optional(),
});

export async function saveJobAction(input: unknown): Promise<SaveJobResult> {
  const { membership } = await requireMember();
  const request = saveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const { id, expectedUpdatedAt, header } = request.data;
  const orgId = membership.orgId;
  const db = await createClient();

  const job = await loadJob(orgId, id);
  if (!job) return fail("notFound");

  let draft = job.draft;
  let inputsUpdatedAt = job.inputsUpdatedAt;
  if (request.data.draft !== undefined) {
    draft = normalizeDraft(request.data.draft);
    const { data, error } = await db
      .from("job_inputs")
      .update({ data: draft as unknown as NonNullable<Json> })
      .eq("job_id", id)
      .eq("organization_id", orgId)
      .eq("updated_at", expectedUpdatedAt)
      .select("updated_at");
    if (error) return fail(jobErrorOf(error));
    if (!data?.length) {
      const { data: now } = await db
        .from("job_inputs")
        .select("updated_at")
        .eq("job_id", id)
        .maybeSingle();
      return fail("conflict", { currentUpdatedAt: now?.updated_at ?? null });
    }
    inputsUpdatedAt = data[0].updated_at;
  } else if (job.inputsUpdatedAt !== expectedUpdatedAt) {
    return fail("conflict", { currentUpdatedAt: job.inputsUpdatedAt });
  }

  const ctx = await loadCalcContext(orgId, job);
  const calc = calculateJob({
    draft,
    purchases: purchasesForEngine(job.purchases),
    settings: ctx.settings,
    equipment: ctx.equipment,
  });
  const copies = jobCopies(calc, draft.before.areaHa);
  const update: Record<string, unknown> = { ...copies };
  if (header?.title !== undefined) update.title = header.title.trim() || job.title;
  if (header?.cropTarget !== undefined) update.crop_target = header.cropTarget?.trim() || null;
  if (header?.clientId !== undefined) update.client_id = header.clientId;
  if (header?.propertyId !== undefined) update.property_id = header.propertyId;
  if (header?.plannedStart !== undefined) update.planned_start = header.plannedStart;
  const { error: headError } = await db
    .from("jobs")
    .update(update as never)
    .eq("id", id)
    .eq("organization_id", orgId);
  if (headError) return fail(jobErrorOf(headError));

  revalidatePath("/servicos");
  return {
    status: "success",
    inputsUpdatedAt,
    copies: {
      areaHa: copies.area_ha,
      pricePerHa: copies.price_per_ha,
      adoptedPricePerHa: copies.adopted_price_per_ha,
      totalCost: copies.total_cost,
      priceStatus: copies.price_status,
      engineVersion: copies.engine_version,
    },
    missing: calc.ok ? 0 : calc.missing.length,
  };
}

// ───────────────────────── Cenários ─────────────────────────
const scenariosInput = z.object({
  id: z.uuid(),
  expectedUpdatedAt: z.string().min(1).max(100),
  doc: scenarioDocSchema,
});
export type SaveScenariosResult = { status: "success"; inputsUpdatedAt: string } | Fail;

/** Guarda o cenário personalizado e os cenários com nome. Vale em qualquer situação, até fechar o serviço. */
export async function saveScenariosAction(input: unknown): Promise<SaveScenariosResult> {
  const { membership } = await requireMember();
  const request = scenariosInput.safeParse(input);
  if (!request.success) return fail("generic");
  const { id, expectedUpdatedAt, doc } = request.data;
  const db = await createClient();
  const { data, error } = await db
    .from("job_inputs")
    .update({ scenarios: doc as unknown as NonNullable<Json> })
    .eq("job_id", id)
    .eq("organization_id", membership.orgId)
    .eq("updated_at", expectedUpdatedAt)
    .select("updated_at");
  if (error) return fail(jobErrorOf(error));
  if (!data?.length) {
    const { data: now } = await db
      .from("job_inputs")
      .select("updated_at")
      .eq("job_id", id)
      .maybeSingle();
    return fail("conflict", { currentUpdatedAt: now?.updated_at ?? null });
  }
  return { status: "success", inputsUpdatedAt: data[0].updated_at };
}

// ───────────────────────── Compras ─────────────────────────
const purchasesInput = z.object({
  id: z.uuid(),
  /** Versão da lista que a tela carregou (confere conflito entre aparelhos). */
  token: z.string().max(100),
  items: z.array(jobPurchaseSchema.extend({ id: z.uuid() })).max(100),
});
export type SavePurchasesResult =
  { status: "success"; token: string; copies: JobCopiesView; missing: number } | Fail;

/** Salva a lista de compras inteira (a ordem é a da lista) e atualiza o preço guardado no serviço. */
export async function savePurchasesAction(input: unknown): Promise<SavePurchasesResult> {
  const { membership } = await requireMember();
  const request = purchasesInput.safeParse(input);
  if (!request.success) return fail("generic");
  const { id, token, items } = request.data;
  const orgId = membership.orgId;
  const db = await createClient();

  const { data: newToken, error } = await db.rpc("save_job_purchases", {
    p_job: id,
    p_token: token,
    p_items: items as unknown as Json,
  });
  if (error) {
    if (error.hint === "conflict") {
      const { data: current } = await db.rpc("job_purchases_token", { p_job: id });
      return fail("conflict", { currentUpdatedAt: current ?? null });
    }
    return fail(jobErrorOf(error));
  }

  const job = await loadJob(orgId, id);
  if (!job) return fail("notFound");
  const ctx = await loadCalcContext(orgId, job);
  const calc = calculateJob({
    draft: job.draft,
    purchases: purchasesForEngine(job.purchases),
    settings: ctx.settings,
    equipment: ctx.equipment,
  });
  const copies = jobCopies(calc, job.draft.before.areaHa);
  const { error: copyError } = await db
    .from("jobs")
    .update(copies as never)
    .eq("id", id)
    .eq("organization_id", orgId);
  if (copyError) return fail(jobErrorOf(copyError));
  revalidatePath("/servicos");
  return {
    status: "success",
    token: newToken ?? job.purchasesToken,
    copies: {
      areaHa: copies.area_ha,
      pricePerHa: copies.price_per_ha,
      adoptedPricePerHa: copies.adopted_price_per_ha,
      totalCost: copies.total_cost,
      priceStatus: copies.price_status,
      engineVersion: copies.engine_version,
    },
    missing: calc.ok ? 0 : calc.missing.length,
  };
}

// ───────────────────────── Mudar a situação ─────────────────────────
const statusInput = z.object({
  id: z.uuid(),
  to: z.enum(JOB_STATUSES),
  note: z.string().max(500).nullable().optional(),
});

/** Quem pode o quê vem da tabela de mudanças (igual à do banco, que confere de novo). */
export async function changeStatusAction(input: unknown): Promise<SimpleJobResult> {
  const { membership } = await requireMember();
  const request = statusInput.safeParse(input);
  if (!request.success) return fail("generic");
  const { id, to } = request.data;
  const note = request.data.note?.trim() || null;
  const orgId = membership.orgId;
  const role = roleAtLeast(membership.role, "admin") ? "admin" : "member";

  const job = await loadJob(orgId, id);
  if (!job || !isJobStatus(job.status)) return fail("notFound");
  const tr = transitionOf(job.status, to);
  if (!tr) return fail("invalidTransition");
  if (!canTransition(job.status, to, role)) return fail("adminRequired");
  if (tr.needsNote && (note?.length ?? 0) < 3) return fail("noteRequired");
  if (tr.needsClient && (!job.clientId || !job.propertyId)) return fail("clientRequired");

  const db = await createClient();
  let snapshot: Json | null = null;
  let result: Json | null = null;
  let engineVersion: string | null = null;
  if (tr.snapshot) {
    const ctx = await loadCalcContext(orgId, job);
    const purchases = purchasesForEngine(job.purchases);
    const calc = calculateJob({
      draft: job.draft,
      purchases,
      settings: ctx.settings,
      equipment: ctx.equipment,
    });
    if (!calc.ok) return fail("incomplete");
    const { purchases: _p, ...data } = calc.input;
    void _p;
    snapshot = buildSnapshot({
      data,
      purchases,
      settings: ctx.settings,
      equipment: ctx.equipment,
      scenarios: null,
    }) as unknown as Json;
    result = calc.result as unknown as Json;
    engineVersion = calc.result.engineVersion;
    // As cópias da lista acompanham a foto (o banco exige preço calculado para orçar).
    const { error: copyError } = await db
      .from("jobs")
      .update(jobCopies(calc, calc.input.before.areaHa) as never)
      .eq("id", id)
      .eq("organization_id", orgId);
    if (copyError) return fail(jobErrorOf(copyError));
  }

  const { error } = await db.rpc("change_job_status", {
    p_job: id,
    p_to: to,
    ...(note ? { p_note: note } : {}),
    ...(snapshot && result && engineVersion
      ? { p_inputs: snapshot, p_result: result, p_engine_version: engineVersion }
      : {}),
  });
  if (error) return fail(jobErrorOf(error));
  revalidate(id);
  return { status: "success" };
}

// ───────────────────────── Duplicar, arquivar, excluir ─────────────────────────
const idInput = z.object({ id: z.uuid() });

export async function duplicateJobAction(input: unknown): Promise<CreateJobResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const job = await loadJob(membership.orgId, request.data.id);
  if (!job) return fail("notFound");
  const title = `Cópia de ${job.title}`.slice(0, MAX_TITLE);
  const db = await createClient();
  const { data, error } = await db.rpc("duplicate_job", { p_job: job.id, p_title: title });
  if (error || !data) return fail(error ? jobErrorOf(error) : "generic");
  revalidate();
  return { status: "success", id: data };
}

const archiveInput = idInput.extend({ archived: z.boolean() });

export async function archiveJobAction(input: unknown): Promise<SimpleJobResult> {
  const { membership } = await requireMember();
  const request = archiveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();
  const { data, error } = await db
    .from("jobs")
    .update({ archived_at: request.data.archived ? new Date().toISOString() : null })
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null)
    .select("id");
  if (error) return fail(jobErrorOf(error));
  if (!data?.length) return fail("notFound");
  revalidate(request.data.id);
  return { status: "success" };
}

/** Só rascunho pode ser excluído (o banco também recusa). */
export async function removeJobAction(input: unknown): Promise<SimpleJobResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();
  const { data, error } = await db
    .from("jobs")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null)
    .select("id");
  if (error) return fail(jobErrorOf(error));
  if (!data?.length) return fail("notFound");
  revalidate();
  return { status: "success" };
}

export async function restoreJobAction(input: unknown): Promise<SimpleJobResult> {
  const { membership } = await requireMember();
  const request = idInput.safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();
  const { data, error } = await db
    .from("jobs")
    .update({ deleted_at: null })
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId)
    .not("deleted_at", "is", null)
    .select("id");
  if (error) return fail(jobErrorOf(error));
  if (!data?.length) return fail("notFound");
  revalidate(request.data.id);
  return { status: "success" };
}

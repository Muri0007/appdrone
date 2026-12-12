import "server-only";
import { escapeLike, normalizeSearch } from "@/domain/cadastros/client-rows";
import { completeData, normalizeDraft, type JobData, type JobDraft } from "@/domain/jobs/draft";
import { purchaseFromRow, purchasesForEngine, type PurchaseRecord } from "@/domain/jobs/rows";
import { calcSource, parseSnapshot, type JobSnapshot } from "@/domain/jobs/snapshot";
import type { JobCopiesView } from "@/domain/jobs/summary";
import { isJobStatus, usesApprovedSnapshot, type JobStatus } from "@/domain/jobs/status";
import { jobGaps, type JobGap } from "@/domain/jobs/readiness";
import type { CompanySettings, Equipment, JobPurchase } from "@/engine";
import { createClient } from "@/server/supabase/server";
import {
  engineEquipmentOf,
  loadEquipment,
  type EquipmentState,
} from "@/server/cadastros/equipment";

type Row = Record<string, unknown>;

export type JobRecord = {
  id: string;
  title: string;
  status: JobStatus;
  clientId: string | null;
  clientName: string | null;
  propertyId: string | null;
  propertyName: string | null;
  cropTarget: string | null;
  plannedStart: string | null;
  archivedAt: string | null;
  duplicatedFrom: string | null;
  createdAt: string;
  /** Versão do cabeçalho do serviço (título, cliente…). */
  updatedAt: string;
  copies: JobCopiesView;
  /** Entradas das 3 etapas (campos vazios = `null`). */
  draft: JobDraft;
  /** Versão das entradas que a tela carregou (confere no salvamento automático). */
  inputsUpdatedAt: string;
  scenarios: unknown;
  purchases: PurchaseRecord[];
};

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

function copiesOf(row: Row): JobCopiesView {
  return {
    areaHa: num(row.area_ha),
    pricePerHa: num(row.price_per_ha),
    adoptedPricePerHa: num(row.adopted_price_per_ha),
    totalCost: num(row.total_cost),
    priceStatus: (row.price_status as JobCopiesView["priceStatus"]) ?? null,
    engineVersion: (row.engine_version as string | null) ?? null,
  };
}

/** Serviço inteiro (cabeçalho, entradas, compras). `null` se não existe, é de outra empresa ou foi excluído. */
export async function loadJob(orgId: string, id: string): Promise<JobRecord | null> {
  const db = await createClient();
  const { data: job, error } = await db
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler o serviço: ${error.message}`);
  if (!job || !isJobStatus(job.status)) return null;

  const [inputs, purchases, client, property] = await Promise.all([
    db.from("job_inputs").select("data, scenarios, updated_at").eq("job_id", id).maybeSingle(),
    db
      .from("job_purchases")
      .select("*")
      .eq("job_id", id)
      .is("deleted_at", null)
      .order("position")
      .order("created_at"),
    job.client_id
      ? db.from("clients").select("name").eq("id", job.client_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    job.property_id
      ? db.from("properties").select("name").eq("id", job.property_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  for (const r of [inputs, purchases, client, property]) {
    if (r.error) throw new Error(`Falha ao ler o serviço: ${r.error.message}`);
  }
  if (!inputs.data) return null;

  return {
    id: job.id,
    title: job.title,
    status: job.status,
    clientId: job.client_id,
    clientName: client.data?.name ?? null,
    propertyId: job.property_id,
    propertyName: property.data?.name ?? null,
    cropTarget: job.crop_target,
    plannedStart: job.planned_start,
    archivedAt: job.archived_at,
    duplicatedFrom: job.duplicated_from,
    createdAt: job.created_at,
    updatedAt: job.updated_at,
    copies: copiesOf(job as Row),
    draft: normalizeDraft(inputs.data.data),
    inputsUpdatedAt: inputs.data.updated_at,
    scenarios: inputs.data.scenarios,
    purchases: (purchases.data ?? []).map((r) => purchaseFromRow(r as Row)),
  };
}

/** A foto de parâmetros e equipamentos tirada na última aprovação (`null` se nunca foi aprovado). */
export async function loadApprovedSnapshot(jobId: string): Promise<JobSnapshot | null> {
  const db = await createClient();
  const { data, error } = await db
    .from("job_results")
    .select("inputs_snapshot")
    .eq("job_id", jobId)
    .eq("reason", "approved")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(`Falha ao ler a foto do cálculo: ${error.message}`);
  return data?.[0] ? parseSnapshot(data[0].inputs_snapshot) : null;
}

export type JobCalcContext = {
  settings: CompanySettings;
  equipment: Equipment;
  /** Valendo a foto da aprovação (os cadastros de hoje não mexem neste serviço). */
  frozen: boolean;
  /** Parâmetros e equipamentos de hoje (para avisar "o preço mudou"). */
  live: { settings: CompanySettings; equipment: Equipment };
  state: EquipmentState;
};

/** De onde o serviço tira parâmetros e equipamentos (decisão 2 do plano da F5). */
export async function loadCalcContext(
  orgId: string,
  job: { id: string; status: JobStatus },
): Promise<JobCalcContext> {
  const state = await loadEquipment(orgId);
  const live = { settings: state.settings.settings, equipment: engineEquipmentOf(state) };
  const approved = usesApprovedSnapshot(job.status, true)
    ? await loadApprovedSnapshot(job.id)
    : null;
  const src = calcSource({
    useApprovedSnapshot: usesApprovedSnapshot(job.status, approved !== null),
    approved,
    live,
  });
  return { ...src, live, state };
}

export function readinessOf(state: EquipmentState): JobGap[] {
  return jobGaps({
    drones: state.drones.map((d) => ({ hasKit: d.kit !== null })),
    vehicle: state.vehicle !== null,
    generator: state.generator !== null,
    noGenerator: state.settings.noGenerator,
  });
}

/** Entradas completas do último serviço da empresa (base dos valores iniciais do serviço novo). */
export async function loadLastJobData(orgId: string): Promise<JobData | null> {
  const db = await createClient();
  const { data: jobs, error } = await db
    .from("jobs")
    .select("id")
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(5);
  if (error) throw new Error(`Falha ao ler os serviços: ${error.message}`);
  for (const j of jobs ?? []) {
    const { data } = await db.from("job_inputs").select("data").eq("job_id", j.id).maybeSingle();
    const complete = data ? completeData(normalizeDraft(data.data)) : null;
    if (complete) return complete;
  }
  return null;
}

export const JOB_PAGE_SIZE = 30;
export const JOB_PAGE_MAX = 300;

export type JobFilters = {
  q: string;
  statuses: JobStatus[];
  /** "2026-12": serviços com início previsto (ou, sem data, criados) nesse mês. */
  month: string | null;
  archived: boolean;
  limit: number;
};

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

export type JobList = { items: JobListItem[]; hasMore: boolean; hasAny: boolean };

function monthRange(month: string): { from: string; to: string } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return null;
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
  return { from: `${m[1]}-${m[2]}-01`, to: `${next}-01` };
}

/** Lista com busca no servidor (sem acento), filtros e "mostrar mais". */
export async function listJobs(orgId: string, f: JobFilters): Promise<JobList> {
  const db = await createClient();
  const limit = Math.min(Math.max(f.limit, JOB_PAGE_SIZE), JOB_PAGE_MAX);
  let q = db
    .from("jobs")
    .select(
      "id, title, status, client_id, area_ha, price_per_ha, total_cost, price_status, planned_start, created_at, archived_at",
    )
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(limit + 1);
  q = f.archived ? q.not("archived_at", "is", null) : q.is("archived_at", null);
  if (f.statuses.length > 0) q = q.in("status", f.statuses);
  const term = normalizeSearch(f.q);
  if (term) q = q.ilike("search_text", `%${escapeLike(term)}%`);
  const range = f.month ? monthRange(f.month) : null;
  if (range) {
    q = q.or(
      `and(planned_start.gte.${range.from},planned_start.lt.${range.to}),` +
        `and(planned_start.is.null,created_at.gte.${range.from},created_at.lt.${range.to})`,
    );
  }
  const { data, error } = await q;
  if (error) throw new Error(`Falha ao ler os serviços: ${error.message}`);
  const rows = data ?? [];
  const page = rows.slice(0, limit);

  const clientIds = [...new Set(page.flatMap((r) => (r.client_id ? [r.client_id] : [])))];
  const names = new Map<string, string>();
  if (clientIds.length > 0) {
    const { data: clients, error: cErr } = await db
      .from("clients")
      .select("id, name")
      .eq("organization_id", orgId)
      .in("id", clientIds);
    if (cErr) throw new Error(`Falha ao ler os clientes: ${cErr.message}`);
    for (const c of clients ?? []) names.set(c.id, c.name);
  }

  let hasAny = page.length > 0;
  if (!hasAny) {
    const { count } = await db
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .is("deleted_at", null);
    hasAny = (count ?? 0) > 0;
  }

  return {
    items: page.flatMap((r) =>
      isJobStatus(r.status)
        ? [
            {
              id: r.id,
              title: r.title,
              status: r.status,
              clientName: r.client_id ? (names.get(r.client_id) ?? null) : null,
              areaHa: num(r.area_ha),
              pricePerHa: num(r.price_per_ha),
              totalCost: num(r.total_cost),
              priceStatus: r.price_status as JobListItem["priceStatus"],
              plannedStart: r.planned_start,
              createdAt: r.created_at,
              archived: r.archived_at !== null,
              incomplete: r.price_per_ha === null,
            },
          ]
        : [],
    ),
    hasMore: rows.length > limit,
    hasAny,
  };
}

/** Compras do serviço no formato do motor. */
export const purchasesOf = (job: Pick<JobRecord, "purchases">): JobPurchase[] =>
  purchasesForEngine(job.purchases);

import "server-only";
import { parseQuoteDocument } from "@/domain/quotes/document";
import type {
  ClientContact,
  QuoteEventRecord,
  QuoteNotice,
  QuoteRecord,
} from "@/domain/quotes/record";
import { isQuoteStatus, NOTICE_EVENTS, type QuoteEventKind } from "@/domain/quotes/status";
import { createClient } from "@/server/supabase/server";

const COLUMNS =
  "id, job_id, number, version, status, options, snapshot, valid_until, issued_at, accepted_at, rejected_at, reject_reason, superseded_at, first_viewed_at, logo_path, created_at";

type Row = {
  id: string;
  job_id: string;
  number: number | null;
  version: number | null;
  status: string;
  options: unknown;
  snapshot: unknown;
  valid_until: string | null;
  issued_at: string | null;
  accepted_at: string | null;
  rejected_at: string | null;
  reject_reason: string | null;
  superseded_at: string | null;
  first_viewed_at: string | null;
  logo_path: string | null;
  created_at: string;
};

function recordOf(row: Row, acceptance: { name: string; at: string } | null): QuoteRecord | null {
  if (!isQuoteStatus(row.status)) return null;
  return {
    id: row.id,
    jobId: row.job_id,
    number: row.number,
    version: row.version,
    status: row.status,
    options: row.options,
    document: row.snapshot ? parseQuoteDocument(row.snapshot) : null,
    validUntil: row.valid_until,
    issuedAt: row.issued_at,
    acceptedAt: row.accepted_at,
    rejectedAt: row.rejected_at,
    rejectReason: row.reject_reason,
    supersededAt: row.superseded_at,
    firstViewedAt: row.first_viewed_at,
    logoPath: row.logo_path,
    createdAt: row.created_at,
    acceptance,
  };
}

async function acceptancesOf(quoteIds: string[]) {
  const names = new Map<string, { name: string; at: string }>();
  if (quoteIds.length === 0) return names;
  const db = await createClient();
  const { data, error } = await db
    .from("quote_acceptances")
    .select("quote_id, name, accepted_at")
    .in("quote_id", quoteIds);
  if (error) throw new Error(`Falha ao ler os aceites: ${error.message}`);
  for (const a of data ?? []) names.set(a.quote_id, { name: a.name, at: a.accepted_at });
  return names;
}

/** Propostas do serviço (mais nova primeiro). Vazio se o serviço não é desta empresa. */
export async function listJobQuotes(orgId: string, jobId: string): Promise<QuoteRecord[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("quotes")
    .select(COLUMNS)
    .eq("organization_id", orgId)
    .eq("job_id", jobId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Falha ao ler as propostas: ${error.message}`);
  const rows = (data ?? []) as Row[];
  const accepted = await acceptancesOf(
    rows.filter((r) => r.status === "accepted").map((r) => r.id),
  );
  return rows.flatMap((r) => {
    const rec = recordOf(r, accepted.get(r.id) ?? null);
    return rec ? [rec] : [];
  });
}

/** Uma proposta. `null` se não existe, é de outra empresa, do outro serviço ou foi excluída. */
export async function loadQuote(
  orgId: string,
  jobId: string,
  quoteId: string,
): Promise<QuoteRecord | null> {
  const db = await createClient();
  const { data, error } = await db
    .from("quotes")
    .select(COLUMNS)
    .eq("organization_id", orgId)
    .eq("job_id", jobId)
    .eq("id", quoteId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler a proposta: ${error.message}`);
  if (!data) return null;
  const accepted = await acceptancesOf(data.status === "accepted" ? [data.id] : []);
  return recordOf(data as Row, accepted.get(data.id) ?? null);
}

/** Histórico da proposta (emitida, aberta pelo cliente, pediu ajuste…), do mais novo para o mais antigo. */
export async function listQuoteEvents(orgId: string, quoteId: string): Promise<QuoteEventRecord[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("quote_events")
    .select("id, kind, at, actor_name, message, seen_at")
    .eq("organization_id", orgId)
    .eq("quote_id", quoteId)
    .order("at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Falha ao ler o histórico: ${error.message}`);
  return (data ?? []).map((e) => ({
    id: e.id,
    kind: e.kind as QuoteEventKind,
    at: e.at,
    actorName: e.actor_name,
    message: e.message,
    unseen: e.seen_at === null && NOTICE_EVENTS.includes(e.kind as QuoteEventKind),
  }));
}

/** Aceites e pedidos de ajuste que ninguém da empresa viu ainda (mais novos primeiro). */
export async function listUnseenNotices(orgId: string, limit = 8): Promise<QuoteNotice[]> {
  const db = await createClient();
  const { data: events, error } = await db
    .from("quote_events")
    .select("id, quote_id, kind, at, actor_name, message")
    .eq("organization_id", orgId)
    .in("kind", [...NOTICE_EVENTS])
    .is("seen_at", null)
    .order("at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Falha ao ler os avisos: ${error.message}`);
  if (!events?.length) return [];
  const { data: quotes, error: qError } = await db
    .from("quotes")
    .select("id, job_id, number, version")
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .in(
      "id",
      events.map((e) => e.quote_id),
    );
  if (qError) throw new Error(`Falha ao ler as propostas dos avisos: ${qError.message}`);
  const byId = new Map((quotes ?? []).map((q) => [q.id, q]));
  return events.flatMap((e) => {
    const q = byId.get(e.quote_id);
    if (!q || q.number === null || q.version === null) return [];
    return [
      {
        eventId: e.id,
        kind: e.kind as QuoteNotice["kind"],
        at: e.at,
        actorName: e.actor_name,
        message: e.message,
        quoteId: q.id,
        jobId: q.job_id,
        number: q.number,
        version: q.version,
      },
    ];
  });
}

/** Contato do cliente do serviço (nome, telefone, e-mail), se o serviço tem cliente. */
export async function loadClientContact(
  orgId: string,
  jobId: string,
): Promise<ClientContact | null> {
  const db = await createClient();
  const { data: job } = await db
    .from("jobs")
    .select("client_id")
    .eq("organization_id", orgId)
    .eq("id", jobId)
    .maybeSingle();
  if (!job?.client_id) return null;
  const { data: client } = await db
    .from("clients")
    .select("name, phone, email")
    .eq("organization_id", orgId)
    .eq("id", job.client_id)
    .maybeSingle();
  return client ? { name: client.name, phone: client.phone, email: client.email } : null;
}

/** O link ativo da proposta (o dono logado refaz o token a partir do id). */
export async function activeLinkId(orgId: string, quoteId: string): Promise<string | null> {
  const db = await createClient();
  const { data, error } = await db
    .from("public_links")
    .select("id")
    .eq("organization_id", orgId)
    .eq("quote_id", quoteId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(`Falha ao ler o link: ${error.message}`);
  return data?.[0]?.id ?? null;
}

/** Endereço temporário do logotipo copiado para a proposta (o arquivo é privado). */
export async function signedLogoUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const db = await createClient();
  const signed = await db.storage.from("org-logos").createSignedUrl(path, 3600);
  return signed.data?.signedUrl ?? null;
}

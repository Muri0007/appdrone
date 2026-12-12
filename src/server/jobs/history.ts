import "server-only";
import { createClient } from "@/server/supabase/server";

export type JobEvent = {
  id: string;
  kind: string;
  fromStatus: string | null;
  toStatus: string | null;
  note: string | null;
  actorName: string | null;
  at: string;
};

/** Histórico do serviço (criação, mudanças de situação com motivo, arquivar), do mais novo para o mais antigo. */
export async function loadJobEvents(orgId: string, jobId: string): Promise<JobEvent[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("job_events")
    .select("id, kind, from_status, to_status, note, actor_id, at")
    .eq("organization_id", orgId)
    .eq("job_id", jobId)
    .order("at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Falha ao ler o histórico: ${error.message}`);
  const ids = [...new Set((data ?? []).flatMap((e) => (e.actor_id ? [e.actor_id] : [])))];
  const names = new Map<string, string>();
  if (ids.length > 0) {
    const { data: profiles } = await db.from("profiles").select("id, full_name").in("id", ids);
    for (const p of profiles ?? []) if (p.full_name) names.set(p.id, p.full_name);
  }
  return (data ?? []).map((e) => ({
    id: e.id,
    kind: e.kind,
    fromStatus: e.from_status,
    toStatus: e.to_status,
    note: e.note,
    actorName: e.actor_id ? (names.get(e.actor_id) ?? null) : null,
    at: e.at,
  }));
}

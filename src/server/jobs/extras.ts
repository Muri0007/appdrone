import "server-only";
import type { JobExtra } from "@/domain/jobs/rows";
import { createClient } from "@/server/supabase/server";

/** Imprevistos do serviço, do mais recente para o mais antigo. */
export async function loadExtras(orgId: string, jobId: string): Promise<JobExtra[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("job_extras")
    .select("id, occurred_on, description, category, stage, amount, note")
    .eq("organization_id", orgId)
    .eq("job_id", jobId)
    .is("deleted_at", null)
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`Falha ao ler os imprevistos: ${error.message}`);
  return (data ?? []).map((r) => ({
    id: r.id,
    occurredOn: r.occurred_on,
    description: r.description,
    category: r.category,
    stage: r.stage as JobExtra["stage"],
    amount: Number(r.amount),
    note: r.note,
  }));
}

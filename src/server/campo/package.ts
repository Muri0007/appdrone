/*
 * "Pacote do campo" (F7, decisão 3): serviços aprovados e em andamento e os lançamentos dos últimos 60 dias. Vai para o
 * aparelho, então leva só o nome do cliente e da propriedade: nada de CPF/CNPJ, telefone, custo ou preço.
 */
import "server-only";
import { createClient } from "@/server/supabase/server";
import { columnsOf, toRecords } from "./package-rows";

const DAYS = 60;

export async function loadFieldPackage(orgId: string, now: Date) {
  const db = await createClient();
  const since = new Date(now.getTime() - DAYS * 86_400_000).toISOString().slice(0, 10);
  const { data: jobs, error } = await db
    .from("jobs")
    .select("id, title, status, area_ha, client:clients(name), property:properties(name)")
    .eq("organization_id", orgId)
    .in("status", ["approved", "in_progress"])
    .is("deleted_at", null)
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Falha ao ler os serviços do campo: ${error.message}`);
  const ids = (jobs ?? []).map((j) => j.id);

  const [logs, applications, extras] = await Promise.all([
    db
      .from("field_logs")
      .select(columnsOf("field_log"))
      .in("job_id", ids)
      .is("deleted_at", null)
      .gte("day", since),
    db
      .from("field_applications")
      .select(columnsOf("application"))
      .in("job_id", ids)
      .is("deleted_at", null)
      .gte("day", since)
      .limit(2000),
    db
      .from("job_extras")
      .select(columnsOf("extra"))
      .in("job_id", ids)
      .is("deleted_at", null)
      .gte("occurred_on", since),
  ]);
  for (const result of [logs, applications, extras]) {
    if (result.error) throw new Error(`Falha ao ler os lançamentos: ${result.error.message}`);
  }
  type Rows = Parameters<typeof toRecords>[1];

  return {
    jobs: (jobs ?? []).map((j) => ({
      id: j.id,
      title: j.title,
      status: j.status,
      areaHa: j.area_ha === null ? null : Number(j.area_ha),
      clientName: j.client?.name ?? null,
      propertyName: j.property?.name ?? null,
    })),
    records: [
      ...toRecords("field_log", (logs.data ?? []) as unknown as Rows),
      ...toRecords("application", (applications.data ?? []) as unknown as Rows),
      ...toRecords("extra", (extras.data ?? []) as unknown as Rows),
    ],
  };
}

import "server-only";
import { createClient } from "@/server/supabase/server";

export type JobRegistry = {
  clients: { id: string; name: string }[];
  properties: { id: string; clientId: string; name: string; areaHa: number | null }[];
};

const MAX_CLIENTS = 500;

/**
 * Clientes e propriedades para escolher no serviço. O cliente e a propriedade que o serviço já usa entram sempre,
 * mesmo que tenham sido removidos depois (o serviço não perde a referência).
 */
export async function loadClientsWithProperties(
  orgId: string,
  job: { clientId: string | null; propertyId: string | null },
): Promise<JobRegistry> {
  const db = await createClient();
  const [clients, properties] = await Promise.all([
    db
      .from("clients")
      .select("id, name")
      .eq("organization_id", orgId)
      .is("deleted_at", null)
      .order("name")
      .limit(MAX_CLIENTS),
    db
      .from("properties")
      .select("id, client_id, name, area_ha")
      .eq("organization_id", orgId)
      .is("deleted_at", null)
      .order("name")
      .limit(MAX_CLIENTS * 5),
  ]);
  if (clients.error) throw new Error(`Falha ao ler os clientes: ${clients.error.message}`);
  if (properties.error)
    throw new Error(`Falha ao ler as propriedades: ${properties.error.message}`);

  const out: JobRegistry = {
    clients: clients.data.map((c) => ({ id: c.id, name: c.name })),
    properties: properties.data.map((p) => ({
      id: p.id,
      clientId: p.client_id,
      name: p.name,
      areaHa: p.area_ha === null ? null : Number(p.area_ha),
    })),
  };

  if (job.clientId && !out.clients.some((c) => c.id === job.clientId)) {
    const { data } = await db
      .from("clients")
      .select("id, name")
      .eq("id", job.clientId)
      .maybeSingle();
    if (data) out.clients.push({ id: data.id, name: data.name });
  }
  if (job.propertyId && !out.properties.some((p) => p.id === job.propertyId)) {
    const { data } = await db
      .from("properties")
      .select("id, client_id, name, area_ha")
      .eq("id", job.propertyId)
      .maybeSingle();
    if (data) {
      out.properties.push({
        id: data.id,
        clientId: data.client_id,
        name: data.name,
        areaHa: data.area_ha === null ? null : Number(data.area_ha),
      });
    }
  }
  return out;
}

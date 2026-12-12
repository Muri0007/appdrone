import "server-only";
import { z } from "zod";
import { jobPurchaseSchema } from "@/domain/calc/schemas";
import type { PurchaseTemplate } from "@/domain/jobs/rows";
import { createClient } from "@/server/supabase/server";

/** Modelos de lista de compras da empresa (até 10), do mais novo para o mais antigo. */
export async function loadTemplates(orgId: string): Promise<PurchaseTemplate[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("purchase_templates")
    .select("id, name, items")
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw new Error(`Falha ao ler os modelos de compras: ${error.message}`);
  return (data ?? []).flatMap((row) => {
    const items = z.array(jobPurchaseSchema).safeParse(row.items);
    return items.success ? [{ id: row.id, name: row.name, items: items.data }] : [];
  });
}

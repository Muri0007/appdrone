import "server-only";
import type { CadastroErrorCode } from "@/domain/cadastros/errors";
import { createClient } from "@/server/supabase/server";

/** Tabelas de equipamento (todas têm `organization_id`, `updated_at` e `deleted_at`). */
export type EquipmentTable =
  | "drones"
  | "batteries"
  | "generators"
  | "vehicles"
  | "mapping_drones"
  | "ppe_items"
  | "support_gear";
/** Todas as tabelas dos cadastros que usam estas funções (clientes e propriedades também têm `updated_at` e `deleted_at`). */
export type CadastroTable = EquipmentTable | "clients" | "properties";
export type SoftTable = Exclude<CadastroTable, "batteries">;

type Db = Awaited<ReturnType<typeof createClient>>;
type DbError = { code?: string; hint?: string | null; message?: string };
export type Row = Record<string, unknown>;

/**
 * As tabelas de equipamento compartilham a mesma forma (id, empresa, `updated_at`, `deleted_at`), mas o cliente
 * tipado do Supabase não aceita um nome de tabela dinâmico. O nome vem sempre da lista fechada acima e as colunas dos
 * payloads vêm de `toRow` (src/domain/cadastros/equipment-rows.ts); os testes pgTAP e os E2E cobrem as gravações.
 */
const from = (db: Db, table: CadastroTable) => db.from(table as "drones");

/** Código de erro da tela para um erro do banco. */
export function errorCodeOf(error: DbError): CadastroErrorCode {
  if (error.hint === "limit_reached" || error.code === "23514") return "limitReached";
  if (error.code === "23505") return "conflict";
  if (error.code === "42501") return "notAllowed";
  return "generic";
}

export type SaveOutcome =
  | { ok: true; id: string; updatedAt: string }
  | { ok: false; error: CadastroErrorCode; currentUpdatedAt?: string | null };

/** O kit de baterias não tem `deleted_at`: ele nasce e some junto com o drone. */
const isSoft = (table: CadastroTable) => table !== "batteries";

/** Grava só se ninguém mudou a linha desde que a tela a leu (`updated_at` igual); senão devolve "conflict". */
export async function updateVersioned(
  db: Db,
  table: CadastroTable,
  orgId: string,
  id: string,
  payload: Row,
  expectedUpdatedAt: string,
): Promise<SaveOutcome> {
  let update = from(db, table)
    .update(payload as never)
    .eq("id", id)
    .eq("organization_id", orgId)
    .eq("updated_at", expectedUpdatedAt);
  if (isSoft(table)) update = update.is("deleted_at", null);
  const { data, error } = await update.select("id, updated_at");
  if (error) return { ok: false, error: errorCodeOf(error) };
  if (!data?.length) {
    const { data: now } = await from(db, table)
      .select("*")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle();
    const current = now as Row | null;
    if (!current || current.deleted_at) return { ok: false, error: "notFound" };
    return { ok: false, error: "conflict", currentUpdatedAt: current.updated_at as string };
  }
  return { ok: true, id: data[0].id, updatedAt: data[0].updated_at };
}

export async function insertRow(db: Db, table: CadastroTable, payload: Row): Promise<SaveOutcome> {
  const { data, error } = await from(db, table)
    .insert(payload as never)
    .select("id, updated_at")
    .single();
  if (error) return { ok: false, error: errorCodeOf(error) };
  return { ok: true, id: data.id, updatedAt: data.updated_at };
}

/** Remove "de mentirinha" (preenche `deleted_at`): dá para desfazer e a auditoria registra. */
export async function softDelete(db: Db, table: SoftTable, orgId: string, id: string) {
  const { data, error } = await from(db, table)
    .update({ deleted_at: new Date().toISOString() } as never)
    .eq("id", id)
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .select("id");
  if (error) return errorCodeOf(error);
  return data?.length ? null : ("notFound" as const);
}

export async function restoreRow(db: Db, table: SoftTable, orgId: string, id: string) {
  const { data, error } = await from(db, table)
    .update({ deleted_at: null } as never)
    .eq("id", id)
    .eq("organization_id", orgId)
    .not("deleted_at", "is", null)
    .select("id");
  if (error) return errorCodeOf(error);
  return data?.length ? null : ("notFound" as const);
}

import "server-only";
import { headers } from "next/headers";
import { clientIp } from "@/server/request";
import type { AuditAction } from "@/domain/audit-actions";
import { createAdminClient } from "@/server/supabase/admin";

export { AUDIT_ACTIONS, type AuditAction } from "@/domain/audit-actions";

export type AuditEvent = {
  action: AuditAction;
  actorId: string | null;
  organizationId?: string | null;
  entity?: string;
  entityId?: string;
  meta?: Record<string, string | number | boolean | null>;
};

/**
 * Grava no audit_log (T2.8). Falha ao gravar não bloqueia a ação da pessoa: vira log de erro do servidor.
 * Nunca pôr senha, token ou dado pessoal desnecessário em `meta`.
 */
export async function audit(event: AuditEvent): Promise<void> {
  const ip = clientIp(await headers());
  const { error } = await createAdminClient()
    .from("audit_log")
    .insert({
      action: event.action,
      actor_id: event.actorId,
      organization_id: event.organizationId ?? null,
      entity: event.entity ?? null,
      entity_id: event.entityId ?? null,
      meta: event.meta ?? {},
      ip,
    });
  if (error) {
    console.error(
      JSON.stringify({
        level: "error",
        msg: "audit_insert_failed",
        action: event.action,
        error: error.message,
      }),
    );
  }
}

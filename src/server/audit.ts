import "server-only";
import { headers } from "next/headers";
import { clientIp } from "@/server/request";
import { createAdminClient } from "@/server/supabase/admin";

/** Ações registradas (iguais à lista do banco em supabase/migrations/*_auth_core.sql). */
export const AUDIT_ACTIONS = [
  "auth.login",
  "auth.logout",
  "auth.password_changed",
  "auth.email_change_requested",
  "organization.created",
  "organization.updated",
  "invitation.created",
  "invitation.revoked",
  "invitation.accepted",
  "membership.role_changed",
  "membership.removed",
  "account.data_exported",
  "account.deleted",
  "document.issued",
  "plan.changed",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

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

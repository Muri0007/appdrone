/**
 * Ações que vão para o audit_log. Têm de ser iguais à lista permitida pelo banco (check em supabase/migrations);
 * o teste audit-actions.test.ts confere. Algumas são gravadas pelo servidor (src/server/audit.ts), outras por gatilho.
 */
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
  "settings.updated",
  "equipment.removed",
  "client.removed",
  "property.removed",
  "job.status_changed",
  "job.removed",
  "quote.link_revoked",
  "quote.accepted",
  "quote.rejected",
  "quote.draft_removed",
  "quote_settings.updated",
  "field.removed",
  "import.created",
  "import.undone",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

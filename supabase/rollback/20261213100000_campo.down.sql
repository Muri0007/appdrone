-- Desfaz 20261213100000_campo.sql (apaga o diário, as aplicações, os anexos e as importações).
drop policy if exists job_attachments_insert on storage.objects;
drop policy if exists job_attachments_select on storage.objects;
-- Os arquivos do bucket `job-attachments` são apagados pelo painel ou pela API do Storage antes de remover o bucket.
drop function if exists public.apply_field_op(jsonb);
drop table if exists public.field_sync_ops, public.attachments, public.field_applications, public.field_logs,
  public.import_mappings, public.import_batches;
drop trigger if exists job_extras_version on public.job_extras;
alter table public.job_extras drop column if exists version;
drop function if exists private.audit_import_batches(), private.field_starts_job(), private.attachment_guard(),
  private.field_application_guard(), private.field_row_guard(), private.org_job_from_path_ok(text),
  private.job_accepts_field_data(uuid);
alter table public.audit_log drop constraint audit_log_action_check;
delete from public.audit_log where action in ('field.removed', 'import.created', 'import.undone');
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
  'organization.created', 'organization.updated',
  'invitation.created', 'invitation.revoked', 'invitation.accepted',
  'membership.role_changed', 'membership.removed',
  'account.data_exported', 'account.deleted',
  'document.issued', 'plan.changed',
  'settings.updated', 'equipment.removed', 'client.removed', 'property.removed',
  'job.status_changed', 'job.removed',
  'quote.link_revoked', 'quote.accepted', 'quote.rejected', 'quote.draft_removed', 'quote_settings.updated'));
delete from supabase_migrations.schema_migrations where version = '20261213100000';

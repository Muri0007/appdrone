-- Desfaz 20261212100000_servicos.sql. ATENÇÃO: apaga os serviços, compras, imprevistos, fotos de cálculo, histórico e modelos.
-- Os registros de auditoria já gravados ficam (por isso a restrição volta como `not valid`: não confere as linhas antigas).
drop function if exists public.save_job_purchases(uuid, text, jsonb);
drop function if exists public.job_purchases_token(uuid);
drop function if exists public.duplicate_job(uuid, text);
drop function if exists public.create_job(uuid, text, uuid, uuid, text, numeric, jsonb, jsonb);
drop function if exists public.change_job_status(uuid, text, text, jsonb, jsonb, text);

drop trigger if exists clients_jobs_search on public.clients;
drop trigger if exists properties_jobs_search on public.properties;

drop table if exists public.purchase_templates;
drop table if exists public.job_events;
drop table if exists public.job_results;
drop table if exists public.job_extras;
drop table if exists public.job_purchases;
drop table if exists public.job_inputs;
drop table if exists public.jobs;

drop function if exists private.jobs_events();
drop function if exists private.jobs_search_refresh();
drop function if exists private.jobs_search();
drop function if exists private.limit_job_rows();
drop function if exists private.job_extras_lock();
drop function if exists private.job_purchases_lock();
drop function if exists private.job_inputs_guard();
drop function if exists private.jobs_guard();
drop function if exists private.job_frozen(uuid);
drop function if exists private.job_previsto_locked(uuid);
drop function if exists private.job_transition_ok(text, text, boolean);

drop index if exists public.properties_org_client_id_key;

alter table public.audit_log drop constraint audit_log_action_check;
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
  'organization.created', 'organization.updated',
  'invitation.created', 'invitation.revoked', 'invitation.accepted',
  'membership.role_changed', 'membership.removed',
  'account.data_exported', 'account.deleted',
  'document.issued', 'plan.changed',
  'settings.updated', 'equipment.removed', 'client.removed', 'property.removed'
)) not valid;

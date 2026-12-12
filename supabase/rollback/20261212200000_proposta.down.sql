-- Desfaz 20261212200000_proposta.sql. ATENÇÃO: apaga o modelo da proposta, as propostas (rascunhos e emitidas), os links, os
-- comprovantes de aceite e o histórico. Os registros de auditoria já gravados ficam (por isso a restrição volta como
-- `not valid`: não confere as linhas antigas). Os logotipos copiados no armazenamento (`<empresa>/quote-*`) ficam lá.
drop function if exists public.public_quote_adjust(text, text, text);
drop function if exists public.public_quote_accept(text, text, text, text, text);
drop function if exists public.public_quote_view(text, boolean);
drop function if exists public.mark_quote_rejected(uuid, text);
drop function if exists public.renew_quote_link(uuid, uuid, text);
drop function if exists public.revoke_quote_link(uuid);
drop function if exists public.emit_quote(uuid, jsonb, jsonb, date, text, text, uuid, text, jsonb, jsonb);

drop table if exists public.quote_events;
drop table if exists public.quote_acceptances;
drop table if exists public.public_links;
drop table if exists public.quotes;
drop table if exists public.quote_settings;
drop table if exists private.quote_counters;

drop function if exists private.audit_quote_settings();
drop function if exists private.quote_events_guard();
drop function if exists private.quote_acceptances_guard();
drop function if exists private.public_links_guard();
drop function if exists private.quotes_guard();
drop function if exists private.quotes_insert_guard();
drop function if exists private.actor_name();
drop function if exists private.quote_snapshot_ok(jsonb);
drop function if exists private.quote_link_expiry(date);
drop function if exists private.today_br();

alter table public.audit_log drop constraint audit_log_action_check;
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
  'organization.created', 'organization.updated',
  'invitation.created', 'invitation.revoked', 'invitation.accepted',
  'membership.role_changed', 'membership.removed',
  'account.data_exported', 'account.deleted',
  'document.issued', 'plan.changed',
  'settings.updated', 'equipment.removed', 'client.removed', 'property.removed',
  'job.status_changed', 'job.removed'
)) not valid;

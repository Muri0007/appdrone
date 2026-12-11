-- Desfaz 20261211170000_cadastros.sql. ATENÇÃO: apaga os cadastros (parâmetros, equipamentos, clientes, propriedades).
-- Os registros de auditoria já gravados ficam (por isso a restrição volta como `not valid`: não confere as linhas antigas).
drop table if exists public.properties;
drop table if exists public.clients;
drop table if exists public.support_gear;
drop table if exists public.ppe_items;
drop table if exists public.mapping_drones;
drop table if exists public.vehicles;
drop table if exists public.generators;
drop table if exists public.batteries;
drop table if exists public.drones;
drop table if exists public.org_settings;

drop function if exists private.audit_removal();
drop function if exists private.audit_org_settings();
drop function if exists private.clients_search();
drop function if exists private.limit_active_rows();
drop function if exists private.settings_guard();
drop function if exists private.row_guard();

alter table public.audit_log drop constraint audit_log_action_check;
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
  'organization.created', 'organization.updated',
  'invitation.created', 'invitation.revoked', 'invitation.accepted',
  'membership.role_changed', 'membership.removed',
  'account.data_exported', 'account.deleted',
  'document.issued', 'plan.changed'
)) not valid;

drop domain if exists public.br_state;
-- As extensões `unaccent` e `pg_trgm` ficam instaladas (inofensivas).

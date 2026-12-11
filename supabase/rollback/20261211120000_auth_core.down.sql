-- Desfaz supabase/migrations/20261211120000_auth_core.sql (F2 · T2.2).
-- Uso (só local/staging, nunca em produção com dados reais sem backup):
--   psql "$DB_URL" -f supabase/rollback/20261211120000_auth_core.down.sql
-- Apaga TODOS os dados de empresas, papéis, convites, auditoria e aceites.

drop policy if exists org_logos_select on storage.objects;
drop policy if exists org_logos_insert on storage.objects;
drop policy if exists org_logos_update on storage.objects;
drop policy if exists org_logos_delete on storage.objects;
-- Apaga só os registros; os arquivos ficam órfãos no disco do Storage (aceitável no local/staging).
set storage.allow_delete_query = 'true';
delete from storage.objects where bucket_id = 'org-logos';
delete from storage.buckets where id = 'org-logos';

drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.my_sessions();
drop function if exists public.rate_limit_hit(text, integer, integer);
drop function if exists public.accept_invitation(text);
drop function if exists public.create_organization(text, text, text, text[]);

drop table if exists public.legal_acceptances;
drop table if exists public.audit_log;
drop table if exists public.invitations;
drop table if exists public.memberships;
drop table if exists public.organizations;
drop table if exists public.profiles;
drop table if exists private.rate_limits;

drop function if exists private.handle_new_user();
drop function if exists private.invitations_guard();
drop function if exists private.memberships_guard();
drop function if exists private.organizations_guard();
drop function if exists private.set_updated_at();
drop function if exists private.org_from_path(text);
drop function if exists private.shares_org(uuid);
drop function if exists private.has_role(uuid, public.org_role);
drop function if exists private.is_member(uuid);

drop type if exists public.org_role;

alter default privileges in schema public grant all on tables to anon;
alter default privileges in schema public grant all on sequences to anon;
alter default privileges in schema public grant execute on functions to anon;
alter default privileges grant execute on functions to public;

drop schema if exists private;

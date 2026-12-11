-- Desfaz 20261211140000_audit_triggers.sql (os registros já gravados ficam).
drop trigger if exists audit_invitations on public.invitations;
drop trigger if exists audit_memberships on public.memberships;
drop trigger if exists audit_organizations on public.organizations;
drop function if exists private.audit_invitations();
drop function if exists private.audit_memberships();
drop function if exists private.audit_organizations();
drop function if exists private.audit_write(uuid, text, text, text, jsonb);

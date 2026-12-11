-- Desfaz 20261211160000_account.sql (volta o invitations_guard original, que barra a exclusão de quem convidou).
drop function if exists public.revoke_my_session(uuid);

create or replace function private.invitations_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.organization_id <> old.organization_id or new.email <> old.email or new.role <> old.role
     or new.token_hash <> old.token_hash or new.invited_by is distinct from old.invited_by
     or new.expires_at <> old.expires_at or new.created_at <> old.created_at
     or (old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at)
     or ((new.accepted_at is distinct from old.accepted_at or new.accepted_by is distinct from old.accepted_by)
         and current_setting('agrocusto.accepting_invitation', true) is distinct from 'on')
  then
    raise exception 'invitation_immutable' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function private.invitations_guard() from public, anon, authenticated;

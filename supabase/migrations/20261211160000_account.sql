-- F2 · T2.7 – Minha conta.
-- 1) Sair de um aparelho: apaga só uma sessão da própria pessoa (as chaves de renovação vão junto, em cascata).
-- 2) Correção: apagar uma conta tentava limpar invited_by/accepted_by dos convites (on delete set null) e o
--    invitations_guard barrava, então quem já tinha convidado ou aceitado convite não conseguia excluir a conta.
--    Agora a limpeza é aceita quando a pessoa referida não existe mais (é o próprio banco apagando a conta).
-- Desfazer: supabase/rollback/20261211160000_account.down.sql

create function public.revoke_my_session(p_session_id uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from auth.sessions s where s.id = p_session_id and s.user_id = (select auth.uid());
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;
revoke execute on function public.revoke_my_session(uuid) from public, anon;
grant execute on function public.revoke_my_session(uuid) to authenticated;

create or replace function private.invitations_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  -- Limpeza feita pelo próprio banco ao apagar uma conta (on delete set null).
  v_inviter_gone boolean := new.invited_by is null and old.invited_by is not null
    and not exists (select 1 from auth.users u where u.id = old.invited_by);
  v_accepter_gone boolean := new.accepted_by is null and old.accepted_by is not null
    and not exists (select 1 from auth.users u where u.id = old.accepted_by);
begin
  -- Pela API, convite só pode ser cancelado; aceitar é com accept_invitation().
  if new.organization_id <> old.organization_id or new.email <> old.email or new.role <> old.role
     or new.token_hash <> old.token_hash
     or (new.invited_by is distinct from old.invited_by and not v_inviter_gone)
     or new.expires_at <> old.expires_at or new.created_at <> old.created_at
     or (old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at)
     or (new.accepted_at is distinct from old.accepted_at
         and current_setting('agrocusto.accepting_invitation', true) is distinct from 'on')
     or (new.accepted_by is distinct from old.accepted_by and not v_accepter_gone
         and current_setting('agrocusto.accepting_invitation', true) is distinct from 'on')
  then
    raise exception 'invitation_immutable' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function private.invitations_guard() from public, anon, authenticated;

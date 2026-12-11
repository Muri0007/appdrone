-- F2 · T2.8 – Auditoria por gatilho (ADR-0016). Mudanças em empresa, vínculos e convites ficam registradas mesmo quando
-- feitas direto pela API (a pessoa tem o próprio token e a chave pública), não só pelas telas.
-- Autor = auth.uid() (vazio quando é o sistema). Sem IP aqui: o cabeçalho que chegaria ao banco pode ser forjado por quem
-- chama a API direto; o servidor grava o IP nos eventos que passam por ele (login, saída, senha, exportação, exclusão).
-- Não grava nada quando a própria empresa ou a própria conta está sendo apagada (a exclusão já tem o seu evento).
-- Desfazer: supabase/rollback/20261211140000_audit_triggers.down.sql

create function private.audit_write(
  p_org uuid, p_action text, p_entity text, p_entity_id text, p_meta jsonb
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_log (organization_id, actor_id, action, entity, entity_id, meta)
  values (
    p_org,
    (select u.id from auth.users u where u.id = (select auth.uid())),
    p_action, p_entity, p_entity_id, coalesce(p_meta, '{}'::jsonb)
  );
end;
$$;

-- Empresa: quais campos mudaram (nomes, não valores).
create function private.audit_organizations()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_fields text[] := array_remove(array[
    case when new.name is distinct from old.name then 'name' end,
    case when new.tax_id is distinct from old.tax_id then 'tax_id' end,
    case when new.state is distinct from old.state then 'state' end,
    case when new.services is distinct from old.services then 'services' end,
    case when new.logo_path is distinct from old.logo_path then 'logo' end
  ], null);
begin
  if cardinality(v_fields) > 0 then
    perform private.audit_write(new.id, 'organization.updated', 'organization', new.id::text,
      jsonb_build_object('fields', to_jsonb(v_fields)));
  end if;
  return null;
end;
$$;
create trigger audit_organizations after update on public.organizations
  for each row execute function private.audit_organizations();

-- Vínculos: mudança de papel e saída da empresa.
create function private.audit_memberships()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role then
      perform private.audit_write(new.organization_id, 'membership.role_changed', 'membership', new.user_id::text,
        jsonb_build_object('from', old.role, 'to', new.role));
    end if;
  elsif exists (select 1 from public.organizations o where o.id = old.organization_id)
        and exists (select 1 from auth.users u where u.id = old.user_id) then
    perform private.audit_write(old.organization_id, 'membership.removed', 'membership', old.user_id::text,
      jsonb_build_object('role', old.role));
  end if;
  return null;
end;
$$;
create trigger audit_memberships after update or delete on public.memberships
  for each row execute function private.audit_memberships();

-- Convites: criado e cancelado (aceito é gravado por accept_invitation). E-mail não vai para o registro.
create function private.audit_invitations()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform private.audit_write(new.organization_id, 'invitation.created', 'invitation', new.id::text,
      jsonb_build_object('role', new.role));
  elsif old.revoked_at is null and new.revoked_at is not null then
    perform private.audit_write(new.organization_id, 'invitation.revoked', 'invitation', new.id::text, '{}'::jsonb);
  end if;
  return null;
end;
$$;
create trigger audit_invitations after insert or update on public.invitations
  for each row execute function private.audit_invitations();

revoke execute on function private.audit_write(uuid, text, text, text, jsonb), private.audit_organizations(),
  private.audit_memberships(), private.audit_invitations() from public, anon, authenticated;

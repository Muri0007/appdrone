-- F2 · T2.2 – Perfis, empresas, papéis, convites, auditoria, aceites legais e limite de tentativas.
-- Regras (CLAUDE.md §6, ADR-0016):
--   * toda tabela em `public` tem RLS ligada; `anon` não acessa nada;
--   * funções de apoio ficam no schema `private` (não exposto na API), `security definer` e `search_path = ''`;
--   * nada de cálculo de negócio no banco; só integridade (ex.: empresa nunca fica sem titular).
-- Desfazer: supabase/rollback/20261211120000_auth_core.down.sql

-- ───────────────────────── Extensões, schema privado e privilégios padrão ─────────────────────────
create extension if not exists citext with schema extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- Objetos novos em `public` não ficam acessíveis ao papel anônimo nem executáveis por qualquer um.
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from anon;
-- O padrão global do Postgres dá EXECUTE a PUBLIC em toda função nova; o padrão por schema não consegue retirar isso.
alter default privileges revoke execute on functions from public;

-- ───────────────────────── Tipos ─────────────────────────
-- A ordem importa: owner < admin < member (has_role compara com <=).
create type public.org_role as enum ('owner', 'admin', 'member');

-- ───────────────────────── Tabelas ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (full_name is null or char_length(full_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Dados públicos da pessoa dentro das empresas dela (um por usuário).';

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  tax_id text check (tax_id is null or tax_id ~ '^([0-9]{11}|[0-9]{14})$'),
  state char(2) not null check (
    state in ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR',
              'PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO')
  ),
  services text[] not null check (
    cardinality(services) between 1 and 2 and services <@ array['spraying', 'mapping']::text[]
  ),
  logo_path text check (logo_path is null or char_length(logo_path) <= 200),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.organizations is 'Empresa (tenant). CNPJ/CPF guardado só com dígitos.';

create table public.memberships (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.org_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index memberships_user_id_idx on public.memberships (user_id);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email extensions.citext not null check (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  role public.org_role not null default 'member' check (role <> 'owner'),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  invited_by uuid references auth.users (id) on delete set null,
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  accepted_by uuid references auth.users (id) on delete set null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
comment on column public.invitations.token_hash is 'SHA-256 (hex) do token; o token em si só existe no link.';
create index invitations_organization_id_idx on public.invitations (organization_id);
create unique index invitations_one_pending_idx on public.invitations (organization_id, email)
  where accepted_at is null and revoked_at is null;

create table public.audit_log (
  id bigint generated always as identity primary key,
  organization_id uuid references public.organizations (id) on delete set null,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (action in (
    'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
    'organization.created', 'organization.updated',
    'invitation.created', 'invitation.revoked', 'invitation.accepted',
    'membership.role_changed', 'membership.removed',
    'account.data_exported', 'account.deleted',
    'document.issued', 'plan.changed'
  )),
  entity text,
  entity_id text,
  meta jsonb not null default '{}'::jsonb,
  ip inet,
  at timestamptz not null default now()
);
comment on table public.audit_log is 'Registro de ações sensíveis. Ninguém altera nem apaga pela API.';
create index audit_log_organization_id_at_idx on public.audit_log (organization_id, at desc);
create index audit_log_actor_id_at_idx on public.audit_log (actor_id, at desc);

create table public.legal_acceptances (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  document text not null check (document in ('terms', 'privacy')),
  version text not null check (char_length(version) <= 40),
  accepted_at timestamptz not null default now(),
  ip inet
);
create index legal_acceptances_user_id_idx on public.legal_acceptances (user_id);

-- Limite de tentativas (ADR-0016 §4). Fica fora da API.
create table private.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

-- ───────────────────────── RLS ligada em tudo ─────────────────────────
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.invitations enable row level security;
alter table public.audit_log enable row level security;
alter table public.legal_acceptances enable row level security;
alter table private.rate_limits enable row level security;

-- Sem acesso anônimo; auditoria e aceites só por funções/servidor.
revoke all on public.profiles, public.organizations, public.memberships, public.invitations,
  public.audit_log, public.legal_acceptances from anon;
revoke insert, update, delete, truncate on public.audit_log from authenticated, service_role;
revoke insert, update, delete, truncate on public.legal_acceptances from authenticated;
grant insert on public.audit_log, public.legal_acceptances to service_role;
revoke all on private.rate_limits from public, anon, authenticated;

-- ───────────────────────── Funções de apoio (RLS) ─────────────────────────
create function private.is_member(p_org uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.organization_id = p_org and m.user_id = (select auth.uid())
  );
$$;

-- p_min = 'admin' aceita owner e admin; 'owner' só owner; 'member' qualquer membro.
create function private.has_role(p_org uuid, p_min public.org_role)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.organization_id = p_org and m.user_id = (select auth.uid()) and m.role <= p_min
  );
$$;

create function private.shares_org(p_user uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships mine
    join public.memberships theirs on theirs.organization_id = mine.organization_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = p_user
  );
$$;

-- Primeiro segmento do caminho no Storage como uuid da empresa (null se não for uuid).
create function private.org_from_path(p_name text)
returns uuid
language sql immutable set search_path = ''
as $$
  select case
    when split_part(p_name, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(p_name, '/', 1)::uuid
  end;
$$;

revoke execute on function private.is_member(uuid), private.has_role(uuid, public.org_role),
  private.shares_org(uuid), private.org_from_path(text) from public, anon;
grant execute on function private.is_member(uuid), private.has_role(uuid, public.org_role),
  private.shares_org(uuid), private.org_from_path(text) to authenticated, service_role;

-- ───────────────────────── Políticas ─────────────────────────
-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.shares_org(id));
create policy profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- organizations (criação só por create_organization; exclusão só pelo servidor)
create policy organizations_select on public.organizations for select to authenticated
  using (private.is_member(id));
create policy organizations_update on public.organizations for update to authenticated
  using (private.has_role(id, 'admin')) with check (private.has_role(id, 'admin'));

-- memberships (entrada só por create_organization / accept_invitation)
create policy memberships_select on public.memberships for select to authenticated
  using (private.is_member(organization_id));
create policy memberships_update on public.memberships for update to authenticated
  using (private.has_role(organization_id, 'admin') and (role <> 'owner' or private.has_role(organization_id, 'owner')))
  with check (private.has_role(organization_id, 'admin') and (role <> 'owner' or private.has_role(organization_id, 'owner')));
create policy memberships_delete on public.memberships for delete to authenticated
  using (
    user_id = (select auth.uid())
    or (private.has_role(organization_id, 'admin') and (role <> 'owner' or private.has_role(organization_id, 'owner')))
  );

-- invitations (sem delete: cancelar = preencher revoked_at)
create policy invitations_select on public.invitations for select to authenticated
  using (private.has_role(organization_id, 'admin'));
create policy invitations_insert on public.invitations for insert to authenticated
  with check (private.has_role(organization_id, 'admin') and invited_by = (select auth.uid()));
create policy invitations_update on public.invitations for update to authenticated
  using (private.has_role(organization_id, 'admin')) with check (private.has_role(organization_id, 'admin'));

-- audit_log: titular/admin veem a empresa; cada pessoa vê os próprios eventos.
create policy audit_log_select on public.audit_log for select to authenticated
  using (
    (organization_id is not null and private.has_role(organization_id, 'admin'))
    or actor_id = (select auth.uid())
  );

-- legal_acceptances: cada pessoa vê os próprios aceites.
create policy legal_acceptances_select on public.legal_acceptances for select to authenticated
  using (user_id = (select auth.uid()));

-- ───────────────────────── Integridade (gatilhos) ─────────────────────────
create function private.set_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger organizations_updated_at before update on public.organizations
  for each row execute function private.set_updated_at();

-- Campos que só o sistema define não mudam por update.
create function private.organizations_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.id := old.id;
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  return new;
end;
$$;
create trigger organizations_guard before update on public.organizations
  for each row execute function private.organizations_guard();

create function private.memberships_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    -- Só o papel pode mudar.
    if new.organization_id <> old.organization_id or new.user_id <> old.user_id then
      raise exception 'membership_immutable' using errcode = '42501';
    end if;
  end if;
  -- A empresa nunca fica sem titular (exceto quando a própria empresa está sendo apagada).
  if old.role = 'owner'
     and (tg_op = 'DELETE' or new.role <> 'owner')
     and exists (select 1 from public.organizations o where o.id = old.organization_id)
     and not exists (
       select 1 from public.memberships m
       where m.organization_id = old.organization_id and m.role = 'owner' and m.user_id <> old.user_id
     )
  then
    raise exception 'last_owner' using errcode = '23514',
      hint = 'Passe a posse da empresa para outra pessoa antes.';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
create trigger memberships_guard before update or delete on public.memberships
  for each row execute function private.memberships_guard();

create function private.invitations_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  -- Pela API, convite só pode ser cancelado; aceitar é com accept_invitation().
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
create trigger invitations_guard before update on public.invitations
  for each row execute function private.invitations_guard();

-- Funções de gatilho não são chamáveis por ninguém.
revoke execute on function private.set_updated_at(), private.organizations_guard(),
  private.memberships_guard(), private.invitations_guard() from public, anon, authenticated;

-- Perfil criado junto com o usuário.
create function private.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''));
  return new;
end;
$$;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ───────────────────────── Funções chamadas pelo app ─────────────────────────
-- Cria a empresa e o titular numa transação só (onboarding, T2.3).
create function public.create_organization(
  p_name text, p_tax_id text, p_state text, p_services text[]
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_org uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  insert into public.organizations (name, tax_id, state, services, created_by)
  values (btrim(p_name), nullif(p_tax_id, ''), upper(p_state), p_services, v_uid)
  returning id into v_org;
  insert into public.memberships (organization_id, user_id, role) values (v_org, v_uid, 'owner');
  insert into public.audit_log (organization_id, actor_id, action, entity, entity_id)
  values (v_org, v_uid, 'organization.created', 'organization', v_org::text);
  return v_org;
end;
$$;
revoke execute on function public.create_organization(text, text, text, text[]) from public, anon;
grant execute on function public.create_organization(text, text, text, text[]) to authenticated;

-- Aceita um convite: confere hash, validade, uso único e se o e-mail confirmado bate.
create function public.accept_invitation(p_token text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_inv public.invitations;
  v_email text;
  v_confirmed timestamptz;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  select * into v_inv from public.invitations
  where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
  for update;
  if not found then
    raise exception 'invitation_not_found' using errcode = 'P0002';
  elsif v_inv.revoked_at is not null then
    raise exception 'invitation_revoked' using errcode = 'P0001';
  elsif v_inv.accepted_at is not null then
    raise exception 'invitation_used' using errcode = 'P0001';
  elsif v_inv.expires_at <= now() then
    raise exception 'invitation_expired' using errcode = 'P0001';
  end if;
  select u.email, u.email_confirmed_at into v_email, v_confirmed from auth.users u where u.id = v_uid;
  if v_confirmed is null or lower(v_email) <> lower(v_inv.email::text) then
    raise exception 'invitation_email_mismatch' using errcode = 'P0001';
  end if;

  insert into public.memberships (organization_id, user_id, role)
  values (v_inv.organization_id, v_uid, v_inv.role)
  on conflict (organization_id, user_id) do nothing;

  perform set_config('agrocusto.accepting_invitation', 'on', true);
  update public.invitations set accepted_at = now(), accepted_by = v_uid where id = v_inv.id;
  perform set_config('agrocusto.accepting_invitation', 'off', true);

  insert into public.audit_log (organization_id, actor_id, action, entity, entity_id)
  values (v_inv.organization_id, v_uid, 'invitation.accepted', 'invitation', v_inv.id::text);
  return v_inv.organization_id;
end;
$$;
revoke execute on function public.accept_invitation(text) from public, anon;
grant execute on function public.accept_invitation(text) to authenticated;

-- Conta uma tentativa e diz se ainda está dentro do limite (janela fixa). Só o servidor chama.
create function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  if p_limit < 1 or p_window_seconds < 1 or char_length(p_key) > 300 then
    raise exception 'invalid_rate_limit' using errcode = '22023';
  end if;
  insert into private.rate_limits (key, window_start, hits) values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = private.rate_limits.hits + 1
  returning hits into v_hits;
  -- Limpeza oportunista de janelas antigas.
  delete from private.rate_limits where window_start < now() - interval '1 day';
  return v_hits <= p_limit;
end;
$$;
revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- Aparelhos conectados da própria pessoa (Minha conta, T2.7).
create function public.my_sessions()
returns table (id uuid, created_at timestamptz, updated_at timestamptz, user_agent text, ip text)
language sql stable security definer set search_path = ''
as $$
  select s.id, s.created_at, s.updated_at, s.user_agent, host(s.ip)
  from auth.sessions s
  where s.user_id = (select auth.uid())
  order by s.updated_at desc nulls last;
$$;
revoke execute on function public.my_sessions() from public, anon;
grant execute on function public.my_sessions() to authenticated;

-- ───────────────────────── Storage: logotipos ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('org-logos', 'org-logos', false, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy org_logos_select on storage.objects for select to authenticated
  using (bucket_id = 'org-logos' and private.is_member(private.org_from_path(name)));
create policy org_logos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'org-logos' and private.has_role(private.org_from_path(name), 'admin'));
create policy org_logos_update on storage.objects for update to authenticated
  using (bucket_id = 'org-logos' and private.has_role(private.org_from_path(name), 'admin'))
  with check (bucket_id = 'org-logos' and private.has_role(private.org_from_path(name), 'admin'));
create policy org_logos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'org-logos' and private.has_role(private.org_from_path(name), 'admin'));

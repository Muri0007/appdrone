-- F6 · T6.1 – Proposta ao cliente: modelo da empresa, propostas (versões), contador, link público, aceite e histórico
-- (docs/F6-PLANO.md §2).
-- Regras (CLAUDE.md §6 e §9, ADR-0008, MODELO-DADOS):
--   * toda tabela tem `organization_id` (ou `org_id`, no contador) e RLS; a API não tem DELETE;
--   * a proposta é um RASCUNHO editável até ser emitida; ao emitir (`emit_quote`) ela recebe número, versão, o documento do
--     cliente (`snapshot`, sem nenhum custo interno) e o link. Depois disso NADA do conteúdo muda (gatilho, vale até para o dono
--     do banco); só a situação anda: emitida → aceita / recusada / substituída;
--   * o número é por empresa, dado na 1ª emissão do serviço, e a versão sobe a cada nova emissão. O contador roda na mesma
--     transação da emissão: não fica buraco;
--   * o cliente NÃO tem acesso a tabela nenhuma: o servidor chama 3 funções (`public_quote_view`, `public_quote_accept`,
--     `public_quote_adjust`) que só a chave secreta executa. O link guarda só o hash do token;
--   * nada de cálculo de negócio no banco: o documento chega pronto do servidor (que usa o motor).
-- Desfazer: supabase/rollback/20261212200000_proposta.down.sql

-- ───────────────────────── Apoio ─────────────────────────
-- "Hoje" no Brasil: a validade da proposta vale até o fim do dia (horário de Brasília).
create function private.today_br()
returns date
language sql stable set search_path = ''
as $$ select (now() at time zone 'America/Sao_Paulo')::date; $$;

-- Quando o link deixa de abrir: 30 dias depois do fim da validade (decisão 7).
create function private.quote_link_expiry(p_valid_until date)
returns timestamptz
language sql immutable set search_path = ''
as $$ select ((p_valid_until + 31)::timestamp at time zone 'America/Sao_Paulo'); $$;

-- Segunda barreira contra vazamento de custo: o documento não pode ter, em nenhum nível, chave com nome de custo, margem,
-- lucro, ganho, mínimo ou hora de voo. (A primeira barreira é o schema estrito do servidor.)
create function private.quote_snapshot_ok(p jsonb)
returns boolean
language sql immutable set search_path = ''
as $$
  select p is not null
    and jsonb_typeof(p) = 'object'
    and octet_length(p::text) <= 60000
    and not exists (
      select 1 from jsonb_path_query(p, 'lax $.** ? (@.type() == "object").keyvalue().key') k
      where (k #>> '{}') ~* '(cost|custo(?!m)|margin|margem|profit|lucro|ganho|breakeven|minimum|minimo|hourly|per_?hour)'
    );
$$;

create function private.actor_name()
returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce(nullif(btrim((select p.full_name from public.profiles p where p.id = (select auth.uid()))), ''), 'Equipe');
$$;

-- ───────────────────────── Tabelas ─────────────────────────
-- Modelo da empresa (contato, cor, rodapé, validade e pagamento padrão, termos). JSON validado por Zod no servidor.
create table public.quote_settings (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  schema_version integer not null default 1 check (schema_version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.quote_settings is 'Modelo da proposta da empresa (T6.3). Uma linha por empresa; só titular/admin gravam.';

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  number integer check (number is null or number >= 1),
  version integer check (version is null or version >= 1),
  status text not null default 'draft' check (status in ('draft', 'issued', 'accepted', 'rejected', 'superseded')),
  -- Escolhas do rascunho: itens que aparecem, validade em dias, pagamento, observações.
  options jsonb not null default '{}'::jsonb check (jsonb_typeof(options) = 'object'),
  -- O documento do cliente (só o que ele vê). Nulo no rascunho; depois de emitido nunca muda.
  snapshot jsonb,
  valid_until date,
  -- Cópia do logotipo no ato da emissão (decisão 16).
  logo_path text check (logo_path is null or char_length(logo_path) <= 200),
  engine_version text check (engine_version is null or char_length(engine_version) <= 20),
  issued_at timestamptz,
  issued_by uuid references auth.users (id) on delete set null,
  accepted_at timestamptz,
  rejected_at timestamptz,
  reject_reason text check (reject_reason is null or char_length(reject_reason) <= 500),
  superseded_at timestamptz,
  first_viewed_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id),
  constraint quotes_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade,
  check (status <> 'draft' or (snapshot is null and number is null and version is null and valid_until is null)),
  check (status = 'draft' or (snapshot is not null and number is not null and version is not null
    and valid_until is not null and issued_at is not null and engine_version is not null)),
  check (status <> 'accepted' or accepted_at is not null),
  check (status <> 'rejected' or (rejected_at is not null and reject_reason is not null)),
  check (status <> 'superseded' or superseded_at is not null),
  check (snapshot is null or private.quote_snapshot_ok(snapshot))
);
comment on table public.quotes is 'Proposta ao cliente. Rascunho editável; emitida = documento fixo (snapshot) com número e versão.';
-- Número e versão por empresa, sem repetir.
create unique index quotes_number_version_key on public.quotes (organization_id, number, version) where number is not null;
-- Um rascunho por serviço.
create unique index quotes_one_draft_key on public.quotes (job_id) where status = 'draft' and deleted_at is null;
create index quotes_job_idx on public.quotes (organization_id, job_id, created_at desc) where deleted_at is null;

-- Contador de números por empresa. Só as funções de emissão mexem (fica em `private`: nenhuma política).
create table private.quote_counters (
  org_id uuid primary key references public.organizations (id) on delete cascade,
  last_number integer not null default 0 check (last_number >= 0)
);
alter table private.quote_counters enable row level security;
revoke all on private.quote_counters from public, anon, authenticated;

create table public.public_links (
  id uuid primary key,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  quote_id uuid not null,
  -- O token NÃO fica aqui: só o hash (SHA-256 em hexadecimal). O servidor recalcula o token a partir do `id` e de um segredo.
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint public_links_quote_fk foreign key (organization_id, quote_id)
    references public.quotes (organization_id, id) on delete cascade
);
comment on table public.public_links is 'Link público da proposta (/p/<token>). Guarda só o hash do token.';
-- Um link ativo por proposta.
create unique index public_links_active_key on public.public_links (quote_id) where revoked_at is null;

-- Comprovante do aceite do cliente. Só recebe inserção, pela função `public_quote_accept`.
create table public.quote_acceptances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  quote_id uuid not null,
  name text not null check (char_length(name) between 2 and 120),
  tax_id text check (tax_id is null or tax_id ~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$'),
  accepted_at timestamptz not null default now(),
  ip text check (ip is null or char_length(ip) <= 64),
  user_agent text check (user_agent is null or char_length(user_agent) <= 300),
  unique (quote_id),
  constraint quote_acceptances_quote_fk foreign key (organization_id, quote_id)
    references public.quotes (organization_id, id) on delete cascade
);
comment on table public.quote_acceptances is 'Comprovante de aceite (nome, documento opcional, data/hora, IP e navegador). Não é assinatura digital.';

-- O que aconteceu com a proposta (todo membro lê). Só recebe inserção, por funções; `seen_at` é a "marca de lido".
create table public.quote_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  quote_id uuid not null,
  kind text not null check (kind in (
    'issued', 'viewed', 'adjust_requested', 'accepted', 'rejected', 'revoked', 'link_renewed', 'superseded')),
  actor_name text check (actor_name is null or char_length(actor_name) <= 120),
  message text check (message is null or char_length(message) <= 500),
  at timestamptz not null default clock_timestamp(),
  seen_at timestamptz,
  constraint quote_events_quote_fk foreign key (organization_id, quote_id)
    references public.quotes (organization_id, id) on delete cascade
);
create index quote_events_quote_idx on public.quote_events (quote_id, at);
create index quote_events_unseen_idx on public.quote_events (organization_id, at desc) where seen_at is null;

-- ───────────────────────── RLS ─────────────────────────
alter table public.quote_settings enable row level security;
alter table public.quotes enable row level security;
alter table public.public_links enable row level security;
alter table public.quote_acceptances enable row level security;
alter table public.quote_events enable row level security;

revoke all on public.quote_settings, public.quotes, public.public_links, public.quote_acceptances, public.quote_events from anon;
revoke delete, truncate on public.quote_settings, public.quotes, public.public_links, public.quote_acceptances,
  public.quote_events from authenticated;
-- A API só LÊ links, comprovantes e histórico (e marca o histórico como lido); tudo o mais vem das funções.
revoke insert, update on public.public_links, public.quote_acceptances, public.quote_events from authenticated;
grant update (seen_at) on public.quote_events to authenticated;
-- Propostas: a API cria o rascunho e muda as opções ou exclui o RASCUNHO. A situação só muda pelas funções.
revoke insert, update on public.quotes from authenticated;
grant insert (id, organization_id, job_id, options, created_by) on public.quotes to authenticated;
grant update (options, deleted_at) on public.quotes to authenticated;

create policy quote_settings_select on public.quote_settings for select to authenticated
  using (private.is_member(organization_id));
create policy quote_settings_insert on public.quote_settings for insert to authenticated
  with check (private.has_role(organization_id, 'admin'));
create policy quote_settings_update on public.quote_settings for update to authenticated
  using (private.has_role(organization_id, 'admin')) with check (private.has_role(organization_id, 'admin'));

create policy quotes_select on public.quotes for select to authenticated
  using (private.is_member(organization_id));
create policy quotes_insert on public.quotes for insert to authenticated
  with check (private.is_member(organization_id) and created_by = (select auth.uid()));
create policy quotes_update on public.quotes for update to authenticated
  using (private.is_member(organization_id)) with check (private.is_member(organization_id));

create policy public_links_select on public.public_links for select to authenticated
  using (private.is_member(organization_id));
create policy quote_acceptances_select on public.quote_acceptances for select to authenticated
  using (private.is_member(organization_id));
create policy quote_events_select on public.quote_events for select to authenticated
  using (private.is_member(organization_id));
create policy quote_events_update on public.quote_events for update to authenticated
  using (private.is_member(organization_id)) with check (private.is_member(organization_id));

-- ───────────────────────── Gatilhos ─────────────────────────
create function private.quotes_insert_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  -- Só se faz proposta de serviço ainda em rascunho, orçado ou aprovado.
  if not exists (select 1 from public.jobs j
    where j.organization_id = new.organization_id and j.id = new.job_id and j.deleted_at is null
      and j.status in ('draft', 'quoted', 'approved')) then
    raise exception 'o serviço não aceita proposta nova' using errcode = 'check_violation', hint = 'job_locked';
  end if;
  return new;
end;
$$;
create trigger quotes_insert_guard before insert on public.quotes
  for each row execute function private.quotes_insert_guard();

-- O conteúdo de uma proposta emitida nunca muda (vale para todos os papéis, inclusive o dono do banco); a situação só
-- anda pelas mudanças permitidas; só rascunho pode ser excluído.
create function private.quotes_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.id := old.id;
  new.organization_id := old.organization_id;
  new.job_id := old.job_id;
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  if old.status = 'draft' then
    if new.status not in ('draft', 'issued') then
      raise exception 'mudança de situação não permitida' using errcode = 'check_violation', hint = 'invalid_transition';
    end if;
    return new;
  end if;
  if (new.options, new.snapshot, new.number, new.version, new.valid_until, new.logo_path, new.engine_version,
      new.issued_at, new.issued_by)
     is distinct from
     (old.options, old.snapshot, old.number, old.version, old.valid_until, old.logo_path, old.engine_version,
      old.issued_at, old.issued_by) then
    raise exception 'a proposta emitida não muda' using errcode = 'check_violation', hint = 'quote_immutable';
  end if;
  if new.deleted_at is distinct from old.deleted_at then
    raise exception 'só rascunho pode ser excluído' using errcode = 'check_violation', hint = 'only_draft';
  end if;
  if new.status <> old.status and (old.status, new.status) not in (
      ('issued', 'accepted'), ('issued', 'rejected'), ('issued', 'superseded'),
      ('accepted', 'superseded'), ('rejected', 'superseded')) then
    raise exception 'mudança de situação não permitida' using errcode = 'check_violation', hint = 'invalid_transition';
  end if;
  -- Marcas que se gravam uma vez só.
  new.first_viewed_at := coalesce(old.first_viewed_at, new.first_viewed_at);
  if old.accepted_at is not null then new.accepted_at := old.accepted_at; end if;
  if old.rejected_at is not null then new.rejected_at := old.rejected_at; new.reject_reason := old.reject_reason; end if;
  if old.superseded_at is not null then new.superseded_at := old.superseded_at; end if;
  return new;
end;
$$;
create trigger quotes_guard before update on public.quotes for each row execute function private.quotes_guard();

-- Link: só se pode REVOGAR (uma vez). O resto não muda.
create function private.public_links_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if (new.id, new.organization_id, new.quote_id, new.token_hash, new.expires_at, new.created_by, new.created_at)
     is distinct from
     (old.id, old.organization_id, old.quote_id, old.token_hash, old.expires_at, old.created_by, old.created_at) then
    raise exception 'o link só pode ser revogado' using errcode = 'check_violation', hint = 'link_immutable';
  end if;
  if old.revoked_at is not null then
    new.revoked_at := old.revoked_at;
  end if;
  return new;
end;
$$;
create trigger public_links_guard before update on public.public_links
  for each row execute function private.public_links_guard();

-- Comprovantes não mudam e não saem; o histórico só ganha a marca de lido. A única saída é em cascata: ao excluir a
-- empresa ou a conta (LGPD) a proposta já foi apagada quando esta linha vai junto, e aí o comprovante sai também.
-- Apagar só o comprovante, com a proposta ainda existindo, continua proibido.
create function private.quote_acceptances_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'DELETE' and not exists (select 1 from public.quotes where id = old.quote_id) then
    return old;
  end if;
  raise exception 'este registro não muda' using errcode = 'check_violation', hint = 'immutable';
end;
$$;
create trigger quote_acceptances_immutable before update or delete on public.quote_acceptances
  for each row execute function private.quote_acceptances_guard();

create function private.quote_events_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if (new.id, new.organization_id, new.quote_id, new.kind, new.actor_name, new.message, new.at)
     is distinct from (old.id, old.organization_id, old.quote_id, old.kind, old.actor_name, old.message, old.at) then
    raise exception 'o histórico não muda' using errcode = 'check_violation', hint = 'immutable';
  end if;
  return new;
end;
$$;
create trigger quote_events_guard before update on public.quote_events
  for each row execute function private.quote_events_guard();

create trigger quote_settings_guard before update on public.quote_settings
  for each row execute function private.settings_guard();
create trigger quote_settings_updated_at before update on public.quote_settings
  for each row execute function private.set_updated_at();
create trigger quotes_updated_at before update on public.quotes
  for each row execute function private.set_updated_at();

-- ───────────────────────── Auditoria ─────────────────────────
alter table public.audit_log drop constraint audit_log_action_check;
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
  'organization.created', 'organization.updated',
  'invitation.created', 'invitation.revoked', 'invitation.accepted',
  'membership.role_changed', 'membership.removed',
  'account.data_exported', 'account.deleted',
  'document.issued', 'plan.changed',
  'settings.updated', 'equipment.removed', 'client.removed', 'property.removed',
  'job.status_changed', 'job.removed',
  'quote.link_revoked', 'quote.accepted', 'quote.rejected', 'quote.draft_removed', 'quote_settings.updated'
));

create function private.audit_quote_settings()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.audit_write(new.organization_id, 'quote_settings.updated', 'quote_settings', new.organization_id::text, '{}'::jsonb);
  return null;
end;
$$;
create trigger audit_quote_settings after insert or update on public.quote_settings
  for each row execute function private.audit_quote_settings();
create trigger audit_quotes_removal after update on public.quotes
  for each row execute function private.audit_removal('quote.draft_removed');

-- ───────────────────────── Funções do membro ─────────────────────────
-- Emite a proposta: confere o serviço, dá número e versão, grava o documento, troca a versão anterior para "substituída",
-- cria o link e, se o serviço ainda era rascunho, passa para "orçado" (tudo ou nada). O servidor manda o documento já pronto
-- (calculado com o motor) e o hash do link.
create function public.emit_quote(
  p_quote uuid, p_options jsonb, p_snapshot jsonb, p_valid_until date, p_logo_path text, p_engine_version text,
  p_link_id uuid, p_token_hash text,
  p_job_inputs jsonb default null, p_job_result jsonb default null
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  q public.quotes%rowtype;
  j public.jobs%rowtype;
  v_number integer;
  v_version integer;
  v_actor text := private.actor_name();
begin
  select * into q from public.quotes where id = p_quote and deleted_at is null;
  if not found or not private.is_member(q.organization_id) then
    raise exception 'proposta não encontrada' using errcode = 'P0002', hint = 'not_found';
  end if;
  -- Trava o serviço primeiro (duas emissões do mesmo serviço andam em fila) e depois a proposta.
  select * into j from public.jobs where id = q.job_id and deleted_at is null for update;
  if not found then
    raise exception 'o serviço não aceita proposta nova' using errcode = 'check_violation', hint = 'job_locked';
  end if;
  select * into q from public.quotes where id = p_quote for update;
  if q.status <> 'draft' or q.deleted_at is not null then
    raise exception 'a proposta já foi emitida' using errcode = 'check_violation', hint = 'already_issued';
  end if;
  if j.status not in ('draft', 'quoted', 'approved') then
    raise exception 'o serviço não aceita proposta nova' using errcode = 'check_violation', hint = 'job_locked';
  end if;
  if j.client_id is null or j.property_id is null then
    raise exception 'escolha o cliente e a propriedade' using errcode = 'check_violation', hint = 'client_required';
  end if;
  if j.area_ha is null or j.adopted_price_per_ha is null then
    raise exception 'faltam campos obrigatórios' using errcode = 'check_violation', hint = 'incomplete';
  end if;
  if p_options is null or jsonb_typeof(p_options) <> 'object' then
    raise exception 'opções inválidas' using errcode = '22023', hint = 'invalid_options';
  end if;
  if not private.quote_snapshot_ok(p_snapshot) then
    raise exception 'documento inválido' using errcode = '22023', hint = 'invalid_snapshot';
  end if;
  if p_valid_until is null or p_valid_until < private.today_br() or p_valid_until > private.today_br() + 365 then
    raise exception 'validade inválida' using errcode = '22023', hint = 'invalid_validity';
  end if;
  if p_link_id is null or p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'link inválido' using errcode = '22023', hint = 'invalid_link';
  end if;
  if p_engine_version is null or char_length(p_engine_version) > 20 then
    raise exception 'versão do motor inválida' using errcode = '22023', hint = 'invalid_engine';
  end if;
  -- O logotipo copiado tem de estar na pasta da própria empresa.
  if p_logo_path is not null and (char_length(p_logo_path) > 200 or p_logo_path not like (q.organization_id::text || '/%')) then
    raise exception 'logotipo inválido' using errcode = '22023', hint = 'invalid_logo';
  end if;

  if j.status = 'draft' then
    perform public.change_job_status(j.id, 'quoted', null, p_job_inputs, p_job_result, p_engine_version);
  end if;

  select max(x.number) into v_number from public.quotes x where x.job_id = j.id and x.number is not null;
  if v_number is null then
    insert into private.quote_counters (org_id, last_number) values (j.organization_id, 1)
    on conflict (org_id) do update set last_number = private.quote_counters.last_number + 1
    returning last_number into v_number;
    v_version := 1;
  else
    select max(x.version) + 1 into v_version from public.quotes x where x.job_id = j.id and x.number = v_number;
  end if;

  with replaced as (
    update public.quotes set status = 'superseded', superseded_at = now()
    where job_id = j.id and id <> q.id and deleted_at is null and status in ('issued', 'accepted', 'rejected')
    returning id
  )
  insert into public.quote_events (organization_id, quote_id, kind, actor_name)
  select j.organization_id, r.id, 'superseded', v_actor from replaced r;

  update public.quotes
  set options = p_options, status = 'issued', number = v_number, version = v_version, snapshot = p_snapshot,
      valid_until = p_valid_until, logo_path = p_logo_path, engine_version = p_engine_version,
      issued_at = now(), issued_by = (select auth.uid())
  where id = q.id;

  insert into public.public_links (id, organization_id, quote_id, token_hash, expires_at, created_by)
  values (p_link_id, q.organization_id, q.id, p_token_hash, private.quote_link_expiry(p_valid_until), (select auth.uid()));
  insert into public.quote_events (organization_id, quote_id, kind, actor_name)
  values (q.organization_id, q.id, 'issued', v_actor);
  perform private.audit_write(q.organization_id, 'document.issued', 'quotes', q.id::text,
    jsonb_build_object('number', v_number, 'version', v_version));
  return jsonb_build_object('number', v_number, 'version', v_version);
end;
$$;

-- Desativa o link da proposta ("Este link foi desativado").
create function public.revoke_quote_link(p_quote uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  q public.quotes%rowtype;
  v_done integer;
begin
  select * into q from public.quotes where id = p_quote and deleted_at is null for update;
  if not found or not private.is_member(q.organization_id) or q.status = 'draft' then
    raise exception 'proposta não encontrada' using errcode = 'P0002', hint = 'not_found';
  end if;
  update public.public_links set revoked_at = now() where quote_id = q.id and revoked_at is null;
  get diagnostics v_done = row_count;
  if v_done = 0 then
    raise exception 'o link já estava desativado' using errcode = 'check_violation', hint = 'already_revoked';
  end if;
  insert into public.quote_events (organization_id, quote_id, kind, actor_name)
  values (q.organization_id, q.id, 'revoked', private.actor_name());
  perform private.audit_write(q.organization_id, 'quote.link_revoked', 'quotes', q.id::text,
    jsonb_build_object('number', q.number, 'version', q.version));
end;
$$;

-- Gera um link novo (o anterior, se estiver ativo, é desativado). Só para proposta ainda viva.
create function public.renew_quote_link(p_quote uuid, p_link_id uuid, p_token_hash text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  q public.quotes%rowtype;
begin
  select * into q from public.quotes where id = p_quote and deleted_at is null for update;
  if not found or not private.is_member(q.organization_id) or q.status = 'draft' then
    raise exception 'proposta não encontrada' using errcode = 'P0002', hint = 'not_found';
  end if;
  if q.status = 'superseded' then
    raise exception 'esta versão foi substituída' using errcode = 'check_violation', hint = 'superseded';
  end if;
  if private.today_br() > q.valid_until + 30 then
    raise exception 'a proposta venceu há muito tempo' using errcode = 'check_violation', hint = 'too_old';
  end if;
  if p_link_id is null or p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'link inválido' using errcode = '22023', hint = 'invalid_link';
  end if;
  update public.public_links set revoked_at = now() where quote_id = q.id and revoked_at is null;
  insert into public.public_links (id, organization_id, quote_id, token_hash, expires_at, created_by)
  values (p_link_id, q.organization_id, q.id, p_token_hash, private.quote_link_expiry(q.valid_until), (select auth.uid()));
  insert into public.quote_events (organization_id, quote_id, kind, actor_name)
  values (q.organization_id, q.id, 'link_renewed', private.actor_name());
end;
$$;

-- O dono marca que o cliente recusou (o cliente só tem "Aceitar" e "Pedir ajuste").
create function public.mark_quote_rejected(p_quote uuid, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  q public.quotes%rowtype;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  select * into q from public.quotes where id = p_quote and deleted_at is null for update;
  if not found or not private.is_member(q.organization_id) then
    raise exception 'proposta não encontrada' using errcode = 'P0002', hint = 'not_found';
  end if;
  if q.status <> 'issued' then
    raise exception 'mudança de situação não permitida' using errcode = 'check_violation', hint = 'invalid_transition';
  end if;
  if v_reason is null or char_length(v_reason) < 3 then
    raise exception 'informe o motivo' using errcode = 'check_violation', hint = 'note_required';
  end if;
  update public.quotes set status = 'rejected', rejected_at = now(), reject_reason = left(v_reason, 500) where id = q.id;
  insert into public.quote_events (organization_id, quote_id, kind, actor_name, message)
  values (q.organization_id, q.id, 'rejected', private.actor_name(), left(v_reason, 500));
  perform private.audit_write(q.organization_id, 'quote.rejected', 'quotes', q.id::text,
    jsonb_build_object('number', q.number, 'version', q.version));
end;
$$;

-- ───────────────────────── Funções do cliente (só a chave secreta executa) ─────────────────────────
-- Devolve o que o cliente pode ver: o documento, a situação e o comprovante. Token errado, apagado ou vencido de vez = nulo
-- (a página mostra sempre o mesmo "Link não encontrado"). `p_track` falso não conta como visita (robô de pré-visualização).
create function public.public_quote_view(p_hash text, p_track boolean default true)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  l public.public_links%rowtype;
  q public.quotes%rowtype;
  v_status text;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    return null;
  end if;
  select * into l from public.public_links where token_hash = p_hash;
  if not found or now() >= l.expires_at then
    return null;
  end if;
  select * into q from public.quotes where id = l.quote_id and deleted_at is null;
  if not found or q.status = 'draft' then
    return null;
  end if;
  if l.revoked_at is not null then
    return jsonb_build_object('linkRevoked', true, 'companyName', q.snapshot #>> '{company,name}');
  end if;
  v_status := case when q.status = 'issued' and private.today_br() > q.valid_until then 'expired' else q.status end;
  if p_track and q.status = 'issued' and q.first_viewed_at is null then
    update public.quotes set first_viewed_at = now() where id = q.id and first_viewed_at is null;
    insert into public.quote_events (organization_id, quote_id, kind) values (q.organization_id, q.id, 'viewed');
  end if;
  return jsonb_build_object(
    'linkRevoked', false,
    'status', v_status,
    'number', q.number,
    'version', q.version,
    'snapshot', q.snapshot,
    'validUntil', q.valid_until,
    'issuedAt', q.issued_at,
    'logoPath', q.logo_path,
    'acceptance', (select jsonb_build_object('name', a.name, 'at', a.accepted_at)
                   from public.quote_acceptances a where a.quote_id = q.id)
  );
end;
$$;

-- Aceite do cliente. Resultado: ok, already, expired, revoked, superseded, closed ou not_found. Nome e documento inválidos
-- levantam erro (a tela confere antes; o banco é a última palavra).
create function public.public_quote_accept(p_hash text, p_name text, p_tax_id text, p_ip text, p_ua text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  l public.public_links%rowtype;
  q public.quotes%rowtype;
  v_name text := btrim(coalesce(p_name, ''));
  v_tax text := nullif(btrim(coalesce(p_tax_id, '')), '');
  v_acc public.quote_acceptances%rowtype;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'informe o nome' using errcode = '22023', hint = 'invalid_name';
  end if;
  if v_tax is not null and v_tax !~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$' then
    raise exception 'documento inválido' using errcode = '22023', hint = 'invalid_tax_id';
  end if;
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('result', 'not_found');
  end if;
  select * into l from public.public_links where token_hash = p_hash;
  if not found or now() >= l.expires_at then
    return jsonb_build_object('result', 'not_found');
  end if;
  select * into q from public.quotes where id = l.quote_id and deleted_at is null for update;
  if not found or q.status = 'draft' then
    return jsonb_build_object('result', 'not_found');
  end if;
  if l.revoked_at is not null then
    return jsonb_build_object('result', 'revoked');
  end if;
  if q.status = 'accepted' then
    select * into v_acc from public.quote_acceptances where quote_id = q.id;
    return jsonb_build_object('result', 'already', 'name', v_acc.name, 'at', v_acc.accepted_at);
  end if;
  if q.status = 'superseded' then
    return jsonb_build_object('result', 'superseded');
  end if;
  if q.status = 'rejected' then
    return jsonb_build_object('result', 'closed');
  end if;
  if private.today_br() > q.valid_until then
    return jsonb_build_object('result', 'expired');
  end if;
  insert into public.quote_acceptances (organization_id, quote_id, name, tax_id, ip, user_agent)
  values (q.organization_id, q.id, v_name, v_tax, nullif(left(btrim(coalesce(p_ip, '')), 64), ''), nullif(left(btrim(coalesce(p_ua, '')), 300), ''))
  returning * into v_acc;
  update public.quotes set status = 'accepted', accepted_at = v_acc.accepted_at where id = q.id;
  insert into public.quote_events (organization_id, quote_id, kind, actor_name)
  values (q.organization_id, q.id, 'accepted', v_name);
  perform private.audit_write(q.organization_id, 'quote.accepted', 'quotes', q.id::text,
    jsonb_build_object('number', q.number, 'version', q.version));
  return jsonb_build_object('result', 'ok', 'name', v_acc.name, 'at', v_acc.accepted_at);
end;
$$;

-- "Pedir ajuste": o cliente escreve o que quer mudar. Não muda a situação; o dono vê no histórico.
create function public.public_quote_adjust(p_hash text, p_name text, p_message text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  l public.public_links%rowtype;
  q public.quotes%rowtype;
  v_name text := btrim(coalesce(p_name, ''));
  v_msg text := btrim(coalesce(p_message, ''));
begin
  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'informe o nome' using errcode = '22023', hint = 'invalid_name';
  end if;
  if char_length(v_msg) < 3 or char_length(v_msg) > 500 then
    raise exception 'escreva o que precisa mudar' using errcode = '22023', hint = 'invalid_message';
  end if;
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('result', 'not_found');
  end if;
  select * into l from public.public_links where token_hash = p_hash;
  if not found or now() >= l.expires_at then
    return jsonb_build_object('result', 'not_found');
  end if;
  select * into q from public.quotes where id = l.quote_id and deleted_at is null for update;
  if not found or q.status = 'draft' then
    return jsonb_build_object('result', 'not_found');
  end if;
  if l.revoked_at is not null then
    return jsonb_build_object('result', 'revoked');
  end if;
  if q.status = 'superseded' then
    return jsonb_build_object('result', 'superseded');
  end if;
  if q.status <> 'issued' then
    return jsonb_build_object('result', 'closed');
  end if;
  insert into public.quote_events (organization_id, quote_id, kind, actor_name, message)
  values (q.organization_id, q.id, 'adjust_requested', v_name, v_msg);
  return jsonb_build_object('result', 'ok');
end;
$$;

-- ───────────────────────── Permissões das funções ─────────────────────────
revoke execute on function public.emit_quote(uuid, jsonb, jsonb, date, text, text, uuid, text, jsonb, jsonb),
  public.revoke_quote_link(uuid), public.renew_quote_link(uuid, uuid, text), public.mark_quote_rejected(uuid, text)
  from public, anon;
grant execute on function public.emit_quote(uuid, jsonb, jsonb, date, text, text, uuid, text, jsonb, jsonb),
  public.revoke_quote_link(uuid), public.renew_quote_link(uuid, uuid, text), public.mark_quote_rejected(uuid, text)
  to authenticated;

-- As 3 do cliente: SÓ a chave secreta do servidor (nem visitante, nem pessoa logada).
revoke execute on function public.public_quote_view(text, boolean), public.public_quote_accept(text, text, text, text, text),
  public.public_quote_adjust(text, text, text) from public, anon, authenticated;
grant execute on function public.public_quote_view(text, boolean), public.public_quote_accept(text, text, text, text, text),
  public.public_quote_adjust(text, text, text) to service_role;

-- A restrição de `quotes` chama esta função com o papel de quem grava.
grant execute on function private.quote_snapshot_ok(jsonb) to authenticated, service_role;
revoke execute on function private.today_br(), private.quote_link_expiry(date), private.actor_name(),
  private.quotes_insert_guard(), private.quotes_guard(), private.public_links_guard(), private.quote_acceptances_guard(),
  private.quote_events_guard(), private.audit_quote_settings() from public, anon;

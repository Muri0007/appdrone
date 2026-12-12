-- F5 · T5.1 – Serviços: serviço, entradas das 3 etapas, compras, imprevistos, fotos do cálculo, histórico e modelos de
-- compras (docs/F5-PLANO.md §2).
-- Regras (CLAUDE.md §6 e §9, ADR-0008, MODELO-DADOS):
--   * toda tabela tem `organization_id` e RLS; qualquer membro da empresa lê e edita serviços (a decisão 9 vale na MUDANÇA DE
--     SITUAÇÃO: só titular/admin fecha, cancela serviço aprovado e reabre);
--   * a situação do serviço só muda pela função `change_job_status` (a coluna `status` não é gravável pela API);
--   * a API não tem DELETE: exclusão é suave (`deleted_at`); `job_results` e `job_events` só recebem inserções;
--   * a partir de "Em andamento" o PREVISTO trava (entradas, compras previstas); realizado e imprevistos seguem até fechar;
--   * nada de cálculo de negócio no banco: as colunas de dinheiro de `jobs` são CÓPIAS do resultado do motor, gravadas pelo
--     servidor para a lista.
-- Desfazer: supabase/rollback/20261212100000_servicos.down.sql

-- A propriedade de um serviço tem de ser do cliente dele.
create unique index properties_org_client_id_key on public.properties (organization_id, client_id, id);

-- ───────────────────────── Serviço ─────────────────────────
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  client_id uuid,
  property_id uuid,
  title text not null check (char_length(btrim(title)) between 1 and 160),
  status text not null default 'draft' check (status in (
    'draft', 'quoted', 'approved', 'in_progress', 'done', 'closed', 'cancelled')),
  crop_target text check (crop_target is null or char_length(crop_target) <= 80),
  area_ha numeric(14,4) check (area_ha is null or area_ha > 0),
  planned_start date,
  -- Cópias do resultado do motor para a lista (nulas enquanto faltar campo obrigatório).
  adopted_price_per_ha numeric(14,4) check (adopted_price_per_ha is null or adopted_price_per_ha >= 0),
  total_cost numeric(14,4) check (total_cost is null or total_cost >= 0),
  price_per_ha numeric(14,4) check (price_per_ha is null or price_per_ha >= 0),
  price_status text check (price_status is null or price_status in ('ok', 'below_target', 'loss')),
  engine_version text check (engine_version is null or char_length(engine_version) <= 20),
  -- Título + cliente + propriedade sem acento e em minúsculas, para a busca. Gravado pelo gatilho.
  search_text text not null default '',
  duplicated_from uuid,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id),
  check (property_id is null or client_id is not null),
  constraint jobs_client_fk foreign key (organization_id, client_id)
    references public.clients (organization_id, id),
  constraint jobs_property_fk foreign key (organization_id, client_id, property_id)
    references public.properties (organization_id, client_id, id)
);
comment on table public.jobs is 'Serviço (job): um trabalho para um cliente/propriedade. As colunas de dinheiro são cópias do motor para a lista.';
create index jobs_list_idx on public.jobs (organization_id, status, created_at desc) where deleted_at is null;
create index jobs_client_idx on public.jobs (organization_id, client_id) where deleted_at is null;
create index jobs_search_idx on public.jobs using gin (search_text extensions.gin_trgm_ops);

-- Entradas das 3 etapas + preço a praticar (JSON do motor, validado por Zod no servidor) e cenários salvos.
create table public.job_inputs (
  job_id uuid primary key,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  scenarios jsonb not null default '{}'::jsonb check (jsonb_typeof(scenarios) = 'object'),
  schema_version integer not null default 1 check (schema_version >= 1),
  updated_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint job_inputs_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
comment on table public.job_inputs is 'Entradas do serviço (antes, durante, após, preço a praticar). `updated_at` confere conflito entre aparelhos.';

create table public.job_purchases (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  position smallint not null default 0 check (position >= 0),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  category text not null check (category in ('team_food', 'farm_supplies', 'drone_cleaning')),
  basis text not null check (basis in ('per_person_day', 'per_day', 'per_job')),
  quantity numeric(14,4) not null check (quantity >= 0),
  unit text not null default '' check (char_length(unit) <= 20),
  unit_price numeric(14,4) not null check (unit_price >= 0),
  included boolean not null default true,
  actual_amount numeric(14,4) check (actual_amount is null or actual_amount >= 0),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint job_purchases_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
comment on table public.job_purchases is 'Lista de compras do serviço: previsto (colunas) e realizado (`actual_amount`).';
create index job_purchases_job_idx on public.job_purchases (job_id, position) where deleted_at is null;

create table public.job_extras (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  occurred_on date not null,
  description text not null check (char_length(btrim(description)) between 1 and 200),
  category text check (category is null or category in (
    'water_food', 'fuel', 'repairs', 'materials', 'extra_labor', 'tolls_freight_lodging', 'other')),
  stage text not null check (stage in ('before', 'during', 'after')),
  amount numeric(14,4) not null check (amount >= 0),
  note text not null default '' check (char_length(note) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint job_extras_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
comment on table public.job_extras is 'Imprevistos: gastos que não estavam previstos (aqui e no modo campo).';
create index job_extras_job_idx on public.job_extras (job_id, occurred_on) where deleted_at is null;

-- Foto do cálculo (entradas + parâmetros + equipamentos + resultado + versão do motor). Só recebe inserção, pela função
-- `change_job_status`. A foto de "Aprovado" é a que o serviço passa a usar no lugar dos cadastros (decisão 2).
create table public.job_results (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  reason text not null check (reason in ('quoted', 'approved', 'done', 'closed')),
  inputs_snapshot jsonb not null check (jsonb_typeof(inputs_snapshot) = 'object'),
  result jsonb not null check (jsonb_typeof(result) = 'object'),
  engine_version text not null check (char_length(engine_version) between 1 and 20),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default clock_timestamp(),
  constraint job_results_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
create index job_results_job_idx on public.job_results (job_id, created_at desc);

-- Histórico que todo membro lê (o `audit_log` só o admin lê). Só recebe inserção, por gatilhos e pela função de status.
create table public.job_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  kind text not null check (kind in ('created', 'duplicated', 'status', 'archived', 'unarchived')),
  from_status text,
  to_status text,
  note text check (note is null or char_length(note) <= 500),
  actor_id uuid references auth.users (id) on delete set null,
  -- `clock_timestamp()`: eventos da mesma transação continuam em ordem.
  at timestamptz not null default clock_timestamp(),
  constraint job_events_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
create index job_events_job_idx on public.job_events (job_id, at);

-- Modelos de lista de compras (decisão 7).
create table public.purchase_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 100),
  is_example boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create unique index purchase_templates_name_idx on public.purchase_templates (organization_id, lower(btrim(name)))
  where deleted_at is null;

-- ───────────────────────── RLS ─────────────────────────
alter table public.jobs enable row level security;
alter table public.job_inputs enable row level security;
alter table public.job_purchases enable row level security;
alter table public.job_extras enable row level security;
alter table public.job_results enable row level security;
alter table public.job_events enable row level security;
alter table public.purchase_templates enable row level security;

revoke all on public.jobs, public.job_inputs, public.job_purchases, public.job_extras, public.job_results,
  public.job_events, public.purchase_templates from anon;
revoke delete, truncate on public.jobs, public.job_inputs, public.job_purchases, public.job_extras, public.job_results,
  public.job_events, public.purchase_templates from authenticated;
-- Fotos e histórico: só leitura pela API (as inserções vêm de funções e gatilhos do banco).
revoke insert, update on public.job_results, public.job_events from authenticated;
-- A situação do serviço só muda por `change_job_status`: a API grava as outras colunas, não `status`.
revoke update on public.jobs from authenticated;
grant update (client_id, property_id, title, crop_target, area_ha, planned_start, adopted_price_per_ha, total_cost,
  price_per_ha, price_status, engine_version, archived_at, deleted_at) on public.jobs to authenticated;

create policy jobs_select on public.jobs for select to authenticated
  using (private.is_member(organization_id));
create policy jobs_insert on public.jobs for insert to authenticated
  with check (private.is_member(organization_id) and created_by = (select auth.uid())
    and status = 'draft' and archived_at is null and deleted_at is null);
create policy jobs_update on public.jobs for update to authenticated
  using (private.is_member(organization_id)) with check (private.is_member(organization_id));

create policy job_inputs_select on public.job_inputs for select to authenticated
  using (private.is_member(organization_id));
create policy job_inputs_insert on public.job_inputs for insert to authenticated
  with check (private.is_member(organization_id));
create policy job_inputs_update on public.job_inputs for update to authenticated
  using (private.is_member(organization_id)) with check (private.is_member(organization_id));

create policy job_results_select on public.job_results for select to authenticated
  using (private.is_member(organization_id));
create policy job_events_select on public.job_events for select to authenticated
  using (private.is_member(organization_id));

do $$
declare
  t text;
begin
  foreach t in array array['job_purchases', 'job_extras', 'purchase_templates']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (private.is_member(organization_id))',
      t || '_select', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (private.is_member(organization_id) and created_by = (select auth.uid()))$p$, t || '_insert', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (private.is_member(organization_id)) with check (private.is_member(organization_id))$p$, t || '_update', t);
  end loop;
end;
$$;

-- ───────────────────────── Situações e travas ─────────────────────────
-- Tabela de mudanças permitidas (espelhada em src/domain/jobs/status.ts; os dois têm teste da matriz inteira).
--   qualquer membro:  rascunho → orçado → aprovado → em andamento → concluído; volta de orçado e de aprovado;
--                     cancelar rascunho ou orçado.
--   só titular/admin: cancelar aprovado, em andamento ou concluído; voltar de em andamento ou concluído; fechar;
--                     reabrir fechado ou cancelado.
create function private.job_transition_ok(p_from text, p_to text, p_admin boolean)
returns boolean
language sql immutable set search_path = ''
as $$
  select case
    when (p_from, p_to) in (
      ('draft', 'quoted'), ('quoted', 'approved'), ('approved', 'in_progress'), ('in_progress', 'done'),
      ('quoted', 'draft'), ('approved', 'quoted'), ('draft', 'cancelled'), ('quoted', 'cancelled')
    ) then true
    when p_admin and (p_from, p_to) in (
      ('approved', 'cancelled'), ('in_progress', 'cancelled'), ('done', 'cancelled'),
      ('in_progress', 'approved'), ('done', 'in_progress'), ('done', 'closed'),
      ('closed', 'done'), ('cancelled', 'draft')
    ) then true
    else false
  end;
$$;

-- O previsto (entradas e compras previstas) trava a partir de "Em andamento"; tudo trava em fechado e cancelado.
create function private.job_previsto_locked(p_job uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.jobs j
    where j.id = p_job and j.status in ('in_progress', 'done', 'closed', 'cancelled'));
$$;
create function private.job_frozen(p_job uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.jobs j where j.id = p_job and j.status in ('closed', 'cancelled'));
$$;

create function private.jobs_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.id := old.id;
  new.organization_id := old.organization_id;
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  new.duplicated_from := old.duplicated_from;
  if old.status in ('in_progress', 'done', 'closed', 'cancelled')
     and (new.client_id is distinct from old.client_id or new.property_id is distinct from old.property_id) then
    raise exception 'o serviço está travado: cliente e propriedade não mudam' using errcode = 'check_violation', hint = 'job_locked';
  end if;
  if new.deleted_at is not null and old.deleted_at is null and old.status <> 'draft' then
    raise exception 'só rascunho pode ser excluído' using errcode = 'check_violation', hint = 'only_draft';
  end if;
  return new;
end;
$$;

create function private.job_inputs_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.job_id := old.job_id;
  new.organization_id := old.organization_id;
  new.created_at := old.created_at;
  new.updated_by := (select auth.uid());
  -- Os cenários podem ser explorados num serviço aprovado; as entradas não mudam depois de "Em andamento".
  if new.data is distinct from old.data and private.job_previsto_locked(old.job_id) then
    raise exception 'o previsto do serviço está travado' using errcode = 'check_violation', hint = 'job_locked';
  end if;
  return new;
end;
$$;

create function private.job_purchases_lock()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if private.job_previsto_locked(new.job_id) then
      raise exception 'o previsto do serviço está travado' using errcode = 'check_violation', hint = 'job_locked';
    end if;
    return new;
  end if;
  if private.job_frozen(old.job_id) then
    raise exception 'o serviço está fechado' using errcode = 'check_violation', hint = 'job_closed';
  end if;
  if private.job_previsto_locked(old.job_id)
     and (new.name, new.category, new.basis, new.quantity, new.unit, new.unit_price, new.included, new.position, new.deleted_at)
         is distinct from
         (old.name, old.category, old.basis, old.quantity, old.unit, old.unit_price, old.included, old.position, old.deleted_at) then
    raise exception 'o previsto do serviço está travado' using errcode = 'check_violation', hint = 'job_locked';
  end if;
  return new;
end;
$$;

create function private.job_extras_lock()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if private.job_frozen(coalesce(new.job_id, old.job_id)) then
    raise exception 'o serviço está fechado' using errcode = 'check_violation', hint = 'job_closed';
  end if;
  return new;
end;
$$;

-- Limite de linhas por serviço (os mesmos limites das listas do motor).
create function private.limit_job_rows()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_limit integer := tg_argv[0]::integer;
  v_count integer;
begin
  if new.deleted_at is not null then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || new.job_id::text, 0));
  execute format('select count(*) from public.%I where job_id = $1 and deleted_at is null and id <> $2', tg_table_name)
    into v_count using new.job_id, new.id;
  if v_count >= v_limit then
    raise exception 'limite de % linhas atingido', v_limit using errcode = 'check_violation', hint = 'limit_reached';
  end if;
  return new;
end;
$$;

-- Campos que só o sistema define não mudam por update (compras, imprevistos e modelos).
create trigger job_purchases_guard before update on public.job_purchases for each row execute function private.row_guard();
create trigger job_extras_guard before update on public.job_extras for each row execute function private.row_guard();
create trigger purchase_templates_guard before update on public.purchase_templates for each row execute function private.row_guard();
create trigger jobs_guard before update on public.jobs for each row execute function private.jobs_guard();
create trigger job_inputs_guard before update on public.job_inputs for each row execute function private.job_inputs_guard();

create trigger job_purchases_lock before insert or update on public.job_purchases
  for each row execute function private.job_purchases_lock();
create trigger job_extras_lock before insert or update on public.job_extras
  for each row execute function private.job_extras_lock();
create trigger job_purchases_limit before insert or update of deleted_at on public.job_purchases
  for each row execute function private.limit_job_rows(100);
create trigger job_extras_limit before insert or update of deleted_at on public.job_extras
  for each row execute function private.limit_job_rows(500);
create trigger purchase_templates_limit before insert or update of deleted_at on public.purchase_templates
  for each row execute function private.limit_active_rows(10);

create trigger jobs_updated_at before update on public.jobs for each row execute function private.set_updated_at();
create trigger job_inputs_updated_at before update on public.job_inputs for each row execute function private.set_updated_at();
create trigger job_purchases_updated_at before update on public.job_purchases for each row execute function private.set_updated_at();
create trigger job_extras_updated_at before update on public.job_extras for each row execute function private.set_updated_at();
create trigger purchase_templates_updated_at before update on public.purchase_templates
  for each row execute function private.set_updated_at();

-- ───────────────────────── Busca ─────────────────────────
create function private.jobs_search()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.search_text := lower(extensions.unaccent('extensions.unaccent'::regdictionary, btrim(
    new.title || ' ' || coalesce(new.crop_target, '') || ' '
    || coalesce((select c.name from public.clients c where c.organization_id = new.organization_id and c.id = new.client_id), '')
    || ' '
    || coalesce((select p.name from public.properties p where p.organization_id = new.organization_id and p.id = new.property_id), '')
  )));
  return new;
end;
$$;
create trigger jobs_search before insert or update of title, crop_target, client_id, property_id on public.jobs
  for each row execute function private.jobs_search();

-- Cliente ou propriedade renomeados: a busca dos serviços acompanha.
create function private.jobs_search_refresh()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_table_name = 'clients' then
    update public.jobs set title = title where organization_id = new.organization_id and client_id = new.id;
  else
    update public.jobs set title = title where organization_id = new.organization_id and property_id = new.id;
  end if;
  return null;
end;
$$;
create trigger clients_jobs_search after update of name on public.clients
  for each row execute function private.jobs_search_refresh();
create trigger properties_jobs_search after update of name on public.properties
  for each row execute function private.jobs_search_refresh();

-- ───────────────────────── Histórico e auditoria ─────────────────────────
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
));

create function private.jobs_events()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.job_events (organization_id, job_id, kind, to_status, actor_id)
    values (new.organization_id, new.id, case when new.duplicated_from is null then 'created' else 'duplicated' end,
      new.status, (select auth.uid()));
  elsif new.archived_at is distinct from old.archived_at then
    insert into public.job_events (organization_id, job_id, kind, actor_id)
    values (new.organization_id, new.id, case when new.archived_at is null then 'unarchived' else 'archived' end,
      (select auth.uid()));
  end if;
  return null;
end;
$$;
create trigger jobs_events_insert after insert on public.jobs for each row execute function private.jobs_events();
create trigger jobs_events_archive after update of archived_at on public.jobs
  for each row execute function private.jobs_events();
create trigger audit_jobs after update on public.jobs for each row execute function private.audit_removal('job.removed');

-- ───────────────────────── Funções de uso da API ─────────────────────────
-- Muda a situação do serviço. Confere o papel, a tabela de mudanças, o motivo (cancelar e reabrir) e, nas mudanças para
-- orçado, aprovado, concluído e fechado, guarda a foto do cálculo que o servidor calculou com o motor.
create function public.change_job_status(
  p_job uuid, p_to text, p_note text default null,
  p_inputs jsonb default null, p_result jsonb default null, p_engine_version text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  j public.jobs%rowtype;
  v_admin boolean;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_snapshot boolean;
begin
  select * into j from public.jobs where id = p_job and deleted_at is null for update;
  if not found or not private.is_member(j.organization_id) then
    raise exception 'serviço não encontrado' using errcode = 'P0002', hint = 'not_found';
  end if;
  v_admin := private.has_role(j.organization_id, 'admin');

  if p_to is null or not private.job_transition_ok(j.status, p_to, true) then
    raise exception 'mudança de situação não permitida' using errcode = 'check_violation', hint = 'invalid_transition';
  end if;
  if not private.job_transition_ok(j.status, p_to, v_admin) then
    raise exception 'só o titular ou um administrador pode fazer esta mudança' using errcode = '42501', hint = 'admin_required';
  end if;

  -- Cancelar e reabrir pedem o motivo.
  if (p_to = 'cancelled' or (j.status, p_to) in (
        ('in_progress', 'approved'), ('done', 'in_progress'), ('closed', 'done'), ('cancelled', 'draft')))
     and (v_note is null or char_length(v_note) < 3) then
    raise exception 'informe o motivo' using errcode = 'check_violation', hint = 'note_required';
  end if;

  if j.status = 'draft' and p_to = 'quoted' then
    if j.client_id is null or j.property_id is null then
      raise exception 'escolha o cliente e a propriedade' using errcode = 'check_violation', hint = 'client_required';
    end if;
    if j.area_ha is null or j.price_per_ha is null then
      raise exception 'faltam campos obrigatórios' using errcode = 'check_violation', hint = 'incomplete';
    end if;
  end if;

  v_snapshot := (j.status, p_to) in (
    ('draft', 'quoted'), ('quoted', 'approved'), ('in_progress', 'done'), ('done', 'closed'));
  if v_snapshot then
    if p_inputs is null or p_result is null or jsonb_typeof(p_inputs) <> 'object' or jsonb_typeof(p_result) <> 'object'
       or p_engine_version is null then
      raise exception 'falta a foto do cálculo' using errcode = 'check_violation', hint = 'snapshot_required';
    end if;
    insert into public.job_results (organization_id, job_id, reason, inputs_snapshot, result, engine_version, created_by)
    values (j.organization_id, j.id, p_to, p_inputs, p_result, p_engine_version, (select auth.uid()));
  end if;

  update public.jobs set status = p_to where id = j.id;
  insert into public.job_events (organization_id, job_id, kind, from_status, to_status, note, actor_id)
  values (j.organization_id, j.id, 'status', j.status, p_to, v_note, (select auth.uid()));
  perform private.audit_write(j.organization_id, 'job.status_changed', 'jobs', j.id::text,
    jsonb_build_object('from', j.status, 'to', p_to));
end;
$$;

-- Cria o serviço com as entradas e a lista de compras de uma vez (ou nada). Roda com o papel de quem chama: a RLS vale.
create function public.create_job(
  p_org uuid, p_title text, p_client uuid, p_property uuid, p_crop text, p_area numeric,
  p_data jsonb, p_purchases jsonb default '[]'::jsonb
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into public.jobs (id, organization_id, client_id, property_id, title, crop_target, area_ha)
  values (v_id, p_org, p_client, p_property, p_title, nullif(btrim(coalesce(p_crop, '')), ''), p_area);
  insert into public.job_inputs (job_id, organization_id, data) values (v_id, p_org, p_data);
  insert into public.job_purchases (organization_id, job_id, position, name, category, basis, quantity, unit, unit_price, included)
  select p_org, v_id, (x.ordinality - 1)::smallint, x.name, x.category, x.basis, x.quantity, coalesce(x.unit, ''),
    x."unitPrice", coalesce(x.include, true)
  from rows from (jsonb_to_recordset(coalesce(p_purchases, '[]'::jsonb))
    as (name text, category text, basis text, quantity numeric, unit text, "unitPrice" numeric, include boolean))
    with ordinality as x;
  return v_id;
end;
$$;

-- Duplica: entradas e compras previstas; zera realizado, imprevistos e datas; volta para rascunho; mantém cliente e propriedade.
create function public.duplicate_job(p_job uuid, p_title text)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  src public.jobs%rowtype;
  v_id uuid := gen_random_uuid();
begin
  select * into src from public.jobs where id = p_job and deleted_at is null;
  if not found then
    raise exception 'serviço não encontrado' using errcode = 'P0002', hint = 'not_found';
  end if;
  insert into public.jobs (id, organization_id, client_id, property_id, title, crop_target, area_ha,
    adopted_price_per_ha, total_cost, price_per_ha, price_status, engine_version, duplicated_from)
  values (v_id, src.organization_id, src.client_id, src.property_id, p_title, src.crop_target, src.area_ha,
    src.adopted_price_per_ha, src.total_cost, src.price_per_ha, src.price_status, src.engine_version, src.id);
  insert into public.job_inputs (job_id, organization_id, data, scenarios, schema_version)
  select v_id, i.organization_id, i.data, i.scenarios, i.schema_version from public.job_inputs i where i.job_id = p_job;
  insert into public.job_purchases (organization_id, job_id, position, name, category, basis, quantity, unit, unit_price, included)
  select p.organization_id, v_id, p.position, p.name, p.category, p.basis, p.quantity, p.unit, p.unit_price, p.included
  from public.job_purchases p where p.job_id = p_job and p.deleted_at is null;
  return v_id;
end;
$$;

-- ───────────────────────── Compras: salvar a lista inteira de uma vez ─────────────────────────
-- Versão da lista (quantas linhas e a última mudança): o salvamento automático confere para não pisar em outro aparelho.
create function public.job_purchases_token(p_job uuid)
returns text
language sql stable set search_path = ''
as $$
  select count(*)::text || ':' || coalesce(max(updated_at)::text, '')
  from public.job_purchases where job_id = p_job and deleted_at is null;
$$;

-- A tela manda a lista inteira (ids criados no aparelho); a função compara com o que existe: remove o que saiu
-- (exclusão suave), muda o que mudou e cria o que é novo, tudo ou nada. Roda com o papel de quem chama (RLS e travas valem).
create function public.save_job_purchases(p_job uuid, p_token text, p_items jsonb)
returns text
language plpgsql set search_path = ''
as $$
declare
  v_org uuid;
  v_ids uuid[];
  r record;
begin
  if jsonb_typeof(p_items) is distinct from 'array'
     or exists (select 1 from jsonb_array_elements(p_items) e where jsonb_typeof(e) <> 'object' or e->>'id' is null) then
    raise exception 'lista de compras inválida' using errcode = '22023', hint = 'invalid';
  end if;
  if jsonb_array_length(p_items) > 100 then
    raise exception 'limite de 100 linhas atingido' using errcode = 'check_violation', hint = 'limit_reached';
  end if;
  select organization_id into v_org from public.jobs where id = p_job and deleted_at is null;
  if v_org is null then
    raise exception 'serviço não encontrado' using errcode = 'P0002', hint = 'not_found';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('save_job_purchases' || p_job::text, 0));
  if public.job_purchases_token(p_job) is distinct from p_token then
    raise exception 'a lista mudou em outro aparelho' using errcode = '40001', hint = 'conflict';
  end if;

  select coalesce(array_agg((e->>'id')::uuid), '{}') into v_ids from jsonb_array_elements(p_items) e;

  update public.job_purchases set deleted_at = now()
  where job_id = p_job and deleted_at is null and id <> all (v_ids);

  for r in
    select (e.value->>'id')::uuid as id,
           (e.ordinality - 1)::smallint as position,
           btrim(e.value->>'name') as name,
           e.value->>'category' as category,
           e.value->>'basis' as basis,
           round((e.value->>'quantity')::numeric, 4) as quantity,
           coalesce(btrim(e.value->>'unit'), '') as unit,
           round((e.value->>'unitPrice')::numeric, 4) as unit_price,
           coalesce((e.value->>'include')::boolean, true) as included,
           round((e.value->>'actualAmount')::numeric, 4) as actual_amount
    from jsonb_array_elements(p_items) with ordinality as e(value, ordinality)
  loop
    update public.job_purchases p
    set position = r.position, name = r.name, category = r.category, basis = r.basis, quantity = r.quantity,
        unit = r.unit, unit_price = r.unit_price, included = r.included, actual_amount = r.actual_amount, deleted_at = null
    where p.id = r.id and p.job_id = p_job
      and (p.position, p.name, p.category, p.basis, p.quantity, p.unit, p.unit_price, p.included, p.actual_amount, p.deleted_at)
          is distinct from (r.position, r.name, r.category, r.basis, r.quantity, r.unit, r.unit_price, r.included, r.actual_amount,
                            null::timestamptz);
    if not found and not exists (select 1 from public.job_purchases p where p.id = r.id) then
      insert into public.job_purchases (id, organization_id, job_id, position, name, category, basis, quantity, unit, unit_price,
                                        included, actual_amount)
      values (r.id, v_org, p_job, r.position, r.name, r.category, r.basis, r.quantity, r.unit, r.unit_price, r.included, r.actual_amount);
    end if;
  end loop;

  return public.job_purchases_token(p_job);
end;
$$;

revoke execute on function public.job_purchases_token(uuid), public.save_job_purchases(uuid, text, jsonb) from public, anon;
grant execute on function public.job_purchases_token(uuid), public.save_job_purchases(uuid, text, jsonb) to authenticated;

revoke execute on function public.change_job_status(uuid, text, text, jsonb, jsonb, text),
  public.create_job(uuid, text, uuid, uuid, text, numeric, jsonb, jsonb), public.duplicate_job(uuid, text) from public, anon;
grant execute on function public.change_job_status(uuid, text, text, jsonb, jsonb, text),
  public.create_job(uuid, text, uuid, uuid, text, numeric, jsonb, jsonb), public.duplicate_job(uuid, text) to authenticated;
-- As travas rodam com o papel de quem edita (gatilhos comuns), então quem edita precisa poder executá-las.
grant execute on function private.job_previsto_locked(uuid), private.job_frozen(uuid) to authenticated, service_role;
revoke execute on function private.job_transition_ok(text, text, boolean), private.jobs_events(), private.jobs_search(),
  private.jobs_search_refresh(), private.limit_job_rows() from public, anon;

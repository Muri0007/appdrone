-- F4 · T4.1 – Cadastros: parâmetros da empresa, equipamentos, clientes e propriedades (docs/F4-PLANO.md §2).
-- Regras (CLAUDE.md §6 e §9, ADR-0008, ADR-0016):
--   * toda tabela tem `organization_id` e RLS: leitura para quem é da empresa; escrita de parâmetros e equipamentos só para
--     titular/admin; clientes e propriedades qualquer membro edita;
--   * exclusão é suave (`deleted_at`); a API não tem DELETE nessas tabelas;
--   * colunas para o que aparece em listas e para os divisores dos cálculos (com CHECK: nunca zero onde divide), e `extra jsonb`
--     para o resto, validado por Zod no servidor;
--   * nada de cálculo de negócio no banco; só integridade, limites e auditoria.
-- Desfazer: supabase/rollback/20261211170000_cadastros.down.sql

-- ───────────────────────── Extensões e tipos ─────────────────────────
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

create domain public.br_state as char(2) check (
  value in ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR',
            'PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO')
);

-- ───────────────────────── Parâmetros da empresa ─────────────────────────
create table public.org_settings (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  schema_version integer not null default 1 check (schema_version >= 1),
  -- Campos que ainda têm o valor de exemplo (lista de nomes). Some quando a pessoa muda o valor ou o confirma.
  example_flags jsonb not null default '[]'::jsonb check (jsonb_typeof(example_flags) = 'array'),
  -- "Não tenho": o serviço não usa gerador / drone de mapeamento (docs/F4-PLANO.md, decisão 3).
  no_generator boolean not null default false,
  no_mapping_drone boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.org_settings is 'Parâmetros da empresa (aba Parâmetros da planilha). Uma linha por empresa; criada no primeiro salvamento.';

-- ───────────────────────── Equipamentos ─────────────────────────
create table public.drones (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  slot smallint not null check (slot between 1 and 3),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  preset_key text check (preset_key is null or char_length(preset_key) <= 60),
  purchase_price numeric(14,4) not null check (purchase_price >= 0),
  resale_pct numeric(14,4) not null check (resale_pct between 0 and 1),
  life_hours numeric(14,4) not null check (life_hours > 0),
  life_years numeric(14,4) not null check (life_years > 0),
  hours_per_year numeric(14,4) not null check (hours_per_year > 0),
  tank_l numeric(14,4) not null check (tank_l > 0),
  swath_m numeric(14,4) not null check (swath_m > 0),
  speed_kmh numeric(14,4) not null check (speed_kmh > 0),
  field_efficiency numeric(14,4) not null check (field_efficiency > 0 and field_efficiency <= 1),
  ground_time_min numeric(14,4) not null check (ground_time_min >= 0),
  extra jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  example_fields text[] not null default '{}',
  source_note text check (source_note is null or char_length(source_note) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
comment on table public.drones is 'Drones de pulverização (até 3 ativos por empresa: `slot` 1 a 3).';
-- O limite de 3 vem daqui: dois drones ativos não ocupam o mesmo lugar.
create unique index drones_slot_idx on public.drones (organization_id, slot) where deleted_at is null;

-- Kit de baterias: um por drone (vive e some junto com o drone).
create table public.batteries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  drone_id uuid not null,
  price numeric(14,4) not null check (price >= 0),
  rated_cycles numeric(14,4) not null check (rated_cycles > 0),
  cycle_use_pct numeric(14,4) not null check (cycle_use_pct > 0 and cycle_use_pct <= 1),
  quantity integer not null check (quantity > 0),
  life_years numeric(14,4) not null check (life_years > 0),
  cycles_per_year numeric(14,4) not null check (cycles_per_year > 0),
  extra jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  example_fields text[] not null default '{}',
  source_note text check (source_note is null or char_length(source_note) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (drone_id),
  constraint batteries_drone_fk foreign key (organization_id, drone_id)
    references public.drones (organization_id, id) on delete cascade
);
comment on table public.batteries is 'Kit de baterias do drone (um por drone).';

create table public.generators (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null default 'Gerador' check (char_length(btrim(name)) between 1 and 120),
  purchase_price numeric(14,4) not null check (purchase_price >= 0),
  resale_pct numeric(14,4) not null check (resale_pct between 0 and 1),
  life_hours numeric(14,4) not null check (life_hours > 0),
  life_years numeric(14,4) not null check (life_years > 0),
  hours_per_year numeric(14,4) not null check (hours_per_year > 0),
  extra jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  example_fields text[] not null default '{}',
  source_note text check (source_note is null or char_length(source_note) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
create unique index generators_one_active_idx on public.generators (organization_id) where deleted_at is null;

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null default 'Veículo' check (char_length(btrim(name)) between 1 and 120),
  purchase_price numeric(14,4) not null check (purchase_price >= 0),
  resale_pct numeric(14,4) not null check (resale_pct between 0 and 1),
  life_km numeric(14,4) not null check (life_km > 0),
  life_years numeric(14,4) not null check (life_years > 0),
  km_per_year numeric(14,4) not null check (km_per_year > 0),
  km_per_l numeric(14,4) not null check (km_per_l > 0),
  extra jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  example_fields text[] not null default '{}',
  source_note text check (source_note is null or char_length(source_note) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
create unique index vehicles_one_active_idx on public.vehicles (organization_id) where deleted_at is null;

create table public.mapping_drones (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  purchase_price numeric(14,4) not null check (purchase_price >= 0),
  resale_pct numeric(14,4) not null check (resale_pct between 0 and 1),
  life_hours numeric(14,4) not null check (life_hours > 0),
  life_years numeric(14,4) not null check (life_years > 0),
  flight_hours_per_year numeric(14,4) not null check (flight_hours_per_year > 0),
  extra jsonb not null default '{}'::jsonb check (jsonb_typeof(extra) = 'object'),
  example_fields text[] not null default '{}',
  source_note text check (source_note is null or char_length(source_note) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
create unique index mapping_drones_one_active_idx on public.mapping_drones (organization_id) where deleted_at is null;

create table public.ppe_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  sort_order integer not null default 0,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  price numeric(14,4) not null check (price >= 0),
  life_days numeric(14,4) not null check (life_days >= 0),
  buy_for_job boolean not null default false,
  quantity_per_person numeric(14,4) not null check (quantity_per_person >= 0),
  example_fields text[] not null default '{}',
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
create index ppe_items_org_idx on public.ppe_items (organization_id, sort_order) where deleted_at is null;

create table public.support_gear (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  sort_order integer not null default 0,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  price numeric(14,4) not null check (price >= 0),
  resale_pct numeric(14,4) not null check (resale_pct between 0 and 1),
  life_years numeric(14,4) not null check (life_years >= 0),
  maintenance_per_year numeric(14,4) not null check (maintenance_per_year >= 0),
  example_fields text[] not null default '{}',
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
create index support_gear_org_idx on public.support_gear (organization_id, sort_order) where deleted_at is null;

-- ───────────────────────── Clientes e propriedades ─────────────────────────
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 120),
  tax_id text check (tax_id is null or tax_id ~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$'),
  phone text check (phone is null or char_length(phone) <= 30),
  email text check (email is null or (char_length(email) <= 200 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  city text check (city is null or char_length(city) <= 120),
  state public.br_state,
  notes text check (notes is null or char_length(notes) <= 2000),
  -- Nome + cidade sem acento e em minúsculas, para a busca ("joao" acha "João"). Gravado pelo gatilho.
  search_name text not null default '',
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id)
);
create index clients_org_idx on public.clients (organization_id) where deleted_at is null;
create index clients_search_idx on public.clients using gin (search_name extensions.gin_trgm_ops);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  client_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  city text check (city is null or char_length(city) <= 120),
  state public.br_state,
  area_ha numeric(14,4) check (area_ha is null or area_ha > 0),
  latitude numeric(9,6) check (latitude is null or latitude between -90 and 90),
  longitude numeric(9,6) check (longitude is null or longitude between -180 and 180),
  notes text check (notes is null or char_length(notes) <= 2000),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (organization_id, id),
  check ((latitude is null) = (longitude is null)),
  constraint properties_client_fk foreign key (organization_id, client_id)
    references public.clients (organization_id, id) on delete cascade
);
create index properties_client_idx on public.properties (organization_id, client_id) where deleted_at is null;

-- ───────────────────────── RLS ─────────────────────────
alter table public.org_settings enable row level security;
alter table public.drones enable row level security;
alter table public.batteries enable row level security;
alter table public.generators enable row level security;
alter table public.vehicles enable row level security;
alter table public.mapping_drones enable row level security;
alter table public.ppe_items enable row level security;
alter table public.support_gear enable row level security;
alter table public.clients enable row level security;
alter table public.properties enable row level security;

-- Sem acesso anônimo e sem DELETE pela API (a exclusão é suave: `deleted_at`).
revoke all on public.org_settings, public.drones, public.batteries, public.generators, public.vehicles,
  public.mapping_drones, public.ppe_items, public.support_gear, public.clients, public.properties from anon;
revoke delete, truncate on public.org_settings, public.drones, public.batteries, public.generators, public.vehicles,
  public.mapping_drones, public.ppe_items, public.support_gear, public.clients, public.properties from authenticated;

-- Parâmetros: todos da empresa leem; só titular/admin gravam.
create policy org_settings_select on public.org_settings for select to authenticated
  using (private.is_member(organization_id));
create policy org_settings_insert on public.org_settings for insert to authenticated
  with check (private.has_role(organization_id, 'admin'));
create policy org_settings_update on public.org_settings for update to authenticated
  using (private.has_role(organization_id, 'admin')) with check (private.has_role(organization_id, 'admin'));

-- Equipamentos: todos da empresa leem; só titular/admin gravam.
do $$
declare
  t text;
begin
  foreach t in array array['drones', 'batteries', 'generators', 'vehicles', 'mapping_drones', 'ppe_items', 'support_gear']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (private.is_member(organization_id))',
      t || '_select', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (private.has_role(organization_id, 'admin') and created_by = (select auth.uid()))$p$,
      t || '_insert', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (private.has_role(organization_id, 'admin')) with check (private.has_role(organization_id, 'admin'))$p$,
      t || '_update', t);
  end loop;
  -- Clientes e propriedades: qualquer membro da empresa edita (quem chega no campo cadastra o cliente).
  foreach t in array array['clients', 'properties']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (private.is_member(organization_id))',
      t || '_select', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (private.is_member(organization_id) and created_by = (select auth.uid()))$p$,
      t || '_insert', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (private.is_member(organization_id)) with check (private.is_member(organization_id))$p$,
      t || '_update', t);
  end loop;
end;
$$;

-- ───────────────────────── Integridade (gatilhos) ─────────────────────────
create trigger org_settings_updated_at before update on public.org_settings
  for each row execute function private.set_updated_at();
create trigger drones_updated_at before update on public.drones
  for each row execute function private.set_updated_at();
create trigger batteries_updated_at before update on public.batteries
  for each row execute function private.set_updated_at();
create trigger generators_updated_at before update on public.generators
  for each row execute function private.set_updated_at();
create trigger vehicles_updated_at before update on public.vehicles
  for each row execute function private.set_updated_at();
create trigger mapping_drones_updated_at before update on public.mapping_drones
  for each row execute function private.set_updated_at();
create trigger ppe_items_updated_at before update on public.ppe_items
  for each row execute function private.set_updated_at();
create trigger support_gear_updated_at before update on public.support_gear
  for each row execute function private.set_updated_at();
create trigger clients_updated_at before update on public.clients
  for each row execute function private.set_updated_at();
create trigger properties_updated_at before update on public.properties
  for each row execute function private.set_updated_at();

-- Campos que só o sistema define não mudam por update (ninguém move um cadastro para outra empresa).
create function private.row_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.id := old.id;
  new.organization_id := old.organization_id;
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  return new;
end;
$$;
create function private.settings_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.organization_id := old.organization_id;
  new.created_at := old.created_at;
  return new;
end;
$$;
create trigger org_settings_guard before update on public.org_settings
  for each row execute function private.settings_guard();
create trigger drones_guard before update on public.drones for each row execute function private.row_guard();
create trigger batteries_guard before update on public.batteries for each row execute function private.row_guard();
create trigger generators_guard before update on public.generators for each row execute function private.row_guard();
create trigger vehicles_guard before update on public.vehicles for each row execute function private.row_guard();
create trigger mapping_drones_guard before update on public.mapping_drones for each row execute function private.row_guard();
create trigger ppe_items_guard before update on public.ppe_items for each row execute function private.row_guard();
create trigger support_gear_guard before update on public.support_gear for each row execute function private.row_guard();
create trigger clients_guard before update on public.clients for each row execute function private.row_guard();
create trigger properties_guard before update on public.properties for each row execute function private.row_guard();

-- Limite de itens ativos por empresa (os mesmos limites das listas do motor). Trava por empresa para duas
-- requisições juntas não passarem do limite.
create function private.limit_active_rows()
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
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || new.organization_id::text, 0));
  execute format('select count(*) from public.%I where organization_id = $1 and deleted_at is null and id <> $2', tg_table_name)
    into v_count using new.organization_id, new.id;
  if v_count >= v_limit then
    raise exception 'limite de % itens atingido', v_limit using errcode = 'check_violation', hint = 'limit_reached';
  end if;
  return new;
end;
$$;
create trigger ppe_items_limit before insert or update of deleted_at on public.ppe_items
  for each row execute function private.limit_active_rows(40);
create trigger support_gear_limit before insert or update of deleted_at on public.support_gear
  for each row execute function private.limit_active_rows(40);

-- Busca: nome + cidade sem acento e em minúsculas. (`unaccent` com o dicionário explícito: com `search_path` vazio
-- a forma curta não acha o dicionário.)
create function private.clients_search()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.search_name := lower(extensions.unaccent('extensions.unaccent'::regdictionary,
    btrim(new.name || ' ' || coalesce(new.city, ''))));
  return new;
end;
$$;
create trigger clients_search before insert or update of name, city on public.clients
  for each row execute function private.clients_search();

-- ───────────────────────── Auditoria ─────────────────────────
alter table public.audit_log drop constraint audit_log_action_check;
alter table public.audit_log add constraint audit_log_action_check check (action in (
  'auth.login', 'auth.logout', 'auth.password_changed', 'auth.email_change_requested',
  'organization.created', 'organization.updated',
  'invitation.created', 'invitation.revoked', 'invitation.accepted',
  'membership.role_changed', 'membership.removed',
  'account.data_exported', 'account.deleted',
  'document.issued', 'plan.changed',
  'settings.updated', 'equipment.removed', 'client.removed', 'property.removed'
));

-- Parâmetros: quais campos mudaram (nomes, não valores).
create function private.audit_org_settings()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_fields text[];
begin
  select coalesce(array_agg(k order by k), '{}') into v_fields
  from (
    select n.key as k from jsonb_each(new.data) n where n.value is distinct from old.data -> n.key
    union
    select o.key from jsonb_each(old.data) o where not (new.data ? o.key)
    union
    select 'no_generator' where new.no_generator is distinct from old.no_generator
    union
    select 'no_mapping_drone' where new.no_mapping_drone is distinct from old.no_mapping_drone
  ) s;
  if cardinality(v_fields) > 0 then
    perform private.audit_write(new.organization_id, 'settings.updated', 'org_settings', new.organization_id::text,
      jsonb_build_object('fields', to_jsonb(v_fields)));
  end if;
  return null;
end;
$$;
create trigger audit_org_settings after update on public.org_settings
  for each row execute function private.audit_org_settings();

-- Remoção (exclusão suave) de equipamento, cliente e propriedade. Sem nomes no registro: o nome de um cliente é dado pessoal.
create function private.audit_removal()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.deleted_at is null and new.deleted_at is not null then
    perform private.audit_write(new.organization_id, tg_argv[0], tg_table_name, new.id::text, '{}'::jsonb);
  end if;
  return null;
end;
$$;
create trigger audit_drones after update on public.drones
  for each row execute function private.audit_removal('equipment.removed');
create trigger audit_generators after update on public.generators
  for each row execute function private.audit_removal('equipment.removed');
create trigger audit_vehicles after update on public.vehicles
  for each row execute function private.audit_removal('equipment.removed');
create trigger audit_mapping_drones after update on public.mapping_drones
  for each row execute function private.audit_removal('equipment.removed');
create trigger audit_ppe_items after update on public.ppe_items
  for each row execute function private.audit_removal('equipment.removed');
create trigger audit_support_gear after update on public.support_gear
  for each row execute function private.audit_removal('equipment.removed');
create trigger audit_clients after update on public.clients
  for each row execute function private.audit_removal('client.removed');
create trigger audit_properties after update on public.properties
  for each row execute function private.audit_removal('property.removed');

-- F7 · T7.1 – Modo campo: diário, aplicações, lotes de importação, mapeamentos, anexos e a fila de envio
-- (docs/F7-PLANO.md §2).
-- Regras:
--   * toda tabela tem `organization_id` e RLS; qualquer membro lança (decisão 18);
--   * só serviço Aprovado, Em andamento ou Concluído aceita dado de campo; o primeiro lançamento começa o serviço (decisão 11);
--   * sem DELETE pela API: exclusão suave;
--   * `version` sobe a cada mudança: é o que detecta conflito entre aparelhos;
--   * o banco só grava e compara versão. Nenhum cálculo de negócio aqui.
-- Desfazer: supabase/rollback/20261213100000_campo.down.sql

create table public.import_batches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  file_name text not null check (char_length(file_name) between 1 and 200),
  mapping jsonb not null check (jsonb_typeof(mapping) = 'object'),
  rows_total integer not null default 0 check (rows_total >= 0),
  rows_imported integer not null default 0 check (rows_imported >= 0),
  rows_duplicate integer not null default 0 check (rows_duplicate >= 0),
  rows_invalid integer not null default 0 check (rows_invalid >= 0),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  undone_at timestamptz,
  undone_by uuid references auth.users (id) on delete set null,
  unique (organization_id, id),
  constraint import_batches_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
comment on table public.import_batches is 'Uma importação do app do drone. Guarda o mapeamento, nunca o conteúdo do arquivo.';
create index import_batches_job_idx on public.import_batches (job_id, created_at desc);

create table public.import_mappings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  mapping jsonb not null check (jsonb_typeof(mapping) = 'object'),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create unique index import_mappings_name_idx on public.import_mappings (organization_id, lower(btrim(name)))
  where deleted_at is null;

create table public.field_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  day date not null,
  is_field_day boolean not null default true,
  is_travel_day boolean not null default false,
  -- Os tetos barram lixo digitado; não são regra de negócio.
  hectares numeric(14,4) not null default 0 check (hectares between 0 and 100000),
  spray_flight_h numeric(14,4) not null default 0 check (spray_flight_h between 0 and 24),
  mapping_flight_h numeric(14,4) not null default 0 check (mapping_flight_h between 0 and 24),
  crew_hours numeric(14,4) not null default 0 check (crew_hours between 0 and 24),
  battery_cycles numeric(14,4) not null default 0 check (battery_cycles between 0 and 1000),
  generator_diesel_l numeric(14,4) not null default 0 check (generator_diesel_l between 0 and 10000),
  vehicle_diesel_l numeric(14,4) not null default 0 check (vehicle_diesel_l between 0 and 10000),
  km numeric(14,4) not null default 0 check (km between 0 and 5000),
  weather text check (weather is null or weather in ('good', 'strong_wind', 'rain', 'stopped_weather')),
  notes text not null default '' check (char_length(notes) <= 500),
  version integer not null default 1 check (version >= 1),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint field_logs_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
comment on table public.field_logs is 'Diário de campo: um lançamento por dia e por serviço.';
create unique index field_logs_day_idx on public.field_logs (job_id, day) where deleted_at is null;

create table public.field_applications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  day date not null,
  plot text not null default '' check (char_length(plot) <= 80),
  product text not null default '' check (char_length(product) <= 120),
  dose_per_ha numeric(14,4) check (dose_per_ha between 0 and 100000),
  spray_l_ha numeric(14,4) check (spray_l_ha between 0 and 10000),
  area_ha numeric(14,4) check (area_ha between 0 and 100000),
  flights numeric(14,4) check (flights between 0 and 1000),
  flight_h numeric(14,4) check (flight_h between 0 and 24),
  height_m numeric(14,4) check (height_m between 0 and 200),
  speed_ms numeric(14,4) check (speed_ms between 0 and 100),
  swath_m numeric(14,4) check (swath_m between 0 and 100),
  temp_c numeric(14,4) check (temp_c between -30 and 70),
  humidity_pct numeric(14,4) check (humidity_pct between 0 and 100),
  wind_kmh numeric(14,4) check (wind_kmh between 0 and 300),
  notes text not null default '' check (char_length(notes) <= 500),
  source text not null default 'manual' check (source in ('manual', 'csv')),
  import_batch_id uuid,
  source_hash text check (source_hash is null or char_length(source_hash) <= 128),
  edited_at timestamptz,
  version integer not null default 1 check (version >= 1),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint field_applications_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade,
  constraint field_applications_batch_fk foreign key (organization_id, import_batch_id)
    references public.import_batches (organization_id, id)
);
comment on table public.field_applications is 'Aplicações (aba "Dados do app"). Calda aplicada e produto usado são calculados pelo motor.';
create index field_applications_job_idx on public.field_applications (job_id, day) where deleted_at is null;
create unique index field_applications_hash_idx on public.field_applications (job_id, source_hash)
  where source_hash is not null and deleted_at is null;

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  job_id uuid not null,
  kind text not null check (kind in ('condition_photo', 'app_print', 'map', 'app_report', 'other')),
  storage_path text not null unique check (char_length(storage_path) <= 300),
  mime text not null check (mime in ('image/jpeg', 'image/png', 'image/webp')),
  bytes integer not null check (bytes between 1 and 2097152),
  width integer check (width between 1 and 10000),
  height integer check (height between 1 and 10000),
  taken_on date not null,
  note text not null default '' check (char_length(note) <= 500),
  uploaded_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  -- O arquivo fica na pasta da própria empresa e do próprio serviço.
  check (storage_path like organization_id::text || '/' || job_id::text || '/%'),
  constraint attachments_job_fk foreign key (organization_id, job_id)
    references public.jobs (organization_id, id) on delete cascade
);
create index attachments_job_idx on public.attachments (job_id, created_at) where deleted_at is null;

create table public.field_sync_ops (
  op_id uuid primary key,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('field_log', 'application', 'extra')),
  entity_id uuid not null,
  result jsonb not null check (jsonb_typeof(result) = 'object'),
  applied_at timestamptz not null default now()
);
comment on table public.field_sync_ops is 'Operações já aplicadas pela fila do celular: reenviar devolve o resultado guardado.';

alter table public.job_extras add column version integer not null default 1 check (version >= 1);

-- ───────────────────────── Funções de apoio ─────────────────────────
create function private.job_accepts_field_data(p_job uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.jobs j
    where j.id = p_job and j.deleted_at is null and j.status in ('approved', 'in_progress', 'done'));
$$;

create function private.org_job_from_path_ok(p_name text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.jobs j
    where j.organization_id = private.org_from_path(p_name)
      and j.id::text = split_part(p_name, '/', 2)
      and j.deleted_at is null and j.status in ('approved', 'in_progress', 'done'));
$$;

-- ───────────────────────── RLS ─────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array['field_logs', 'field_applications', 'attachments', 'import_batches', 'import_mappings',
    'field_sync_ops']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke delete, truncate on public.%I from authenticated', t);
  end loop;

  foreach t in array array['field_logs', 'field_applications', 'attachments', 'import_batches']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (private.is_member(organization_id))',
      t || '_select', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (private.is_member(organization_id) and private.job_accepts_field_data(job_id))$p$, t || '_insert', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (private.is_member(organization_id) and private.job_accepts_field_data(job_id))
      with check (private.is_member(organization_id) and private.job_accepts_field_data(job_id))$p$, t || '_update', t);
  end loop;
end;
$$;

-- Lote de importação: depois de criado, só se marca "desfeito".
revoke update on public.import_batches from authenticated;
grant update (undone_at, undone_by) on public.import_batches to authenticated;

create policy import_mappings_select on public.import_mappings for select to authenticated
  using (private.is_member(organization_id));
create policy import_mappings_insert on public.import_mappings for insert to authenticated
  with check (private.is_member(organization_id) and created_by = (select auth.uid()));
create policy import_mappings_update on public.import_mappings for update to authenticated
  using (private.is_member(organization_id)) with check (private.is_member(organization_id));

-- Cada pessoa só vê e grava as próprias operações; não há mudança depois.
revoke update on public.field_sync_ops from authenticated;
create policy field_sync_ops_select on public.field_sync_ops for select to authenticated
  using (user_id = (select auth.uid()) and private.is_member(organization_id));
create policy field_sync_ops_insert on public.field_sync_ops for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_member(organization_id));

-- ───────────────────────── Gatilhos ─────────────────────────
create function private.field_row_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.id := old.id;
  new.organization_id := old.organization_id;
  new.job_id := old.job_id;
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  new.version := old.version + 1;
  return new;
end;
$$;

create function private.field_application_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.source := old.source;
  new.import_batch_id := old.import_batch_id;
  new.source_hash := old.source_hash;
  -- Linha que veio do app e foi mexida ganha a marca "Editada" (remover não é editar).
  if old.source = 'csv' and new.deleted_at is not distinct from old.deleted_at then
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  return new;
end;
$$;

create function private.attachment_guard()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.id := old.id;
  new.organization_id := old.organization_id;
  new.job_id := old.job_id;
  new.storage_path := old.storage_path;
  new.mime := old.mime;
  new.bytes := old.bytes;
  new.uploaded_by := old.uploaded_by;
  new.created_at := old.created_at;
  return new;
end;
$$;

-- O primeiro lançamento de diário ou aplicação começa o serviço aprovado, por qualquer caminho (campo ou importação).
create function private.field_starts_job()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if exists (select 1 from public.jobs j where j.id = new.job_id and j.status = 'approved') then
    perform public.change_job_status(new.job_id, 'in_progress');
  end if;
  return null;
end;
$$;

create trigger field_logs_guard before update on public.field_logs
  for each row execute function private.field_row_guard();
create trigger field_applications_guard before update on public.field_applications
  for each row execute function private.field_row_guard();
create trigger field_applications_origin before update on public.field_applications
  for each row execute function private.field_application_guard();
create trigger job_extras_version before update on public.job_extras
  for each row execute function private.field_row_guard();
create trigger attachments_guard before update on public.attachments
  for each row execute function private.attachment_guard();
create trigger import_mappings_guard before update on public.import_mappings
  for each row execute function private.row_guard();

create trigger field_logs_starts_job after insert on public.field_logs
  for each row execute function private.field_starts_job();
create trigger field_applications_starts_job after insert on public.field_applications
  for each row execute function private.field_starts_job();

create trigger field_logs_limit before insert or update of deleted_at on public.field_logs
  for each row execute function private.limit_job_rows(1000);
create trigger field_applications_limit before insert or update of deleted_at on public.field_applications
  for each row execute function private.limit_job_rows(20000);
-- Limite provisório de arquivos por serviço (o definitivo é por plano, F10).
create trigger attachments_limit before insert or update of deleted_at on public.attachments
  for each row execute function private.limit_job_rows(40);
create trigger import_mappings_limit before insert or update of deleted_at on public.import_mappings
  for each row execute function private.limit_active_rows(20);

do $$
declare
  t text;
begin
  foreach t in array array['field_logs', 'field_applications', 'attachments', 'import_mappings']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function private.set_updated_at()',
      t || '_updated_at', t);
  end loop;
  foreach t in array array['field_logs', 'field_applications', 'attachments']
  loop
    execute format($p$create trigger %I after update on public.%I
      for each row execute function private.audit_removal('field.removed')$p$, 'audit_' || t, t);
  end loop;
end;
$$;

create function private.audit_import_batches()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform private.audit_write(new.organization_id, 'import.created', 'import_batches', new.id::text,
      jsonb_build_object('rows', new.rows_imported));
  elsif old.undone_at is null and new.undone_at is not null then
    perform private.audit_write(new.organization_id, 'import.undone', 'import_batches', new.id::text, '{}'::jsonb);
  end if;
  return null;
end;
$$;
create trigger audit_import_batches after insert or update on public.import_batches
  for each row execute function private.audit_import_batches();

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
  'quote.link_revoked', 'quote.accepted', 'quote.rejected', 'quote.draft_removed', 'quote_settings.updated',
  'field.removed', 'import.created', 'import.undone'));

-- ───────────────────────── Envio da fila do celular ─────────────────────────
-- Uma operação = { opId, kind: field_log|application|extra, action: create|update|delete, entityId, jobId, baseVersion, data }.
-- Resposta: { status: applied|conflict|rejected, reason?, record? }. Só o que foi aplicado é guardado em `field_sync_ops`:
-- conflito e recusa não mudam nada e são conferidos de novo se reenviados.
create function public.apply_field_op(op jsonb)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_op uuid;
  v_kind text := op->>'kind';
  v_action text := op->>'action';
  v_entity uuid;
  v_job uuid;
  v_base integer;
  -- Campos que o aparelho nunca define.
  v_data jsonb;
  v_org uuid;
  v_status text;
  v_table text;
  v_stored jsonb;
  v_row jsonb;
  v_other jsonb;
  v_cols text;
  v_result jsonb;
  v_constraint text;
begin
  begin
    v_op := (op->>'opId')::uuid;
    v_entity := (op->>'entityId')::uuid;
    v_job := (op->>'jobId')::uuid;
    v_base := (op->>'baseVersion')::integer;
  exception when others then
    return jsonb_build_object('status', 'rejected', 'reason', 'invalid');
  end;
  v_table := case v_kind when 'field_log' then 'field_logs' when 'application' then 'field_applications'
    when 'extra' then 'job_extras' end;
  if v_op is null or v_entity is null or v_job is null or v_table is null
     or v_action is null or v_action not in ('create', 'update', 'delete')
     or jsonb_typeof(coalesce(op->'data', '{}'::jsonb)) <> 'object' then
    return jsonb_build_object('status', 'rejected', 'reason', 'invalid');
  end if;
  v_data := coalesce(op->'data', '{}'::jsonb) - array['id', 'organization_id', 'job_id', 'version', 'created_by',
    'created_at', 'updated_at', 'deleted_at', 'source', 'import_batch_id', 'source_hash', 'edited_at'];

  -- Dois envios da mesma operação ao mesmo tempo: o segundo espera e recebe o resultado do primeiro.
  perform pg_advisory_xact_lock(hashtextextended('field_op' || v_op::text, 0));
  select result into v_stored from public.field_sync_ops where op_id = v_op and user_id = (select auth.uid());
  if found then
    return v_stored;
  end if;

  select organization_id, status into v_org, v_status from public.jobs where id = v_job and deleted_at is null;
  if not found then
    return jsonb_build_object('status', 'rejected', 'reason', 'not_found');
  end if;
  if v_status not in ('approved', 'in_progress', 'done') then
    return jsonb_build_object('status', 'rejected', 'reason', 'job_not_open');
  end if;

  execute format('select to_jsonb(t) from public.%I t where t.id = $1 for update', v_table) into v_row using v_entity;
  if v_row is not null and (v_row->>'job_id')::uuid <> v_job then
    return jsonb_build_object('status', 'rejected', 'reason', 'invalid');
  end if;

  begin
    if v_action = 'create' then
      if v_row is null then
        if v_kind = 'field_log' then
          select to_jsonb(t) into v_other from public.field_logs t
            where t.job_id = v_job and t.day = (v_data->>'day')::date and t.deleted_at is null;
          if v_other is not null then
            return jsonb_build_object('status', 'conflict', 'reason', 'day_taken', 'record', v_other);
          end if;
        end if;
        -- Só as colunas que vieram; o resto fica com o padrão da tabela.
        v_data := v_data || jsonb_build_object('id', v_entity, 'organization_id', v_org, 'job_id', v_job);
        select string_agg(quote_ident(a.attname), ', ') into v_cols
          from pg_catalog.pg_attribute a
          where a.attrelid = format('public.%I', v_table)::regclass and a.attnum > 0 and not a.attisdropped
            and v_data ? a.attname::text;
        execute format('insert into public.%I (%s) select %s from jsonb_populate_record(null::public.%I, $1)',
          v_table, v_cols, v_cols, v_table) using v_data;
        -- Imprevisto lançado no campo também começa o serviço (diário e aplicação têm gatilho).
        if v_kind = 'extra' and v_status = 'approved' then
          perform public.change_job_status(v_job, 'in_progress');
        end if;
      end if;
    else
      if v_row is null then
        return jsonb_build_object('status', 'rejected', 'reason', 'not_found');
      end if;
      if v_row->>'deleted_at' is not null then
        if v_action = 'update' then
          return jsonb_build_object('status', 'conflict', 'reason', 'deleted', 'record', v_row);
        end if;
      elsif v_base is distinct from (v_row->>'version')::integer then
        return jsonb_build_object('status', 'conflict', 'reason', 'version', 'record', v_row);
      elsif v_action = 'delete' then
        execute format('update public.%I set deleted_at = now() where id = $1', v_table) using v_entity;
      else
        select string_agg(quote_ident(a.attname), ', ') into v_cols
          from pg_catalog.pg_attribute a
          where a.attrelid = format('public.%I', v_table)::regclass and a.attnum > 0 and not a.attisdropped
            and v_data ? a.attname::text;
        if v_cols is not null then
          execute format('update public.%I t set (%s) = (select %s from jsonb_populate_record(t, $1)) where t.id = $2',
            v_table, v_cols, v_cols) using v_data, v_entity;
        end if;
      end if;
    end if;
  exception
    when check_violation or not_null_violation or numeric_value_out_of_range or invalid_text_representation
      or invalid_datetime_format or datetime_field_overflow or string_data_right_truncation then
      return jsonb_build_object('status', 'rejected', 'reason', 'invalid');
    when unique_violation then
      get stacked diagnostics v_constraint = constraint_name;
      return jsonb_build_object('status', 'rejected',
        'reason', case when v_constraint = 'field_applications_hash_idx' then 'duplicate' else 'invalid' end);
  end;

  execute format('select to_jsonb(t) from public.%I t where t.id = $1', v_table) into v_row using v_entity;
  v_result := jsonb_build_object('status', 'applied', 'record', v_row);
  insert into public.field_sync_ops (op_id, organization_id, kind, entity_id, result)
  values (v_op, v_org, v_kind, v_entity, v_result);
  return v_result;
end;
$$;

revoke execute on function public.apply_field_op(jsonb) from public, anon;
grant execute on function public.apply_field_op(jsonb) to authenticated;
grant execute on function private.job_accepts_field_data(uuid), private.org_job_from_path_ok(text)
  to authenticated, service_role;
revoke execute on function private.job_accepts_field_data(uuid), private.org_job_from_path_ok(text),
  private.field_row_guard(), private.field_application_guard(), private.attachment_guard(), private.field_starts_job(),
  private.audit_import_batches() from public, anon;

-- ───────────────────────── Arquivos ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('job-attachments', 'job-attachments', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy job_attachments_select on storage.objects for select to authenticated
  using (bucket_id = 'job-attachments' and private.is_member(private.org_from_path(name)));
create policy job_attachments_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'job-attachments' and private.is_member(private.org_from_path(name))
    and private.org_job_from_path_ok(name));

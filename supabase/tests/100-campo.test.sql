-- F7 · T7.1 – Campo: diário, aplicações, anexos, lotes de importação e a função de envio `apply_field_op`
-- (isolamento, situações que aceitam campo, um dia por serviço, versão, reenvio sem duplicar, conflito).
begin;
select * from no_plan();

select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@campo.local', 'Ana');
select tests.create_user('22222222-2222-2222-2222-222222222222', 'bia@campo.local', 'Bia');
insert into public.organizations (id, name, state, services, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Empresa A', 'MT', '{spraying}', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empresa B', 'GO', '{spraying}', '22222222-2222-2222-2222-222222222222');
insert into public.memberships (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');
-- Um serviço em cada situação, da empresa A (criados pelo dono do banco, que pode gravar `status`).
insert into public.jobs (id, organization_id, title, status, area_ha)
select ('00000000-0000-4000-8000-00000000000' || n)::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', s, s, 200
from (values (1, 'approved'), (2, 'draft'), (3, 'quoted'), (4, 'closed'), (5, 'cancelled'), (6, 'done'), (7, 'approved')) v(n, s);

create function tests.jid(n int) returns uuid language sql as $$
  select ('00000000-0000-4000-8000-00000000000' || n)::uuid;
$$;
create function tests.op(p_op int, p_kind text, p_action text, p_entity int, p_job int, p_data jsonb, p_base int default null)
returns jsonb language sql as $$
  select public.apply_field_op(jsonb_build_object(
    'opId', ('0b000000-0000-4000-8000-' || lpad(p_op::text, 12, '0')), 'kind', p_kind, 'action', p_action,
    'entityId', ('0e000000-0000-4000-8000-' || lpad(p_entity::text, 12, '0')), 'jobId', tests.jid(p_job),
    'baseVersion', p_base, 'data', p_data));
$$;
create function tests.eid(n int) returns uuid language sql as $$
  select ('0e000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;
create temp table r (name text primary key, v jsonb);
grant all on r to authenticated;
grant execute on all functions in schema tests to anon, authenticated;

select tests.login_as('11111111-1111-1111-1111-111111111111');

-- Primeiro lançamento: grava e o serviço aprovado passa para "Em andamento".
insert into r values ('a', tests.op(1, 'field_log', 'create', 1, 1, '{"day": "2026-12-12", "hectares": 86, "weather": "good"}'));
select is((select v->>'status' from r where name = 'a'), 'applied', 'cria o dia');
select is((select (v->'record'->>'version')::int from r where name = 'a'), 1, 'nasce na versão 1');
select is((select hectares from public.field_logs where id = tests.eid(1)), 86.0000, 'hectares gravados');
select is((select is_field_day from public.field_logs where id = tests.eid(1)), true, '"dia de campo" vem marcado');
select is((select status from public.jobs where id = tests.jid(1)), 'in_progress', 'o primeiro lançamento começa o serviço');
select is((select count(*)::int from public.job_events where job_id = tests.jid(1) and to_status = 'in_progress'), 1,
  'fica no histórico');

-- Reenvio da mesma operação: mesma resposta, nada duplicado.
insert into r values ('a2', tests.op(1, 'field_log', 'create', 1, 1, '{"day": "2026-12-12", "hectares": 86, "weather": "good"}'));
select is((select v from r where name = 'a2'), (select v from r where name = 'a'), 'reenviar devolve o mesmo resultado');
select is((select count(*)::int from public.field_logs where job_id = tests.jid(1)), 1, 'reenviar não duplica');
select is((select count(*)::int from public.job_events where job_id = tests.jid(1) and to_status = 'in_progress'), 1,
  'o serviço começa uma vez só');

-- Edição com versão certa e reenvio da edição (não vira conflito).
insert into r values ('b', tests.op(2, 'field_log', 'update', 1, 1, '{"hectares": 90}', 1));
select is((select v->>'status' from r where name = 'b'), 'applied', 'edita com a versão certa');
select is((select (v->'record'->>'version')::int from r where name = 'b'), 2, 'a versão sobe');
select is((select weather from public.field_logs where id = tests.eid(1)), 'good', 'o que não veio na edição não muda');
select is(tests.op(2, 'field_log', 'update', 1, 1, '{"hectares": 90}', 1)->>'status', 'applied', 'edição reenviada não vira conflito');
select is((select version from public.field_logs where id = tests.eid(1)), 2, 'edição reenviada não sobe a versão de novo');

-- Versão velha: conflito com o registro atual, sem mudar nada.
insert into r values ('c', tests.op(3, 'field_log', 'update', 1, 1, '{"hectares": 70}', 1));
select is((select v->>'status' from r where name = 'c'), 'conflict', 'versão velha: conflito');
select is((select (v->'record'->>'hectares')::numeric from r where name = 'c'), 90::numeric, 'o conflito traz o registro atual');
select is((select hectares from public.field_logs where id = tests.eid(1)), 90.0000, 'o conflito não muda nada');

-- Um dia por serviço.
insert into r values ('d', tests.op(4, 'field_log', 'create', 2, 1, '{"day": "2026-12-12", "hectares": 5}'));
select is((select v->>'status' from r where name = 'd'), 'conflict', 'segundo lançamento do mesmo dia: conflito');
select is((select v->>'reason' from r where name = 'd'), 'day_taken', 'o motivo é o dia já lançado');
select is((select v->'record'->>'id' from r where name = 'd'), tests.eid(1)::text, 'traz o lançamento que já existe');

-- Apagar (exclusão suave) e apagar × editar.
select is(tests.op(5, 'field_log', 'delete', 1, 1, '{}', 1)->>'status', 'conflict', 'apagar com versão velha: conflito');
select is(tests.op(6, 'field_log', 'delete', 1, 1, '{}', 2)->>'status', 'applied', 'apaga');
select ok((select deleted_at is not null from public.field_logs where id = tests.eid(1)), 'exclusão suave');
select is(tests.op(7, 'field_log', 'update', 1, 1, '{"hectares": 1}', 2)->>'status', 'conflict', 'editar o que foi apagado: conflito');
select is(tests.op(8, 'field_log', 'create', 3, 1, '{"day": "2026-12-12", "hectares": 7}')->>'status', 'applied',
  'o dia apagado pode ser lançado de novo');

-- Aplicações e imprevistos.
select is(tests.op(10, 'application', 'create', 10, 7,
  '{"day": "2026-12-12", "plot": "T3", "product": "Fungicida", "dose_per_ha": 0.5, "spray_l_ha": 10, "area_ha": 86}')->>'status',
  'applied', 'cria aplicação');
select is((select status from public.jobs where id = tests.jid(7)), 'in_progress', 'aplicação também começa o serviço');
select is((select source from public.field_applications where id = tests.eid(10)), 'manual', 'digitada = manual');
select is(tests.op(11, 'application', 'update', 10, 7, '{"area_ha": 80}', 1)->>'status', 'applied', 'edita aplicação');
select is(tests.op(12, 'extra', 'create', 20, 6,
  '{"occurred_on": "2026-12-12", "description": "Diesel", "stage": "during", "amount": 120}')->>'status', 'applied',
  'imprevisto em serviço concluído');
select is(tests.op(13, 'extra', 'update', 20, 6, '{"amount": 130}', 1)->>'status', 'applied', 'edita imprevisto');
select is((select version from public.job_extras where id = tests.eid(20)), 2, 'imprevisto tem versão');

-- Situações que não aceitam dado de campo.
select is(tests.op(20 + n, 'field_log', 'create', 30 + n, n, '{"day": "2026-12-12", "hectares": 1}')->>'reason', 'job_not_open',
  'serviço na situação ' || n || ' recusa o dia') from unnest(array[2, 3, 4, 5]) n;
select throws_ok($$ insert into public.field_logs (organization_id, job_id, day, hectares)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(4), '2026-12-12', 1) $$, '42501', null,
  'e a gravação direta também recusa serviço fechado');

-- Dados inválidos: recusa explicada, nada pela metade; campos protegidos não são do cliente.
select is(tests.op(30, 'field_log', 'create', 40, 6, '{"day": "2026-12-11", "hectares": -1}')->>'reason', 'invalid',
  'hectare negativo é recusado');
select is(tests.op(31, 'field_log', 'create', 41, 6, '{"hectares": 1}')->>'reason', 'invalid', 'dia sem data é recusado');
select is(tests.op(32, 'field_log', 'create', 42, 6,
  '{"day": "2026-12-10", "hectares": 1, "organization_id": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "version": 99}')->>'status',
  'applied', 'campos protegidos são ignorados');
select is((select organization_id::text || ' ' || version from public.field_logs where id = tests.eid(42)),
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa 1', 'empresa e versão vêm do banco');

-- Sem DELETE pela API.
select throws_ok($$ delete from public.field_logs $$, '42501', null, 'não há DELETE pela API');
select is((select count(*)::int from public.audit_log where action = 'field.removed'), 1, 'apagar fica na auditoria');

-- Importação: lote, linha repetida, "Editada", desfazer.
insert into public.import_batches (id, organization_id, job_id, file_name, mapping, rows_total, rows_imported)
values (tests.eid(900), 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(1), 'voos.csv', '{}', 1, 1);
select lives_ok($$ insert into public.field_applications (id, organization_id, job_id, day, area_ha, source, import_batch_id, source_hash)
  values (tests.eid(901), 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(1), '2026-12-12', 10, 'csv', tests.eid(900), 'h1') $$,
  'linha importada');
select throws_ok($$ insert into public.field_applications (organization_id, job_id, day, source, source_hash)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(1), '2026-12-12', 'csv', 'h1') $$, '23505', null,
  'a mesma linha não entra duas vezes');
select is(tests.op(60, 'application', 'update', 901, 1, '{"area_ha": 11, "source": "manual"}', 1)->>'status', 'applied', 'edita a importada');
select ok((select edited_at is not null and source = 'csv' from public.field_applications where id = tests.eid(901)),
  'fica marcada como editada e continua sendo do app');
select lives_ok($$ update public.import_batches set undone_at = now(), undone_by = auth.uid() where id = tests.eid(900) $$,
  'desfazer a importação');
select throws_ok($$ update public.import_batches set file_name = 'x' where id = tests.eid(900) $$, '42501', null,
  'o lote não muda');
select is((select array_agg(action order by action) from public.audit_log where action like 'import.%'),
  array['import.created', 'import.undone'], 'importar e desfazer ficam na auditoria');

-- Anexos e arquivos.
select lives_ok($$ insert into public.attachments (organization_id, job_id, kind, storage_path, mime, bytes, taken_on)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(1), 'condition_photo',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/' || tests.jid(1) || '/f.jpg', 'image/jpeg', 10, '2026-12-12') $$, 'anexo');
select throws_ok($$ insert into public.attachments (organization_id, job_id, kind, storage_path, mime, bytes, taken_on)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(1), 'other',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/x/f.jpg', 'image/jpeg', 10, '2026-12-12') $$, '23514', null,
  'o caminho tem de ser da própria empresa e serviço');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('job-attachments',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/' || tests.jid(1) || '/f.jpg') $$, 'grava arquivo no serviço da empresa');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('job-attachments',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/' || tests.jid(4) || '/f.jpg') $$, '42501', null, 'serviço fechado não recebe arquivo');

-- Outra empresa.
select tests.login_as('22222222-2222-2222-2222-222222222222');
select is((select count(*)::int from public.field_logs), 0, 'outra empresa não lê o diário');
select is((select count(*)::int from public.field_applications), 0, 'nem as aplicações');
select is((select count(*)::int from public.field_sync_ops), 0, 'nem as operações');
select is((select count(*)::int from public.attachments) + (select count(*)::int from public.import_batches), 0,
  'nem anexos e importações');
select is((select count(*)::int from storage.objects where bucket_id = 'job-attachments'), 0, 'nem os arquivos');
select is(tests.op(50, 'field_log', 'create', 50, 1, '{"day": "2026-12-01", "hectares": 1}')->>'reason', 'not_found',
  'não lança em serviço de outra empresa');
select is(tests.op(1, 'field_log', 'create', 1, 1, '{"day": "2026-12-12", "hectares": 86}')->>'reason', 'not_found',
  'o id de operação de outra empresa não devolve o resultado guardado');
select throws_ok($$ insert into public.field_logs (organization_id, job_id, day, hectares)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.jid(1), '2026-12-01', 1) $$, '42501', null,
  'nem grava direto');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('job-attachments',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/00000000-0000-4000-8000-000000000001/x.jpg') $$, '42501', null,
  'não grava arquivo na pasta de outra empresa');

-- Visitante.
select tests.login_anon();
select throws_ok($$ select public.apply_field_op('{}'::jsonb) $$, '42501', null, 'anônimo não executa a função');

reset role;
select is((select public from storage.buckets where id = 'job-attachments'), false, 'bucket de anexos é privado');

select * from finish();
rollback;

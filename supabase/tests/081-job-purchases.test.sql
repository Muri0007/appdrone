-- F5 · T5.4 – Salvar a lista de compras do serviço de uma vez (`save_job_purchases`): cria, muda, remove, conflito entre
-- aparelhos, travas depois de "Em andamento", limite de linhas e isolamento entre empresas.
begin;
select * from no_plan();

select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@compras.local', 'Ana');
select tests.create_user('22222222-2222-2222-2222-222222222222', 'bia@compras.local', 'Bia');
insert into public.organizations (id, name, state, services, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Empresa A', 'MT', '{spraying}', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empresa B', 'GO', '{spraying}', '22222222-2222-2222-2222-222222222222');
insert into public.memberships (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');

insert into public.clients (id, organization_id, name) values
  ('c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'João da Silva');
insert into public.properties (id, organization_id, client_id, name, area_ha) values
  ('a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'Fazenda Boa Vista', 1200);

create function tests.job(p_title text) returns uuid language sql as $$
  select id from public.jobs where title = p_title and deleted_at is null;
$$;
create function tests.token(p_title text) returns text language sql as $$
  select public.job_purchases_token(tests.job(p_title));
$$;
grant execute on all functions in schema tests to authenticated;

select tests.login_as('11111111-1111-1111-1111-111111111111');
select lives_ok($$ select public.create_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Compras 1', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1', 'soja', 200, '{}'::jsonb,
  '[{"name": "Água", "category": "team_food", "basis": "per_person_day", "quantity": 2, "unit": "L", "unitPrice": 3, "include": true},
    {"name": "Sabão", "category": "drone_cleaning", "basis": "per_job", "quantity": 1, "unit": "un", "unitPrice": 12.5, "include": true}]'::jsonb) $$,
  'serviço com 2 compras');
select is(tests.token('Compras 1') like '2:%', true, 'a versão da lista conta as 2 linhas');

-- Muda uma, remove outra, cria uma nova (id criado no aparelho).
create temp table t_ids as select id, name from public.job_purchases where job_id = tests.job('Compras 1');
grant all on t_ids to authenticated;
select lives_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), jsonb_build_array(
  jsonb_build_object('id', (select id from t_ids where name = 'Sabão'), 'name', 'Sabão neutro', 'category', 'drone_cleaning',
    'basis', 'per_job', 'quantity', 2, 'unit', 'un', 'unitPrice', 13, 'include', true),
  jsonb_build_object('id', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'name', 'Carne', 'category', 'team_food',
    'basis', 'per_person_day', 'quantity', 0.6, 'unit', 'kg', 'unitPrice', 45, 'include', false, 'actualAmount', 50))) $$,
  'salva a lista: muda, remove e cria de uma vez');
select is((select array_agg(name order by position) from public.job_purchases where job_id = tests.job('Compras 1') and deleted_at is null),
  array['Sabão neutro', 'Carne'], 'a ordem da lista vale (posição)');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Compras 1') and name = 'Água' and deleted_at is not null), 1,
  'o que saiu da lista foi removido (exclusão suave, não some do banco)');
select is((select included from public.job_purchases where name = 'Carne'), false, '"incluir" é guardado');
select is((select actual_amount from public.job_purchases where name = 'Carne'), 50.0000, 'o realizado é guardado');
select is((select id from public.job_purchases where name = 'Sabão neutro'), (select id from t_ids where name = 'Sabão'),
  'a linha mudada mantém o mesmo id (não é recriada)');

-- Remover e voltar com o mesmo id (nome apagado e digitado de novo na tela): a linha volta, não duplica.
select lives_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), jsonb_build_array(
  jsonb_build_object('id', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'name', 'Carne', 'category', 'team_food',
    'basis', 'per_person_day', 'quantity', 0.6, 'unit', 'kg', 'unitPrice', 45, 'include', false, 'actualAmount', 50))) $$,
  'tira o Sabão da lista');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Compras 1') and deleted_at is null), 1, 'ficou 1');
select lives_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), jsonb_build_array(
  jsonb_build_object('id', (select id from t_ids where name = 'Sabão'), 'name', 'Sabão neutro', 'category', 'drone_cleaning',
    'basis', 'per_job', 'quantity', 2, 'unit', 'un', 'unitPrice', 13, 'include', true),
  jsonb_build_object('id', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'name', 'Carne', 'category', 'team_food',
    'basis', 'per_person_day', 'quantity', 0.6, 'unit', 'kg', 'unitPrice', 45, 'include', false, 'actualAmount', 50))) $$,
  'põe o Sabão de volta com o mesmo id');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Compras 1') and name = 'Sabão neutro'), 1,
  'a linha voltou (não criou outra)');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Compras 1') and deleted_at is null), 2, 'voltou a 2');

-- Conflito entre aparelhos.
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), '1:velho', '[]'::jsonb) $$, '40001', null,
  'versão antiga da lista: conflito');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Compras 1') and deleted_at is null), 2,
  'o conflito não mudou nada');

-- Lista inválida.
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), '{}'::jsonb) $$, '22023', null,
  'a lista tem de ser um array');
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), '[{"name": "Sem id"}]'::jsonb) $$,
  '22023', null, 'cada linha precisa de id');
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), jsonb_build_array(
  jsonb_build_object('id', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'name', 'x', 'category', 'ruim', 'basis', 'per_job',
    'quantity', 1, 'unit', '', 'unitPrice', 1))) $$, '23514', null, 'categoria inválida é recusada');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Compras 1') and deleted_at is null), 2,
  'lista inválida não deixa nada pela metade');
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'),
  (select jsonb_agg(jsonb_build_object('id', gen_random_uuid(), 'name', 'n' || g, 'category', 'team_food', 'basis', 'per_job',
    'quantity', 1, 'unit', '', 'unitPrice', 1)) from generate_series(1, 101) g)) $$, '23514', null,
  'mais de 100 linhas: limite');

-- Travas: em andamento só o realizado muda.
update public.jobs set price_per_ha = 119.32, adopted_price_per_ha = 120, total_cost = 10780.94, price_status = 'ok',
  engine_version = '1.1.0' where title = 'Compras 1';
select lives_ok($$ select public.change_job_status(tests.job('Compras 1'), 'quoted', null, '{"job": {}}'::jsonb, '{}'::jsonb, '1.1.0') $$,
  'orça');
select lives_ok($$ select public.change_job_status(tests.job('Compras 1'), 'approved', null, '{"job": {}}'::jsonb, '{}'::jsonb, '1.1.0') $$,
  'aprova');
select lives_ok($$ select public.change_job_status(tests.job('Compras 1'), 'in_progress') $$, 'em andamento');
select lives_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), jsonb_build_array(
  jsonb_build_object('id', (select id from public.job_purchases where name = 'Sabão neutro'), 'name', 'Sabão neutro',
    'category', 'drone_cleaning', 'basis', 'per_job', 'quantity', 2, 'unit', 'un', 'unitPrice', 13, 'include', true, 'actualAmount', 30),
  jsonb_build_object('id', (select id from public.job_purchases where name = 'Carne'), 'name', 'Carne', 'category', 'team_food',
    'basis', 'per_person_day', 'quantity', 0.6, 'unit', 'kg', 'unitPrice', 45, 'include', false, 'actualAmount', 50))) $$,
  'em andamento: dá para informar só o realizado');
select is((select actual_amount from public.job_purchases where name = 'Sabão neutro'), 30.0000, 'o realizado entrou');
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), jsonb_build_array(
  jsonb_build_object('id', (select id from public.job_purchases where name = 'Sabão neutro'), 'name', 'Sabão neutro',
    'category', 'drone_cleaning', 'basis', 'per_job', 'quantity', 2, 'unit', 'un', 'unitPrice', 99, 'include', true, 'actualAmount', 30),
  jsonb_build_object('id', (select id from public.job_purchases where name = 'Carne'), 'name', 'Carne', 'category', 'team_food',
    'basis', 'per_person_day', 'quantity', 0.6, 'unit', 'kg', 'unitPrice', 45, 'include', false, 'actualAmount', 50))) $$,
  '23514', 'o previsto do serviço está travado', 'em andamento o preço previsto não muda');
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), tests.token('Compras 1'), '[]'::jsonb) $$,
  '23514', null, 'nem se remove compra prevista');

-- Isolamento.
reset role;
select tests.login_as('22222222-2222-2222-2222-222222222222');
select throws_ok($$ select public.save_job_purchases(tests.job('Compras 1'), 'x', '[]'::jsonb) $$, 'P0002', null,
  'Bia não enxerga o serviço de A: não encontrado');
select is(public.job_purchases_token('00000000-0000-0000-0000-000000000000'), '0:', 'versão de serviço inexistente: vazia');

reset role;
select tests.login_anon();
select throws_ok($$ select public.save_job_purchases('00000000-0000-0000-0000-000000000000', 'x', '[]'::jsonb) $$, '42501', null,
  'visitante não salva compras');

select * from finish();
rollback;

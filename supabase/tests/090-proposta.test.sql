-- F6 · T6.1 – Proposta ao cliente: isolamento entre empresas, rascunho, emissão (número sem buraco, versões), proposta emitida
-- que não muda, link público (só hash), funções do cliente (só a chave secreta), aceite, pedido de ajuste, revogação, validade,
-- comprovantes e histórico que não mudam, e auditoria.
-- Ana (titular de A), Caio (membro de A), Edu (admin de A), Bia (titular de B).
begin;
select * from no_plan();

select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@proposta.local', 'Ana');
select tests.create_user('33333333-3333-3333-3333-333333333333', 'caio@proposta.local', 'Caio');
select tests.create_user('55555555-5555-5555-5555-555555555555', 'edu@proposta.local', 'Edu');
select tests.create_user('22222222-2222-2222-2222-222222222222', 'bia@proposta.local', 'Bia');

insert into public.organizations (id, name, state, services, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Empresa A', 'MT', '{spraying}', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empresa B', 'GO', '{spraying}', '22222222-2222-2222-2222-222222222222');
insert into public.memberships (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'member'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'admin'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');

insert into public.clients (id, organization_id, name, created_by) values
  ('c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'João da Silva', '11111111-1111-1111-1111-111111111111'),
  ('c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Maria Souza', '11111111-1111-1111-1111-111111111111'),
  ('cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Cliente de B', '22222222-2222-2222-2222-222222222222');
insert into public.properties (id, organization_id, client_id, name, area_ha, created_by) values
  ('a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'Fazenda Boa Vista', 1200, '11111111-1111-1111-1111-111111111111'),
  ('a2a2a2a2-a2a2-a2a2-a2a2-a2a2a2a2a2a2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 'Sítio Aurora', 80, '11111111-1111-1111-1111-111111111111'),
  ('abababab-abab-abab-abab-abababababab', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb', 'Fazenda de B', 500, '22222222-2222-2222-2222-222222222222');

-- ───────── Apoio (roda com o papel de quem chama, então a RLS vale) ─────────
create function tests.job(p_title text) returns uuid language sql as $$
  select id from public.jobs where title = p_title and deleted_at is null;
$$;
create function tests.mk_job(p_org uuid, p_title text, p_client uuid, p_property uuid) returns uuid language sql as $$
  select public.create_job(p_org, p_title, p_client, p_property, 'soja', 200, '{"before": {"areaHa": 200}}'::jsonb);
$$;
-- Preenche as cópias do resultado, como o servidor faz depois de calcular com o motor.
create function tests.fill_copies(p_title text) returns void language sql as $$
  update public.jobs set area_ha = 200, adopted_price_per_ha = 120, total_cost = 10780.94, price_per_ha = 119.32,
    price_status = 'ok', engine_version = '1.1.0' where title = p_title;
$$;
create function tests.go(p_title text, p_to text, p_note text default null) returns void language sql as $$
  select public.change_job_status(tests.job(p_title), p_to, p_note, '{"job": {}}'::jsonb, '{"price": 119.32}'::jsonb, '1.1.0');
$$;
-- Documento do cliente de exemplo (só o que ele vê).
create function tests.snap(p_company text default 'Empresa A', p_extra jsonb default '{}'::jsonb) returns jsonb language sql as $$
  select jsonb_build_object('company', jsonb_build_object('name', p_company),
    'client', jsonb_build_object('name', 'João da Silva'),
    'items', jsonb_build_array(jsonb_build_object('label', 'Aplicação aérea com drone', 'amount', 24000)),
    'total', jsonb_build_object('amount', 24000)) || p_extra;
$$;
create function tests.hash(p_n integer) returns text language sql as $$ select lpad(to_hex(p_n), 64, '0'); $$;
create function tests.link(p_n integer) returns uuid language sql as $$
  select ('00000000-0000-0000-0000-' || lpad(p_n::text, 12, '0'))::uuid;
$$;
create function tests.today() returns date language sql as $$ select (now() at time zone 'America/Sao_Paulo')::date; $$;
-- Cria o rascunho do serviço (como a tela faz) e devolve o id.
create function tests.draft(p_org uuid, p_title text) returns uuid language sql as $$
  insert into public.quotes (organization_id, job_id, options) values (p_org, tests.job(p_title), '{"validityDays": 7}') returning id;
$$;
-- Emite com os mesmos dados de sempre; só o link e a validade mudam.
create function tests.emit(p_quote uuid, p_n integer, p_valid date default null, p_snap jsonb default null) returns jsonb language sql as $$
  select public.emit_quote(p_quote, '{"validityDays": 7}'::jsonb, coalesce(p_snap, tests.snap()), coalesce(p_valid, tests.today() + 7),
    null, '1.1.0', tests.link(p_n), tests.hash(p_n), '{"job": {}}'::jsonb, '{"price": 119.32}'::jsonb);
$$;
create function tests.quote_of(p_title text, p_version integer) returns uuid language sql as $$
  select id from public.quotes where job_id = tests.job(p_title) and version = p_version;
$$;
create function tests.login_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  perform set_config('role', 'service_role', true);
end;
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

-- Serviços de A (Ana) e de B (Bia).
select tests.login_as('11111111-1111-1111-1111-111111111111');
select tests.mk_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S1', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1');
select tests.mk_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S2', 'c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 'a2a2a2a2-a2a2-a2a2-a2a2-a2a2a2a2a2a2');
select tests.mk_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S sem cliente', null, null);
select tests.mk_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S sem preço', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1');
select tests.mk_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S rascunho', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1');
select tests.mk_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S andamento', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1');
select tests.fill_copies('S1');
select tests.fill_copies('S2');
select tests.fill_copies('S sem cliente');
select tests.fill_copies('S rascunho');
select tests.fill_copies('S andamento');
select tests.go('S andamento', 'quoted');
select tests.go('S andamento', 'approved');
select tests.go('S andamento', 'in_progress');
select tests.login_as('22222222-2222-2222-2222-222222222222');
select tests.mk_job('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'S de B', 'cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb', 'abababab-abab-abab-abab-abababababab');
select tests.fill_copies('S de B');
reset role;

-- ───────── Modelo da empresa ─────────
select tests.login_as('33333333-3333-3333-3333-333333333333');
select is((select count(*)::int from public.quote_settings), 0, 'sem modelo gravado ainda');
select throws_ok($$ insert into public.quote_settings (organization_id, data) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '{}') $$,
  '42501', null, 'membro não grava o modelo da empresa');
select tests.login_as('55555555-5555-5555-5555-555555555555');
select lives_ok($$ insert into public.quote_settings (organization_id, data) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '{"validityDays": 7}') $$,
  'admin grava o modelo da empresa');
select lives_ok($$ update public.quote_settings set organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  data = '{"validityDays": 10}' where organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$,
  'tentar trocar a empresa do modelo não dá erro, mas não vale');
select is((select array_agg(organization_id::text) from public.quote_settings), array['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'],
  'o modelo continuou na empresa A');
select tests.login_as('33333333-3333-3333-3333-333333333333');
select is((select count(*)::int from public.quote_settings), 1, 'membro lê o modelo da empresa');
select is(tests.affected($$ update public.quote_settings set data = '{"validityDays": 1}' $$), 0, 'membro não muda o modelo');
select tests.login_as('22222222-2222-2222-2222-222222222222');
select is((select count(*)::int from public.quote_settings), 0, 'B não vê o modelo de A');
select throws_ok($$ insert into public.quote_settings (organization_id, data) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '{}') $$,
  '42501', null, 'B não grava o modelo de A');
reset role;

-- ───────── Rascunho ─────────
select tests.login_as('33333333-3333-3333-3333-333333333333');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S1') $$, 'membro cria o rascunho da proposta');
select throws_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S1') $$, '23505', null,
  'só um rascunho por serviço');
select throws_ok($$ insert into public.quotes (organization_id, job_id) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('S andamento')) $$,
  '23514', 'o serviço não aceita proposta nova', 'serviço em andamento não recebe proposta nova');
select throws_ok($$ insert into public.quotes (organization_id, job_id, status) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('S2'), 'issued') $$,
  '42501', null, 'a API não cria proposta já emitida');
select throws_ok($$ insert into public.quotes (organization_id, job_id, snapshot) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('S2'), '{}') $$,
  '42501', null, 'a API não grava o documento');
select lives_ok($$ update public.quotes set options = '{"validityDays": 10}' where job_id = tests.job('S1') $$, 'opções do rascunho mudam');
select throws_ok($$ update public.quotes set status = 'accepted' where job_id = tests.job('S1') $$, '42501', null,
  'a API não muda a situação da proposta');
select throws_ok($$ update public.quotes set number = 99 where job_id = tests.job('S1') $$, '42501', null,
  'a API não escolhe o número');
select tests.login_as('22222222-2222-2222-2222-222222222222');
select is((select count(*)::int from public.quotes), 0, 'B não vê as propostas de A');
select throws_ok($$ insert into public.quotes (organization_id, job_id) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('S2')) $$,
  '23514', null, 'B não cria proposta na empresa A (nem enxerga o serviço)');
select lives_ok($$ select tests.draft('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'S de B') $$, 'B cria o rascunho do serviço dela');
reset role;

-- ───────── Emissão ─────────
-- Casos que falham (nenhum pode gastar número nem orçar o serviço).
select tests.login_as('33333333-3333-3333-3333-333333333333');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S sem cliente') $$, 'rascunho de serviço sem cliente');
select throws_ok($$ select tests.emit((select id from public.quotes where job_id = tests.job('S sem cliente')), 90) $$, '23514',
  'escolha o cliente e a propriedade', 'não emite sem cliente e propriedade');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S sem preço') $$, 'rascunho de serviço sem preço');
select throws_ok($$ select tests.emit((select id from public.quotes where job_id = tests.job('S sem preço')), 91) $$, '23514',
  'faltam campos obrigatórios', 'não emite sem preço calculado');
select throws_ok($$ select tests.emit(gen_random_uuid(), 92) $$, 'P0002', null, 'proposta inexistente');
select throws_ok($$ select tests.emit((select id from public.quotes where job_id = tests.job('S1')), 93, null,
  tests.snap('Empresa A', '{"totalCost": 10780.94}')) $$, '22023', 'documento inválido', 'documento com chave de custo é recusado');
select throws_ok($$ select tests.emit((select id from public.quotes where job_id = tests.job('S1')), 93, null,
  tests.snap('Empresa A', '{"detalhes": {"margem": 0.25}}')) $$, '22023', 'documento inválido', 'chave de margem em qualquer nível é recusada');
select throws_ok($$ select tests.emit((select id from public.quotes where job_id = tests.job('S1')), 93, tests.today() - 1) $$, '22023',
  'validade inválida', 'validade no passado é recusada');
select throws_ok($$ select public.emit_quote((select id from public.quotes where job_id = tests.job('S1')), '{}', tests.snap(),
  tests.today() + 7, null, '1.1.0', tests.link(93), 'zz', '{"job": {}}', '{"price": 1}') $$, '22023', 'link inválido',
  'hash de link inválido é recusado');
select throws_ok($$ select public.emit_quote((select id from public.quotes where job_id = tests.job('S1')), '{}', tests.snap(),
  tests.today() + 7, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/logo.png', '1.1.0', tests.link(93), tests.hash(93), '{"job": {}}', '{"price": 1}') $$,
  '22023', 'logotipo inválido', 'logotipo de outra empresa é recusado');
select throws_ok($$ select public.emit_quote((select id from public.quotes where job_id = tests.job('S1')), '{}', tests.snap(),
  tests.today() + 7, null, '1.1.0', tests.link(93), tests.hash(93), null, null) $$, '23514', 'falta a foto do cálculo',
  'serviço em rascunho exige a foto do cálculo ao emitir (orça junto)');
select tests.login_as('22222222-2222-2222-2222-222222222222');
select throws_ok($$ select tests.emit((select id from public.quotes where job_id = tests.job('S1')), 94) $$, 'P0002', null,
  'B não emite proposta de A (nem enxerga o rascunho)');
reset role;
select is((select count(*)::int from public.quotes where status <> 'draft' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 0, 'nenhuma tentativa com erro emitiu proposta');
select is((select count(*)::int from private.quote_counters where org_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 0, 'nenhuma tentativa com erro gastou número');
select is((select status from public.jobs where title = 'S1'), 'draft', 'a falha não orçou o serviço');

-- Emissões que dão certo.
select tests.login_as('33333333-3333-3333-3333-333333333333');
select is(tests.emit((select id from public.quotes where job_id = tests.job('S1') and status = 'draft'), 1),
  '{"number": 1, "version": 1}'::jsonb, 'primeira emissão: número 1, versão 1');
select is((select status from public.jobs where title = 'S1'), 'quoted', 'emitir passou o serviço de rascunho para orçado');
select is((select count(*)::int from public.job_results where job_id = tests.job('S1') and reason = 'quoted'), 1,
  'a foto do cálculo do orçamento ficou guardada');
select is((select count(*)::int from public.public_links where quote_id = tests.quote_of('S1', 1) and revoked_at is null), 1,
  'a proposta ganhou um link ativo');
select is((select count(*)::int from public.quote_events where quote_id = tests.quote_of('S1', 1) and kind = 'issued'), 1,
  'o histórico registrou a emissão');
select throws_ok($$ select tests.emit(tests.quote_of('S1', 1), 95) $$, '23514', 'a proposta já foi emitida', 'não emite duas vezes');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S2') $$, 'rascunho de S2');
select is(tests.emit((select id from public.quotes where job_id = tests.job('S2') and status = 'draft'), 2) is not null, true, 'S2 emitida');
select is((select number from public.quotes where job_id = tests.job('S2') and version = 1), 2,
  'o segundo serviço recebe o número 2 (as falhas não gastaram número: sem buraco)');
select tests.login_as('22222222-2222-2222-2222-222222222222');
select is(tests.emit((select id from public.quotes where job_id = tests.job('S de B') and status = 'draft'), 3, null, tests.snap('Empresa B')),
  '{"number": 1, "version": 1}'::jsonb, 'cada empresa tem a própria numeração: a primeira de B também é a 1');
select tests.login_as('33333333-3333-3333-3333-333333333333');
-- Nova versão do mesmo serviço.
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S1') $$, 'novo rascunho depois de emitir (nova versão)');
select is(tests.emit((select id from public.quotes where job_id = tests.job('S1') and status = 'draft'), 4),
  '{"number": 1, "version": 2}'::jsonb, 'nova emissão do mesmo serviço: mesmo número, versão 2');
select is((select status from public.quotes where id = tests.quote_of('S1', 1)), 'superseded', 'a versão 1 virou substituída');
select is((select count(*)::int from public.quote_events where quote_id = tests.quote_of('S1', 1) and kind = 'superseded'), 1,
  'o histórico da versão 1 registrou a substituição');
select is((select count(*)::int from public.public_links where quote_id = tests.quote_of('S1', 1) and revoked_at is null), 1,
  'o link da versão antiga continua (mostra o carimbo "substituída")');

-- Proposta emitida não muda (nem para quem é dono do banco).
select throws_ok($$ update public.quotes set options = '{"validityDays": 30}' where id = tests.quote_of('S1', 2) $$, '23514',
  'a proposta emitida não muda', 'membro não muda as opções de uma proposta emitida');
select throws_ok($$ update public.quotes set snapshot = '{}' where id = tests.quote_of('S1', 2) $$, '42501', null,
  'a API não grava o documento');
select throws_ok($$ update public.quotes set deleted_at = now() where id = tests.quote_of('S1', 2) $$, '23514',
  'só rascunho pode ser excluído', 'proposta emitida não se exclui');
reset role;
select throws_ok($$ update public.quotes set snapshot = '{"company": {"name": "Outra"}, "client": {}, "items": [], "total": {}}' where id = tests.quote_of('S1', 2) $$,
  '23514', 'a proposta emitida não muda', 'nem o dono do banco troca o documento emitido');
select throws_ok($$ update public.quotes set number = 5 where id = tests.quote_of('S1', 2) $$, '23514', 'a proposta emitida não muda',
  'nem o número');
select throws_ok($$ update public.quotes set status = 'draft' where id = tests.quote_of('S1', 2) $$, '23514', null,
  'não volta para rascunho');
select throws_ok($$ update public.quotes set status = 'issued' where id = tests.quote_of('S1', 1) $$, '23514', 'mudança de situação não permitida',
  'substituída não volta a ser emitida');

-- ───────── Isolamento ─────────
select tests.login_as('22222222-2222-2222-2222-222222222222');
select is((select count(*)::int from public.quotes where status <> 'draft'), 1, 'B vê só a proposta emitida dela');
select is((select count(*)::int from public.public_links), 1, 'B vê só o link dela');
select is((select count(*)::int from public.quote_events), 1, 'B vê só o histórico dela');
select throws_ok($$ select public.revoke_quote_link(tests.quote_of('S1', 2)) $$, 'P0002', null, 'B não revoga o link de A');
select throws_ok($$ select public.renew_quote_link(tests.quote_of('S1', 2), tests.link(80), tests.hash(80)) $$, 'P0002', null,
  'B não renova o link de A');
select throws_ok($$ select public.mark_quote_rejected(tests.quote_of('S1', 2), 'Cliente desistiu') $$, 'P0002', null,
  'B não marca recusa na proposta de A');
select tests.login_as('11111111-1111-1111-1111-111111111111');
select is((select count(*)::int from public.quotes where status <> 'draft'), 3, 'A vê as 3 propostas emitidas dela (S1 v1 e v2, S2 v1)');
reset role;

-- ───────── Permissões das funções ─────────
select is((select bool_or(has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))
   from pg_proc p where p.proname in ('public_quote_view', 'public_quote_accept', 'public_quote_adjust')), false,
  'visitante e pessoa logada não executam as funções do cliente');
select is((select bool_and(has_function_privilege('service_role', p.oid, 'execute'))
   from pg_proc p where p.proname in ('public_quote_view', 'public_quote_accept', 'public_quote_adjust')), true,
  'a chave secreta do servidor executa as funções do cliente');
select tests.login_as('33333333-3333-3333-3333-333333333333');
select throws_ok($$ select public.public_quote_view(tests.hash(4)) $$, '42501', null, 'membro logado não chama a função do cliente');
select throws_ok($$ select * from private.quote_counters $$, '42501', null, 'ninguém lê o contador pela API');
select tests.login_anon();
select throws_ok($$ select public.public_quote_view(tests.hash(4)) $$, '42501', null, 'visitante não chama a função do cliente');
select throws_ok($$ select count(*) from public.quotes $$, '42501', null, 'visitante não lê propostas');
select throws_ok($$ select count(*) from public.public_links $$, '42501', null, 'visitante não lê links');
reset role;

-- ───────── Link público: ver ─────────
select tests.login_service();
select is(public.public_quote_view('abc'), null, 'token mal formado: nada');
select is(public.public_quote_view(tests.hash(77)), null, 'token que não existe: nada');
select is(public.public_quote_view(null), null, 'token vazio: nada');
select is(public.public_quote_view(tests.hash(1))->>'status', 'superseded', 'o link da versão antiga mostra "substituída"');
select is(public.public_quote_view(tests.hash(4), false)->>'status', 'issued', 'link da versão atual: emitida');
select is(public.public_quote_view(tests.hash(4), false)->'snapshot'->'company'->>'name', 'Empresa A', 'devolve o documento');
select is((select array_agg(k order by k) from jsonb_object_keys(public.public_quote_view(tests.hash(4), false)) k),
  array['acceptance', 'issuedAt', 'linkRevoked', 'logoPath', 'number', 'snapshot', 'status', 'validUntil', 'version'],
  'devolve só estas chaves (nada de id da empresa, serviço ou custo)');
select is(position('aaaaaaaa-aaaa' in public.public_quote_view(tests.hash(4), false)::text), 0, 'o id da empresa não aparece na resposta');
reset role;
select is((select first_viewed_at is null from public.quotes where id = tests.quote_of('S1', 2)), true,
  'visita de robô (sem contar) não marca "aberta"');
select tests.login_service();
select is(public.public_quote_view(tests.hash(4)) is not null, true, 'visita de pessoa');
select is(public.public_quote_view(tests.hash(4)) is not null, true, 'segunda visita');
select is(public.public_quote_view(tests.hash(3))->'snapshot'->'company'->>'name', 'Empresa B', 'cada link abre a sua proposta');
reset role;
select is((select first_viewed_at is not null from public.quotes where id = tests.quote_of('S1', 2)), true, 'a primeira visita marcou "aberta"');
select is((select count(*)::int from public.quote_events where quote_id = tests.quote_of('S1', 2) and kind = 'viewed'), 1,
  'o histórico guarda só a primeira visita');

-- ───────── Aceite ─────────
select tests.login_service();
select throws_ok($$ select public.public_quote_accept(tests.hash(4), 'A', null, '1.2.3.4', 'x') $$, '22023', 'informe o nome', 'nome curto demais');
select throws_ok($$ select public.public_quote_accept(tests.hash(4), 'João da Silva', '123', '1.2.3.4', 'x') $$, '22023', 'documento inválido',
  'CPF/CNPJ fora do formato');
select is(public.public_quote_accept(tests.hash(77), 'João da Silva', null, '1.2.3.4', 'x')->>'result', 'not_found', 'aceitar com token errado');
select is(public.public_quote_accept('abc', 'João da Silva', null, '1.2.3.4', 'x')->>'result', 'not_found', 'aceitar com token mal formado');
select is(public.public_quote_accept(tests.hash(1), 'João da Silva', null, '1.2.3.4', 'x')->>'result', 'superseded',
  'versão substituída não aceita');
select is(public.public_quote_accept(tests.hash(4), 'João da Silva', '12345678901', '200.100.50.25', 'Mozilla/5.0 (teste)')->>'result', 'ok',
  'aceite da versão atual');
select is(public.public_quote_accept(tests.hash(4), 'Outra Pessoa', null, '9.9.9.9', 'y')->>'result', 'already', 'segundo aceite: já aceita');
select is(public.public_quote_accept(tests.hash(4), 'Outra Pessoa', null, '9.9.9.9', 'y')->>'name', 'João da Silva',
  'o segundo aceite mostra quem aceitou primeiro');
select is(public.public_quote_adjust(tests.hash(4), 'João da Silva', 'Quero mudar o prazo')->>'result', 'closed', 'depois do aceite não se pede ajuste');
select is(public.public_quote_view(tests.hash(4))->>'status', 'accepted', 'a página mostra "aceita"');
select is(public.public_quote_view(tests.hash(4))->'acceptance'->>'name', 'João da Silva', 'e quem aceitou');
reset role;
select is((select status from public.quotes where id = tests.quote_of('S1', 2)), 'accepted', 'a proposta ficou aceita');
select is((select a.ip || '|' || a.user_agent || '|' || a.tax_id from public.quote_acceptances a where a.quote_id = tests.quote_of('S1', 2)),
  '200.100.50.25|Mozilla/5.0 (teste)|12345678901', 'o comprovante guarda IP, navegador e documento');
select is((select count(*)::int from public.quote_acceptances), 1, 'um comprovante só');
select is((select actor_name from public.quote_events where quote_id = tests.quote_of('S1', 2) and kind = 'accepted'), 'João da Silva',
  'o histórico diz quem aceitou');
select is((select status from public.jobs where title = 'S1'), 'quoted', 'o aceite NÃO aprova o serviço sozinho');
select throws_ok($$ update public.quote_acceptances set name = 'Outro' $$, '23514', 'este registro não muda', 'comprovante não muda (nem para o dono do banco)');
select throws_ok($$ delete from public.quote_acceptances $$, '23514', 'este registro não muda', 'comprovante não sai');
select throws_ok($$ update public.quotes set status = 'rejected' where id = tests.quote_of('S1', 2) $$, '23514', 'mudança de situação não permitida',
  'aceita não vira recusada');

-- ───────── Pedir ajuste, validade, revogação ─────────
select tests.login_service();
select throws_ok($$ select public.public_quote_adjust(tests.hash(2), 'Maria Souza', 'oi') $$, '22023', 'escreva o que precisa mudar', 'mensagem curta demais');
select throws_ok($$ select public.public_quote_adjust(tests.hash(2), 'M', 'Quero outro prazo') $$, '22023', 'informe o nome', 'nome curto demais');
select is(public.public_quote_view(tests.hash(2), false)->>'status', 'issued', 'S2: emitida');
select is(public.public_quote_adjust(tests.hash(2), 'Maria Souza', 'Podem aplicar só depois do dia 20?')->>'result', 'ok', 'pedido de ajuste');
reset role;
select is((select message from public.quote_events where quote_id = tests.quote_of('S2', 1) and kind = 'adjust_requested'),
  'Podem aplicar só depois do dia 20?', 'o histórico guarda a mensagem');
select is((select status from public.quotes where id = tests.quote_of('S2', 1)), 'issued', 'pedir ajuste não muda a situação');

-- Validade vencida: sem o gatilho (só aqui, como dono do banco) para simular a passagem do tempo.
alter table public.quotes disable trigger quotes_guard;
update public.quotes set valid_until = tests.today() - 1 where id = tests.quote_of('S2', 1);
alter table public.quotes enable trigger quotes_guard;
select tests.login_service();
select is(public.public_quote_view(tests.hash(2))->>'status', 'expired', 'vencida: a página mostra "expirada" (calculada pela data)');
select is(public.public_quote_accept(tests.hash(2), 'Maria Souza', null, '1.1.1.1', 'x')->>'result', 'expired', 'vencida não aceita');
select is(public.public_quote_adjust(tests.hash(2), 'Maria Souza', 'Ainda quero conversar')->>'result', 'ok', 'vencida ainda aceita pedido de ajuste');
reset role;

-- Revogar e renovar o link.
select tests.login_as('33333333-3333-3333-3333-333333333333');
select lives_ok($$ select public.renew_quote_link(tests.quote_of('S2', 1), tests.link(5), tests.hash(5)) $$, 'membro gera link novo');
select is((select count(*)::int from public.public_links where quote_id = tests.quote_of('S2', 1) and revoked_at is null), 1, 'só um link ativo por proposta');
select throws_ok($$ select public.renew_quote_link(tests.quote_of('S2', 1), tests.link(6), 'zz') $$, '22023', 'link inválido', 'hash inválido na renovação');
select throws_ok($$ select public.renew_quote_link(tests.quote_of('S1', 1), tests.link(6), tests.hash(6)) $$, '23514', 'esta versão foi substituída',
  'versão substituída não ganha link novo');
select throws_ok($$ update public.public_links set token_hash = tests.hash(9) where quote_id = tests.quote_of('S2', 1) $$, '42501', null,
  'a API não mexe nos links');
select lives_ok($$ select public.revoke_quote_link(tests.quote_of('S2', 1)) $$, 'membro revoga o link');
select throws_ok($$ select public.revoke_quote_link(tests.quote_of('S2', 1)) $$, '23514', 'o link já estava desativado', 'revogar duas vezes');
reset role;
select tests.login_service();
select is(public.public_quote_view(tests.hash(2))->>'linkRevoked', 'true', 'link antigo: desativado');
select is(public.public_quote_view(tests.hash(5))->>'linkRevoked', 'true', 'link novo revogado: desativado');
select is(public.public_quote_view(tests.hash(5))->>'companyName', 'Empresa A', 'a página desativada sabe o nome da empresa');
select is(public.public_quote_view(tests.hash(5)) ? 'snapshot', false, 'link desativado não devolve o documento');
select is(public.public_quote_accept(tests.hash(5), 'Maria Souza', null, '1.1.1.1', 'x')->>'result', 'revoked', 'link desativado não aceita');
select is(public.public_quote_adjust(tests.hash(5), 'Maria Souza', 'Quero mudar algo')->>'result', 'revoked', 'link desativado não pede ajuste');
reset role;
select tests.login_as('33333333-3333-3333-3333-333333333333');
select lives_ok($$ select public.renew_quote_link(tests.quote_of('S2', 1), tests.link(7), tests.hash(7)) $$, 'gera outro link depois de revogar');
reset role;
-- Link vencido de vez (30 dias depois da validade).
alter table public.public_links disable trigger public_links_guard;
update public.public_links set expires_at = now() - interval '1 hour' where token_hash = tests.hash(7);
alter table public.public_links enable trigger public_links_guard;
select tests.login_service();
select is(public.public_quote_view(tests.hash(7)), null, 'link vencido de vez: "não encontrado"');
select is(public.public_quote_accept(tests.hash(7), 'Maria Souza', null, '1.1.1.1', 'x')->>'result', 'not_found', 'aceitar em link vencido de vez');
reset role;

-- ───────── Recusa e nova versão depois de recusada ─────────
select tests.login_as('33333333-3333-3333-3333-333333333333');
select throws_ok($$ select public.mark_quote_rejected(tests.quote_of('S2', 1), 'a') $$, '23514', 'informe o motivo', 'recusar pede o motivo');
select lives_ok($$ select public.mark_quote_rejected(tests.quote_of('S2', 1), 'Cliente desistiu') $$, 'membro marca a recusa');
select is((select status from public.quotes where id = tests.quote_of('S2', 1)), 'rejected', 'proposta recusada');
select throws_ok($$ select public.mark_quote_rejected(tests.quote_of('S2', 1), 'Cliente desistiu') $$, '23514', 'mudança de situação não permitida',
  'recusar duas vezes');
select throws_ok($$ select public.mark_quote_rejected(tests.quote_of('S1', 2), 'Cliente desistiu') $$, '23514', 'mudança de situação não permitida',
  'proposta aceita não se recusa');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S2') $$, 'nova versão depois da recusa');
select is(tests.emit((select id from public.quotes where job_id = tests.job('S2') and status = 'draft'), 8),
  '{"number": 2, "version": 2}'::jsonb, 'S2 versão 2 (mesmo número)');
select is((select status from public.quotes where id = tests.quote_of('S2', 1)), 'superseded', 'a recusada virou substituída');
select is((select reject_reason from public.quotes where id = tests.quote_of('S2', 1)), 'Cliente desistiu', 'o motivo da recusa continua guardado');
-- Nova versão depois do aceite: o comprovante continua guardado.
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S1') $$, 'nova versão depois do aceite');
select is(tests.emit((select id from public.quotes where job_id = tests.job('S1') and status = 'draft'), 10),
  '{"number": 1, "version": 3}'::jsonb, 'S1 versão 3');
select is((select status from public.quotes where id = tests.quote_of('S1', 2)), 'superseded', 'a aceita virou substituída');
select is((select count(*)::int from public.quote_acceptances where quote_id = tests.quote_of('S1', 2)), 1,
  'o comprovante do aceite da versão antiga continua guardado');
reset role;
select tests.login_service();
select is(public.public_quote_view(tests.hash(4))->'acceptance'->>'name', 'João da Silva', 'o link antigo ainda mostra quem aceitou');
reset role;

-- ───────── Rascunho: exclusão, histórico lido, auditoria ─────────
select tests.login_as('33333333-3333-3333-3333-333333333333');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S rascunho') $$, 'rascunho de outro serviço');
select lives_ok($$ update public.quotes set deleted_at = now() where job_id = tests.job('S rascunho') and status = 'draft' $$, 'rascunho se exclui');
select lives_ok($$ select tests.draft('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'S rascunho') $$, 'depois de excluir, pode criar outro rascunho');
select cmp_ok(tests.affected($$ update public.quote_events set seen_at = now() where seen_at is null $$), '>', 0, 'membro marca o histórico como lido');
select throws_ok($$ update public.quote_events set message = 'x' $$, '42501', null, 'a API não muda o texto do histórico');
select tests.login_as('22222222-2222-2222-2222-222222222222');
select is(tests.affected($$ update public.quote_events set seen_at = null $$), 2, 'B só mexe no histórico dela (2 linhas: emitida e aberta)');
reset role;
select throws_ok($$ update public.quote_events set message = 'x' where kind = 'issued' $$, '23514', 'o histórico não muda',
  'nem o dono do banco muda o histórico');

select is((select count(*)::int from public.audit_log where action = 'document.issued' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 6, 'auditoria: 6 emissões (S1 x3, S2 x2, B x1)');
select is((select count(*)::int from public.audit_log where action = 'quote.accepted' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 1, 'auditoria: 1 aceite');
select is((select count(*)::int from public.audit_log where action = 'quote.link_revoked' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 1, 'auditoria: 1 link revogado');
select is((select count(*)::int from public.audit_log where action = 'quote.rejected' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 1, 'auditoria: 1 recusa');
select is((select count(*)::int from public.audit_log where action = 'quote.draft_removed' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 1, 'auditoria: 1 rascunho excluído');
select is((select count(*)::int from public.audit_log where action = 'quote_settings.updated' and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 2, 'auditoria: modelo da empresa gravado 2 vezes');

-- ───────── Excluir a empresa (ou a conta) leva tudo junto, inclusive o comprovante de aceite ─────────
reset role;
select is((select count(*)::int from public.quote_acceptances), 1, 'antes: há um comprovante de aceite');
select lives_ok($$ delete from public.organizations where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$,
  'excluir a empresa apaga propostas, links e comprovantes em cascata');
select is((select count(*)::int from public.quote_acceptances), 0, 'nenhum comprovante sobrou');
select is((select count(*)::int from public.quotes where organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 0, 'nenhuma proposta sobrou');
select is((select count(*)::int from public.quotes where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'), 1, 'a proposta da outra empresa continua');

select * from finish();
rollback;

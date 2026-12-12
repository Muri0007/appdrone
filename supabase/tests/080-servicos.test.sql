-- F5 · T5.1 – Serviços: isolamento entre empresas, mudança de situação (papéis e matriz inteira), previsto travado,
-- fotos e histórico que só recebem inserção, exclusão suave só de rascunho, duplicar, limites, busca e auditoria.
-- Ana (titular de A), Caio (membro de A), Edu (admin de A), Bia (titular de B).
begin;
select * from no_plan();

select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@servicos.local', 'Ana');
select tests.create_user('33333333-3333-3333-3333-333333333333', 'caio@servicos.local', 'Caio');
select tests.create_user('55555555-5555-5555-5555-555555555555', 'edu@servicos.local', 'Edu');
select tests.create_user('22222222-2222-2222-2222-222222222222', 'bia@servicos.local', 'Bia');

insert into public.organizations (id, name, state, services, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Empresa A', 'MT', '{spraying}', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empresa B', 'GO', '{spraying}', '22222222-2222-2222-2222-222222222222');
insert into public.memberships (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'member'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'admin'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');

-- Clientes e propriedades (a F4 já testa as tabelas; aqui só servem de ligação).
insert into public.clients (id, organization_id, name, city, created_by) values
  ('c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'João da Silva', 'Sorriso', '11111111-1111-1111-1111-111111111111'),
  ('c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Maria Souza', 'Lucas', '11111111-1111-1111-1111-111111111111'),
  ('cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Cliente de B', 'Rio Verde', '22222222-2222-2222-2222-222222222222');
insert into public.properties (id, organization_id, client_id, name, area_ha, created_by) values
  ('a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'Fazenda Boa Vista', 1200, '11111111-1111-1111-1111-111111111111'),
  ('a2a2a2a2-a2a2-a2a2-a2a2-a2a2a2a2a2a2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2', 'Sítio Aurora', 80, '11111111-1111-1111-1111-111111111111'),
  ('abababab-abab-abab-abab-abababababab', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb', 'Fazenda de B', 500, '22222222-2222-2222-2222-222222222222');

-- Apoio (roda com o papel de quem chama, então a RLS vale).
create function tests.job(p_title text) returns uuid language sql as $$
  select id from public.jobs where title = p_title and deleted_at is null;
$$;
create function tests.mk_job(p_title text, p_client uuid default null, p_property uuid default null) returns uuid
language sql as $$
  select public.create_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', p_title, p_client, p_property, 'soja', 200,
    '{"before": {"areaHa": 200}}'::jsonb,
    '[{"name": "Água", "category": "team_food", "basis": "per_person_day", "quantity": 2, "unit": "L", "unitPrice": 3, "include": true},
      {"name": "Sabão", "category": "drone_cleaning", "basis": "per_job", "quantity": 1, "unit": "un", "unitPrice": 12.5}]'::jsonb);
$$;
-- Preenche as cópias do resultado, como o servidor faz depois de calcular com o motor.
create function tests.fill_copies(p_title text) returns void language sql as $$
  update public.jobs set area_ha = 200, adopted_price_per_ha = 120, total_cost = 10780.94, price_per_ha = 119.32,
    price_status = 'ok', engine_version = '1.1.0' where title = p_title;
$$;
create function tests.go(p_title text, p_to text, p_note text default null) returns void language sql as $$
  select public.change_job_status(tests.job(p_title), p_to, p_note,
    '{"job": {}}'::jsonb, '{"price": 119.32}'::jsonb, '1.1.0');
$$;
create function tests.go_nosnap(p_title text, p_to text, p_note text default null) returns void language sql as $$
  select public.change_job_status(tests.job(p_title), p_to, p_note);
$$;
grant execute on all functions in schema tests to authenticated;

-- ───────── A matriz inteira de mudanças de situação ─────────
select is(
  (select array_agg(f || '>' || t order by f, t)
   from unnest('{draft,quoted,approved,in_progress,done,closed,cancelled}'::text[]) f,
        unnest('{draft,quoted,approved,in_progress,done,closed,cancelled}'::text[]) t
   where private.job_transition_ok(f, t, false)),
  array['approved>in_progress', 'approved>quoted', 'draft>cancelled', 'draft>quoted', 'in_progress>done',
        'quoted>approved', 'quoted>cancelled', 'quoted>draft'],
  'membro: 8 mudanças permitidas (avança até concluído, volta de orçado e de aprovado, cancela rascunho e orçado)');
select is(
  (select array_agg(f || '>' || t order by f, t)
   from unnest('{draft,quoted,approved,in_progress,done,closed,cancelled}'::text[]) f,
        unnest('{draft,quoted,approved,in_progress,done,closed,cancelled}'::text[]) t
   where private.job_transition_ok(f, t, true)),
  array['approved>cancelled', 'approved>in_progress', 'approved>quoted', 'cancelled>draft', 'closed>done',
        'done>cancelled', 'done>closed', 'done>in_progress', 'draft>cancelled', 'draft>quoted', 'in_progress>approved',
        'in_progress>cancelled', 'in_progress>done', 'quoted>approved', 'quoted>cancelled', 'quoted>draft'],
  'titular/admin: as 8 do membro mais 8 (cancelar aprovado e adiante, voltar de em andamento e concluído, fechar, reabrir)');

-- ───────── Caio (membro de A) cria e avança ─────────
select tests.login_as('33333333-3333-3333-3333-333333333333');

select lives_ok($$ select tests.mk_job('Serviço 1') $$, 'membro cria um serviço sem cliente (orçamento rápido)');
select is((select status from public.jobs where title = 'Serviço 1'), 'draft', 'nasce como rascunho');
select is((select count(*)::int from public.job_inputs where job_id = tests.job('Serviço 1')), 1, 'as entradas nascem junto');
select is((select array_agg(name order by position) from public.job_purchases where job_id = tests.job('Serviço 1')),
  array['Água', 'Sabão'], 'a lista de compras nasce junto, na ordem');
select is((select count(*)::int from public.job_events where job_id = tests.job('Serviço 1') and kind = 'created'), 1,
  'o histórico registra a criação');
select throws_ok($$ select public.create_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Sem entradas', null, null, null, null,
    '[]'::jsonb) $$, '23514', null, 'as entradas precisam ser um objeto JSON');
select is((select count(*)::int from public.jobs where title = 'Sem entradas'), 0,
  'se algo falha, nada fica pela metade (nem o serviço)');
select throws_ok($$ select public.create_job('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Em B', null, null, null, null, '{}'::jsonb) $$,
  '42501', null, 'membro de A não cria serviço na empresa B');
select throws_ok($$ select public.create_job('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Cliente de B',
    'cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb', null, null, null, '{}'::jsonb) $$, '23503', null,
  'serviço de A não aponta para cliente de B');
select throws_ok($$ insert into public.jobs (organization_id, title, status)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Já aprovado', 'approved') $$, '42501', null,
  'ninguém cria serviço já aprovado: nasce rascunho');
select throws_ok($$ update public.jobs set status = 'approved' where title = 'Serviço 1' $$, '42501', null,
  'a situação não muda por update direto (só pela função)');

-- Propriedade tem de ser do cliente do serviço.
select lives_ok($$ update public.jobs set client_id = 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1',
  property_id = 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1' where title = 'Serviço 1' $$, 'cliente e propriedade do mesmo cliente');
select throws_ok($$ update public.jobs set property_id = 'a2a2a2a2-a2a2-a2a2-a2a2-a2a2a2a2a2a2' where title = 'Serviço 1' $$,
  '23503', null, 'propriedade de outro cliente é recusada');
select throws_ok($$ update public.jobs set client_id = null where title = 'Serviço 1' $$, '23514', null,
  'propriedade sem cliente é recusada');

-- Busca sem acento (título + cultura + cliente + propriedade).
select is((select search_text from public.jobs where title = 'Serviço 1'), 'servico 1 soja joao da silva fazenda boa vista',
  'a busca guarda título, cultura, cliente e propriedade sem acento');
select lives_ok($$ update public.clients set name = 'João Pereira' where id = 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1' $$,
  'cliente renomeado');
select is((select search_text from public.jobs where title = 'Serviço 1'), 'servico 1 soja joao pereira fazenda boa vista',
  'a busca do serviço acompanha o nome do cliente');

-- Orçar exige foto do cálculo, cliente e propriedade e os campos calculados.
select lives_ok($$ select tests.mk_job('Serviço sem cliente') $$, 'outro serviço, sem cliente');
select throws_ok($$ select tests.go_nosnap('Serviço sem cliente', 'quoted') $$, '23514', 'escolha o cliente e a propriedade',
  'orçar pede cliente e propriedade');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'quoted') $$, '23514', 'faltam campos obrigatórios',
  'orçar pede os campos calculados (nada de preço em branco)');
select lives_ok($$ select tests.fill_copies('Serviço 1') $$, 'o servidor grava as cópias do resultado');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'quoted') $$, '23514', 'falta a foto do cálculo',
  'mudar para orçado sem a foto do cálculo é recusado');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'in_progress') $$, '23514', 'mudança de situação não permitida',
  'não pula etapas (rascunho → em andamento)');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'banana') $$, '23514', null, 'situação inexistente é recusada');
select lives_ok($$ select tests.go('Serviço 1', 'quoted') $$, 'membro marca como orçado');
select is((select count(*)::int from public.job_results where job_id = tests.job('Serviço 1') and reason = 'quoted'), 1,
  'a foto do cálculo ficou guardada');
select lives_ok($$ select tests.go('Serviço 1', 'approved') $$, 'membro aprova');
select lives_ok($$ select tests.go_nosnap('Serviço 1', 'in_progress') $$, 'membro marca em andamento (sem foto nova)');
select is((select status from public.jobs where title = 'Serviço 1'), 'in_progress', 'situação atual');

-- Previsto travado a partir de "Em andamento".
select throws_ok($$ update public.job_inputs set data = '{"before": {"areaHa": 300}}' where job_id = tests.job('Serviço 1') $$,
  '23514', 'o previsto do serviço está travado', 'as entradas não mudam depois de "Em andamento"');
select lives_ok($$ update public.job_inputs set scenarios = '{"saved": []}' where job_id = tests.job('Serviço 1') $$,
  'mas os cenários ainda podem ser explorados');
select throws_ok($$ insert into public.job_purchases (organization_id, job_id, name, category, basis, quantity, unit_price)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço 1'), 'Tarde demais', 'team_food', 'per_job', 1, 1) $$,
  '23514', 'o previsto do serviço está travado', 'compra nova não entra num serviço em andamento');
select throws_ok($$ update public.job_purchases set unit_price = 99 where name = 'Água' $$, '23514',
  'o previsto do serviço está travado', 'o preço previsto da compra trava');
select throws_ok($$ update public.job_purchases set deleted_at = now() where name = 'Água' $$, '23514', null,
  'remover compra prevista também trava');
select lives_ok($$ update public.job_purchases set actual_amount = 7.5 where name = 'Água' $$,
  'o realizado da compra continua editável');
select lives_ok($$ insert into public.job_extras (organization_id, job_id, occurred_on, description, category, stage, amount)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço 1'), '2026-12-12', 'Conserto de mangueira', 'repairs', 'during', 80) $$,
  'imprevisto entra em serviço em andamento');
select throws_ok($$ update public.jobs set client_id = 'c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2',
  property_id = 'a2a2a2a2-a2a2-a2a2-a2a2-a2a2a2a2a2a2' where title = 'Serviço 1' $$, '23514', null,
  'cliente e propriedade não mudam depois de "Em andamento"');

-- O que o membro não faz.
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'cancelled', 'cliente desistiu') $$, '42501', null,
  'membro não cancela serviço em andamento');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'approved', 'erro de digitação') $$, '42501', null,
  'membro não volta um serviço em andamento');
select lives_ok($$ select tests.go('Serviço 1', 'done') $$, 'membro marca como concluído');
select throws_ok($$ select tests.go('Serviço 1', 'closed') $$, '42501', null, 'membro não fecha o serviço');
select throws_ok($$ update public.jobs set deleted_at = now() where title = 'Serviço 1' $$, '23514', 'só rascunho pode ser excluído',
  'só rascunho pode ser excluído');
select throws_ok($$ delete from public.jobs $$, '42501', null, 'a API não apaga serviço');

-- Rascunho: cancelar pede motivo; excluir vale.
select throws_ok($$ select tests.go_nosnap('Serviço sem cliente', 'cancelled') $$, '23514', 'informe o motivo',
  'cancelar pede o motivo');
select throws_ok($$ select tests.go_nosnap('Serviço sem cliente', 'cancelled', 'ok') $$, '23514', 'informe o motivo',
  'motivo de 2 letras não vale');
select lives_ok($$ select tests.go_nosnap('Serviço sem cliente', 'cancelled', 'Cliente desistiu') $$, 'membro cancela rascunho com motivo');
select throws_ok($$ select tests.go_nosnap('Serviço sem cliente', 'draft', 'foi engano') $$, '42501', null,
  'membro não reabre serviço cancelado');

-- ───────── Edu (admin de A) fecha e reabre ─────────
reset role;
select tests.login_as('55555555-5555-5555-5555-555555555555');

select lives_ok($$ select tests.go('Serviço 1', 'closed') $$, 'admin fecha o serviço');
select throws_ok($$ update public.job_purchases set actual_amount = 8 where name = 'Água' $$, '23514', 'o serviço está fechado',
  'serviço fechado: nem o realizado muda');
select throws_ok($$ insert into public.job_extras (organization_id, job_id, occurred_on, description, stage, amount)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço 1'), '2026-12-13', 'Tarde', 'after', 1) $$, '23514',
  'o serviço está fechado', 'serviço fechado: imprevisto novo é recusado');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'done') $$, '23514', 'informe o motivo', 'reabrir pede o motivo');
select lives_ok($$ select tests.go_nosnap('Serviço 1', 'done', 'Faltou lançar o diesel') $$, 'admin reabre o serviço fechado');
select lives_ok($$ select tests.go_nosnap('Serviço 1', 'in_progress', 'Mais um dia de campo') $$, 'admin volta para em andamento');
select throws_ok($$ select tests.go_nosnap('Serviço 1', 'approved') $$, '23514', 'informe o motivo', 'voltar para aprovado pede o motivo');
select lives_ok($$ select tests.go_nosnap('Serviço 1', 'approved', 'Cliente mudou a área') $$, 'admin volta para aprovado');
select lives_ok($$ update public.job_inputs set data = '{"before": {"areaHa": 300}}' where job_id = tests.job('Serviço 1') $$,
  'aprovado de novo: as entradas voltam a poder mudar');
select lives_ok($$ select tests.go_nosnap('Serviço 1', 'cancelled', 'Cliente desistiu') $$, 'admin cancela serviço aprovado');
select lives_ok($$ select tests.go_nosnap('Serviço 1', 'draft', 'Cliente voltou') $$, 'admin reabre serviço cancelado');
select is((select status from public.jobs where title = 'Serviço 1'), 'draft', 'voltou a rascunho');
select is((select count(*)::int from public.job_events where job_id = tests.job('Serviço 1') and kind = 'status'), 10,
  'cada mudança de situação ficou no histórico (10)');
select is((select count(*)::int from public.job_events where job_id = tests.job('Serviço 1') and note = 'Cliente voltou'), 1,
  'o motivo fica no histórico');

-- Fotos e histórico não se alteram pela API.
select throws_ok($$ update public.job_results set reason = 'closed' $$, '42501', null, 'foto do cálculo não se altera');
select throws_ok($$ delete from public.job_results $$, '42501', null, 'foto do cálculo não se apaga');
select throws_ok($$ insert into public.job_results (organization_id, job_id, reason, inputs_snapshot, result, engine_version)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço 1'), 'approved', '{}', '{}', '1.1.0') $$, '42501', null,
  'foto do cálculo só entra pela função de situação');
select throws_ok($$ update public.job_events set note = 'x' $$, '42501', null, 'histórico não se altera');
select throws_ok($$ insert into public.job_events (organization_id, job_id, kind)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço 1'), 'created') $$, '42501', null,
  'histórico só entra pelo banco');

-- ───────── Arquivar, excluir, duplicar (Caio) ─────────
reset role;
select tests.login_as('33333333-3333-3333-3333-333333333333');

select lives_ok($$ update public.jobs set archived_at = now() where title = 'Serviço 1' $$, 'arquivar');
select lives_ok($$ update public.jobs set archived_at = null where title = 'Serviço 1' $$, 'desarquivar');
select is((select array_agg(kind order by at, kind) filter (where kind in ('archived', 'unarchived'))
           from public.job_events where job_id = tests.job('Serviço 1')),
  array['archived', 'unarchived'], 'arquivar e desarquivar ficam no histórico');

select lives_ok($$ select tests.fill_copies('Serviço 1') $$, 'cópias do resultado');
select lives_ok($$ select public.duplicate_job(tests.job('Serviço 1'), 'Cópia de Serviço 1') $$, 'duplicar');
select is((select status from public.jobs where title = 'Cópia de Serviço 1'), 'draft', 'a cópia é rascunho');
select is((select client_id::text from public.jobs where title = 'Cópia de Serviço 1'), 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1',
  'a cópia mantém o cliente');
select is((select property_id::text from public.jobs where title = 'Cópia de Serviço 1'), 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1',
  'e a propriedade');
select is((select duplicated_from from public.jobs where title = 'Cópia de Serviço 1'), tests.job('Serviço 1'),
  'a cópia sabe de onde veio');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Cópia de Serviço 1')), 2,
  'a cópia leva as compras previstas');
select is((select count(*)::int from public.job_purchases where job_id = tests.job('Cópia de Serviço 1') and actual_amount is not null), 0,
  'e zera o realizado');
select is((select count(*)::int from public.job_extras where job_id = tests.job('Cópia de Serviço 1')), 0, 'sem imprevistos');
select is((select count(*)::int from public.job_events where job_id = tests.job('Cópia de Serviço 1') and kind = 'duplicated'), 1,
  'o histórico da cópia diz que foi duplicada');
select lives_ok($$ update public.jobs set deleted_at = now() where title = 'Cópia de Serviço 1' $$, 'rascunho pode ser excluído');
select is((select count(*)::int from public.jobs where title = 'Cópia de Serviço 1' and deleted_at is null), 0, 'e some da lista');

-- Limites.
select lives_ok($$ select tests.mk_job('Serviço de limites') $$, 'serviço para os limites');
select throws_ok($$ insert into public.job_purchases (organization_id, job_id, name, category, basis, quantity, unit_price)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço de limites'), 'Negativa', 'farm_supplies', 'per_job', 1, -1) $$,
  '23514', null, 'preço negativo é recusado');
select throws_ok($$ insert into public.job_purchases (organization_id, job_id, name, category, basis, quantity, unit_price)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço de limites'), 'Categoria', 'coisa', 'per_job', 1, 1) $$,
  '23514', null, 'categoria inexistente é recusada');
select lives_ok($$ insert into public.job_purchases (organization_id, job_id, position, name, category, basis, quantity, unit_price)
  select 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço de limites'), 10 + g, 'Item ' || g, 'farm_supplies', 'per_job', 1, 1
  from generate_series(1, 98) g $$, '100 compras cabem');
select throws_ok($$ insert into public.job_purchases (organization_id, job_id, name, category, basis, quantity, unit_price)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', tests.job('Serviço de limites'), 'Item 101', 'farm_supplies', 'per_job', 1, 1) $$,
  '23514', null, 'a 101ª compra é recusada');
select lives_ok($$ insert into public.purchase_templates (organization_id, name, items)
  select 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Modelo ' || g, '[]' from generate_series(1, 9) g $$, '9 modelos cabem');
select throws_ok($$ insert into public.purchase_templates (organization_id, name, items)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', ' modelo 1 ', '[]') $$, '23505', null,
  'nome de modelo repetido (sem diferença de maiúscula) é recusado');
select lives_ok($$ insert into public.purchase_templates (organization_id, name, items)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Modelo 10', '[]') $$, 'o 10º modelo cabe');
select throws_ok($$ insert into public.purchase_templates (organization_id, name, items)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Modelo 11', '[]') $$, '23514', null, 'o 11º modelo é recusado');
select lives_ok($$ update public.purchase_templates set deleted_at = now() where name = 'Modelo 10' $$, 'modelo removido');
select lives_ok($$ insert into public.purchase_templates (organization_id, name, items)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Modelo novo', '[]') $$, 'e o lugar volta');

-- ───────── Bia (titular de B): nada de A ─────────
reset role;
select tests.login_as('22222222-2222-2222-2222-222222222222');

select is((select count(*)::int from public.jobs), 0, 'Bia não vê serviços de A');
select is((select count(*)::int from public.job_inputs), 0, 'nem entradas');
select is((select count(*)::int from public.job_purchases), 0, 'nem compras');
select is((select count(*)::int from public.job_extras), 0, 'nem imprevistos');
select is((select count(*)::int from public.job_results), 0, 'nem fotos de cálculo');
select is((select count(*)::int from public.job_events), 0, 'nem histórico');
select is((select count(*)::int from public.purchase_templates), 0, 'nem modelos de compra');
select is(tests.affected($$ update public.jobs set title = 'Invadido' $$), 0, 'Bia não altera serviços de A');
select throws_ok($$ select public.change_job_status((select id from public.jobs limit 1), 'cancelled', 'x') $$, 'P0002', null,
  'Bia não muda a situação de serviço de A (nem enxerga)');
select throws_ok($$ select public.duplicate_job('00000000-0000-0000-0000-000000000000', 'x') $$, 'P0002', null,
  'duplicar serviço que não existe ou não é da empresa');
select lives_ok($$ select public.create_job('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Serviço de B', 'cbcbcbcb-cbcb-cbcb-cbcb-cbcbcbcbcbcb',
  'abababab-abab-abab-abab-abababababab', 'milho', 90, '{}'::jsonb) $$, 'Bia cria serviço na empresa dela');

-- ───────── Visitante ─────────
reset role;
select tests.login_anon();
select throws_ok($$ select 1 from public.jobs $$, '42501', null, 'visitante não lê serviços');
select throws_ok($$ select public.change_job_status('00000000-0000-0000-0000-000000000000', 'quoted') $$, '42501', null,
  'visitante não executa a mudança de situação');

-- ───────── Auditoria ─────────
reset role;
select is((select count(*)::int from public.audit_log
           where action = 'job.status_changed' and organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 11,
  'cada mudança de situação foi auditada (11 no total)');
select is((select count(*)::int from public.audit_log
           where action = 'job.status_changed' and meta - 'from' - 'to' <> '{}'::jsonb), 0,
  'o registro guarda só de onde para onde (sem motivo nem dados)');
select is((select count(*)::int from public.audit_log
           where action = 'job.removed' and actor_id = '33333333-3333-3333-3333-333333333333'), 1,
  'excluir rascunho registra o autor');
select is((select count(*)::int from public.audit_log where action in ('job.status_changed', 'job.removed')
           and (meta ? 'note' or meta ? 'title')), 0, 'a auditoria não guarda título nem motivo');

-- Apagar a empresa leva os serviços junto.
delete from public.organizations where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
select is((select count(*)::int from public.jobs where organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 0,
  'apagar a empresa apaga os serviços');
select is((select count(*)::int from public.job_results where organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 0,
  'e as fotos e o histórico');

select * from finish();
rollback;

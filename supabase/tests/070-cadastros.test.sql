-- F4 · T4.1 – Cadastros: isolamento entre empresas, papéis (admin edita equipamento, membro só lê), limites,
-- chaves que não cruzam empresas, busca sem acento, exclusão suave e auditoria.
-- Ana (titular de A), Caio (membro de A), Bia (titular de B), Dani (titular de A e de B).
begin;
select * from no_plan();

select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@cadastros.local', 'Ana');
select tests.create_user('33333333-3333-3333-3333-333333333333', 'caio@cadastros.local', 'Caio');
select tests.create_user('22222222-2222-2222-2222-222222222222', 'bia@cadastros.local', 'Bia');
select tests.create_user('44444444-4444-4444-4444-444444444444', 'dani@cadastros.local', 'Dani');

insert into public.organizations (id, name, state, services, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Empresa A', 'MT', '{spraying}', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empresa B', 'GO', '{spraying,mapping}', '22222222-2222-2222-2222-222222222222');
insert into public.memberships (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'member'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 'owner'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444', 'owner');

-- Funções de apoio (rodam com o papel de quem chama, então a RLS vale).
create function tests.mk_drone(p_org uuid, p_slot int, p_life numeric default 1500)
returns void language sql as $$
  insert into public.drones (organization_id, slot, name, purchase_price, resale_pct, life_hours, life_years,
    hours_per_year, tank_l, swath_m, speed_kmh, field_efficiency, ground_time_min)
  values (p_org, p_slot, 'Drone ' || p_slot, 300000, 0.3, p_life, 5, 300, 70, 9, 25, 0.85, 3.5);
$$;
create function tests.mk_generator(p_org uuid) returns void language sql as $$
  insert into public.generators (organization_id, purchase_price, resale_pct, life_hours, life_years, hours_per_year)
  values (p_org, 15000, 0.2, 5000, 8, 400);
$$;
create function tests.mk_ppe(p_org uuid, p_n int) returns void language sql as $$
  insert into public.ppe_items (organization_id, name, price, life_days, quantity_per_person)
  select p_org, 'EPI ' || g, 100, 180, 1 from generate_series(1, p_n) g;
$$;
grant execute on all functions in schema tests to authenticated;

-- ───────── Ana (titular de A) cria os cadastros ─────────
select tests.login_as('11111111-1111-1111-1111-111111111111');

select lives_ok($$ insert into public.org_settings (organization_id, data, example_flags)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '{"taxPct": 0.06, "vehicleFuelPrice": 6.4}', '["taxPct"]') $$,
  'titular grava os parâmetros da própria empresa');
select throws_ok($$ insert into public.org_settings (organization_id, data)
  values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '{}') $$, '42501', null,
  'titular de A não grava parâmetros da empresa B');

select lives_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1) $$, 'drone 1');
select lives_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 2) $$, 'drone 2');
select lives_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 3) $$, 'drone 3');
select throws_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 4) $$, '23514', null,
  'não existe o quarto drone (só os lugares 1 a 3)');
select throws_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 2) $$, '23505', null,
  'dois drones ativos não ocupam o mesmo lugar');
select throws_ok($$ select tests.mk_drone('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 1) $$, '42501', null,
  'titular de A não cria drone na empresa B');
select throws_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1, 0) $$, '23514', null,
  'vida útil zero é recusada pelo banco (nunca divide por zero)');
select throws_ok($$ insert into public.drones (organization_id, slot, name, purchase_price, resale_pct, life_hours,
    life_years, hours_per_year, tank_l, swath_m, speed_kmh, field_efficiency, ground_time_min, created_by)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1, 'X', 1, 0.3, 1, 1, 1, 1, 1, 1, 1, 1, '33333333-3333-3333-3333-333333333333') $$,
  '42501', null, 'o autor do cadastro é quem está logado');

-- Bateria: um kit por drone, sempre da mesma empresa.
select lives_ok($$ insert into public.batteries (organization_id, drone_id, price, rated_cycles, cycle_use_pct, quantity,
    life_years, cycles_per_year)
  select organization_id, id, 14000, 1500, 0.8, 4, 4, 500 from public.drones where slot = 1 $$, 'kit de baterias do drone 1');
select throws_ok($$ insert into public.batteries (organization_id, drone_id, price, rated_cycles, cycle_use_pct, quantity,
    life_years, cycles_per_year)
  select organization_id, id, 1, 1, 1, 1, 1, 1 from public.drones where slot = 1 $$, '23505', null,
  'um kit por drone');
select throws_ok($$ insert into public.batteries (organization_id, drone_id, price, rated_cycles, cycle_use_pct, quantity,
    life_years, cycles_per_year)
  select organization_id, id, 1, 0, 1, 1, 1, 1 from public.drones where slot = 2 $$, '23514', null,
  'ciclos nominais zero são recusados');

-- Gerador e veículo: um ativo por empresa.
select lives_ok($$ select tests.mk_generator('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') $$, 'gerador');
select throws_ok($$ select tests.mk_generator('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') $$, '23505', null,
  'só um gerador ativo por empresa');

-- Limite de 40 EPIs ativos.
select lives_ok($$ select tests.mk_ppe('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 40) $$, '40 EPIs cabem');
select throws_ok($$ select tests.mk_ppe('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1) $$, '23514', null,
  'o 41º EPI é recusado');

-- Clientes e propriedades.
select lives_ok($$ insert into public.clients (organization_id, name, city, state, tax_id)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'João da Silva', 'São Paulo', 'SP', '12345678901') $$, 'cliente');
select is((select search_name from public.clients), 'joao da silva sao paulo',
  'a busca guarda nome e cidade sem acento e em minúsculas');
select is((select count(*)::int from public.clients where search_name like '%' || 'sao pau' || '%'), 1,
  'a busca por "sao pau" acha São Paulo');
select throws_ok($$ insert into public.clients (organization_id, name, tax_id)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Cliente Z', '123') $$, '23514', null, 'CPF/CNPJ fora do formato é recusado');
select throws_ok($$ insert into public.clients (organization_id, name, state)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Cliente Z', 'XX') $$, '23514', null, 'UF inexistente é recusada');
select lives_ok($$ update public.clients set city = 'Cuiabá' $$, 'cliente muda de cidade');
select is((select search_name from public.clients), 'joao da silva cuiaba', 'a busca acompanha a mudança');
select lives_ok($$ insert into public.properties (organization_id, client_id, name, area_ha, latitude, longitude)
  select organization_id, id, 'Fazenda Boa Vista', 1200, -12.5432, -55.7211 from public.clients $$, 'propriedade');
select throws_ok($$ insert into public.properties (organization_id, client_id, name, latitude)
  select organization_id, id, 'Sem longitude', -12.5 from public.clients $$, '23514', null,
  'coordenada vem em par (latitude e longitude)');
select throws_ok($$ insert into public.properties (organization_id, client_id, name, area_ha)
  select organization_id, id, 'Área zero', 0 from public.clients $$, '23514', null, 'área, quando informada, é maior que zero');

-- Sem DELETE pela API.
select throws_ok($$ delete from public.drones $$, '42501', null, 'ninguém apaga drone pela API');
select throws_ok($$ delete from public.clients $$, '42501', null, 'ninguém apaga cliente pela API');

-- Exclusão suave libera o lugar.
select lives_ok($$ update public.drones set deleted_at = now() where slot = 2 $$, 'drone 2 removido');
select lives_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 2) $$, 'o lugar 2 volta a ficar livre');
select lives_ok($$ update public.generators set deleted_at = now() $$, 'gerador removido');
select lives_ok($$ select tests.mk_generator('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') $$, 'outro gerador pode ser cadastrado');

-- Ninguém muda cadastro de empresa (nem o titular das duas).
reset role;
select tests.login_as('44444444-4444-4444-4444-444444444444');
update public.drones set organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' where slot = 1;
select is((select organization_id::text from public.drones where slot = 1 and deleted_at is null),
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'o drone não muda de empresa por update');
select throws_ok($$ insert into public.properties (organization_id, client_id, name)
  select 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', id, 'Cruzada' from public.clients $$, '23503', null,
  'propriedade da empresa B não aponta para cliente da empresa A');
select throws_ok($$ insert into public.batteries (organization_id, drone_id, price, rated_cycles, cycle_use_pct, quantity,
    life_years, cycles_per_year)
  select 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', id, 1, 1, 1, 1, 1, 1 from public.drones where slot = 3 $$, '23503', null,
  'kit da empresa B não aponta para drone da empresa A');

-- ───────── Caio (membro de A) ─────────
reset role;
select tests.login_as('33333333-3333-3333-3333-333333333333');

select is((select count(*)::int from public.drones where deleted_at is null), 3, 'membro vê os drones');
select is((select count(*)::int from public.org_settings), 1, 'membro vê os parâmetros');
select throws_ok($$ select tests.mk_drone('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 4) $$, '42501', null,
  'membro não cadastra drone');
select is(tests.affected($$ update public.drones set name = 'Mudado' $$), 0, 'membro não edita drone');
select is(tests.affected($$ update public.org_settings set data = '{}' $$), 0, 'membro não edita parâmetros');
select is(tests.affected($$ update public.ppe_items set price = 1 $$), 0, 'membro não edita EPI');
select throws_ok($$ insert into public.generators (organization_id, purchase_price, resale_pct, life_hours, life_years,
  hours_per_year) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1, 0, 1, 1, 1) $$, '42501', null,
  'membro não cadastra gerador');

select lives_ok($$ insert into public.clients (organization_id, name, city)
  values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Maria Souza', 'Sorriso') $$, 'membro cadastra cliente');
select lives_ok($$ insert into public.properties (organization_id, client_id, name)
  select organization_id, id, 'Sítio Novo' from public.clients where name = 'Maria Souza' $$, 'membro cadastra propriedade');
select lives_ok($$ update public.clients set deleted_at = now() where name = 'Maria Souza' $$, 'membro remove cliente');
select is(tests.affected($$ update public.clients set notes = 'ok' where name = 'João da Silva' $$), 1,
  'membro edita cliente de outro colega da empresa');

-- ───────── Bia (titular de B) ─────────
reset role;
select tests.login_as('22222222-2222-2222-2222-222222222222');

select is((select count(*)::int from public.drones), 0, 'Bia não vê drones de A');
select is((select count(*)::int from public.batteries), 0, 'Bia não vê baterias de A');
select is((select count(*)::int from public.generators), 0, 'Bia não vê geradores de A');
select is((select count(*)::int from public.ppe_items), 0, 'Bia não vê EPIs de A');
select is((select count(*)::int from public.org_settings), 0, 'Bia não vê parâmetros de A');
select is((select count(*)::int from public.clients), 0, 'Bia não vê clientes de A');
select is((select count(*)::int from public.properties), 0, 'Bia não vê propriedades de A');
select is(tests.affected($$ update public.clients set name = 'Invadido' $$), 0, 'Bia não altera clientes de A');
select is(tests.affected($$ update public.drones set deleted_at = now() $$), 0, 'Bia não remove drones de A');
select lives_ok($$ select tests.mk_drone('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 1) $$,
  'Bia usa o lugar 1 na empresa B (o limite é por empresa)');

-- ───────── Visitante ─────────
reset role;
select tests.login_anon();
select throws_ok($$ select 1 from public.drones $$, '42501', null, 'visitante não lê drones');
select throws_ok($$ select 1 from public.clients $$, '42501', null, 'visitante não lê clientes');
select throws_ok($$ select 1 from public.org_settings $$, '42501', null, 'visitante não lê parâmetros');

-- ───────── Auditoria (como Ana, que é titular) ─────────
reset role;
select tests.login_as('11111111-1111-1111-1111-111111111111');
update public.org_settings set data = '{"taxPct": 0.08, "vehicleFuelPrice": 6.4, "badDebtPct": 0.02}',
  no_mapping_drone = true;
update public.org_settings set data = '{"taxPct": 0.08, "vehicleFuelPrice": 6.4, "badDebtPct": 0.02}';
reset role;

select results_eq(
  $$ select meta -> 'fields' from public.audit_log
     where action = 'settings.updated' and organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$,
  $$ values ('["badDebtPct", "no_mapping_drone", "taxPct"]'::jsonb) $$,
  'mudar parâmetros registra só os nomes dos campos que mudaram (e só uma vez)');
select is((select actor_id::text from public.audit_log
           where action = 'settings.updated' and organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  '11111111-1111-1111-1111-111111111111', 'o autor da mudança é quem estava logado');
select is((select count(*)::int from public.audit_log
           where action = 'equipment.removed' and organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 2,
  'remover drone e gerador fica registrado');
select is((select count(*)::int from public.audit_log
           where action = 'client.removed' and actor_id = '33333333-3333-3333-3333-333333333333'), 1,
  'remover cliente registra o autor');
select is((select count(*)::int from public.audit_log
           where action in ('equipment.removed', 'client.removed') and meta <> '{}'::jsonb
             and organization_id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')), 0,
  'o registro de remoção não guarda nomes (nome de cliente é dado pessoal)');

-- Apagar a empresa leva os cadastros junto.
delete from public.organizations where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
select is((select count(*)::int from public.drones where organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 0,
  'apagar a empresa apaga os cadastros');

select * from finish();
rollback;

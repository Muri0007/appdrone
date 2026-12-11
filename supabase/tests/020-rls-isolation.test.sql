-- T2.9 – Isolamento entre empresas: usuário da empresa A nunca lê nem escreve dados da empresa B (e vice-versa).
-- Ana (titular de A), Caio (membro de A), Bia (titular de B).
begin;
select * from no_plan();

-- ───────── Dados (como postgres, sem RLS) ─────────
select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@teste.local', 'Ana');
select tests.create_user('33333333-3333-3333-3333-333333333333', 'caio@teste.local', 'Caio');
select tests.create_user('22222222-2222-2222-2222-222222222222', 'bia@teste.local', 'Bia');

insert into public.organizations (id, name, state, services, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Empresa A', 'MT', '{spraying}', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empresa B', 'GO', '{spraying,mapping}', '22222222-2222-2222-2222-222222222222');
insert into public.memberships (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'member'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner');
insert into public.invitations (organization_id, email, role, token_hash, invited_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'novo-a@teste.local', 'member',
   encode(extensions.digest('token-a', 'sha256'), 'hex'), '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'novo-b@teste.local', 'member',
   encode(extensions.digest('token-b', 'sha256'), 'hex'), '22222222-2222-2222-2222-222222222222');
insert into public.audit_log (organization_id, actor_id, action) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'organization.created'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'organization.created');
insert into public.legal_acceptances (user_id, document, version) values
  ('11111111-1111-1111-1111-111111111111', 'terms', '0-rascunho'),
  ('22222222-2222-2222-2222-222222222222', 'terms', '0-rascunho');
insert into storage.objects (bucket_id, name) values
  ('org-logos', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/logo.webp'),
  ('org-logos', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/logo.webp');

-- ───────── Ana (titular de A) ─────────
select tests.login_as('11111111-1111-1111-1111-111111111111');

select results_eq($$ select name from public.organizations $$, $$ values ('Empresa A') $$,
  'Ana vê só a empresa A');
select is((select count(*)::int from public.memberships where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'), 0,
  'Ana não vê pessoas da empresa B');
select results_eq($$ select email::text from public.invitations $$, $$ values ('novo-a@teste.local') $$,
  'Ana vê só convites da empresa A');
select is((select count(*)::int from public.audit_log where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'), 0,
  'Ana não vê a auditoria da empresa B');
select results_eq($$ select full_name from public.profiles order by full_name $$, $$ values ('Ana'), ('Caio') $$,
  'Ana vê o próprio perfil e o de quem é da empresa A, nunca o de Bia');
select is((select count(*)::int from public.legal_acceptances), 1, 'Ana vê só os próprios aceites');
select results_eq($$ select name from storage.objects where bucket_id = 'org-logos' $$,
  $$ values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/logo.webp') $$, 'Ana vê só o logotipo da empresa A');

select is(tests.affected($$ update public.organizations set name = 'Invadida' where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$), 0,
  'Ana não altera a empresa B');
select is(tests.affected($$ delete from public.organizations $$), 0,
  'ninguém apaga empresa pela API (nem a própria)');
select is(tests.affected($$ update public.memberships set role = 'member' where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$), 0,
  'Ana não altera papéis na empresa B');
select is(tests.affected($$ delete from public.memberships where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$), 0,
  'Ana não remove pessoas da empresa B');
select is(tests.affected($$ update public.invitations set revoked_at = now() where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$), 0,
  'Ana não cancela convites da empresa B');
select is(tests.affected($$ update public.profiles set full_name = 'Invadida' where id = '22222222-2222-2222-2222-222222222222' $$), 0,
  'Ana não altera o perfil de Bia');
select throws_ok(
  $$ insert into public.invitations (organization_id, email, role, token_hash, invited_by)
     values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'x@teste.local', 'member', repeat('a', 64), '11111111-1111-1111-1111-111111111111') $$,
  '42501', null, 'Ana não cria convite na empresa B');
select throws_ok(
  $$ insert into public.memberships (organization_id, user_id, role)
     values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'owner') $$,
  '42501', null, 'Ana não se coloca na empresa B');
select throws_ok(
  $$ insert into public.organizations (name, state, services) values ('Direta', 'MT', '{spraying}') $$,
  '42501', null, 'empresa não é criada direto na tabela (só por create_organization)');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('org-logos', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/x.webp') $$,
  '42501', null, 'Ana não envia arquivo para a pasta da empresa B');
-- O Storage bloqueia DELETE direto por padrão; liberamos só nesta transação para provar que a RLS também barra.
select set_config('storage.allow_delete_query', 'true', true);
select is(tests.affected($$ delete from storage.objects where name like 'bbbbbbbb-%' $$), 0,
  'Ana não apaga o logotipo da empresa B');
select is(tests.affected($$ update storage.objects set name = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/troca.webp' where name like 'bbbbbbbb-%' $$), 0,
  'Ana não renomeia o logotipo da empresa B');

-- ───────── Caio (membro de A, sem ser admin) ─────────
reset role;
select tests.login_as('33333333-3333-3333-3333-333333333333');

select results_eq($$ select name from public.organizations $$, $$ values ('Empresa A') $$, 'Caio vê a empresa A');
select is(tests.affected($$ update public.organizations set name = 'Mudada' $$), 0, 'membro não altera a empresa');
select is((select count(*)::int from public.invitations), 0, 'membro não vê convites');
select throws_ok(
  $$ insert into public.invitations (organization_id, email, role, token_hash, invited_by)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'y@teste.local', 'member', repeat('b', 64), '33333333-3333-3333-3333-333333333333') $$,
  '42501', null, 'membro não convida');
select is(tests.affected($$ update public.memberships set role = 'owner' where user_id = '33333333-3333-3333-3333-333333333333' $$), 0,
  'membro não se promove');
select is((select count(*)::int from public.audit_log where actor_id is distinct from '33333333-3333-3333-3333-333333333333'), 0,
  'membro não vê a auditoria da empresa, só os próprios eventos');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('org-logos', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/y.webp') $$,
  '42501', null, 'membro não troca o logotipo');

-- ───────── Bia (titular de B) ─────────
reset role;
select tests.login_as('22222222-2222-2222-2222-222222222222');

select results_eq($$ select name from public.organizations $$, $$ values ('Empresa B') $$, 'Bia vê só a empresa B');
select results_eq($$ select email::text from public.invitations $$, $$ values ('novo-b@teste.local') $$,
  'Bia vê só convites da empresa B');
select is((select count(*)::int from public.profiles where id <> '22222222-2222-2222-2222-222222222222'), 0,
  'Bia não vê perfis da empresa A');
select is(tests.affected($$ update public.organizations set name = 'Invadida' where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$), 0,
  'Bia não altera a empresa A');
select results_eq($$ select name from storage.objects where bucket_id = 'org-logos' $$,
  $$ values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/logo.webp') $$, 'Bia vê só o logotipo da empresa B');

-- ───────── Visitante (sem login) ─────────
reset role;
select tests.login_anon();
select throws_ok($$ select 1 from public.organizations $$, '42501', null, 'visitante não lê empresas');
select throws_ok($$ select 1 from public.profiles $$, '42501', null, 'visitante não lê perfis');
select throws_ok($$ select 1 from public.invitations $$, '42501', null, 'visitante não lê convites');
select throws_ok($$ select public.create_organization('X', null, 'MT', '{spraying}') $$, '42501', null,
  'visitante não cria empresa');
select is((select count(*)::int from storage.objects where bucket_id = 'org-logos'), 0, 'visitante não vê logotipos');

-- ───────── Conferência final (como postgres): nada da empresa B mudou ─────────
reset role;
select results_eq(
  $$ select name, (select count(*)::int from public.memberships where organization_id = o.id)
     from public.organizations o
     where o.id in ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb') order by name $$,
  $$ values ('Empresa A', 2), ('Empresa B', 1) $$,
  'depois de todas as tentativas, A e B continuam intactas');

select * from finish();
rollback;

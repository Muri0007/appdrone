-- T2.7 – Minha conta: sair de um aparelho e excluir conta de quem já convidou/aceitou convite.
begin;
select * from no_plan();

select tests.create_user('c1111111-1111-4111-8111-111111111111', 'ana@conta.local', 'Ana');
select tests.create_user('c2222222-2222-4222-8222-222222222222', 'bia@conta.local', 'Bia');
select tests.create_user('c3333333-3333-4333-8333-333333333333', 'caio@conta.local', 'Caio');

-- ───────── Aparelhos ─────────
insert into auth.sessions (id, user_id, created_at, updated_at) values
  ('d1111111-1111-4111-8111-111111111111', 'c1111111-1111-4111-8111-111111111111', now(), now()),
  ('d2222222-2222-4222-8222-222222222222', 'c2222222-2222-4222-8222-222222222222', now(), now());
select tests.login_as('c1111111-1111-4111-8111-111111111111');
select is((select count(*)::int from public.my_sessions()), 1, 'cada pessoa vê só os próprios aparelhos');
select is(public.revoke_my_session('d2222222-2222-4222-8222-222222222222'), false,
  'não derruba o aparelho de outra pessoa');
select is(public.revoke_my_session('d1111111-1111-4111-8111-111111111111'), true, 'sai do próprio aparelho');
reset role;
select is((select count(*)::int from auth.sessions where id in (
  'd1111111-1111-4111-8111-111111111111', 'd2222222-2222-4222-8222-222222222222')), 1,
  'só a sessão da própria pessoa foi apagada');

-- ───────── Excluir conta de quem convidou e de quem aceitou ─────────
select tests.login_as('c1111111-1111-4111-8111-111111111111');
select public.create_organization('Conta MT', null, 'MT', '{spraying}');
reset role;
create temporary table org as select id from public.organizations where name = 'Conta MT';
grant select on org to authenticated;
insert into public.memberships (organization_id, user_id, role)
  select id, 'c2222222-2222-4222-8222-222222222222', 'admin' from org;
select tests.login_as('c2222222-2222-4222-8222-222222222222');
insert into public.invitations (organization_id, email, role, token_hash, invited_by)
  select id, 'caio@conta.local', 'member', encode(extensions.digest('convite-caio', 'sha256'), 'hex'),
         'c2222222-2222-4222-8222-222222222222' from org;
reset role;
select tests.login_as('c3333333-3333-4333-8333-333333333333');
select public.accept_invitation('convite-caio');
reset role;

select lives_ok($$ delete from auth.users where id = 'c2222222-2222-4222-8222-222222222222' $$,
  'quem convidou consegue excluir a conta');
select lives_ok($$ delete from auth.users where id = 'c3333333-3333-4333-8333-333333333333' $$,
  'quem aceitou convite consegue excluir a conta');
select results_eq($$ select invited_by, accepted_by from public.invitations where email = 'caio@conta.local' $$,
  $$ values (null::uuid, null::uuid) $$, 'o convite fica, sem apontar para as contas apagadas');

select tests.login_as('c1111111-1111-4111-8111-111111111111');
insert into public.invitations (organization_id, email, role, token_hash, invited_by)
  select id, 'davi@conta.local', 'member', repeat('f', 64), 'c1111111-1111-4111-8111-111111111111' from org;
select throws_ok($$ update public.invitations set invited_by = null where email = 'davi@conta.local' $$,
  '42501', null, 'pela API, ninguém apaga quem convidou (enquanto a conta existe)');
reset role;

select * from finish();
rollback;

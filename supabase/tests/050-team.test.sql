-- T2.4 – Lista da equipe: cada um vê só a própria empresa.
begin;
select * from no_plan();

select tests.create_user('b1111111-1111-4111-8111-111111111111', 'ana@equipe.local', 'Ana');
select tests.create_user('b3333333-3333-4333-8333-333333333333', 'caio@equipe.local', null);
select tests.create_user('b2222222-2222-4222-8222-222222222222', 'bia@equipe.local', 'Bia');

select tests.login_as('b1111111-1111-4111-8111-111111111111');
select public.create_organization('Equipe A', null, 'MT', '{spraying}');
reset role;
select tests.login_as('b2222222-2222-4222-8222-222222222222');
select public.create_organization('Equipe B', null, 'GO', '{mapping}');
reset role;
create temporary table orgs as select id, name from public.organizations where name in ('Equipe A', 'Equipe B');
grant select on orgs to authenticated;
insert into public.memberships (organization_id, user_id, role)
  select id, 'b3333333-3333-4333-8333-333333333333', 'member' from orgs where name = 'Equipe A';

select tests.login_as('b3333333-3333-4333-8333-333333333333');
select results_eq(
  $$ select full_name, email, role::text from public.organization_members((select id from orgs where name = 'Equipe A')) $$,
  $$ values ('Ana'::text, 'ana@equipe.local'::text, 'owner'::text), (null, 'caio@equipe.local', 'member') $$,
  'membro vê a equipe da própria empresa, com e-mail e papel (titular primeiro)');
select throws_ok(
  $$ select * from public.organization_members((select id from orgs where name = 'Equipe B')) $$,
  '42501', 'forbidden', 'não vê a equipe de outra empresa');
select throws_ok($$ select * from public.organization_members(gen_random_uuid()) $$,
  '42501', 'forbidden', 'empresa inexistente dá a mesma resposta (não revela se existe)');
reset role;
select tests.login_anon();
select throws_ok($$ select * from public.organization_members(gen_random_uuid()) $$,
  '42501', null, 'sem login, nem chama a função');
reset role;

select * from finish();
rollback;

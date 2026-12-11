-- T2.8 – Auditoria por gatilho: empresa, papéis, saída e convites ficam registrados com o autor certo.
begin;
select * from no_plan();

select tests.create_user('a1111111-1111-4111-8111-111111111111', 'ana@auditoria.local', 'Ana');
select tests.create_user('a3333333-3333-4333-8333-333333333333', 'caio@auditoria.local', 'Caio');
select tests.create_user('a4444444-4444-4444-8444-444444444444', 'davi@auditoria.local', 'Davi');

select tests.login_as('a1111111-1111-4111-8111-111111111111');
select public.create_organization('Auditada MT', null, 'MT', '{spraying}');
reset role;
create temporary table org as select id from public.organizations where name = 'Auditada MT';
grant select on org to authenticated, service_role;
insert into public.memberships (organization_id, user_id, role)
  select id, u, 'member' from org,
    unnest(array['a3333333-3333-4333-8333-333333333333', 'a4444444-4444-4444-8444-444444444444']::uuid[]) u;

create temporary view ev as
  select action, actor_id, entity_id, meta from public.audit_log
  where organization_id = (select id from org) and action <> 'organization.created';
grant select on ev to authenticated;

-- ───────── Empresa ─────────
select tests.login_as('a1111111-1111-4111-8111-111111111111');
update public.organizations set name = 'Auditada Mato Grosso', logo_path = (select id from org) || '/logo.png';
update public.organizations set name = 'Auditada Mato Grosso';
reset role;
select results_eq(
  $$ select actor_id, meta from ev where action = 'organization.updated' $$,
  $$ values ('a1111111-1111-4111-8111-111111111111'::uuid, '{"fields": ["name", "logo"]}'::jsonb) $$,
  'alteração da empresa: quem fez e quais campos (sem os valores); salvar sem mudar nada não registra');

-- ───────── Papéis e saída ─────────
select tests.login_as('a1111111-1111-4111-8111-111111111111');
update public.memberships set role = 'admin' where user_id = 'a3333333-3333-4333-8333-333333333333';
delete from public.memberships where user_id = 'a3333333-3333-4333-8333-333333333333';
reset role;
select results_eq(
  $$ select action, actor_id, entity_id, meta from ev where action like 'membership.%' order by action desc $$,
  $$ values
     ('membership.role_changed', 'a1111111-1111-4111-8111-111111111111'::uuid, 'a3333333-3333-4333-8333-333333333333',
      '{"from": "member", "to": "admin"}'::jsonb),
     ('membership.removed', 'a1111111-1111-4111-8111-111111111111'::uuid, 'a3333333-3333-4333-8333-333333333333',
      '{"role": "admin"}'::jsonb) $$,
  'mudança de papel e saída: quem fez, com quem, de qual papel para qual');

-- ───────── Convites ─────────
select tests.login_as('a1111111-1111-4111-8111-111111111111');
insert into public.invitations (organization_id, email, role, token_hash, invited_by)
  select id, 'eva@auditoria.local', 'member', repeat('e', 64), 'a1111111-1111-4111-8111-111111111111' from org;
update public.invitations set revoked_at = now() where email = 'eva@auditoria.local';
reset role;
select results_eq(
  $$ select action, actor_id, meta from ev where action like 'invitation.%' order by action $$,
  $$ values
     ('invitation.created', 'a1111111-1111-4111-8111-111111111111'::uuid, '{"role": "member"}'::jsonb),
     ('invitation.revoked', 'a1111111-1111-4111-8111-111111111111'::uuid, '{}'::jsonb) $$,
  'convite criado e cancelado; o e-mail convidado não vai para a auditoria');

-- ───────── Quem lê ─────────
select tests.login_as('a3333333-3333-4333-8333-333333333333');
select is((select count(*)::int from public.audit_log where organization_id = (select id from org)), 0,
  'quem saiu da empresa não lê mais a auditoria dela');
reset role;
select tests.login_as('a4444444-4444-4444-8444-444444444444');
select is((select count(*)::int from public.audit_log where organization_id = (select id from org)), 0,
  'membro comum não lê a auditoria da empresa');
reset role;

-- ───────── Mudança feita pelo sistema (servidor com a chave secreta, sem pessoa) ─────────
select set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
set local role service_role;
update public.organizations set state = 'GO' where id = (select id from org);
reset role;
select results_eq($$ select actor_id from ev where meta = '{"fields": ["state"]}'::jsonb $$,
  $$ values (null::uuid) $$, 'mudança feita pelo sistema fica sem autor');

-- ───────── Exclusões não geram ruído nem falham ─────────
select lives_ok($$ delete from auth.users where id = 'a4444444-4444-4444-8444-444444444444' $$,
  'conta de membro é apagada');
select is((select count(*)::int from public.audit_log where entity_id = 'a4444444-4444-4444-8444-444444444444'), 0,
  'conta apagada não deixa "saiu da empresa" com o id dela');
select lives_ok($$ delete from public.organizations where id = (select id from org) $$, 'empresa é apagada');
select is((select count(*)::int from public.audit_log
           where action = 'membership.removed' and entity_id = 'a1111111-1111-4111-8111-111111111111'), 0,
  'apagar a empresa não registra a saída de cada pessoa');

select * from finish();
rollback;

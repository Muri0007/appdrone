-- T2.2/T2.9 – Regras: criação de empresa, titular, papéis, convites, auditoria e limite de tentativas.
begin;
select * from no_plan();

select tests.create_user('11111111-1111-1111-1111-111111111111', 'ana@teste.local', 'Ana');
select tests.create_user('33333333-3333-3333-3333-333333333333', 'caio@teste.local', 'Caio');
select tests.create_user('44444444-4444-4444-4444-444444444444', 'davi@teste.local', 'Davi');
select tests.create_user('55555555-5555-5555-5555-555555555555', 'eva@teste.local', 'Eva');

-- ───────── Perfil automático ─────────
select results_eq($$ select full_name from public.profiles where id = '11111111-1111-1111-1111-111111111111' $$,
  $$ values ('Ana') $$, 'perfil criado junto com o usuário');

-- ───────── create_organization ─────────
select tests.login_as('11111111-1111-1111-1111-111111111111');
select lives_ok($$ select public.create_organization('Pulveriza MT', '12345678000195', 'mt', '{spraying}') $$,
  'Ana cria a empresa pelo onboarding');
select results_eq($$ select o.name, o.state::text, m.role::text from public.organizations o
                     join public.memberships m on m.organization_id = o.id $$,
  $$ values ('Pulveriza MT', 'MT', 'owner') $$, 'Ana vira titular da empresa criada');
select is((select count(*)::int from public.audit_log where action = 'organization.created'), 1,
  'criação da empresa fica na auditoria');
select throws_ok($$ select public.create_organization('X', '123', 'MT', '{spraying}') $$, '23514', null,
  'CNPJ/CPF com quantidade errada de dígitos é recusado');
reset role;
select tests.login_as('55555555-5555-5555-5555-555555555555');
select lives_ok($$ select public.create_organization('Alfa', '12ABC34501DE35', 'GO', '{mapping}') $$,
  'CNPJ alfanumérico (2026) é aceito');
reset role;
select tests.login_as('11111111-1111-1111-1111-111111111111');
select throws_ok($$ select public.create_organization('X', '12abc34501de35', 'MT', '{spraying}') $$, '23514', null,
  'CNPJ é guardado em maiúsculas (o servidor normaliza antes)');
select throws_ok($$ select public.create_organization('X', null, 'XX', '{spraying}') $$, '23514', null,
  'UF inválida é recusada');
select throws_ok($$ select public.create_organization('X', null, 'MT', '{}') $$, '23514', null,
  'precisa escolher pelo menos um serviço');
select throws_ok($$ select public.create_organization('X', null, 'MT', '{fishing}') $$, '23514', null,
  'só pulverização e mapeamento são aceitos');

reset role;
create temporary table org as select id from public.organizations where name = 'Pulveriza MT';
grant select on org to authenticated;
insert into public.memberships (organization_id, user_id, role)
  select id, '33333333-3333-3333-3333-333333333333', 'member' from org;

-- ───────── Campos protegidos ─────────
select tests.login_as('11111111-1111-1111-1111-111111111111');
select lives_ok($$ update public.organizations set created_by = '33333333-3333-3333-3333-333333333333',
                   name = 'Pulveriza Mato Grosso' $$, 'titular altera a empresa');
select results_eq($$ select name, created_by from public.organizations $$,
  $$ values ('Pulveriza Mato Grosso', '11111111-1111-1111-1111-111111111111'::uuid) $$,
  'nome muda, mas quem criou não pode ser trocado');

-- ───────── Titular nunca falta ─────────
select throws_ok($$ delete from public.memberships where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '23514', null, 'único titular não sai da empresa');
select throws_ok($$ update public.memberships set role = 'admin' where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '23514', null, 'único titular não deixa de ser titular');
select is(tests.affected($$ update public.memberships set role = 'admin' where user_id = '33333333-3333-3333-3333-333333333333' $$), 1,
  'titular promove membro a admin');

-- Admin não mexe no titular nem se torna titular.
reset role;
select tests.login_as('33333333-3333-3333-3333-333333333333');
select is(tests.affected($$ update public.memberships set role = 'member' where user_id = '11111111-1111-1111-1111-111111111111' $$), 0,
  'admin não rebaixa o titular');
select throws_ok($$ update public.memberships set role = 'owner' where user_id = '33333333-3333-3333-3333-333333333333' $$,
  '42501', null, 'admin não se promove a titular');
select throws_ok($$ update public.memberships set user_id = '44444444-4444-4444-4444-444444444444'
                    where user_id = '33333333-3333-3333-3333-333333333333' $$,
  '42501', null, 'vínculo não troca de pessoa');

-- ───────── Convites ─────────
select lives_ok(
  $$ insert into public.invitations (organization_id, email, role, token_hash, invited_by)
     select id, 'davi@teste.local', 'member', encode(extensions.digest('convite-davi', 'sha256'), 'hex'),
            '33333333-3333-3333-3333-333333333333' from org $$,
  'admin convida');
select throws_ok(
  $$ insert into public.invitations (organization_id, email, role, token_hash, invited_by)
     select id, 'outro@teste.local', 'owner', repeat('c', 64), '33333333-3333-3333-3333-333333333333' from org $$,
  '23514', null, 'convite não pode ser para titular');
select throws_ok(
  $$ insert into public.invitations (organization_id, email, role, token_hash, invited_by)
     select id, 'outro@teste.local', 'member', repeat('d', 64), '11111111-1111-1111-1111-111111111111' from org $$,
  '42501', null, 'convite registra quem convidou de verdade');
select throws_ok(
  $$ update public.invitations set email = 'eva@teste.local' $$,
  '42501', null, 'convite não muda de e-mail depois de criado');

reset role;
insert into public.invitations (organization_id, email, role, token_hash, invited_by, expires_at)
  select id, 'eva@teste.local', 'member', encode(extensions.digest('convite-vencido', 'sha256'), 'hex'),
         '11111111-1111-1111-1111-111111111111', now() - interval '1 minute' from org;

-- Eva tenta usar o convite do Davi e um vencido.
select tests.login_as('55555555-5555-5555-5555-555555555555');
select throws_ok($$ select public.accept_invitation('convite-davi') $$, 'P0001', 'invitation_email_mismatch',
  'convite só vale para o e-mail convidado');
select throws_ok($$ select public.accept_invitation('convite-vencido') $$, 'P0001', 'invitation_expired',
  'convite vencido é recusado');
select throws_ok($$ select public.accept_invitation('nao-existe') $$, 'P0002', 'invitation_not_found',
  'token desconhecido é recusado');

-- Davi aceita.
reset role;
select tests.login_as('44444444-4444-4444-4444-444444444444');
select is(public.accept_invitation('convite-davi'), (select id from org), 'Davi aceita o convite');
select results_eq($$ select role::text from public.memberships where user_id = '44444444-4444-4444-4444-444444444444' $$,
  $$ values ('member') $$, 'Davi entra com o papel do convite');
select throws_ok($$ select public.accept_invitation('convite-davi') $$, 'P0001', 'invitation_used',
  'convite só pode ser usado uma vez');

-- Cancelado (antes, o convite vencido da Eva é cancelado: só pode haver um pendente por e-mail).
reset role;
update public.invitations set revoked_at = now()
  where token_hash = encode(extensions.digest('convite-vencido', 'sha256'), 'hex');
insert into public.invitations (organization_id, email, role, token_hash, invited_by)
  select id, 'eva@teste.local', 'member', encode(extensions.digest('convite-eva', 'sha256'), 'hex'),
         '11111111-1111-1111-1111-111111111111' from org;
select tests.login_as('11111111-1111-1111-1111-111111111111');
select is(tests.affected($$ update public.invitations set revoked_at = now() where email = 'eva@teste.local' and revoked_at is null and accepted_at is null and expires_at > now() $$), 1,
  'titular cancela convite');
select throws_ok($$ update public.invitations set revoked_at = null where email = 'eva@teste.local' $$,
  '42501', null, 'convite cancelado não volta');
select throws_ok($$ update public.invitations set accepted_at = now() where email = 'eva@teste.local' $$,
  '42501', null, 'ninguém marca convite como aceito na mão');
reset role;
select tests.login_as('55555555-5555-5555-5555-555555555555');
select throws_ok($$ select public.accept_invitation('convite-eva') $$, 'P0001', 'invitation_revoked',
  'convite cancelado é recusado');

-- ───────── Auditoria imutável ─────────
reset role;
select tests.login_as('11111111-1111-1111-1111-111111111111');
select ok((select count(*) from public.audit_log) >= 2, 'titular lê a auditoria da empresa');
select throws_ok($$ insert into public.audit_log (action) values ('auth.login') $$, '42501', null,
  'usuário não grava auditoria direto');
select throws_ok($$ update public.audit_log set action = 'auth.logout' $$, '42501', null, 'auditoria não é alterada');
select throws_ok($$ delete from public.audit_log $$, '42501', null, 'auditoria não é apagada');
reset role;
set local role service_role;
select throws_ok($$ delete from public.audit_log $$, '42501', null, 'nem o servidor apaga auditoria');

-- ───────── Limite de tentativas (só o servidor) ─────────
select results_eq(
  $$ select public.rate_limit_hit('teste:ip', 2, 60) union all
     select public.rate_limit_hit('teste:ip', 2, 60) union all
     select public.rate_limit_hit('teste:ip', 2, 60) $$,
  $$ values (true), (true), (false) $$,
  'a terceira tentativa na mesma janela passa do limite');
reset role;

-- ───────── Exclusão ─────────
select throws_ok($$ delete from auth.users where id = '11111111-1111-1111-1111-111111111111' $$, '23514', null,
  'conta do único titular de empresa com outras pessoas não é apagada sem passar a posse');
select lives_ok($$ delete from public.organizations where id = (select id from org) $$,
  'apagar a empresa leva junto vínculos e convites');
select is((select count(*)::int from public.memberships where user_id in (
  '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444')),
  0, 'nenhum vínculo sobra');
select lives_ok($$ delete from auth.users where id = '11111111-1111-1111-1111-111111111111' $$,
  'sem empresa, a conta é apagada');
select is((select count(*)::int from public.audit_log
           where action = 'organization.created' and actor_id is null and organization_id is null), 1,
  'auditoria fica, anonimizada');

select * from finish();
rollback;

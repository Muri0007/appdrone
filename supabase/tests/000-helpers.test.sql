-- Apoio aos testes (não é migração; só existe no banco local/CI). Fica gravado de propósito (sem rollback).
create extension if not exists pgtap with schema extensions;
create schema if not exists tests;

-- Cria um usuário confirmado com id fixo (o gatilho cria o perfil).
create or replace function tests.create_user(p_id uuid, p_email text, p_name text default null)
returns uuid
language sql
as $$
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values (p_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email, now(),
          '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', p_name), now(), now())
  returning id;
$$;

-- E-mail do usuário (security definer: funciona mesmo já agindo como outro usuário).
create or replace function tests.email_of(p_id uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select email from auth.users where id = p_id;
$$;

-- Passa a agir como o usuário (papel authenticated + claims do JWT) até o fim da transação.
create or replace function tests.login_as(p_id uuid)
returns void
language plpgsql
as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_id, 'role', 'authenticated',
                      'email', tests.email_of(p_id))::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

-- Passa a agir como visitante sem login.
create or replace function tests.login_anon()
returns void
language plpgsql
as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  perform set_config('role', 'anon', true);
end;
$$;

-- Executa um comando com o papel atual e devolve quantas linhas ele afetou (RLS vale).
create or replace function tests.affected(p_sql text)
returns integer
language plpgsql
as $$
declare
  n integer;
begin
  execute p_sql;
  get diagnostics n = row_count;
  return n;
end;
$$;

grant usage on schema tests to anon, authenticated, service_role;
grant execute on all functions in schema tests to anon, authenticated, service_role;

begin;
select plan(1);
select has_function('tests', 'login_as', array['uuid'], 'funções de apoio instaladas');
select * from finish();
commit;

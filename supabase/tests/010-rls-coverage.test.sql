-- T2.9 – Cobertura de RLS: falha se surgir tabela sem RLS, sem política ou acessível ao visitante.
begin;
select plan(10);

select is(
  (select array_agg(c.relname::text order by c.relname)
   from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname in ('public', 'private') and c.relkind in ('r', 'p') and not c.relrowsecurity),
  null::text[],
  'toda tabela em public e private tem RLS ligada'
);

select is(
  (select array_agg(distinct format('%I.%I', col.table_schema, col.table_name))
   from information_schema.columns col
   where col.table_schema in ('public', 'private')
     and col.column_name = 'organization_id'
     and not exists (
       select 1 from pg_policies p
       where p.schemaname = col.table_schema and p.tablename = col.table_name
     )),
  null::text[],
  'toda tabela com organization_id tem pelo menos uma política'
);

select is(
  (select array_agg(c.relname::text order by c.relname)
   from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p')
     and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)),
  null::text[],
  'toda tabela em public tem pelo menos uma política (sem política = ninguém vê, e isso deve ser intencional)'
);

select is(
  (select array_agg(format('%I.%I', schemaname, tablename))
   from pg_tables
   where schemaname in ('public', 'private')
     and has_table_privilege('anon', format('%I.%I', schemaname, tablename), 'select, insert, update, delete')),
  null::text[],
  'visitante (anon) não tem acesso a nenhuma tabela'
);

select is(
  (select array_agg(p.proname::text)
   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname in ('public', 'private') and p.prosecdef
     and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg where cfg like 'search_path=%')),
  null::text[],
  'toda função security definer tem search_path fixo'
);

select is(
  (select array_agg(p.proname::text)
   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname in ('public', 'private') and has_function_privilege('anon', p.oid, 'execute')),
  null::text[],
  'visitante (anon) não executa nenhuma função do app'
);

select ok(
  not has_function_privilege('authenticated', 'public.rate_limit_hit(text, integer, integer)', 'execute'),
  'usuário logado não mexe no limite de tentativas (só o servidor)'
);

select ok(
  not has_schema_privilege('anon', 'private', 'usage'),
  'visitante não enxerga o schema private'
);

select is(
  (select public from storage.buckets where id = 'org-logos'),
  false,
  'bucket de logotipos é privado'
);

select ok(
  (select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'storage' and c.relname = 'objects'),
  'Storage com RLS ligada'
);

select * from finish();
rollback;

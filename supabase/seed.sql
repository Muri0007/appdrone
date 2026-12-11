-- Dados de exemplo SÓ para desenvolvimento local (pnpm db:reset). Nunca rodar em staging/produção.
-- Duas contas, cada uma titular de uma empresa, para conferir à mão que uma não vê a outra:
--   ana@exemplo.local / senha-local-ana  → "Pulveriza Exemplo MT"
--   bia@exemplo.local / senha-local-bia  → "Drone Exemplo GO"

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current,
  reauthentication_token, phone_change, phone_change_token
) values
  ('a0000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'ana@exemplo.local', extensions.crypt('senha-local-ana', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Ana (exemplo)"}', now(), now(),
   '', '', '', '', '', '', '', ''),
  ('b0000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'bia@exemplo.local', extensions.crypt('senha-local-bia', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Bia (exemplo)"}', now(), now(),
   '', '', '', '', '', '', '', '');

insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id::text, u.id,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u
where u.email in ('ana@exemplo.local', 'bia@exemplo.local');

insert into public.organizations (id, name, state, services, created_by) values
  ('a0000000-0000-4000-8000-0000000000aa', 'Pulveriza Exemplo MT', 'MT', '{spraying}', 'a0000000-0000-4000-8000-000000000001'),
  ('b0000000-0000-4000-8000-0000000000bb', 'Drone Exemplo GO', 'GO', '{spraying,mapping}', 'b0000000-0000-4000-8000-000000000001');

insert into public.memberships (organization_id, user_id, role) values
  ('a0000000-0000-4000-8000-0000000000aa', 'a0000000-0000-4000-8000-000000000001', 'owner'),
  ('b0000000-0000-4000-8000-0000000000bb', 'b0000000-0000-4000-8000-000000000001', 'owner');

insert into public.legal_acceptances (user_id, document, version) values
  ('a0000000-0000-4000-8000-000000000001', 'terms', '0-rascunho'),
  ('a0000000-0000-4000-8000-000000000001', 'privacy', '0-rascunho'),
  ('b0000000-0000-4000-8000-000000000001', 'terms', '0-rascunho'),
  ('b0000000-0000-4000-8000-000000000001', 'privacy', '0-rascunho');

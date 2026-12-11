-- Desfaz 20261211130000_tax_id_alphanumeric.sql. Falha se já existir CNPJ alfanumérico gravado (de propósito).
alter table public.organizations drop constraint organizations_tax_id_check;
alter table public.organizations add constraint organizations_tax_id_check
  check (tax_id is null or tax_id ~ '^([0-9]{11}|[0-9]{14})$');

-- F2 · T2.3 – CNPJ alfanumérico (IN RFB nº 2.229/2024, emitido desde julho de 2026):
-- 12 posições com letras maiúsculas ou números + 2 dígitos verificadores. CPF continua com 11 números.
-- Os dígitos verificadores são conferidos no servidor (src/domain/tax-id.ts); aqui só o formato.
-- Desfazer: supabase/rollback/20261211130000_tax_id_alphanumeric.down.sql

alter table public.organizations drop constraint organizations_tax_id_check;
alter table public.organizations add constraint organizations_tax_id_check
  check (tax_id is null or tax_id ~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$');

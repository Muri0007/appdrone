-- Migração inicial (F1, T1.3): vazia de propósito.
-- Tabelas de negócio começam na F2 (organizações, papéis, RLS). Regras:
--   * toda tabela de negócio tem organization_id + RLS ativa (CLAUDE.md §6);
--   * nada de cálculo no banco (o motor TypeScript é único, CLAUDE.md §9);
--   * migrações versionadas e documentadas; nada de alterar o banco "na mão".
select 1;

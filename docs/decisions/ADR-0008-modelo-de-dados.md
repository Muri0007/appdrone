# ADR-0008 – Modelo de dados dos serviços
Status: Aceita · 10/12/2026

## Alternativas
- **A. Colunas tipadas para tudo.** Prós: integridade no banco. Contras: ~150 campos de entrada por serviço, migração a cada ajuste da planilha.
- **B. Colunas para o que é filtrado/listado + JSONB versionado para as etapas** (validado por Zod no servidor). Prós: evolui junto com o motor, uma linha por serviço. Contras: validação fica na aplicação.

## Decisão
**B.** `jobs` tem colunas para cliente, propriedade, status, área, datas, preço adotado e totais de listagem;
as entradas de ANTES/DURANTE/APÓS ficam em `job_inputs` (1:1 com `jobs`, `data jsonb` + `schema_version`). Listas que crescem e são lançadas
no campo (`job_purchases`, `job_extras`, `field_logs`, `field_applications`) são **tabelas próprias** (sincronização linha a linha, ADR-0005).
Resultados ficam em snapshot (`job_results`, `quotes`: `result jsonb` + `engine_version`). Nomes conforme os prompts das fases F4–F7. Valores numéricos persistidos como `numeric(14,4)` quando em coluna.
Ver ERD em `docs/MODELO-DADOS.md`.

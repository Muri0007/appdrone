# Registro de decisões (ADRs)

Formato: contexto → alternativas → decisão → consequências. Status: Proposta | Aceita | Substituída.
Todas as ADRs da F0 foram **aceitas pelo dono em 10/12/2026** ("seguir com as recomendações"), exceto onde marcado "a definir".

| ADR | Decisão | Status |
|---|---|---|
| [0001](ADR-0001-nome-e-dominio.md) | Nome provisório AgroCusto | Aceita (provisória) |
| [0002](ADR-0002-estrutura-repositorio.md) | App único Next.js com `src/engine` isolado | Aceita |
| [0003](ADR-0003-idioma-do-codigo.md) | Código, banco e commits em inglês; UI em pt-BR | Aceita |
| [0004](ADR-0004-estrategia-do-motor.md) | Motor em funções TS tipadas; interpretador só como oráculo | Aceita |
| [0005](ADR-0005-offline.md) | Dexie + fila de sincronização; política de conflitos | Aceita |
| [0006](ADR-0006-hospedagem.md) | Vercel + Supabase sa-east-1; local/staging/prod | Aceita |
| [0007](ADR-0007-email.md) | Resend com SPF/DKIM/DMARC | Aceita |
| [0008](ADR-0008-modelo-de-dados.md) | Colunas para o filtrável + JSONB versionado para etapas | Aceita |
| [0009](ADR-0009-planos-rascunho.md) | Rascunho de planos e limites | Rascunho (fecha na F10) |

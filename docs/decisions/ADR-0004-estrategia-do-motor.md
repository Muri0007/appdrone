# ADR-0004 – Estratégia do motor de cálculo
Status: Aceita · 10/12/2026

## Contexto
A planilha tem 1.458 fórmulas em 17 abas. O interpretador de referência reproduz todas com 0 divergências (verificado em 10/12/2026).

## Alternativas
- **A. Funções TypeScript tipadas** (`calcularServico(...)`), módulo por etapa. Prós: legível, auditável, permite `explain()` ("por que este valor?"),
  rápido (< 5 ms), tipos fortes, fácil de evoluir com ADR. Contras: trabalho de tradução; risco de divergência (mitigado por golden tests).
- **B. Interpretador genérico de planilha** embutido no produto. Prós: fidelidade imediata. Contras: endereços de célula como "API", impossível
  tipar, difícil explicar valores, listas de tamanho variável (compras, diário) não cabem em grade fixa, lento e frágil para evoluir.

## Decisão
**A.** O interpretador e o `modelo-excel.json` são usados **só como oráculo** em `scripts/gen-golden` para gerar os casos de ouro.
- Tolerância relativa 1e-9 (1e-6 em somas grandes).
- Fonte das abas novas (Dados do app, Relatório final, Relatório interno): `modelo-excel.json` (não existem no Excel v3).
- Divergência = bug do motor, salvo correção aprovada pelo dono em ADR.
- `ENGINE_VERSION` semântico; toda mudança de regra exige ADR + golden novo.

# ADR-0002 – Estrutura do repositório
Status: Aceita · 10/12/2026

## Alternativas
- **A. App único Next.js com `src/engine` isolado.** Prós: um `package.json`, CI simples, deploy direto na Vercel. Contras: isolamento do motor depende de regra de lint.
- **B. Monorepo pnpm (`apps/web`, `packages/engine`).** Prós: fronteira física do motor, reuso futuro (app nativo). Contras: mais configuração (workspaces, build de pacote, tsconfig por pacote).

## Decisão
**A.** O isolamento do motor é garantido por regra de lint (`no-restricted-imports` / `eslint-plugin-boundaries`): `src/engine/**`
não pode importar nada fora de `src/engine`. Se surgir um segundo consumidor (app nativo, API pública), migrar para B (ADR nova).

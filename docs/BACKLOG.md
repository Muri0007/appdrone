# Backlog refinado (T0.5)

Status: **proposta F0**. Tarefas de 0,5 a 2 dias (d = dia de trabalho com Claude Code + sua revisão).
Critério de aceite comum a toda tarefa: definição de pronto do `CLAUDE.md` §8. ★ = caminho crítico até o MVP.

## Caminho crítico do MVP
F0 → ★F1 (casca, tokens) → ★F2 (auth/RLS) → ★F3 (motor) → ★F4 (cadastros) → ★F5 (serviços) → ★F7 (campo) → ★F8 (fechamento) → essencial de F10 e F11.
A F6 (proposta) anda em paralelo à F7. A F3 pode começar logo após a F1, em paralelo à F2.

## Estimativa por fase
| Fase | Tarefas | Estimativa | MVP? |
|---|---|---|---|
| F0 Descoberta | T0.1–T0.7 | 1 d | ✓ (feita) |
| F1 Fundação | T1.1–T1.11 | 6–8 d | ★ |
| F2 Auth e multiempresa | T2.1–T2.10 | 7–9 d | ★ |
| F3 Motor de cálculo | T3.1–T3.12 | 10–14 d | ★ (maior risco técnico) |
| F4 Cadastros | T4.1–T4.9 | 7–9 d | ★ |
| F5 Serviços | T5.1–T5.11 | 10–13 d | ★ |
| F6 Proposta | T6.1–T6.8 | 6–8 d | ✓ |
| F7 Modo campo | T7.1–T7.8 | 9–12 d | ★ |
| F8 Fechamento e relatórios | T8.1–T8.8 | 7–9 d | ★ |
| F9 Painel e exportações | T9.1–T9.7 | 6–8 d | depois |
| F10 Planos e cobrança | T10.1–T10.8 | 6–8 d (essencial: 4 d) | essencial |
| F13 Site de venda | T13.1–T13.10 | 5–7 d | antes de vender |
| F11 Qualidade e segurança | todas | 6–8 d (essencial: 4 d) | essencial |
| F12 Lançamento | todas | 3–5 d | – |
| **MVP (F0–F8 + essencial F10/F11)** | | **~70–95 d** | |

## Detalhe das fases do caminho crítico

### F1 – Fundação
| Tarefa | Est. | Critério de aceite |
|---|---|---|
| T1.1 Next.js + TS strict + pnpm + ESLint/Prettier + Husky + regra de fronteira do `engine` | 1 d | `pnpm lint && pnpm typecheck` verdes; importar `react` dentro de `src/engine` quebra o lint |
| T1.2 CI GitHub Actions | 0,5 d | PR roda lint/typecheck/test/build; falha bloqueia merge |
| T1.3 Supabase local + scripts `db:reset`/`db:types` | 1 d | `pnpm db:reset` sobe banco vazio; tipos gerados |
| T1.4 Tokens do DESIGN.md + fontes + script de contraste | 1 d | Script falha se alguma combinação < 4,5:1 |
| T1.5 Componentes base | 2 d | Todos em `/dev/ui`, teclado e foco visíveis |
| T1.6 Casca do app | 1 d | Barra inferior (celular) e lateral (desktop); topo com preço/ha e estado de salvamento |
| T1.7 Formatação pt-BR | 0,5 d | Testes: `R$ 1.234,56`, `12,5%`, `10/12/2026` |
| T1.8 Erros, metadados, headers e CSP | 0,5 d | 404/500 no visual; CSP sem `unsafe-eval` em produção |
| T1.9–T1.11 `/dev/ui`, RUNBOOK, staging, capturas | 1 d | Capturas 360/768/1280 aprovadas por você |

### F3 – Motor (resumo)
| Tarefa | Est. | Critério de aceite |
|---|---|---|
| T3.8 primeiro: gerador de golden (oráculo) | 1,5 d | ≥ 40 casos em `__fixtures__`, reproduzíveis com `pnpm gen:golden` |
| T3.1 Tipos/Zod | 1,5 d | Cada campo com unidade, mín/máx, padrão e ajuda |
| T3.2–T3.4 Equipamentos, produtividade, etapas | 4 d | Células equivalentes batem com 1e-9 |
| T3.5–T3.7 Preço, cenários, fechamento | 3 d | Invariantes do DOMINIO §4 verdes |
| T3.9–T3.12 Propriedades, explain, benchmark, MOTOR.md | 2 d | Cobertura ≥ 95%; cálculo < 5 ms |

As demais fases seguem a lista de tarefas de cada arquivo em `docs/fases/`; o detalhamento por tarefa é feito no plano de cada fase
(rotina §0.3 do `CLAUDE.md`), quando as decisões daquela fase estiverem fechadas.

## Bloqueios conhecidos
1. Plugin `frontend-design` não instalado → bloqueia F1.
2. `pnpm` não instalado → `corepack enable` na T1.1.
3. Docker Desktop necessário para o Supabase local (T1.3) → verificar na F1.
4. Conta GitHub/remote para CI (T1.2) e contas Vercel/Supabase para staging (T1.10) → criadas por você; nada pago sem confirmação.
5. Amostras reais de CSV da DJI → antes da F7.

# Testes do banco (pgTAP)

Rodar: `pnpm db:test` (com o banco local no ar: `pnpm db:start`). O CI roda o mesmo no job "RLS e E2E".

| Arquivo | O que prova |
|---|---|
| `000-helpers.test.sql` | Instala o pgTAP e funções de apoio no schema `tests` (criar usuário, agir como usuário, agir como visitante). |
| `010-rls-coverage.test.sql` | Toda tabela em `public` tem RLS; toda tabela com `organization_id` tem política; `anon` não acessa nada; funções `security definer` têm `search_path` fixo. **Falha se alguém criar tabela nova sem RLS.** |
| `020-rls-isolation.test.sql` | Usuário da empresa A nunca lê nem escreve dados da empresa B (e vice-versa), em todas as tabelas e no Storage. |
| `030-rules.test.sql` | Empresa nunca fica sem titular, papéis, convites (validade, uso único, e-mail), auditoria imutável, limite de tentativas. |

Regra: tabela nova com `organization_id` entra no `020` com teste de leitura e escrita cruzada.

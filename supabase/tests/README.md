# Testes do banco (pgTAP)

Rodar: `pnpm db:test` (com o banco local no ar: `pnpm db:start`). O CI roda o mesmo no job "RLS e E2E".

| Arquivo | O que prova |
|---|---|
| `000-helpers.test.sql` | Instala o pgTAP e funções de apoio no schema `tests` (criar usuário, agir como usuário, agir como visitante). |
| `010-rls-coverage.test.sql` | Toda tabela em `public` tem RLS; toda tabela com `organization_id` tem política; `anon` não acessa nada; funções `security definer` têm `search_path` fixo. **Falha se alguém criar tabela nova sem RLS.** |
| `020-rls-isolation.test.sql` | Usuário da empresa A nunca lê nem escreve dados da empresa B (e vice-versa), em todas as tabelas e no Storage. |
| `030-rules.test.sql` | Empresa nunca fica sem titular, papéis, convites (validade, uso único, e-mail), auditoria imutável, limite de tentativas. |
| `070-cadastros.test.sql` | Parâmetros, equipamentos, clientes e propriedades: isolamento entre empresas, membro só lê equipamento mas cadastra cliente, limite de 3 drones e de 40 EPIs, chaves que não cruzam empresas, divisores nunca zero, busca sem acento, exclusão suave e auditoria. |
| `080-servicos.test.sql` | Serviços: isolamento entre empresas, mudança de situação (matriz inteira, membro × admin, motivo ao cancelar e reabrir, foto do cálculo), previsto travado a partir de "Em andamento" e tudo travado ao fechar, fotos e histórico que só recebem inserção, exclusão suave só de rascunho, duplicar, limites, busca e auditoria. |
| `081-job-purchases.test.sql` | Compras do serviço: salvar a lista inteira de uma vez (criar, mudar, remover, ordem), conflito entre aparelhos, lista inválida, limite de 100 linhas, só o realizado depois de "Em andamento" e isolamento. |
| `090-proposta.test.sql` | Proposta: modelo da empresa (só admin grava), rascunho, emissão (número por empresa sem buraco, versões, orça o serviço junto), proposta emitida que não muda (nem para o dono do banco), documento sem chave de custo, link só com hash, funções do cliente só para a chave secreta, aceite uma vez só com comprovante, pedido de ajuste, validade, revogação e renovação do link, recusa, comprovantes e histórico que não mudam, isolamento entre empresas e auditoria. |
| `100-campo.test.sql` | Campo: situações que aceitam lançamento, um dia por serviço, versão e conflito, reenvio sem duplicar, começo do serviço, importação (linha repetida, "Editada", desfazer), anexos e arquivos, isolamento entre empresas. |

Regra: tabela nova com `organization_id` entra no `020` (ou num arquivo próprio, como o `070`) com teste de leitura e escrita cruzada.

# F2 – Relatório dos testes de RLS e isolamento (11/12/2026)

Como reproduzir: `pnpm db:start`, `pnpm db:reset`, `pnpm db:test` (pgTAP) e `pnpm e2e` (Playwright).
Os dois também rodam no CI, no job **"RLS e E2E"**, que é check obrigatório da `main`.

## Resumo
| Conjunto | Resultado |
|---|---|
| pgTAP (`supabase/tests`, 7 arquivos) | **113 de 113 ok**, 0 falhas |
| E2E (`e2e/`, Playwright) | **4 de 4 ok** (local e CI) |
| Unidade (Vitest) | 222 de 222 ok |

**Contas do teste:** Ana é titular da empresa A, Bia é titular da empresa B, Caio é membro da A e Davi é convidado. Também se testa o visitante sem login.

**O que prova que "usuário A nunca vê dados da empresa B":**
- `010-rls-coverage`: **toda** tabela tem RLS ligada e política, e o visitante não acessa nada. Esse teste **falha sozinho** se
  alguém criar uma tabela nova sem RLS.
- `020-rls-isolation`: Ana e Bia tentam ler, alterar, apagar e inserir na empresa da outra, em todas as tabelas e no
  Storage. O último teste confere que as duas empresas continuam intactas depois de todas as tentativas.
- E2E `isolamento.spec.ts`, visto de fora:
  - cookie de empresa trocado no navegador para a da Bia: o app continua mostrando só a empresa da Ana;
  - API de dados com o token da Ana: não lê, não renomeia e não se insere na empresa da Bia.

## Saída completa do pgTAP
```
# 000-helpers.test.sql
1..1
ok 1 - funções de apoio instaladas
# 010-rls-coverage.test.sql
1..10
ok 1 - toda tabela em public e private tem RLS ligada
ok 2 - toda tabela com organization_id tem pelo menos uma política
ok 3 - toda tabela em public tem pelo menos uma política (sem política = ninguém vê, e isso deve ser intencional)
ok 4 - visitante (anon) não tem acesso a nenhuma tabela
ok 5 - toda função security definer tem search_path fixo
ok 6 - visitante (anon) não executa nenhuma função do app
ok 7 - usuário logado não mexe no limite de tentativas (só o servidor)
ok 8 - visitante não enxerga o schema private
ok 9 - bucket de logotipos é privado
ok 10 - Storage com RLS ligada
# 020-rls-isolation.test.sql
ok 1 - Ana vê só a empresa A
ok 2 - Ana não vê pessoas da empresa B
ok 3 - Ana vê só convites da empresa A
ok 4 - Ana não vê a auditoria da empresa B
ok 5 - Ana vê o próprio perfil e o de quem é da empresa A, nunca o de Bia
ok 6 - Ana vê só os próprios aceites
ok 7 - Ana vê só o logotipo da empresa A
ok 8 - Ana não altera a empresa B
ok 9 - ninguém apaga empresa pela API (nem a própria)
ok 10 - Ana não altera papéis na empresa B
ok 11 - Ana não remove pessoas da empresa B
ok 12 - Ana não cancela convites da empresa B
ok 13 - Ana não altera o perfil de Bia
ok 14 - Ana não cria convite na empresa B
ok 15 - Ana não se coloca na empresa B
ok 16 - empresa não é criada direto na tabela (só por create_organization)
ok 17 - Ana não envia arquivo para a pasta da empresa B
ok 18 - Ana não apaga o logotipo da empresa B
ok 19 - Ana não renomeia o logotipo da empresa B
ok 20 - Caio vê a empresa A
ok 21 - membro não altera a empresa
ok 22 - membro não vê convites
ok 23 - membro não convida
ok 24 - membro não se promove
ok 25 - membro não vê a auditoria da empresa, só os próprios eventos
ok 26 - membro não troca o logotipo
ok 27 - Bia vê só a empresa B
ok 28 - Bia vê só convites da empresa B
ok 29 - Bia não vê perfis da empresa A
ok 30 - Bia não altera a empresa A
ok 31 - Bia vê só o logotipo da empresa B
ok 32 - visitante não lê empresas
ok 33 - visitante não lê perfis
ok 34 - visitante não lê convites
ok 35 - visitante não cria empresa
ok 36 - visitante não vê logotipos
ok 37 - depois de todas as tentativas, A e B continuam intactas
1..37
# 030-rules.test.sql
ok 1 - perfil criado junto com o usuário
ok 2 - Ana cria a empresa pelo onboarding
ok 3 - Ana vira titular da empresa criada
ok 4 - criação da empresa fica na auditoria
ok 5 - CNPJ/CPF com quantidade errada de dígitos é recusado
ok 6 - CNPJ alfanumérico (2026) é aceito
ok 7 - CNPJ é guardado em maiúsculas (o servidor normaliza antes)
ok 8 - UF inválida é recusada
ok 9 - precisa escolher pelo menos um serviço
ok 10 - só pulverização e mapeamento são aceitos
ok 11 - titular altera a empresa
ok 12 - nome muda, mas quem criou não pode ser trocado
ok 13 - único titular não sai da empresa
ok 14 - único titular não deixa de ser titular
ok 15 - titular promove membro a admin
ok 16 - admin não rebaixa o titular
ok 17 - admin não se promove a titular
ok 18 - vínculo não troca de pessoa
ok 19 - admin convida
ok 20 - convite não pode ser para titular
ok 21 - convite registra quem convidou de verdade
ok 22 - convite não muda de e-mail depois de criado
ok 23 - convite só vale para o e-mail convidado
ok 24 - convite vencido é recusado
ok 25 - token desconhecido é recusado
ok 26 - Davi aceita o convite
ok 27 - Davi entra com o papel do convite
ok 28 - convite só pode ser usado uma vez
ok 29 - titular cancela convite
ok 30 - convite cancelado não volta
ok 31 - ninguém marca convite como aceito na mão
ok 32 - convite cancelado é recusado
ok 33 - titular lê a auditoria da empresa
ok 34 - usuário não grava auditoria direto
ok 35 - auditoria não é alterada
ok 36 - auditoria não é apagada
ok 37 - nem o servidor apaga auditoria
ok 38 - a terceira tentativa na mesma janela passa do limite
ok 39 - conta do único titular de empresa com outras pessoas não é apagada sem passar a posse
ok 40 - apagar a empresa leva junto vínculos e convites
ok 41 - nenhum vínculo sobra
ok 42 - sem empresa, a conta é apagada
ok 43 - auditoria fica, anonimizada
1..43
# 040-audit.test.sql
ok 1 - alteração da empresa: quem fez e quais campos (sem os valores); salvar sem mudar nada não registra
ok 2 - mudança de papel e saída: quem fez, com quem, de qual papel para qual
ok 3 - convite criado e cancelado; o e-mail convidado não vai para a auditoria
ok 4 - quem saiu da empresa não lê mais a auditoria dela
ok 5 - membro comum não lê a auditoria da empresa
ok 6 - mudança feita pelo sistema fica sem autor
ok 7 - conta de membro é apagada
ok 8 - conta apagada não deixa "saiu da empresa" com o id dela
ok 9 - empresa é apagada
ok 10 - apagar a empresa não registra a saída de cada pessoa
1..10
# 050-team.test.sql
ok 1 - membro vê a equipe da própria empresa, com e-mail e papel (titular primeiro)
ok 2 - não vê a equipe de outra empresa
ok 3 - empresa inexistente dá a mesma resposta (não revela se existe)
ok 4 - sem login, nem chama a função
1..4
# 060-account.test.sql
ok 1 - cada pessoa vê só os próprios aparelhos
ok 2 - não derruba o aparelho de outra pessoa
ok 3 - sai do próprio aparelho
ok 4 - só a sessão da própria pessoa foi apagada
ok 5 - quem convidou consegue excluir a conta
ok 6 - quem aceitou convite consegue excluir a conta
ok 7 - o convite fica, sem apontar para as contas apagadas
ok 8 - pela API, ninguém apaga quem convidou (enquanto a conta existe)
1..8
```

## Saída do E2E
```
✓ isolamento.spec.ts › Ana nunca vê nem mexe na empresa da Bia › pelo app: trocar o cookie da empresa para a da Bia não dá acesso
✓ isolamento.spec.ts › Ana nunca vê nem mexe na empresa da Bia › pela API: nada da Bia aparece e nada da Bia muda
✓ jornada-conta.spec.ts › cadastro, onboarding, sair, entrar e recuperar senha
✓ jornada-conta.spec.ts › sem login, as telas do app levam para Entrar e voltam depois
4 passed
```

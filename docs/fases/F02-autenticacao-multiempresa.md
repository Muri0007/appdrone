# F2 – Autenticação, organizações e segurança de dados

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Login completo e isolamento total entre empresas (multi-tenant) com RLS provada por testes.

## Tarefas
- **T2.1** Supabase Auth: e-mail+senha, **link mágico**, Google (OAuth); confirmação de e-mail; recuperação de senha; política de senha; expiração de sessão. Alternativas a me apresentar: telas próprias com `@supabase/ssr` × componentes prontos.
- **T2.2** Tabelas: `profiles`, `organizations`, `memberships(role: owner|admin|member)`, `invitations`, `audit_log`. Todas com RLS. Funções SQL auxiliares `is_member(org)` / `has_role(org, role)` com `security definer` seguras (search_path fixo).
- **T2.3** Onboarding pós-cadastro (3 passos curtos): nome da empresa + CNPJ/CPF (opcional) + logo, região/UF, o que você faz (pulverização/mapeamento). Cria a organização e o `owner`. Aceite de Termos e Política de Privacidade (guardar versão e data).
- **T2.4** Convites por e-mail (token expirável) – tela pronta, envio real só depois de eu liberar.
- **T2.5** Proteção de rotas (middleware) e checagem de permissão no servidor em toda *server action* / rota de API.
- **T2.6** Rate limit (login, reset, convite) e proteção anti-bot (Turnstile/hCaptcha – me apresente opções).
- **T2.7** Tela "Minha conta": dados, trocar senha/e-mail, sessões ativas, **exportar meus dados** e **excluir minha conta** (LGPD).
- **T2.8** `audit_log`: login, troca de senha, convite, exclusão, emissão de documento, mudança de plano.
- **T2.9** **Testes de RLS** (pgTAP ou SQL em `supabase/tests`): usuário A nunca lê/escreve dados da org B em NENHUMA tabela; teste automatizado que falha se uma tabela nova com `organization_id` for criada sem RLS.
- **T2.10** E2E Playwright: cadastro → onboarding → logout → login → recuperar senha; e tentativa de acessar URL de outra organização (deve falhar).

## Critérios de aceite
- Nenhuma tabela de negócio sem RLS; nenhuma rota do app acessível sem sessão; teste de isolamento verde na CI.
- Mensagens de erro de login não revelam se o e-mail existe.

## Fora de escopo
Cobrança, papéis detalhados por tela (apenas owner/admin/member básicos).

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Login, cadastro, recuperação de senha, convites e onboarding.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Formulários curtos, um passo por tela no celular; erro diz o que aconteceu e o que fazer; botão principal único por tela.
  - Onboarding em 3 passos com barra de progresso (é uma sequência de verdade) e upload de logo com pré-visualização.
  - Estados: carregando, e-mail inválido, senha fraca, link expirado, conta já existente.
- **Evidência que quero ver:** Capturas de cada passo em 360 px e do erro mais comum de cada formulário.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Eu consigo criar 2 contas e confirmar que uma não vê nada da outra; relatório dos testes de RLS anexado.

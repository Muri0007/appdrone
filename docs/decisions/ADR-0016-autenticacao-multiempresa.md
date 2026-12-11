# ADR-0016 – Autenticação e multiempresa (F2)
Status: Aceita · 10/12/2026 (dono: "seguir com as recomendações" do `docs/F2-PLANO.md`)

## Contexto
A F2 cria login, empresas, papéis e isolamento por RLS. O CLAUDE.md §6 exige cookies `httpOnly`, validação no servidor,
rate limit e anti-robô. O padrão do Supabase faz o login no navegador com cookie legível por JavaScript.

## Decisões (alternativas completas em `docs/F2-PLANO.md` §1)
1. **Telas próprias** com `@supabase/ssr` e componentes da F1 (não o bloco pronto do Supabase UI nem serviço externo).
2. **Login no servidor** (server actions e rotas): sessão em cookie `httpOnly` + `Secure` + `SameSite=Lax`; o navegador não recebe token.
3. **Cloudflare Turnstile** como anti-robô (chaves de teste no local e no CI).
4. **Limite de tentativas em tabela do Postgres** (`private.rate_limits`), por IP e por e-mail, antes de chamar o Supabase Auth.
5. **Empresa ativa em cookie `httpOnly`**, conferida contra `memberships` a cada requisição; RLS como última barreira.
6. **Chaves novas do Supabase** (`sb_publishable_…`, `sb_secret_…`).
7. **pgTAP** para RLS, com teste que falha se existir tabela sem RLS.
8. **Job de CI separado "RLS e E2E"**, check obrigatório junto com "CI".
9. **Sessão de 30 dias** + reautenticação recente (10 min) para ações sensíveis.
10. **Exclusão de conta imediata**, com auditoria anonimizada; o único titular de empresa com outras pessoas precisa passar a posse antes.
11. **Senha com no mínimo 10 caracteres**, sem regra de composição, com lista de senhas comuns verificada no servidor.

## Consequências
- O limite por IP do próprio Supabase vê o IP do servidor: o nosso limite é o que vale; ajustar os limites do Supabase no staging.
- Todo evento de login passa pelo nosso servidor, então a auditoria de login é gravada ali (sem gatilho no schema `auth`).
- Upload de logo e, no futuro, a sincronização do modo campo passam pelo servidor (o navegador não fala direto com o Supabase).
- Envio real de e-mail (Resend), chave real do Turnstile e credencial do Google só com liberação do dono.

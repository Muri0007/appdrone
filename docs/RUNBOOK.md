# RUNBOOK – como subir, testar, migrar e publicar

## Requisitos
- Node 24 (LTS) e pnpm (`npm i -g pnpm`).
- Docker Desktop **com WSL2** (só para o banco local). No Windows: depois de instalar, reinicie o computador e abra o Docker Desktop uma vez.

## Subir o app (3 comandos)
```bash
pnpm install
cp .env.example .env.local
pnpm dev            # http://localhost:3000
```
- Galeria de componentes (só em desenvolvimento): http://localhost:3000/dev/ui
- A raiz `/` leva para `/inicio` até a página de venda (F13).

## Banco local (Supabase)
```bash
pnpm db:start       # sobe Postgres, Auth, Storage e o Studio (http://127.0.0.1:54323)
pnpm db:status      # mostra URL e chaves locais: copie PUBLISHABLE_KEY e SECRET_KEY para .env.local
pnpm db:reset       # recria o banco: aplica supabase/migrations e supabase/seed.sql
pnpm db:test        # testes pgTAP de RLS e regras (supabase/tests)
pnpm db:types       # gera src/server/db/types.ts a partir do banco local (o CI confere se está em dia)
pnpm db:stop
```
Contas de exemplo do seed (**só no banco local**): `ana@exemplo.local` / `senha-local-ana` (empresa "Pulveriza Exemplo MT") e
`bia@exemplo.local` / `senha-local-bia` (empresa "Drone Exemplo GO"). E-mails enviados pelo banco local aparecem no Mailpit:
http://127.0.0.1:54324 (nada sai para a internet).

E-mails do app (convites): `MAIL_DRIVER=local` no `.env.local` faz o convite cair no Mailpit; sem isso (e sempre em
produção) o envio fica desligado e a tela de Equipe oferece "Copiar link". Envio real (Resend) só com liberação do dono.

Testar o login à mão: `pnpm dev`, abra http://localhost:3000/criar-conta, crie uma conta e abra o e-mail no Mailpit
(http://127.0.0.1:54324). O Supabase local espera 30 s entre dois e-mails para o mesmo endereço.

Anti-robô (Turnstile, ADR-0016 §3): local e CI usam as **chaves de teste oficiais** da Cloudflare (sempre aprovam):
site `1x00000000000000000000AA` no `.env.local` e secreta em `supabase/config.jsonc`. Precisa de internet (o Supabase local
confere o token na Cloudflare). Mudou `supabase/config.jsonc`? Rode `pnpm db:stop && pnpm db:start`.

Desfazer uma migração (só local/staging): cada migração tem um par em `supabase/rollback/<nome>.down.sql`.
Regras: toda mudança de banco é uma migração nova (`pnpm exec supabase migration new <nome>`); nunca alterar o banco "na mão";
toda tabela de negócio tem `organization_id` + RLS (CLAUDE.md §6).

## Verificações (as mesmas do CI)
```bash
pnpm lint           # ESLint, zero avisos; inclui a fronteira do motor (src/engine)
pnpm typecheck      # gera tipos de rota e roda tsc
pnpm test           # Vitest
pnpm contrast       # contraste WCAG dos pares de cor; gera docs/CONTRASTE.md
pnpm format:check   # Prettier
pnpm build          # build de produção
pnpm e2e            # testes ponta a ponta (Playwright, Edge instalado); precisa do banco local; reaproveita `pnpm dev`
pnpm check          # lint + typecheck + test + contrast
pnpm gen:golden     # recria os casos de ouro do motor a partir da planilha (reference/); --check só confere
```
O gancho `pre-commit` (Husky + lint-staged) roda ESLint e Prettier nos arquivos alterados.

## Capturas para revisão de design
Com o app rodando (`pnpm dev`):
```bash
MSYS_NO_PATHCONV=1 node scripts/screenshots.mjs http://localhost:3000 ./capturas /inicio /dev/ui
TILES=1 MSYS_NO_PATHCONV=1 node scripts/screenshots.mjs http://localhost:3000 ./capturas /dev/ui   # + trechos do tamanho da tela
```
Telas da F2 (entrar, cadastro, onboarding, equipe, conta), com login e e-mails pelo Mailpit; use o build de produção
para não sair o selo do modo de desenvolvimento, e zere o banco antes (limites de tentativa):
```bash
pnpm db:reset && pnpm build && pnpm start -p 3100      # em outro terminal
node scripts/capturas-f2.mjs http://localhost:3100 docs/capturas/F2
```
Usa o Microsoft Edge instalado (Playwright `channel: msedge`). `MSYS_NO_PATHCONV=1` só é necessário no Git Bash.

## Segurança: CSP
A CSP é gerada por requisição em `src/proxy.ts` (política em `src/lib/csp.ts`, ADR-0014). Para conferir que nada é bloqueado:
```bash
node scripts/csp-check.mjs http://localhost:3000
```
Ao adicionar um serviço externo (Sentry, PostHog, Stripe), inclua o domínio em `connect-src`/`script-src` em `src/lib/csp.ts`, com teste.

## CI (GitHub Actions)
`.github/workflows/ci.yml` roda em todo PR e em `main`: install → lint → typecheck → test → contrast → format → build.
Repositório: https://github.com/Muri0007/appdrone (público, ADR-0015). A branch `main` é protegida: só recebe mudança por
pull request com o check **"CI"** verde (vale também para o dono); sem force push e sem exclusão da branch.
Fluxo: criar uma branch por fase (`f2-autenticacao`), um commit por tarefa, abrir PR, mesclar quando o CI passar.
GitHub CLI: `"/c/Program Files/GitHub CLI/gh.exe"` (já logado). Ver CI: `gh run list`; ver PR: `gh pr checks`.

## Staging (pendente – última tarefa da F1)
1. Criar projeto Supabase "agrocusto-staging" (região São Paulo, `sa-east-1`) e aplicar as migrações (`supabase link` + `supabase db push`).
2. Criar projeto na Vercel ligado ao repositório, região de funções `gru1`.
3. Variáveis na Vercel (Preview): `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `QUOTE_LINK_SECRET` (valor novo e aleatório para cada ambiente; trocar invalida os links de proposta já enviados).
4. Nada pago é criado sem confirmação do dono (CLAUDE.md §9).

## Problemas conhecidos
- **Local do projeto:** `C:\dev\agrocusto` (movido para fora do OneDrive em 10/12/2026: a sincronização de `node_modules`
  e `.next` travava o Turbopack). Não coloque o repositório em pasta sincronizada (OneDrive, Dropbox).
- `pnpm` avisa que `eslint-config-next` pede ESLint ≤ 9; o projeto usa ESLint 10 (padrão do `create-next-app` 16.5). Sem efeito prático.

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
pnpm db:status      # mostra URL e chaves locais: copie a anon key e a service role para .env.local
pnpm db:reset       # recria o banco: aplica supabase/migrations e supabase/seed.sql
pnpm db:types       # gera src/server/db/types.ts a partir do banco local
pnpm db:stop
```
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
pnpm check          # lint + typecheck + test + contrast
```
O gancho `pre-commit` (Husky + lint-staged) roda ESLint e Prettier nos arquivos alterados.

## Capturas para revisão de design
Com o app rodando (`pnpm dev`):
```bash
MSYS_NO_PATHCONV=1 node scripts/screenshots.mjs http://localhost:3000 ./capturas /inicio /dev/ui
TILES=1 MSYS_NO_PATHCONV=1 node scripts/screenshots.mjs http://localhost:3000 ./capturas /dev/ui   # + trechos do tamanho da tela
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
**Pendente:** criar o repositório no GitHub, enviar o código e ligar a proteção da branch `main` (exigir o check "CI").

## Staging (pendente – última tarefa da F1)
1. Criar projeto Supabase "agrocusto-staging" (região São Paulo, `sa-east-1`) e aplicar as migrações (`supabase link` + `supabase db push`).
2. Criar projeto na Vercel ligado ao repositório, região de funções `gru1`.
3. Variáveis na Vercel (Preview): `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
4. Nada pago é criado sem confirmação do dono (CLAUDE.md §9).

## Problemas conhecidos
- **Pasta no OneDrive:** o projeto está dentro do OneDrive. A sincronização de `node_modules` e `.next` deixa tudo mais lento e pode travar o
  Turbopack ("waiting for the filesystem to settle"). Recomendado: mover o repositório para fora do OneDrive (ex.: `C:\dev\agrocusto`)
  ou marcar a pasta como "sempre manter neste dispositivo".
- `pnpm` avisa que `eslint-config-next` pede ESLint ≤ 9; o projeto usa ESLint 10 (padrão do `create-next-app` 16.5). Sem efeito prático.

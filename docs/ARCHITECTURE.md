# Arquitetura

Status: **proposta F0, aguardando aprovação**. Decisões detalhadas em `docs/decisions/`.

## Visão geral
```mermaid
flowchart LR
  subgraph Cliente["Navegador / PWA (celular e desktop)"]
    UI["Telas React<br/>(Next.js App Router)"]
    ENG["src/engine<br/>(motor puro TS)"]
    IDB[("IndexedDB<br/>Dexie: fila offline")]
    SW["Service worker<br/>(Serwist)"]
    UI --> ENG
    UI <--> IDB
    SW -.cache.-> UI
  end

  subgraph Vercel["Vercel (região gru1)"]
    RSC["Server Components<br/>Server Actions / Route Handlers"]
    ENG2["src/engine<br/>(mesmo código)"]
    PDF["PDF<br/>@react-pdf/renderer"]
    RSC --> ENG2
    RSC --> PDF
  end

  subgraph Supabase["Supabase (sa-east-1, São Paulo)"]
    AUTH["Auth"]
    PG[("Postgres + RLS<br/>organization_id")]
    ST[("Storage<br/>logos, fotos, PDFs")]
  end

  STRIPE["Stripe<br/>(atrás de BillingProvider)"]
  RESEND["Resend<br/>(e-mail transacional)"]
  SENTRY["Sentry"]
  POSTHOG["PostHog<br/>(com consentimento)"]

  UI -->|HTTPS| RSC
  IDB -->|sincronização| RSC
  RSC --> AUTH
  RSC --> PG
  RSC --> ST
  RSC --> STRIPE
  STRIPE -->|webhooks| RSC
  RSC --> RESEND
  UI --> SENTRY
  RSC --> SENTRY
  UI -.-> POSTHOG
```

## Princípios
1. **Um motor só** (`src/engine`): roda no navegador (cálculo ao vivo, offline) e no servidor (documentos emitidos, validação).
   Nunca no banco. Sem dependências externas, sem `Date.now`/`random`.
2. **Servidor é a autoridade** ao emitir documentos: recalcula com o motor, grava snapshot do resultado + `ENGINE_VERSION`.
3. **Isolamento por empresa**: toda tabela de negócio tem `organization_id` e RLS. Service role só no servidor.
4. **Offline só onde precisa**: modo campo (diário, dados do app, imprevistos, fotos) via Dexie + fila. O resto exige conexão.

## Estrutura do repositório (ADR-0002)
```
src/
  engine/       motor puro + __fixtures__ (golden)
  domain/       tipos e schemas Zod
  server/       dados, serviços, billing, pdf
  app/          (marketing) (auth) (app) (public)
  components/   UI no visual do DESIGN.md
  lib/          formatação pt-BR, datas, dinheiro
supabase/migrations, supabase/tests
reference/      somente leitura
docs/
```

## Ambientes (ADR-0006)
| Ambiente | Web | Banco | Uso |
|---|---|---|---|
| local | `pnpm dev` | Supabase CLI (Docker) | desenvolvimento e testes |
| staging | Vercel Preview | projeto Supabase "staging" | revisão de cada fase |
| produção | Vercel Production | projeto Supabase "prod" (sa-east-1) | clientes |

## Fluxos críticos
- **Orçar**: tela → motor no cliente (ao vivo) → salvar entradas → servidor valida (Zod) → ao emitir proposta, recalcula e grava snapshot.
- **Campo offline**: lançamento → Dexie (status "pendente") → fila sincroniza ao voltar a rede → servidor valida e grava → status "salvo".
- **Link público**: token aleatório (≥ 32 bytes), expirável e revogável; a rota pública lê só o snapshot, nunca custos internos.

# ADR-0006 – Hospedagem e ambientes
Status: Aceita · 10/12/2026

## Alternativas
- **A. Vercel + Supabase gerenciado (sa-east-1, São Paulo).** Prós: integração nativa com Next.js, previews por PR, banco no Brasil (latência e LGPD). Contras: custo cresce com uso; funções da Vercel em `gru1` precisam ser configuradas.
- **B. Railway/Fly.io + Supabase.** Prós: preço previsível, container próprio. Contras: mais operação, sem previews prontos.

## Decisão
**A.** Região das funções: `gru1`. Ambientes: local (Supabase CLI), staging (projeto Supabase separado + Vercel Preview), produção.
Começar nos planos gratuitos. **Nada pago é criado sem confirmação do dono** (CLAUDE.md §9).

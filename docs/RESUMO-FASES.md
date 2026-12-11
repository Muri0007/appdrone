# Resumo das fases concluídas

## F0 – Descoberta (10/12/2026) · aguardando "ok" do dono
- Decisões aceitas: app único Next.js com `src/engine` isolado; código/banco/commits em inglês; motor em funções TS com o interpretador como oráculo;
  offline com Dexie + fila; Vercel + Supabase sa-east-1; Resend; JSONB versionado para etapas + tabelas para listas de campo.
- Oráculo verificado: 1.458 fórmulas, 0 divergências.
- Pendentes do dono: nome/marca (AgroCusto provisório), público, concorrentes, preços, data do MVP, CSV da DJI,
  dúvidas 1–3 de `docs/MARCA.md` (ícones, `paper-2`, `input-soft`).
- Decididos: ADR-0010 (preço adotado arredondado), ADR-0011 (área obrigatória), ADR-0012 (cores por contraste), até 3 drones por serviço.
- Ambiente: plugin `frontend-design` e pnpm instalados; Docker Desktop em instalação (requer WSL2).

## F1 – Fundação (10/12/2026) · aguardando "ok" visual do dono
- App local: `pnpm install`, `cp .env.example .env.local`, `pnpm dev`. 48 testes, lint, typecheck, contraste e build verdes.
- Lighthouse mobile (/inicio, produção, com CSP): desempenho 94, acessibilidade 100, boas práticas 100, SEO 54 (indexação bloqueada de propósito até a F13).
- CSP com nonce ativa (ADR-0014), verificada sem violações em dev e produção (`node scripts/csp-check.mjs <url>`).
- Pendências: subir o banco local após reiniciar o Windows, repositório GitHub + proteção da main, staging.
- Capturas: `docs/capturas/F1/`. Contraste: `docs/CONTRASTE.md`.

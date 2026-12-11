# Resumo das fases concluídas

## F0 – Descoberta (10/12/2026) · aprovada pelo dono
- Decisões aceitas: app único Next.js com `src/engine` isolado; código/banco/commits em inglês; motor em funções TS com o interpretador como oráculo;
  offline com Dexie + fila; Vercel + Supabase sa-east-1; Resend; JSONB versionado para etapas + tabelas para listas de campo.
- Oráculo verificado: 1.458 fórmulas, 0 divergências.
- Pendentes do dono: nome/marca (AgroCusto provisório), público, concorrentes, preços, data do MVP, CSV da DJI,
  dúvidas 1–3 de `docs/MARCA.md` (ícones, `paper-2`, `input-soft`).
- Decididos: ADR-0010 (preço adotado arredondado), ADR-0011 (área obrigatória), ADR-0012 (cores por contraste), até 3 drones por serviço.
- Ambiente: plugin `frontend-design` e pnpm instalados; Docker Desktop em instalação (requer WSL2).

## F1 – Fundação (10/12/2026) · concluída (visual aprovado pelo dono)
- App local: `pnpm install`, `cp .env.example .env.local`, `pnpm dev`. Lint, typecheck, testes, contraste e build verdes.
- Lighthouse mobile (/inicio, produção, com CSP): desempenho 94, acessibilidade 100, boas práticas 100, SEO 54 (indexação bloqueada de propósito até a F13).
- CSP com nonce ativa (ADR-0014), verificada sem violações em dev e produção (`node scripts/csp-check.mjs <url>`).
- Banco local (Supabase via Docker) sobe com `pnpm db:start`; `pnpm db:reset` aplica a migração base e o seed. Studio em http://127.0.0.1:54323.
- GitHub: https://github.com/Muri0007/appdrone (público, ADR-0015). CI verde na `main`; proteção da `main` exige o check "CI".
- Capturas: `docs/capturas/F1/` (aprovadas). Contraste: `docs/CONTRASTE.md`.
- Fica para depois: staging (Vercel + Supabase na nuvem) só com confirmação do dono; 8 PRs do Dependabot a revisar (TypeScript 7 falha no CI).

## F2 – Autenticação e multiempresa (11/12/2026) · concluída (aprovada pelo dono)
- Login no servidor com cookie `httpOnly` (e-mail+senha, código/link por e-mail; Google pronto e oculto), cadastro com aceite
  dos termos, recuperação de senha, onboarding em 3 passos, equipe e convites (envio desligado: "Copiar link"), Minha conta
  (aparelhos, exportar dados, excluir conta), auditoria, limite de tentativas e Turnstile (chaves de teste).
- Isolamento entre empresas: 113 testes pgTAP + 4 E2E verdes, no CI como check obrigatório "RLS e E2E" (`docs/relatorios/F2-RLS.md`).
- Capturas 360/768/1280 e autocrítica: `docs/F2-REVISAO.md`. Decisões: ADR-0016.
- A F2 foi montada em duas sessões; a segunda restaurou arquivos apagados por engano na pasta (estavam no git) e concluiu T2.7, T2.10 e a revisão.
- Pendente (com o dono, no staging): chave real do Turnstile, credencial Google, envio real de e-mail (Resend), textos finais
  de Termos e Privacidade (F12).

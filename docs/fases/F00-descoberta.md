# F0 – Descoberta e decisões

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Fechar as decisões que afetam todo o resto e deixar o projeto pronto para construir, sem escrever código de produto.

## Leia antes
`CLAUDE.md`, `docs/DOMINIO.md`, `docs/DESIGN.md`, `reference/formulas-por-aba.md`, `reference/prototipo-artifact.html` (só comportamento; o visual é o do `DESIGN.md`).

## Decisões a tomar (apresente 2 alternativas + recomendação para cada)
1. Nome do produto e domínio (checar disponibilidade em registro.br e marca no INPI – só sugerir, não registrar).
2. Estrutura do repositório (app único Next.js × monorepo com `packages/engine`). Recomendação inicial: app único com `src/engine` isolado.
3. Idioma do código (inglês × português) para tabelas, variáveis e commits.
4. Estratégia do motor: funções TypeScript tipadas (recomendado) × interpretador genérico de planilha. Justifique com manutenção e desempenho.
5. Estratégia offline do modo campo (Dexie + fila de sincronização × outra), com política de conflitos.
6. Hospedagem (Vercel + Supabase gerenciado × alternativa), região (São Paulo quando possível) e ambientes (local, staging, produção).
7. E-mail transacional (Resend × alternativa) e domínio de envio (SPF/DKIM/DMARC).
8. Modelo de dados dos serviços: colunas tipadas × JSONB validado por Zod (recomendo JSONB versionado para as etapas + colunas para o que é filtrado/listado).
9. Política de planos e limites (rascunho; fecha na F10).

## Tarefas
- **T0.1** Resumo do entendimento (≤ 15 linhas) + lista de riscos (técnicos, negócio, regulatórios: ANAC/SISANT, MAPA, receituário agronômico, LGPD).
- **T0.2** Perguntas a mim sobre: público-alvo inicial, 3 concorrentes conhecidos, diferenciais, preço de venda pretendido, data-alvo do MVP.
- **T0.3** Gerar `docs/ARCHITECTURE.md` (diagrama em Mermaid: cliente, Next.js, Supabase, Storage, Stripe, e-mail, Sentry) e `docs/decisions/ADR-0001…` para cada decisão.
- **T0.4** Mapear as **telas** (lista completa, por fase) e o **modelo de dados** inicial (ERD em Mermaid) – só desenho, sem SQL ainda.
- **T0.5** Backlog refinado: transformar cada fase em tarefas de 0,5–2 dias com critérios de aceite; estimar e marcar o caminho crítico.
- **T0.6** Lista de **riscos de cálculo**: onde a planilha tem premissas que o produto deve expor ao usuário (ex.: perda por vento, eficiência de campo).
- **T0.7** Conferir o `docs/DESIGN.md`: confirmar que o plugin `frontend-design` está instalado (se não, me avisar), propor 2 alternativas de **nome e logotipo provisórios** (verde e branco), checar a licença das fontes (Bricolage Grotesque, Atkinson Hyperlegible) e listar dúvidas de design. **Não alterar tokens sem minha aprovação.**

## Fora de escopo
Código de produto, SQL, telas.

## Pronto quando
- [ ] ADRs aprovados por mim; ERD e mapa de telas aprovados; backlog ordenado; dúvidas abertas = 0 ou registradas.

# F11 – Qualidade, segurança, desempenho e LGPD

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Deixar o produto confiável o bastante para receber clientes pagantes.

## Tarefas
- **T11.1** **E2E Playwright** dos fluxos críticos: cadastro/onboarding, cadastro de equipamentos, serviço completo, proposta e aceite, campo offline, fechamento e relatório, assinatura e cancelamento. Rodar na CI contra staging.
- **T11.2** **Acessibilidade** (axe + revisão manual): teclado, leitor de tela, contraste AA, foco visível, `aria-live` nos resultados.
- **T11.3** **Desempenho**: Lighthouse mobile ≥ 90, LCP < 2,5 s em 4G, bundle por rota com orçamento, imagens otimizadas, cache correto.
- **T11.4** **Segurança**: revisão OWASP Top 10 (checklist em `docs/SECURITY.md`), CSP estrita, headers, validação de uploads (tipo/tamanho/antivírus se aplicável), proteção de links públicos, limites de taxa, segredos rotacionáveis, `pnpm audit` e Dependabot, varredura de segredos no Git. Teste de invasão básico (escopo e ferramentas – me apresentar).
- **T11.5** **LGPD**: mapeamento de dados pessoais, base legal, política de privacidade, consentimento, retenção, exportar/excluir, contrato com operadores (Supabase, Stripe, Resend…), canal do encarregado (DPO). **Revisão por advogado antes do lançamento.**
- **T11.6** **Confiabilidade**: backups automáticos do banco com teste de restauração, ambientes separados, migrações com plano de rollback, alertas (Sentry, uptime), página de status.
- **T11.7** **Observabilidade**: logs estruturados sem dados pessoais, métricas de negócio e de erro, painel básico.
- **T11.8** **Testes de carga leves** (k6): 200 usuários simultâneos no painel e no cálculo.
- **T11.9** **Teste de usuários reais** (5 prestadores de drone): tarefas cronometradas, gravação de dúvidas, backlog de ajustes de usabilidade.
- **T11.10** Revisão de **textos e microcopy** (português claro, sem jargão desnecessário) e de **mensagens de erro**.
- **T11.11** **Aderência ao `docs/DESIGN.md`**: auditoria de todas as telas e documentos (cores com papel, fontes, cantos, alvos de toque ≥ 44 px e ≥ 56 px no campo, um botão principal por tela, estados vazio/erro/carregando), com o plugin `frontend-design` e a skill de revisão de acessibilidade, se disponível. Lista de desvios com capturas, corrigida antes de seguir.

## Critérios de aceite
- CI verde com E2E; nenhuma vulnerabilidade alta/crítica aberta; restauração de backup testada; relatório de acessibilidade sem erros críticos.

## Pronto quando
- [ ] Checklist `docs/GO-LIVE.md` com todos os itens críticos marcados e minha assinatura.

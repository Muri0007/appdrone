# F12 – Lançamento e operação do negócio

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Colocar no ar com página de vendas, e-mails, suporte e métricas, e preparar os primeiros clientes.

## Tarefas
- **T12.1** Página de venda: **já construída na F13**. Aqui só revisar o conteúdo final (preços definidos, textos legais, vídeo/GIF de demonstração, depoimentos somente reais) e publicar.
- **T12.2** **Páginas legais**: Termos de Uso, Política de Privacidade, Política de Cookies (consentimento), Política de Reembolso – texto revisado por advogado.
- **T12.3** **E-mails transacionais** (Resend): boas-vindas, confirmação, convite, proposta enviada/aceita, fim de trial, cobrança falhou, recibo, relatório pronto. Domínio autenticado (SPF/DKIM/DMARC), layout responsivo, versão texto.
- **T12.4** **Onboarding guiado** com dados de exemplo claramente marcados, vídeo curto e "orçamento em 5 minutos"; checklist de ativação; e-mails de ativação.
- **T12.5** **Suporte**: central de ajuda (FAQ/artigos), botão de feedback no app, canal (WhatsApp/e-mail), SLA simples, modelo de resposta.
- **T12.6** **Métricas**: funil (visita → cadastro → 1º equipamento → 1º serviço → 1ª proposta → assinatura), retenção, churn, MRR; PostHog com consentimento.
- **T12.7** **Programa de beta fechado**: 10–20 prestadores, preço de fundador, formulário de feedback semanal, lista de espera.
- **T12.8** **Operação**: runbook de incidentes, rotina de backup/restauração, calendário de manutenção, plano de versões (SemVer + changelog público).
- **T12.9** **Go-live**: domínio e DNS, variáveis de produção, migração final, smoke tests, plano de rollback, comunicação aos beta testers.

## Critérios de aceite
- Um desconhecido consegue: abrir a landing → criar conta → orçar → assinar, sem ajuda, em < 15 minutos.

## Pronto quando
- [ ] `docs/GO-LIVE.md` completo; primeiros beta testers usando e pagando (ou comprometidos); métricas coletadas.

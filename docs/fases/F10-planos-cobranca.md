# F10 – Planos, limites e cobrança por assinatura

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Cobrar por assinatura com segurança, com trial, planos, limites e portal de autoatendimento.

## Alternativas a me apresentar (decida comigo)
Provedor: Stripe (cartão + Pix + boleto quando disponíveis) × Asaas × Mercado Pago. Considere taxas, Pix recorrente, nota fiscal, suporte em português e webhooks. Modelo de preços: por empresa × por drone × por usuário. Mantenha tudo atrás de `BillingProvider`.

## Tarefas
- **T10.1** Definir planos (rascunho a validar comigo): **Teste grátis** (14 dias, sem cartão, sem emitir proposta para cliente real? – decidir), **Essencial** (1 usuário, até N serviços/mês, até 1 drone), **Profissional** (drones ilimitados, relatórios, importação CSV, marca própria), **Equipe** (vários usuários – futuro). Tabelas `plans`, `entitlements` (limites e recursos), `subscriptions`, `billing_events`.
- **T10.2** `BillingProvider` (interface) + implementação do provedor escolhido: checkout hospedado, portal do cliente (trocar cartão, cancelar, faturas), mensal e **anual com desconto**, cupons, upgrade/downgrade com proração.
- **T10.3** **Webhooks** idempotentes e verificados por assinatura; máquina de estados (trial → ativa → atrasada → suspensa → cancelada); período de carência; e-mails de cobrança.
- **T10.4** **Paywall e limites no servidor** (não só na tela): `can(feature)` / `assertLimit()`; leitura sempre permitida para exportar dados mesmo após cancelar (por X dias).
- **T10.5** Páginas de **preços** e **cobrança** no app; avisos de fim de trial; fluxo de cancelamento com pergunta de motivo.
- **T10.6** Notas fiscais/recibos (me orientar sobre emissão com meu contador: NFS-e, integração futura).
- **T10.7** Modo teste (chaves de teste) separado de produção; **nenhuma cobrança real sem minha confirmação explícita**.
- **T10.8** Testes: simular eventos de webhook (pago, falha, cancelado, reembolso), idempotência, race conditions, limites estourados.

## Critérios de aceite
- Fluxo completo em ambiente de teste: cadastro → trial → assinar → usar → falhar pagamento → regularizar → cancelar.
- Nenhum recurso pago acessível sem direito (testado no servidor).

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Telas de planos, teste grátis, limites e cobrança.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Tabela de planos com **um** plano recomendado (contorno de 2 px), preços marcados "a definir" até eu decidir; mensal e anual alternáveis.
  - Faixa de teste grátis com dias restantes; aviso de limite com ação clara; erro de cobrança diz o que fazer.
  - Botão principal único; textos sem promessa inventada.
- **Evidência que quero ver:** Capturas da tela de planos, do aviso de fim de teste e do erro de pagamento em 360 px.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Contador e eu revisamos impostos e emissão de nota; termos de uso e cobrança revisados por advogado.

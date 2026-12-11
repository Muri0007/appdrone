# ADR-0009 – Planos e limites (rascunho)
Status: Rascunho · fecha na F10 · **preços a definir pelo dono**

Base: proposta da `docs/fases/F10-planos-cobranca.md` (T10.1).

| Plano | Para quem | Limites propostos (a validar) |
|---|---|---|
| Teste grátis | Todos | 14 dias, sem cartão. A decidir: pode emitir proposta para cliente real? (recomendo **sim, com marca d'água "período de teste"**) |
| Essencial | Operador solo | 1 usuário, até N serviços/mês (N a definir), 1 drone de pulverização |
| Profissional | Prestador estabelecido | Até 3 drones (limite da planilha), relatórios, importação CSV, marca própria nos PDFs |
| Equipe (futuro) | Empresas com pilotos | Vários usuários e papéis |

- Cobrança mensal e anual (desconto anual a definir). Provedor via `BillingProvider` (Stripe primeiro).
- Fim do teste/inadimplência: modo somente leitura com exportação liberada; dados nunca apagados por falta de pagamento.
- **Nenhum valor em R$ foi inventado**: preços entram na F10 após decisão do dono.
- Observação: a F10 fala em "drones ilimitados" no Profissional, mas o motor (planilha) suporta **até 3 drones por serviço**. Decidido (10/12/2026): frota cadastrada ilimitada no Profissional, **até 3 drones de pulverização por serviço**.

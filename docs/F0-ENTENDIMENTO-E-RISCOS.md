# F0 – Entendimento, riscos e perguntas abertas (T0.1 e T0.2)

Data: 10/12/2026 · Status: **aguardando aprovação**

## 1. Resumo do entendimento
- SaaS mobile-first (PWA) para prestadores de pulverização e mapeamento com drone agrícola, vendido por assinatura.
- Fonte da verdade do cálculo: planilha de 17 abas (`reference/modelo-excel.json`). O interpretador de referência
  reproduz as **1.458 fórmulas** com **0 divergências** em relação aos valores em cache (verificado em 10/12/2026).
- Fluxo: Parâmetros + Equipamentos → custos unitários → produtividade (gargalo tanque × bateria × recarga) → horas e dias
  → matriz de custos por etapa (ANTES, DURANTE, APÓS + Compras) em 22 categorias → custo direto → contingência → preço "por dentro"
  (divisor ≥ 0,05; pilotos ≤ 90%) → preço/ha, preço/hora de voo, lucro do dono, margem, situação.
- Cenários (3 grades) usam um motor reduzido `eng(área, distância, vento, margem)` que deve reproduzir o custo direto.
- Fechamento: diário de campo + compras reais + imprevistos → fatores `fa_ha/fa_h/fa_d/fa_v` → previsto × realizado por categoria.
- Documentos: orçamento (cliente), relatório final (agrônomo + dono), relatório interno (custos e lucro).
- Diferenciais: confiança nos números ("por que este valor?"), orçamento em < 5 min, modo campo offline, PDFs com a marca.

## 2. Riscos (ordem de importância)
| # | Risco | Tipo | Mitigação |
|---|---|---|---|
| 1 | Plugin `frontend-design` não instalado (bloqueia a F1 pela regra 7.2) | Processo | Instalar antes da F1 (`/plugin`, marketplace oficial) |
| 2 | Motor TS divergir da planilha em casos de borda (IFERROR, listas vazias, textos "Sim/Não") | Técnico | Golden tests gerados pelo interpretador + testes de propriedade |
| 3 | Regras ANAC/SISANT, MAPA (registro de operador aeroagrícola), receituário agronômico e destino de embalagens | Regulatório | Produto só **registra** campos (ART, receituário, SISANT); nunca afirma conformidade; textos "a confirmar" com fonte |
| 4 | Impostos (Simples, ISS) variam por empresa e município | Regulatório/negócio | Alíquota sempre editável, sem padrão "oficial"; orientar consulta a contador |
| 5 | Formato do CSV da DJI não é público e muda | Técnico | Importador com mapeamento de colunas configurável + amostras reais (pendente) |
| 6 | Conflito de edição offline (celular × computador) | Técnico | ADR-0005: diário só acrescenta; demais dados: última gravação vence com aviso |
| 7 | Abas novas (Dados do app, Relatório final/interno) existem só no JSON/protótipo, não no Excel v3 | Especificação | JSON é a fonte (ADR-0004); confirmar com o dono |
| 8 | Arredondamento de dinheiro em documentos emitidos | Técnico | Arredondar só na apresentação; snapshot do resultado + `ENGINE_VERSION` |
| 9 | LGPD: dados de terceiros (clientes, fazendas, geolocalização) | Jurídico | Consentimento, exportar/excluir dados, auditoria; termos revisados por advogado antes de vender |
| 10 | Cobrança (Stripe) com Pix/boleto no Brasil depende de aprovação da conta | Negócio | Interface `BillingProvider`; alternativa Asaas/Mercado Pago |
| 11 | Concorrência (gestão agrícola genérica, planilhas) | Negócio | Foco no nicho drone + campo offline + documentos |

## 3. Perguntas abertas (respostas pendentes do dono)
Ficam registradas; nenhuma bloqueia a F1. Valores provisórios entre parênteses.
1. Nome e logotipo: provisório **AgroCusto** (ver `docs/MARCA.md`). Confirmar disponibilidade no registro.br e no INPI.
2. Público-alvo inicial (provisório: prestadores pequenos, 1–3 drones, sem região definida).
3. Três concorrentes conhecidos (a definir).
4. Preço mensal/anual e dias de teste (a definir na F10; rascunho em ADR-0009).
5. Data-alvo do MVP (a definir; estimativa no `docs/BACKLOG.md`).
6. Amostras reais de CSV do app DJI (necessárias antes da F7).
